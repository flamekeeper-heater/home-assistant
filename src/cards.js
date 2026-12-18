// Three cards the dashboard draws itself: the heat exchanger's scale and the fuel tank's level, as
// the Flamekeeper app draws them (Home Assistant has no bar with zones or marks), and the last hours
// as a quiet strip and lines in place of Home Assistant's history chart. They are part of this one
// file, so there is nothing more to install. Plain elements and CSS, the theme's own colours for
// text and surfaces. Each card works out a model from the states (exported, for the tests), then
// draws it, and draws again only when one of its own entities, the theme or the locale changes.

// The app's zone colours, for a light theme and a dark one.
const ZONES = [
  { key: "cold", name: "Cold", colours: ["#378cdf", "#3b8fe0"] },
  { key: "burning_cold", name: "Burning cold", colours: ["#a86400", "#f29e22"] },
  { key: "clean_burn", name: "Clean burn", colours: ["#4a9954", "#4fa45a"] },
  { key: "burn_off", name: "Burn-off", colours: ["#d44a0c", "#ff6a1c"] },
  { key: "turning_down", name: "Turning down", colours: ["#bf2a22", "#d9453c"] },
  { key: "overheat", name: "Overheat", colours: ["#8a1a13", "#b0281f"] },
];
const FUEL = ["#ab830b", "#f2c230"];
const STOP = ["#bf2a22", "#d9453c"];
// The safety chip's own settings, at their defaults: Home Assistant has no entity for them. Cooldown
// to (parameter 0x41, 50 °C) is the scale's start, Overheat derate (0x50, 245 °C) where the fuel is
// turned down, Overheat stop (0x51, 255 °C) where the heater stops. The scale ends at the board's
// hardware overheat cut-out, about 270 °C.
const COOLED = 50, DERATE = 245, OVERHEAT = 255, SCALE_END = 270;
// The clean burn shows green up to this at least, also with a lower "Carbon burns off above".
const CLEAN_TOP = 220;
// An inner tick nearer than this share of the bar to its neighbour is left out, so no two overlap.
const TICK_GAP = 0.08;

const STYLE = `
  :host { display: block; height: 100%; }
  ha-card { height: 100%; box-sizing: border-box; padding: 12px 14px; display: flex; flex-direction: column;
    justify-content: center; gap: 8px; cursor: pointer; }
  ha-card:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -2px; }
  .head { display: flex; align-items: center; gap: 10px; }
  .icon { flex: none; width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center;
    background: color-mix(in srgb, var(--tint) 20%, transparent); color: var(--tint); --mdc-icon-size: 20px; }
  .names { flex: 1; min-width: 0; }
  .name { font-weight: 500; font-size: 14px; line-height: 20px; color: var(--primary-text-color); }
  .sub { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
  .value { font-size: 20px; font-weight: 500; font-variant-numeric: tabular-nums; color: var(--primary-text-color);
    white-space: nowrap; }
  .scale { position: relative; height: 20px; }
  .bar { position: absolute; left: 0; right: 0; top: 6px; height: 8px; border-radius: 4px; overflow: hidden;
    display: flex; background: var(--divider-color, #e0e0e0); }
  .bar i { display: block; height: 100%; }
  .marker { position: absolute; top: 0; width: 4px; height: 16px; margin-left: -4px; border-radius: 2px;
    background: var(--primary-text-color); border: 2px solid var(--card-background-color, #fff); }
  .mark { position: absolute; top: 2px; width: 2px; height: 16px; margin-left: -2px; border-radius: 1px;
    background: var(--secondary-text-color); border: 1px solid var(--card-background-color, #fff); }
  .ticks { position: relative; height: 14px; font-size: 11px; line-height: 14px; font-weight: 500;
    font-variant-numeric: tabular-nums; color: var(--secondary-text-color); }
  .ticks span { position: absolute; top: 0; transform: translateX(-50%); }
  .ticks span.first { transform: none; }
  .ticks span.last { transform: translateX(-100%); }
  .line { display: flex; align-items: center; gap: 8px; font-size: 12px; line-height: 16px;
    font-variant-numeric: tabular-nums; color: var(--secondary-text-color); }
  .line.loud { font-weight: 600; color: var(--tint); }
  .mini { flex: none; width: 36px; height: 6px; border-radius: 3px; overflow: hidden; background: var(--divider-color, #e0e0e0); }
  .mini i { display: block; height: 100%; background: currentColor; }
  .off { opacity: 0.6; }
  .strip { display: flex; height: 8px; border-radius: 4px; overflow: hidden; background: var(--divider-color, #e0e0e0); }
  .strip i { display: block; height: 100%; }
  .legend { display: flex; flex-wrap: wrap; gap: 2px 12px; font-size: 11px; line-height: 14px; color: var(--secondary-text-color); }
  .legend i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 5px; }
  .series { display: flex; align-items: baseline; justify-content: space-between; margin-top: 4px; font-size: 12px;
    line-height: 16px; color: var(--secondary-text-color); }
  .series b { font-size: 14px; font-weight: 500; font-variant-numeric: tabular-nums; color: var(--primary-text-color); }
  .plot { position: relative; height: 56px; }
  .plot svg { position: absolute; left: 0; top: 0; width: calc(100% - 40px); height: 100%; overflow: visible; }
  .plot path { fill: none; stroke: var(--tint); stroke-width: 1.5; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .plot path.area { stroke: none; fill: color-mix(in srgb, var(--tint) 14%, transparent); }
  .plot span { position: absolute; right: 0; font-size: 10px; line-height: 12px; font-variant-numeric: tabular-nums;
    color: var(--secondary-text-color); }
  .plot span.max { top: 0; } .plot span.min { bottom: 0; }
  .times { display: flex; justify-content: space-between; margin-right: 40px; font-size: 10px; line-height: 12px;
    font-variant-numeric: tabular-nums; color: var(--secondary-text-color); }
`;

