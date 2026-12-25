
// The lists of settings and readings, as the Flamekeeper app's: a header, a round card of rows, and a
// line under it. A row shows its entity with the control its kind takes: a switch, a choice, a number with
// − and + (a slider for a percentage) that can also be typed, a text, or a button. FlamekeeperListCard is
// one such list; FlamekeeperSettingsCard is the app's Settings menu with its pages: side by side on a
// wide screen, one after the other on a phone.

const LIST_CSS = `
  .list h2 { margin: 0 16px 8px; font-size: 13px; line-height: 18px; font-weight: 500; letter-spacing: .4px; text-transform: uppercase; color: var(--secondary-text-color); }
  .list ha-card { padding: 2px 16px; }
  .list .head { margin-inline: -2px; }
  .list + .list { margin-top: 24px; }
  .list .under { margin: 8px 16px 0; }
  .list .head { margin: 10px 0 4px; }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; min-height: 48px; padding: 11px 0; border-top: 1px solid var(--hair); font-size: 16px; line-height: 22px; }
  .row:first-child, .fold + .row { border-top: 0; }
  .row .name { font-weight: 500; }
  .plain .row { min-height: 40px; padding: 8px 0; font-size: 14px; line-height: 20px; }
  .plain .row .name { font-weight: 400; color: var(--secondary-text-color); }
  .plain .row .said { font-weight: 600; color: var(--primary-text-color); }
  .row .help { flex-basis: 100%; }
  .row .wide { flex-basis: 100%; }
  .row .scale { margin: 8px 0; }
  button.row, .row button.said { border: 0; background: none; text-align: left; }
  button.row { width: 100%; border-top: 1px solid var(--hair); }
  button.row:first-child { border-top: 0; }
  .said { color: var(--secondary-text-color); text-align: right; font-variant-numeric: tabular-nums; }
  .row button.said { padding: 4px 0; }
  .row.do .name { color: var(--i-heating); font-weight: 600; }
  .dot { flex: none; width: 9px; height: 9px; border-radius: 50%; }
  .choices .row { border-top: 0; min-height: 40px; padding: 6px 0; }
  .fold ha-icon, .chevron { color: var(--secondary-text-color); --mdc-icon-size: 22px; }
  .fold .name { font-weight: 500; }
  .switch { flex: none; position: relative; width: 52px; height: 32px; border: 0; border-radius: 16px; padding: 0; background: var(--t-off); transition: background .15s; }
  .switch::after { content: ""; position: absolute; top: 3px; left: 3px; width: 26px; height: 26px; border-radius: 13px; background: #fff; transition: transform .15s; }
  .switch[aria-checked=true] { background: var(--live); }
  .switch[aria-checked=true]::after { transform: translateX(20px); }
  @media (prefers-reduced-motion: reduce) { .switch, .switch::after { transition: none; } }
  .stepper { flex: none; display: flex; border-radius: 999px; background: var(--track); --mdc-icon-size: 20px; }
  .stepper button { width: 44px; height: 34px; border: 0; padding: 0; background: none; border-radius: 999px; }
  .stepper button + button { box-shadow: -1px 0 0 var(--hair); border-radius: 0 999px 999px 0; }
  .slide { display: flex; align-items: center; gap: 10px; --mdc-icon-size: 20px; }
  .slide button { flex: none; width: 34px; height: 34px; border-radius: 17px; border: 0; padding: 0; background: var(--track); }
  .slide input { flex: 1; min-width: 0; height: 34px; margin: 0; appearance: none; -webkit-appearance: none; background: none; cursor: pointer; }
  .slide input::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; background: linear-gradient(90deg, var(--t-heating) var(--at), var(--track) var(--at)); }
  .slide input::-webkit-slider-thumb { -webkit-appearance: none; width: 24px; height: 24px; margin-top: -9px; border-radius: 12px; background: #fff; box-shadow: 0 1px 5px rgba(0,0,0,.4); }
  .slide input::-moz-range-track { height: 6px; border-radius: 3px; background: linear-gradient(90deg, var(--t-heating) var(--at), var(--track) var(--at)); }
  .slide input::-moz-range-thumb { width: 24px; height: 24px; border: 0; border-radius: 12px; background: #fff; box-shadow: 0 1px 5px rgba(0,0,0,.4); }
  input[type=text], input[type=number], select { font: inherit; font-size: 16px; color: var(--primary-text-color); background: var(--track); border: 0; border-radius: 12px; padding: 7px 12px; min-width: 0; max-width: 100%; }
  input[type=number] { width: 96px; text-align: right; }
  .check { flex: none; width: 22px; height: 22px; color: var(--i-heating); --mdc-icon-size: 22px; }
`;

