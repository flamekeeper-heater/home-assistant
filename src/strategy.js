// The Flamekeeper dashboard, as a Home Assistant dashboard strategy: Home Assistant runs
// generate() each time the dashboard opens, and gets back the four pages with this heater's
// entity ids filled in. VIEWS (the pages, from dashboard/*.yaml) and ENTITIES (what each `$key`
// in them is, from entities.yaml) are put above this code by tools/build.py.

const MANUFACTURER = "flamekeeper";
const TYPE = "flamekeeper";

/** The Flamekeeper boards among Home Assistant's devices, by name. */
export function heaters(hass) {
  return Object.values(hass.devices || {})
    .filter((d) => (d.manufacturer || "").toLowerCase() === MANUFACTURER && !d.disabled_by)
    .sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
}

function nameOf(device) {
  return device.name_by_user || device.name || "Flamekeeper";
}

/**
 * key -> entity id, for one device. An entity is found by its domain and the name the firmware
 * gives it, which the registry keeps as `original_name` whatever the user renames.
 */
export function entityIds(registry, deviceId) {
  const byName = new Map();
  for (const e of registry) {
    if (e.device_id !== deviceId || e.disabled_by || !e.original_name) continue;
    byName.set(`${e.entity_id.split(".")[0]}|${e.original_name}`, e.entity_id);
  }
  const ids = {};
  for (const [key, entity] of Object.entries(ENTITIES)) {
    const id = byName.get(`${entity.domain}|${entity.name}`);
    if (id) ids[key] = id;
  }
  return ids;
}

const MISSING = Symbol("missing");

const OPTIONAL = Symbol("optional");

/** `$key` becomes the heater's entity id (MISSING when it has none); `$?key` is left out then. */
function fill(node, ids) {
  if (typeof node === "string") {
    if (node.startsWith("$?")) return ids[node.slice(2)] ?? OPTIONAL;
    return node.startsWith("$") ? ids[node.slice(1)] ?? MISSING : node;
  }
  if (Array.isArray(node)) return node.map((n) => fill(n, ids));
  if (node && typeof node === "object") {
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, fill(v, ids)]).filter(([, v]) => v !== OPTIONAL));
  }
  return node;
}

function hasMissing(node) {
  if (node === MISSING) return true;
  if (Array.isArray(node)) return node.some(hasMissing);
  if (node && typeof node === "object") return Object.values(node).some(hasMissing);
  return false;
}

/** A row of a list: named as the firmware names it, unless the page gives a name; `help` adds the firmware's words on it. */
function row(source, ids, help) {
  const filled = fill(source, ids);
  if (hasMissing(filled)) return null;
  const entity = typeof source.entity === "string" ? ENTITIES[source.entity.slice(1)] : null;
  if (!entity) return filled;
  return { name: entity.name, ...(help && entity.note ? { help: entity.note } : {}), ...filled };
}

/** A list with the rows this heater has; null with none. */
function list(source, ids) {
  const { help, ...rest } = source;
  const rows = source.rows.map((r) => row(r, ids, help)).filter(Boolean);
  const filled = fill({ ...rest, rows: [] }, ids);
  return rows.length && !hasMissing(filled) ? { ...filled, rows } : null;
}

/** A card with its ids filled in; null when the heater lacks an entity it needs. */
function card(source, ids) {
  if (source.rows) return list(source, ids);
  if (source.groups) {
    const groups = source.groups.map((g) => ({
      ...g,
      pages: g.pages.map((p) => ({ ...fill({ ...p, sections: [] }, ids), sections: p.sections.map((s) => list(s, ids)).filter(Boolean) }))
        .filter((p) => p.sections.length),
    })).filter((g) => g.pages.length);
    return groups.length ? { ...source, groups } : null;
  }
  const filled = fill(source, ids);
  return hasMissing(filled) ? null : filled;
}

/** Headings left with nothing under them go. */
function withoutEmptyHeadings(cards) {
  const subtitle = (c) => c.type === "heading" && c.heading_style === "subtitle";
  return cards.filter((c, i) => {
    if (c.type !== "heading") return true;
    // Under a subtitle: the next card. Under a title: the next that is not a subtitle.
    const next = subtitle(c) ? cards[i + 1] : cards.slice(i + 1).find((n) => !subtitle(n));
    return Boolean(next) && next.type !== "heading";
  });
}

function view(source, ids) {
  const out = { ...source };
  if (source.badges) out.badges = source.badges.map((b) => fill(b, ids)).filter((b) => !hasMissing(b));
  out.sections = source.sections
    .map((s) => ({ ...s, cards: withoutEmptyHeadings(s.cards.map((c) => card(c, ids)).filter(Boolean)) }))
    .filter((s) => s.cards.length);
  return out;
}