const number = (hass, id) => {
  const state = id && hass.states[id];
  const value = state ? Number(state.state) : NaN;
  return Number.isFinite(value) ? value : null;
};
const unitOf = (hass, id) => (id && hass.states[id] && hass.states[id].attributes.unit_of_measurement) || "";
const toC = (value, unit) => (unit === "°F" ? ((value - 32) * 5) / 9 : value);
const fromC = (value, unit) => (unit === "°F" ? (value * 9) / 5 + 32 : value);
/** The colour of a pair for Home Assistant's theme now. */
const themed = (hass, pair) => pair[hass.themes && hass.themes.darkMode ? 1 : 0];
const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// The user's number and time format from the profile, as Home Assistant's own cards use them.
const NUMBER_LOCALES = { comma_decimal: "en-US", decimal_comma: "de", space_comma: "fr" };
/** A figure with `digits` decimals in the user's number format. */
export function formatNumber(hass, value, digits = 0) {
  const locale = hass.locale || {};
  const language = locale.number_format === "system" ? undefined : NUMBER_LOCALES[locale.number_format] || locale.language;
  return new Intl.NumberFormat(language, {
    minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: locale.number_format !== "none",
  }).format(value);
}
/** A time of day in the user's 12 or 24 hour format. */
export function formatTime(hass, time) {
  const locale = hass.locale || {};
  const options = { hour: "numeric", minute: "2-digit" };
  if (locale.time_format === "12" || locale.time_format === "24") options.hour12 = locale.time_format === "12";
  return new Date(time).toLocaleTimeString(locale.time_format === "system" ? undefined : locale.language, options);
}

// Volumes in litres, and the time of a flow rate in hours: the units Home Assistant may show the
// fuel sensors in.
const LITRES = { L: 1, mL: 0.001, gal: 3.785411784, "fl. oz.": 0.0295735295625, "m³": 1000, "ft³": 28.316846592 };
const PER_HOUR = { h: 1, min: 60, s: 3600, d: 1 / 24 };
/** A volume (L, gal ...) in litres, or a flow (L/h, gal/min ...) in litres an hour; null for an unknown unit. */
export function litres(value, unit) {
  const [volume, time] = (unit || "L").split("/");
  const factor = LITRES[volume] * (time ? PER_HOUR[time] : 1);
  return Number.isFinite(factor) ? value * factor : null;
}

/**
 * How long the fuel lasts at this rate, as the app says it: "45 min at this rate", "3 h 20 min at
 * this rate" (to 10 min), "14 h at this rate" (whole hours from 10 h). Empty when nothing burns or
 * either number is unknown.
 */