/** How far along its range a slider is, for its track's colour. */
const along = (value, min, max) => `${(100 * (value - min)) / (max - min || 1)}%`;
const decimals = (step) => ((String(step).split(".")[1] || "").length);
/** A number entity's value moved one step, on its own grid from its minimum, inside its range; null at the end. */
export function numberStep(value, { min, max, step }, way) {
  if (value === null) return null;
  const next = Math.min(max, Math.max(min, min + (Math.round((value - min) / step) + way) * step));
  const clean = Number(next.toFixed(decimals(step)));
  return clean === value ? null : clean;
}

/** Whether a row shows now: `when: {entity, state}`, one state or a list; an unknown entity hides nothing. */
export const rowShown = (hass, row) => !row.when || !row.when.entity || !hass.states[row.when.entity]
  || [].concat(row.when.state).includes(hass.states[row.when.entity].state);

/** A number shown as named choices ([{name, value}]): the name of its value, or "Custom (45 min)". */
export function choiceName(choices, value, words) {
  if (value === null) return "—";
  const found = choices.find((c) => c.value === value);
  return found ? found.name : `Custom (${words})`;
}

/** One of a list of choices, with a check on the one in use. */
const choice = (what, id, i, option, name, on, off) => `<button class="row" role="radio" aria-checked="${on}" data-do="${what}" data-id="${id}" data-focus="${id}-${i}" data-option="${escapeHtml(option)}"${off}>
  <span class="check">${on ? '<ha-icon icon="mdi:check"></ha-icon>' : ""}</span><span class="name">${escapeHtml(name)}</span></button>`;

class FlamekeeperRows extends FlamekeeperCard {
  css = LIST_CSS;

  /** Every section of the card, for the entities it shows. */
  sections() {
    return [this._config];
  }

  watched() {
    return this.sections().flatMap((s) => s.rows.flatMap((r) => [r.entity, r.tank_size, r.low, r.stop, r.this_run, r.rate, r.when && r.when.entity]));
  }