function note(text) {
  return { type: "markdown", text_only: true, content: text };
}

/** The heater this dashboard shows: the one picked in its settings, or the first. */
export function pick(config, hass) {
  const found = heaters(hass);
  return found.find((d) => d.id === config.device_id) || found[0];
}

/** The dashboard for one device, from its entity registry entries. */
export function dashboard(config, hass, registry) {
  const found = heaters(hass);
  if (!found.length) {
    return {
      title: "Flamekeeper",
      views: [{
        title: "Flamekeeper",
        type: "sections",
        sections: [{ type: "grid", cards: [note(
          "No Flamekeeper heater was found. Add the board under **Settings > Devices & services** (ESPHome), then reload this page.",
        )] }],
      }],
    };
  }
  const device = pick(config, hass);
  const ids = entityIds(registry, device.id);
  const views = VIEWS.map((v) => view(v, ids));
  const page = (path) => views.find((v) => v.path === path);
  /** A note at the top of a page, in its first section or in a new one when it has none. */
  const tell = (path, text) => {
    const { sections } = page(path);
    if (!sections.length) sections.push({ type: "grid", cards: [] });
    sections[0].cards.unshift(note(text));
  };

  if (config.device_id && device.id !== config.device_id) {
    tell("overview", `The heater picked in this dashboard's settings is gone; showing **${nameOf(device)}**. Pick one in this dashboard's settings.`);
  } else if (found.length > 1 && !config.device_id) {
    tell("overview", `Showing **${nameOf(device)}**, the first of ${found.length} heaters. Pick one in this dashboard's settings.`);
  }
  // An entity every board has, missing here: the firmware and this dashboard are out of step.
  const lost = Object.entries(ENTITIES).filter(([key, entity]) => !entity.boards && !ids[key]).map(([, entity]) => entity.name);
  if (lost.length) {
    page("details").sections.push({ type: "grid", cards: [
      { type: "heading", heading: "Not found on this heater", icon: "mdi:help-circle-outline" },
      note(`${lost.join(", ")}. Update the heater's firmware and this dashboard; a disabled entity is also left out.`),
    ] });
  }
  return { title: nameOf(device), views };
}

if (typeof customElements !== "undefined") {
  class FlamekeeperDashboardStrategy extends HTMLElement {
    static async generate(config, hass) {
      // Only this heater's entries: the full registry is a large message on a large install.
      const device = pick(config, hass);
      const ids = device ? Object.values(hass.entities || {}).filter((e) => e.device_id === device.id).map((e) => e.entity_id) : [];
      const entries = ids.length ? await hass.callWS({ type: "config/entity_registry/get_entries", entity_ids: ids }) : {};
      return dashboard(config, hass, Object.values(entries).filter(Boolean));
    }

    static getCreateSuggestions() {
      return { title: "Flamekeeper", icon: "mdi:fire" };
    }

    static getConfigElement() {
      return document.createElement("flamekeeper-dashboard-strategy-editor");
    }
  }

  // The dashboard's one setting: which heater.
  class FlamekeeperDashboardStrategyEditor extends HTMLElement {
    setConfig(config) {
      this._config = config;
      this._show();
    }

    set hass(hass) {
      this._hass = hass;
      if (this._form) this._form.hass = hass;
    }

    _show() {
      if (!this._form) {
        this._form = document.createElement("ha-form");
        this._form.schema = [{
          name: "device_id",
          selector: { device: { filter: [{ manufacturer: MANUFACTURER }] } },
        }];
        this._form.computeLabel = () => "Heater";
        this._form.computeHelper = () => "Leave empty when there is only one.";
        this._form.addEventListener("value-changed", (event) => {
          event.stopPropagation();
          const config = { ...this._config, ...event.detail.value };
          if (!config.device_id) delete config.device_id;
          this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
        });
        this.appendChild(this._form);
      }
      this._form.hass = this._hass;
      this._form.data = { device_id: this._config.device_id };
    }
  }

  customElements.define(`ll-strategy-dashboard-${TYPE}`, FlamekeeperDashboardStrategy);
  customElements.define("flamekeeper-dashboard-strategy-editor", FlamekeeperDashboardStrategyEditor);
  window.customStrategies = window.customStrategies || [];
  window.customStrategies.push({
    type: TYPE,
    strategyType: "dashboard",
    name: "Flamekeeper",
    description: "A Flamekeeper diesel heater: overview, details, settings and advanced tuning.",
  });
}