export function fuelRangeText(left, perHour) {
  if (!(left >= 0) || !(perHour > 0)) return "";
  const exact = Math.round((left / perHour) * 60);
  const minutes = exact < 60 ? exact : exact < 600 ? Math.round(exact / 10) * 10 : Math.round(exact / 60) * 60;
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return `${h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`} at this rate`;
}

/** The zones' tops in °C from the board's settings, each at or above the one before it. */
export function exchangerZones({ flameOut, buildsBelow, burnsOff, tracking }) {
  const flame = flameOut || 100;
  let below = COOLED;
  const tops = [flame, tracking ? buildsBelow ?? 135 : flame, tracking ? Math.max(burnsOff ?? 200, CLEAN_TOP) : DERATE, DERATE, OVERHEAT, SCALE_END]
    .map((c) => (below = Math.min(Math.max(c, below), SCALE_END)));
  const fraction = (c) => Math.min(1, Math.max(0, (c - COOLED) / (SCALE_END - COOLED)));
  const zoneAt = (c) => {
    const i = tops.findIndex((top) => c < top);
    return ZONES[i < 0 ? ZONES.length - 1 : i];
  };
  const ticks = tracking ? [COOLED, tops[0], tops[1], tops[2], SCALE_END] : [COOLED, tops[0], SCALE_END];
  return { tops, fraction, zoneAt, ticks };
}

/** Ticks [{at: 0-1, ...}]: the ends always, an inner one only with room to the one kept before it and to the end. */
export function spacedTicks(ticks) {
  const last = ticks[ticks.length - 1];
  const kept = [ticks[0]];
  for (const tick of ticks.slice(1, -1)) {
    if (tick.at - kept[kept.length - 1].at >= TICK_GAP && last.at - tick.at >= TICK_GAP) kept.push(tick);
  }
  return [...kept, last];
}

/** What the heat exchanger card shows, from the states. */
export function exchangerModel(hass, config) {
  const unit = unitOf(hass, config.entity) || "°C";
  const shown = number(hass, config.entity);
  const valueC = shown === null ? null : toC(shown, unit);
  const setting = (id) => {
    const value = number(hass, id);
    return value === null ? null : toC(value, unitOf(hass, id));
  };
  const tracking = !config.tracking || !hass.states[config.tracking] || hass.states[config.tracking].state !== "off";
  const burnsOffC = setting(config.burns_off);
  const zones = exchangerZones({ flameOut: setting(config.flame_out), buildsBelow: setting(config.builds_below), burnsOff: burnsOffC, tracking });
  const zone = valueC === null ? null : zones.zoneAt(valueC);
  let from = COOLED;
  const bands = zones.tops.map((top, i) => {
    const width = 100 * (zones.fraction(top) - zones.fraction(from));
    from = top;
    return { width, colour: themed(hass, ZONES[i].colours) };
  });
  const ticks = spacedTicks(zones.ticks.map((c) => ({ at: zones.fraction(c), text: formatNumber(hass, fromC(c, unit)) })));
  const value = shown === null ? "—" : `${formatNumber(hass, shown)} ${unit}`;
  const name = config.name || "Heat exchanger";
  const model = {
    name, value, state: zone ? zone.name : "No reading", bands, ticks,
    tint: zone ? themed(hass, zone.colours) : "var(--disabled-text-color, #9e9e9e)",
    marker: valueC === null ? null : 100 * zones.fraction(valueC), carbon: null,
  };
  const carbon = tracking ? number(hass, config.carbon) : null;
  if (carbon !== null) {
    const percent = Math.min(100, Math.round(carbon));
    // As the board counts it: above its "Carbon burns off above" with buildup left to clear.
    const burning = valueC !== null && burnsOffC !== null && valueC > burnsOffC && percent > 0;
    model.carbon = {
      percent,
      words: burning ? "burning off" : percent >= 100 ? "run hot to clear" : "",
      tint: burning ? themed(hass, ZONES[3].colours) : percent >= 100 ? themed(hass, ZONES[1].colours) : "",
    };
  }
  model.label = `${name}: ${value}, ${model.state}.`
    + (model.carbon ? ` Carbon buildup ${model.carbon.percent} %${model.carbon.words ? `, ${model.carbon.words}` : ""}.` : "");
  return model;
}

/** What the fuel card shows, from the states. Every amount is in the tank size's unit. */
export function fuelModel(hass, config) {
  const percent = number(hass, config.entity);
  const tank = number(hass, config.tank_size);
  const low = number(hass, config.low);
  const stop = number(hass, config.stop);
  const volume = unitOf(hass, config.tank_size) || "L";
  const inTank = (id, unit) => {
    const value = number(hass, id);
    const inLitres = value === null ? null : litres(value, unitOf(hass, id) || unit);
    return inLitres === null ? null : inLitres / (LITRES[volume] || 1);
  };
  const run = inTank(config.this_run, "L");
  const rate = inTank(config.rate, "L/h");
  const amount = (value) => `${formatNumber(hass, value, value < 1 ? 2 : 1)} ${volume}`;
  // While something burns: what is left, the rate and how long it lasts. Otherwise what is left
  // of the tank, and the last run's fuel.
  const left = percent !== null && tank ? (tank * percent) / 100 : null;  // none while the tank size is 0
  const range = left === null ? "" : fuelRangeText(left, rate);
  const parts = [];
  if (range) parts.push(`${amount(left)} left`, `${amount(rate)}/h`, range);
  else {
    if (tank === 0) parts.push("Set the tank size in Settings to see the fuel level");
    if (left !== null) parts.push(`${amount(left)} left of ${amount(tank)}`);
    if (run !== null && run > 0) parts.push(`${amount(run)} this run`);
  }
  const name = config.name || "Fuel";
  const value = percent === null ? "—" : `${formatNumber(hass, percent)} % left`;
  const lowNow = percent !== null && low !== null && low > 0 && percent <= low;
  const marks = tank === 0 ? [] : [[low, "var(--secondary-text-color)"], [stop, themed(hass, STOP)]]
    .filter(([at]) => at).map(([at, colour]) => ({ at: Math.min(100, at), colour }));
  return {
    name, value, low: lowNow, level: percent === null ? null : Math.min(100, Math.max(0, percent)), marks, line: parts.join(" · "),
    tint: themed(hass, FUEL), label: `${name}: ${value}${lowNow ? ", low" : ""}.${parts.length ? ` ${parts.join(", ")}.` : ""}`,
  };
}

// What the heater was doing, as a colour: a zone's, or the theme's grey for off.
const STATE_TONES = {
  Starting: "burning_cold", Heating: "burn_off", "Fan only": "cold", Stopping: "clean_burn", "Cooling down": "clean_burn",
  Priming: "burning_cold", "Check up": "cold", "Updating safety chip": "turning_down", Paused: "cold",
};
const tone = (hass, key) => themed(hass, (ZONES.find((z) => z.key === key) || ZONES[0]).colours);

/** A line and the area under it for readings [[time, value], ...] in a 1000 x 100 box; the scale's ends. */
export function plotPath(points, from, to) {
  if (!points.length) return { line: "", area: "", low: null, high: null };
  const values = points.map((p) => p[1]);
  const low = Math.min(...values), high = Math.max(...values);
  const span = high - low || 1;
  const x = (time) => (1000 * (Math.min(Math.max(time, from), to) - from)) / (to - from);
  const y = (value) => 96 - (92 * (value - low)) / span;
  const xy = points.map(([time, value]) => `${x(time).toFixed(1)} ${y(value).toFixed(1)}`);
  xy.push(`1000 ${y(values[values.length - 1]).toFixed(1)}`);  // held to now
  const line = `M${xy.join("L")}`;
  return { line, area: `${line}L1000 100L${x(points[0][0]).toFixed(1)} 100Z`, low, high };
}

/**
 * The history card's strip and lines from Home Assistant's answer: worked out once per answer.
 * states: [{state, from, to}] one per stretch; series: each config series with its plotPath.
 */
export function historyModel(history, [from, to], config) {
  const rows = (id) => (history[id] || []).map((r) => [Math.max(from, r.lu * 1000), r.s]);
  const seen = rows(config.state).filter(([, s]) => s !== "unavailable" && s !== "unknown")
    .filter(([, s], i, all) => i === 0 || all[i - 1][1] !== s);  // one piece per stretch, no seams
  const states = seen.map(([time, state], i) => ({ state, from: time, to: i + 1 < seen.length ? seen[i + 1][0] : to }));
  const series = config.series.map((one) => ({
    ...one,
    ...plotPath(rows(one.entity).map(([time, s]) => [time, Number(s)]).filter(([, v]) => Number.isFinite(v)), from, to),
  }));
  return { from, to, states, series };
}

// Node, where the tests run, has no elements.
const Base = typeof HTMLElement === "undefined" ? class {} : HTMLElement;

class FlamekeeperCard extends Base {
  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    this._config = config;
    this._seen = null;
  }

  /** The entities whose states the card shows. */
  watched(config) {
    return [config.entity];
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      const open = () => this.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId: this._config.entity }, bubbles: true, composed: true,
      }));
      this.addEventListener("click", open);
      this.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        open();
      });
    }
    // Home Assistant sets hass on every change of any entity: draw only on a change of this card's.
    const seen = [hass.themes && hass.themes.darkMode, hass.locale, ...this.watched(this._config).map((id) => id && hass.states[id])];
    if (this._seen && seen.every((s, i) => s === this._seen[i])) return;
    this._seen = seen;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>${this.draw(hass, this._config)}`;
  }

  getCardSize() { return 2; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
}