  connect() {
    const root = this.shadowRoot;
    this._want = {};
    this._open = {};
    root.addEventListener("click", (event) => {
      const at = event.target.closest("[data-do]");
      if (at) this.tap(at);
    });
    root.addEventListener("input", (event) => {
      const { dataset, value, type, min, max, style } = event.target;
      if (type !== "range") return;
      root.querySelector(`[data-said="${dataset.id}"]`).textContent = this.words(dataset.id, Number(value));
      style.setProperty("--at", along(value, min, max));
    });
    root.addEventListener("change", (event) => {
      const { dataset, value, type } = event.target;
      if (!dataset.id) return;
      if (dataset.kind === "select") this.send("select", "select_option", dataset.id, { option: value });
      else if (dataset.kind === "text") this.send("text", "set_value", dataset.id, { value: value.trim() });
      else if (type === "range") this.number(dataset.id, Number(value), 0);
      else if (value !== "") {
        const { min, max, step } = this._hass.states[dataset.id].attributes;
        this.number(dataset.id, numberStep(Math.min(max, Math.max(min, Number(value))), { min, max, step }, 0) ?? Number(value), 0);
      }
    });
    root.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && event.target.matches("input")) event.target.blur();
    });
    // A list drawn again under a finger or a caret would drop it: that waits until the field is left.
    root.addEventListener("focusout", (event) => {
      if (!event.target.matches("input, select")) return;
      setTimeout(() => {
        const typed = this._typing;
        this._typing = null;
        if (this._late || typed) this.redraw();
      });
    });
    root.addEventListener("pointerup", (event) => { if (event.target.type === "range") event.target.blur(); });
  }

  redraw() {
    const active = this.shadowRoot.activeElement;
    this._late = Boolean(active && active.matches("input, select"));
    if (this._late) return;
    const key = active && active.dataset.focus;
    super.redraw();
    if (!key && !this._typing) return;
    // A card's rows have no layout, so no focus, until Home Assistant's ha-card has drawn itself.
    Promise.all([...this.shadowRoot.querySelectorAll("ha-card")].map((card) => card.updateComplete)).then(() => {
      const again = this.shadowRoot.querySelector(this._typing ? "[data-typing]" : `[data-focus="${key}"]`);
      if (!again) return;
      again.focus({ preventScroll: true });
      if (this._typing) again.select();
    });
  }

  async send(domain, service, entity_id, data = {}) {
    try {
      await this._hass.callService(domain, service, data, { entity_id });
    } catch (error) {
      this.redraw(); // Home Assistant shows the refusal; the control goes back to the board's value
    }
  }

  /** A number shows at once, and goes to the board when the taps stop. */
  number(id, value, wait = 600) {
    const mine = (this._want[id] = { value });
    this.redraw();
    clearTimeout(this._settle && this._settle[id]);
    this._settle = { ...this._settle, [id]: setTimeout(async () => {
      await this.send("number", "set_value", id, { value });
      await new Promise((done) => setTimeout(done, 1500));
      if (this._want[id] === mine) { delete this._want[id]; this.redraw(); }
    }, wait) };
  }

  value(id) {
    return this._want[id] ? this._want[id].value : number(this._hass, id);
  }

  words(id, value) {
    if (value === null) return "—";
    const { step, unit_of_measurement: unit } = this._hass.states[id].attributes;
    return `${formatNumber(this._hass, value, decimals(step ?? 1))}${unit ? ` ${unit}` : ""}`;
  }

  tap(at) {
    const { do: what, id, way, option, ask, key } = at.dataset;
    if (what === "step") {
      const next = numberStep(this.value(id), this._hass.states[id].attributes, Number(way));
      if (next !== null) this.number(id, next);
    } else if (what === "type") { this._typing = id; this.redraw(); }
    else if (what === "toggle") this.send("switch", at.getAttribute("aria-checked") === "true" ? "turn_off" : "turn_on", id);
    else if (what === "press") press(this._hass, id, ask);
    else if (what === "choose") this.send("select", "select_option", id, { option });
    else if (what === "set") this.number(id, Number(option), 0);
    else if (what === "more") this.moreInfo(id);
    else if (what === "fold") { this._open[key] = !this._open[key]; this.redraw(); }
    else if (what === "view") {
      history.pushState(null, "", `/${location.pathname.split("/")[1]}/${key}`);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    }
  }

  draw(hass, config) {
    return this.section(hass, config, "list");
  }

  /** One list: its header, its rows, and the line under it. `fold`: closed at first, under that word. */
  section(hass, s, key) {
    const rows = s.rows.filter((r) => rowShown(hass, r)).map((r) => this.row(hass, r)).join("");
    const open = !s.fold || this._open[key];
    const fold = s.fold ? `<button class="row fold" data-do="fold" data-key="${key}" data-focus="${key}" aria-expanded="${Boolean(open)}"><span class="name">${escapeHtml(s.fold)}</span><ha-icon icon="mdi:chevron-${open ? "down" : "right"}"></ha-icon></button>` : "";
    return `<section class="list${s.plain ? " plain" : ""}" style="--tint:var(--t-${s.tone || "grey"})">${s.title && !s.icon ? `<h2>${escapeHtml(s.title)}</h2>` : ""}
      ${rows ? `<ha-card>${s.icon ? head(s.icon, s.title, "") : ""}${fold}${open ? rows : ""}</ha-card>` : ""}${s.note ? `<div class="sub under">${escapeHtml(s.note)}</div>` : ""}</section>`;
  }

  row(hass, r) {
    if (r.view) {
      return `<button class="row" data-do="view" data-key="${r.view}"><span class="name">${escapeHtml(r.name)}</span><ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon></button>`;
    }
    const id = r.entity, state = hass.states[id];
    const live = Boolean(state) && state.state !== "unavailable";
    const off = live ? "" : " disabled";
    const kind = id.split(".")[0];
    const label = `<span class="name">${escapeHtml(r.name)}</span>`;
    const help = r.help ? `<span class="sub help">${escapeHtml(r.help)}</span>` : "";
    const title = escapeHtml(r.name);
    if (kind === "button") {
      return `<button class="row do" data-do="press" data-id="${id}" data-focus="${id}" data-ask="${escapeHtml(r.ask || "")}"${off}>${label}${help}</button>`;
    }
    if (kind === "switch") {
      return `<div class="row">${label}<button class="switch" role="switch" data-do="toggle" data-id="${id}" data-focus="${id}" aria-label="${title}" aria-checked="${live && state.state === "on"}"${off}></button>${help}</div>`;
    }
    if (kind === "select") {
      const options = (state && state.attributes.options) || [];
      const said = (option) => (hass.formatEntityState && state ? hass.formatEntityState(state, option) : option);
      if (r.choices) {
        return options.map((o, i) => choice("choose", id, i, o, said(o), o === state.state, off)).join("");
      }
      return `<div class="row">${label}<select data-kind="select" data-id="${id}" aria-label="${title}"${off}>${options.map((o) => `<option value="${escapeHtml(o)}"${o === state.state ? " selected" : ""}>${escapeHtml(said(o))}</option>`).join("")}</select>${help}</div>`;
    }
    if (kind === "text") {
      return `<div class="row">${label}<input class="wide" type="text" data-kind="text" data-id="${id}" aria-label="${title}" autocomplete="off" autocapitalize="off" spellcheck="false" value="${escapeHtml(live && state.state !== "unknown" ? state.state : "")}"${off}>${help}</div>`;
    }
    if (kind === "number" && r.choices) {
      const value = live ? this.value(id) : null;
      return `<div class="row">${label}<span class="said">${escapeHtml(choiceName(r.choices, value, this.words(id, value)))}</span>
        <div class="wide choices" role="radiogroup" aria-label="${title}">${r.choices.map((c, i) => choice("set", id, i, c.value, c.name, c.value === value, off)).join("")}</div>${help}</div>`;
    }
    if (kind === "number" && !r.dot) {
      const value = live ? this.value(id) : null, limits = live ? state.attributes : { min: 0, max: 0, step: 1 };
      const step = (way, name) => `<button data-do="step" data-id="${id}" data-way="${way}" data-focus="${id}${way}" aria-label="${name} ${title}"${numberStep(value, limits, way) === null ? " disabled" : ""}><ha-icon icon="mdi:${way < 0 ? "minus" : "plus"}"></ha-icon></button>`;
      const said = this._typing === id
        ? `<input type="number" data-typing data-id="${id}" aria-label="${title}" min="${limits.min}" max="${limits.max}" step="any" inputmode="decimal" value="${value}">`
        : `<button class="said" data-do="type" data-id="${id}" data-said="${id}" aria-label="${title}: ${this.words(id, value)}. Type a value"${off}>${this.words(id, value)}</button>`;
      if (limits.unit_of_measurement === "%") {
        return `<div class="row">${label}${said}<div class="slide wide">${step(-1, "Lower")}<input type="range" data-id="${id}" min="${limits.min}" max="${limits.max}" step="${limits.step}" value="${value ?? limits.min}" style="--at:${along(value ?? limits.min, limits.min, limits.max)}" aria-label="${title}"${off}>${step(1, "Raise")}</div>${help}</div>`;
      }
      return `<div class="row">${label}${said}<span class="stepper">${step(-1, "Lower")}${step(1, "Raise")}</span>${help}</div>`;
    }
    if (r.tank_size) {
      const m = fuelModel(hass, r);
      return `<div class="row">${label}<span class="said">${m.value}</span><div class="wide">${fuelBar(m)}<span class="sub">${escapeHtml(m.line)}</span></div></div>`;
    }
    if (r.bar) {
      const percent = Math.min(100, Math.max(0, number(hass, id) ?? 0));
      return `<div class="row">${label}<span class="said">${escapeHtml(stateText(hass, id))}</span><div class="scale wide"><div class="bar"><i style="width:${percent}%;background:var(--t-heating);border-radius:4px"></i></div></div></div>`;
    }
    // `dot`: the colour of this part in the Power card's bar; `signed`: with its + or −.
    const dot = r.dot ? `<i class="dot" style="background:var(--t-${r.dot})"></i>` : "";
    const value = r.signed ? number(hass, id) : null;
    const said = value === null ? stateText(hass, id) : signed(hass, value);
    return `<button class="row" data-do="more" data-id="${id}" data-focus="${id}">${dot}${label}<span class="said">${escapeHtml(said)}</span>${help}</button>`;
  }
}