/** The card's frame: a button that opens the entity, named for a screen reader. */
const frame = (model, body, off) => `<ha-card role="button" tabindex="0" aria-label="${escapeHtml(model.label)}"
  class="${off ? "off" : ""}" style="--tint:${model.tint}">${body}</ha-card>`;

class FlamekeeperExchangerCard extends FlamekeeperCard {
  watched(config) {
    return [config.entity, config.carbon, config.flame_out, config.builds_below, config.burns_off, config.tracking];
  }

  draw(hass, config) {
    const m = exchangerModel(hass, config);
    const bands = m.bands.map((b) => `<i style="width:${b.width}%;background:${b.colour}"></i>`).join("");
    const ticks = m.ticks.map((t, i) => {
      const edge = i === 0 ? "first" : i === m.ticks.length - 1 ? "last" : "";
      return `<span class="${edge}" style="left:${100 * t.at}%">${t.text}</span>`;
    }).join("");
    const carbon = !m.carbon ? "" : `<div class="line${m.carbon.tint ? " loud" : ""}" style="--tint:${m.carbon.tint || "inherit"}">`
      + `<div class="mini"><i style="width:${m.carbon.percent}%"></i></div>Carbon buildup ${m.carbon.percent} %${m.carbon.words ? ` · ${m.carbon.words}` : ""}</div>`;
    return frame(m, `<div class="head" aria-hidden="true"><div class="icon"><ha-icon icon="mdi:thermometer"></ha-icon></div>
        <div class="names"><div class="name">${escapeHtml(m.name)}</div><div class="sub">${m.state}</div></div>
        <div class="value">${m.value}</div></div>
      <div class="scale" aria-hidden="true"><div class="bar">${bands}</div>${m.marker === null ? "" : `<div class="marker" style="left:max(4px, ${m.marker}%)"></div>`}</div>
      <div class="ticks" aria-hidden="true">${ticks}</div>${carbon}`, m.marker === null);
  }
}