/** One list: {title, icon, tone, rows, note, fold, plain}. */
class FlamekeeperListCard extends FlamekeeperRows {
  setConfig(config) {
    if (!config.rows) throw new Error("rows is required");
    this._config = config;
    this._seen = null;
  }
}

const SETTINGS_CSS = `${LIST_CSS}
  .both { display: grid; grid-template-columns: minmax(260px, 340px) minmax(0, 560px); gap: 32px; align-items: start; }
  .both > nav { position: sticky; top: calc(var(--header-height, 56px) + 16px); }
  .tile { flex: none; width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; background: var(--tile); color: #fff; --mdc-icon-size: 19px; }
  nav .row { position: relative; min-height: 52px; }
  nav .row .name { font-weight: 400; overflow-wrap: anywhere; }
  .both nav .row[aria-current]::before { content: ""; position: absolute; inset: 3px -10px; border-radius: 14px; background: var(--track); }
  .both nav .row > * { position: relative; }
  .title { display: flex; align-items: center; gap: 12px; margin: 4px 4px 16px; }
  .title h1 { margin: 0; font-size: 26px; line-height: 34px; font-weight: 700; }
  .both .title { margin: 0 16px 12px; } .both .title h1 { font-size: 22px; line-height: 28px; }
  .title button { width: 44px; height: 44px; border-radius: 22px; border: 0; padding: 0; background: var(--track); }`;