class FlamekeeperFuelCard extends FlamekeeperCard {
  watched(config) {
    return [config.entity, config.tank_size, config.low, config.stop, config.this_run, config.rate];
  }

  draw(hass, config) {
    const m = fuelModel(hass, config);
    const marks = m.marks.map((k) => `<div class="mark" style="left:max(2px, ${k.at}%);background:${k.colour}"></div>`).join("");
    return frame(m, `<div class="head" aria-hidden="true"><div class="icon"><ha-icon icon="mdi:gas-station"></ha-icon></div>
        <div class="names"><div class="name">${escapeHtml(m.name)}</div>${m.low ? '<div class="sub">Low</div>' : ""}</div>
        <div class="value">${m.value}</div></div>
      <div class="scale" aria-hidden="true"><div class="bar"><i style="width:${m.level ?? 0}%;background:${m.tint}"></i></div>${marks}</div>
      ${m.line ? `<div class="line" aria-hidden="true">${escapeHtml(m.line)}</div>` : ""}`, m.level === null);
  }
}

/**
 * The last hours: a strip of what the heater was doing, and under it each reading as a line on its
 * own scale. Home Assistant's history, asked for when the card appears and every five minutes.
 */
class FlamekeeperHistoryCard extends FlamekeeperCard {
  setConfig(config) {
    if (!config.series || !config.series.length) throw new Error("series is required");
    this._config = { hours: 12, ...config, entity: config.series[0].entity };
    this._seen = null;
  }

  watched(config) {
    return config.series.map((s) => s.entity);
  }

  set hass(hass) {
    if (!this._asked || Date.now() - this._asked > 300000) this._load(hass);
    super.hass = hass;
  }

  async _load(hass) {
    this._asked = Date.now();
    const to = Date.now(), from = to - this._config.hours * 3600000;
    const ids = [this._config.state, ...this._config.series.map((s) => s.entity)].filter(Boolean);
    try {
      const history = await hass.callWS({
        type: "history/history_during_period", start_time: new Date(from).toISOString(), end_time: new Date(to).toISOString(),
        entity_ids: ids, minimal_response: true, no_attributes: true,
      });
      this._model = historyModel(history, [from, to], this._config);
      this._failed = false;
    } catch (error) {
      this._model = null;
      this._failed = true;
    }
    this._seen = null;
    super.hass = this._hass;
  }

  draw(hass, config) {
    if (!this._model) {
      const words = this._failed ? "Home Assistant gave no history. It is asked again in five minutes." : `Reading the last ${config.hours} hours…`;
      return `<ha-card class="off"><div class="line">${words}</div></ha-card>`;
    }
    const { from, to, states, series } = this._model;
    const colour = (s) => (STATE_TONES[s] ? tone(hass, STATE_TONES[s]) : "transparent");
    const width = (a, b) => (100 * (b - a)) / (to - from);
    let strip = "", legend = "";
    if (states.length) {
      strip = `<i style="width:${width(from, states[0].from)}%"></i>`
        + states.map((s) => `<i style="width:${width(s.from, s.to)}%;background:${colour(s.state)}" title="${escapeHtml(s.state)}"></i>`).join("");
      legend = [...new Set(states.map((s) => s.state))].filter((s) => STATE_TONES[s])
        .map((s) => `<span><i style="background:${colour(s)}"></i>${escapeHtml(s)}</span>`).join("");
    }
    const said = states.map((s) => `${s.state} from ${formatTime(hass, s.from)}`).join(", ");
    const label = (value) => formatNumber(hass, value, Math.abs(value) >= 100 ? 0 : 1);
    const lines = series.map((one) => {
      const unit = unitOf(hass, one.entity);
      const now = number(hass, one.entity);
      return `<div class="series"><span>${escapeHtml(one.name || "")}</span><b>${now === null ? "—" : `${label(now)} ${unit}`}</b></div>
        <div class="plot" style="--tint:${tone(hass, one.tone)}" aria-hidden="true"><svg viewBox="0 0 1000 100" preserveAspectRatio="none">
          <path class="area" d="${one.area}"/><path d="${one.line}"/></svg>
          ${one.low === null ? "" : `<span class="max">${label(one.high)}</span><span class="min">${label(one.low)}</span>`}</div>`;
    }).join("");
    const times = [0, 1, 2, 3].map((i) => `<span>${formatTime(hass, from + ((to - from) * i) / 4)}</span>`).join("") + "<span>now</span>";
    const head = states.length
      ? `<div class="strip" role="img" aria-label="${escapeHtml(`The last ${config.hours} hours: ${said}.`)}">${strip}</div>`
        + `<div class="legend" aria-hidden="true">${legend}</div>`
      : "";
    return `<ha-card role="button" tabindex="0">${head}${lines}<div class="times" aria-hidden="true">${times}</div></ha-card>`;
  }
}

if (typeof customElements !== "undefined") {
  customElements.define("flamekeeper-history-card", FlamekeeperHistoryCard);
  customElements.define("flamekeeper-exchanger-card", FlamekeeperExchangerCard);
  customElements.define("flamekeeper-fuel-card", FlamekeeperFuelCard);
}