/** The app's Settings: {groups: [{title, pages: [{key, title, title_entity, icon, tile, sections}]}]}. */
class FlamekeeperSettingsCard extends FlamekeeperRows {
  css = SETTINGS_CSS;

  setConfig(config) {
    if (!config.groups) throw new Error("groups is required");
    this._config = config;
    this._pages = config.groups.flatMap((g) => g.pages);
    this._seen = null;
  }

  sections() {
    return [{ rows: this._pages.map((p) => ({ entity: p.title_entity })) }, ...this._pages.flatMap((p) => p.sections)];
  }

  connectedCallback() {
    this._wide = this.clientWidth >= 720;
    this._size = new ResizeObserver(() => {
      const wide = this.clientWidth >= 720;
      if (wide !== this._wide) { this._wide = wide; if (this._hass) this.redraw(); }
    });
    this._size.observe(this);
    this._back = () => { if (this._hass) this.redraw(); };
    window.addEventListener("popstate", this._back);
  }

  disconnectedCallback() {
    this._size.disconnect();
    window.removeEventListener("popstate", this._back);
  }

  /** The page in the address (#thermostat), so the browser's Back closes it; on a wide screen, the first. */
  page() {
    return this._pages.find((p) => `#${p.key}` === location.hash) || (this._wide ? this._pages[0] : null);
  }

  tap(at) {
    const { do: what, key } = at.dataset;
    if (what === "page") {
      history[this._wide ? "replaceState" : "pushState"](this._wide ? history.state : { flamekeeper: true }, "", `#${key}`);
      this.redraw();
      if (!this._wide) window.scrollTo(0, 0);
    } else if (what === "back") {
      if (history.state && history.state.flamekeeper) history.back();
      else { history.replaceState(history.state, "", location.pathname + location.search); this.redraw(); }
    } else super.tap(at);
  }

  menu(hass, now) {
    return `<nav aria-label="Settings">${this._config.groups.map((g) => `<section class="list"><h2>${escapeHtml(g.title)}</h2><ha-card>${g.pages.map((p) => {
      const named = p.title_entity && stateText(hass, p.title_entity);
      return `<button class="row" data-do="page" data-key="${p.key}" data-focus="page-${p.key}"${p === now ? ' aria-current="page"' : ""}><span class="tile" style="--tile:${p.tile}"><ha-icon icon="${p.icon}"></ha-icon></span>
        <span class="name">${escapeHtml(named && named !== "—" ? named : p.title)}</span>${this._wide ? "" : '<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>'}</button>`;
    }).join("")}</ha-card></section>`).join("")}</nav>`;
  }

  draw(hass) {
    const page = this.page();
    const body = page && `<main><div class="title">${this._wide ? "" : '<button data-do="back" aria-label="Back to Settings"><ha-icon icon="mdi:chevron-left"></ha-icon></button>'}<h1>${escapeHtml(page.title)}</h1></div>
      ${page.sections.map((s, i) => this.section(hass, s, `${page.key}-${i}`)).join("")}</main>`;
    if (this._wide) return `<div class="both">${this.menu(hass, page)}${body}</div>`;
    return body || `<div class="title"><h1>Settings</h1></div>${this.menu(hass, null)}`;
  }

  getCardSize() { return 12; }
}

if (typeof customElements !== "undefined") {
  customElements.define("flamekeeper-list-card", FlamekeeperListCard);
  customElements.define("flamekeeper-settings-card", FlamekeeperSettingsCard);
}
