// Three cards the dashboard draws itself: the heat exchanger's scale and the fuel tank's level, as
// the Flamekeeper app draws them (Home Assistant has no bar with zones or marks), and the last hours
// as a quiet strip and lines in place of Home Assistant's history chart. They are part of this one
// file, so there is nothing more to install. Plain elements and CSS, the theme's own colours for
// text and surfaces.

// The app's zone colours, for a light theme and a dark one.
const ZONES = [
  { key: "cold", name: "Cold", colours: ["#378cdf", "#3b8fe0"] },
  { key: "burning_cold", name: "Burning cold", colours: ["#a86400", "#f29e22"] },
  { key: "clean_burn", name: "Clean burn", colours: ["#4a9954", "#4fa45a"] },
  { key: "burn_off", name: "Burn-off", colours: ["#d44a0c", "#ff6a1c"] },
  { key: "throttling", name: "Throttling", colours: ["#bf2a22", "#d9453c"] },
  { key: "overheat", name: "Overheat", colours: ["#8a1a13", "#b0281f"] },
];
const FUEL = ["#ab830b", "#f2c230"];
const STOP = ["#bf2a22", "#d9453c"];
// Where the board has no setting in Home Assistant: the end of the cooldown, the throttle, the
// overheat stop and the hardware cut-off (the scale's end), in °C.
const COOLED = 70, THROTTLE = 245, OVERHEAT = 255, SCALE_END = 270;
// The clean burn shows green up to this at least, also with a lower "Carbon burns off above".
const CLEAN_TOP = 220;

const STYLE = `
  :host { display: block; height: 100%; }
  ha-card { height: 100%; box-sizing: border-box; padding: 12px 14px; display: flex; flex-direction: column;
    justify-content: center; gap: 8px; cursor: pointer; }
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
    background: var(--primary-text-color); border: 2px solid var(--card-background-color, #fff);
    transition: left 0.6s ease-in-out; }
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
  const tops = [flame, tracking ? buildsBelow ?? 135 : flame, tracking ? Math.max(burnsOff ?? 200, CLEAN_TOP) : THROTTLE, THROTTLE, OVERHEAT, SCALE_END]
    .map((c) => (below = Math.min(Math.max(c, below), SCALE_END)));
  const fraction = (c) => Math.min(1, Math.max(0, (c - COOLED) / (SCALE_END - COOLED)));
  const zoneAt = (c) => {
    const i = tops.findIndex((top) => c < top);
    return ZONES[i < 0 ? ZONES.length - 1 : i];
  };
  const ticks = tracking ? [COOLED, tops[0], tops[1], tops[2], SCALE_END] : [COOLED, tops[0], SCALE_END];
  return { tops, fraction, zoneAt, ticks };
}

// Node, where the tests run, has no elements.
const Base = typeof HTMLElement === "undefined" ? class {} : HTMLElement;

class FlamekeeperCard extends Base {
  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    this._config = config;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.addEventListener("click", () => this.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId: this._config.entity }, bubbles: true, composed: true,
      })));
    }
    const html = this.draw(hass, this._config);
    if (html !== this._html) {
      this._html = html;
      this.shadowRoot.innerHTML = `<style>${STYLE}</style>${html}`;
    }
  }

  getCardSize() { return 2; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
}

class FlamekeeperExchangerCard extends FlamekeeperCard {
  draw(hass, config) {
    const unit = unitOf(hass, config.entity) || "°C";
    const shown = number(hass, config.entity);
    const valueC = shown === null ? null : toC(shown, unit);
    const setting = (id) => {
      const value = number(hass, id);
      return value === null ? null : toC(value, unitOf(hass, id));
    };
    const tracking = !config.tracking || !hass.states[config.tracking] || hass.states[config.tracking].state !== "off";
    const zones = exchangerZones({
      flameOut: setting(config.flame_out), buildsBelow: setting(config.builds_below), burnsOff: setting(config.burns_off), tracking,
    });
    const zone = valueC === null ? null : zones.zoneAt(valueC);
    const tint = zone ? themed(hass, zone.colours) : "var(--disabled-text-color, #9e9e9e)";
    let from = COOLED;
    const bands = zones.tops.map((top, i) => {
      const width = 100 * (zones.fraction(top) - zones.fraction(from));
      from = top;
      return `<i style="width:${width}%;background:${themed(hass, ZONES[i].colours)}"></i>`;
    }).join("");
    const ticks = zones.ticks.map((c, i) => {
      const edge = i === 0 ? "first" : i === zones.ticks.length - 1 ? "last" : "";
      return `<span class="${edge}" style="left:${100 * zones.fraction(c)}%">${Math.round(fromC(c, unit))}</span>`;
    }).join("");
    const carbon = tracking ? number(hass, config.carbon) : null;
    let carbonLine = "";
    if (carbon !== null) {
      const percent = Math.min(100, Math.round(carbon));
      const burning = zone && zone.key === "burn_off" && percent > 0;
      const words = burning ? " · burning off" : percent >= 100 ? " · run hot to clear" : "";
      const loud = burning ? themed(hass, ZONES[3].colours) : percent >= 100 ? themed(hass, ZONES[1].colours) : "";
      carbonLine = `<div class="line${loud ? " loud" : ""}" style="--tint:${loud || "inherit"}">`
        + `<div class="mini"><i style="width:${percent}%"></i></div>Carbon buildup ${percent} %${words}</div>`;
    }
    return `<ha-card class="${valueC === null ? "off" : ""}" style="--tint:${tint}">
      <div class="head"><div class="icon"><ha-icon icon="mdi:thermometer"></ha-icon></div>
        <div class="names"><div class="name">${escapeHtml(config.name || "Heat exchanger")}</div><div class="sub">${zone ? zone.name : "No reading"}</div></div>
        <div class="value">${shown === null ? "—" : `${Math.round(shown)} ${unit}`}</div></div>
      <div class="scale"><div class="bar">${bands}</div>${valueC === null ? "" : `<div class="marker" style="left:max(4px, ${100 * zones.fraction(valueC)}%)"></div>`}</div>
      <div class="ticks">${ticks}</div>${carbonLine}</ha-card>`;
  }
}

class FlamekeeperFuelCard extends FlamekeeperCard {
  draw(hass, config) {
    const percent = number(hass, config.entity);
    const tank = number(hass, config.tank_size);
    const low = number(hass, config.low);
    const stop = number(hass, config.stop);
    const run = number(hass, config.this_run);
    const volume = unitOf(hass, config.tank_size) || "L";
    const amount = (value) => `${value.toFixed(value < 1 ? 2 : 1)} ${volume}`;
    // While something burns: what is left, the rate and how long it lasts. Otherwise what is left
    // of the tank, and the last run's fuel.
    const rate = number(hass, config.rate);
    const left = percent !== null && tank ? (tank * percent) / 100 : null;  // none while the tank size is 0
    const range = left === null ? "" : fuelRangeText(left, rate);
    const parts = [];
    if (range) parts.push(`${amount(left)} left`, `${amount(rate)}/h`, range);
    else {
      if (tank === 0) parts.push("Set the tank size in Settings to see the fuel level");
      if (left !== null) parts.push(`${amount(left)} left of ${amount(tank)}`);
      if (run !== null && run > 0) parts.push(`${amount(run)} this run`);
    }
    const level = percent === null ? 0 : Math.min(100, Math.max(0, percent));
    const lowNow = percent !== null && low !== null && low > 0 && percent <= low;
    const mark = (at, colour) => (at ? `<div class="mark" style="left:max(2px, ${Math.min(100, at)}%);background:${colour}"></div>` : "");
    const fuel = themed(hass, FUEL);
    return `<ha-card class="${percent === null ? "off" : ""}" style="--tint:${fuel}">
      <div class="head"><div class="icon"><ha-icon icon="mdi:gas-station"></ha-icon></div>
        <div class="names"><div class="name">${escapeHtml(config.name || "Fuel")}</div>${lowNow ? '<div class="sub">Low</div>' : ""}</div>
        <div class="value">${percent === null ? "—" : `${Math.round(percent)} % left`}</div></div>
      <div class="scale"><div class="bar"><i style="width:${level}%;background:${fuel}"></i></div>${tank === 0 ? "" : mark(low, "var(--secondary-text-color)") + mark(stop, themed(hass, STOP))}</div>
      ${parts.length ? `<div class="line">${parts.join(" · ")}</div>` : ""}</ha-card>`;
  }
}

// What the heater was doing, as a colour: a zone's, or the theme's grey for off.
const STATE_TONES = {
  Starting: "burning_cold", Heating: "burn_off", "Fan only": "cold", Stopping: "clean_burn", "Cooling down": "clean_burn",
  Priming: "burning_cold", "Updating firmware": "throttling", Paused: "cold",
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
 * The last hours: a strip of what the heater was doing, and under it each reading as a line on its
 * own scale. Home Assistant's history, asked for when the card appears and every five minutes.
 */
class FlamekeeperHistoryCard extends FlamekeeperCard {
  setConfig(config) {
    if (!config.series || !config.series.length) throw new Error("series is required");
    this._config = { hours: 12, ...config, entity: config.series[0].entity };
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
      this._history = await hass.callWS({
        type: "history/history_during_period", start_time: new Date(from).toISOString(), end_time: new Date(to).toISOString(),
        entity_ids: ids, minimal_response: true, no_attributes: true,
      });
      this._window = [from, to];
      this._failed = false;
    } catch (error) {
      this._history = null;
      this._failed = true;
    }
    super.hass = this._hass;
  }

  draw(hass, config) {
    if (!this._history || !this._window) {
      const words = this._failed ? "Home Assistant gave no history. It is asked again in five minutes." : `Reading the last ${config.hours} hours…`;
      return `<ha-card class="off"><div class="line">${words}</div></ha-card>`;
    }
    const [from, to] = this._window;
    const rows = (id) => (this._history[id] || []).map((r) => [Math.max(from, r.lu * 1000), r.s]);
    // The strip, and the states seen in it.
    const states = rows(config.state).filter(([, s]) => s !== "unavailable" && s !== "unknown")
      .filter(([, s], i, all) => i === 0 || all[i - 1][1] !== s);  // one piece per stretch, no seams
    const colour = (s) => (STATE_TONES[s] ? tone(hass, STATE_TONES[s]) : "transparent");
    let strip = "", legend = "";
    states.forEach(([time, s], i) => {
      const end = i + 1 < states.length ? states[i + 1][0] : to;
      strip += `<i style="width:${(100 * (end - time)) / (to - from)}%;background:${colour(s)}" title="${escapeHtml(s)}"></i>`;
    });
    if (states.length) {
      const lead = (100 * (states[0][0] - from)) / (to - from);
      strip = `<i style="width:${lead}%"></i>${strip}`;
      legend = [...new Set(states.map(([, s]) => s))].filter((s) => STATE_TONES[s])
        .map((s) => `<span><i style="background:${colour(s)}"></i>${escapeHtml(s)}</span>`).join("");
    }
    const series = config.series.map((one) => {
      const points = rows(one.entity).map(([time, s]) => [time, Number(s)]).filter(([, v]) => Number.isFinite(v));
      const { line, area, low, high } = plotPath(points, from, to);
      const unit = unitOf(hass, one.entity);
      const now = number(hass, one.entity);
      const label = (value) => (Math.abs(value) >= 100 ? Math.round(value) : Math.round(value * 10) / 10);
      return `<div class="series"><span>${escapeHtml(one.name || "")}</span><b>${now === null ? "—" : `${label(now)} ${unit}`}</b></div>
        <div class="plot" style="--tint:${tone(hass, one.tone)}"><svg viewBox="0 0 1000 100" preserveAspectRatio="none">
          <path class="area" d="${area}"/><path d="${line}"/></svg>
          ${low === null ? "" : `<span class="max">${label(high)}</span><span class="min">${label(low)}</span>`}</div>`;
    }).join("");
    const clock = (time) => new Date(time).toLocaleTimeString(hass.locale && hass.locale.language, { hour: "numeric", minute: "2-digit" });
    const times = [0, 1, 2, 3].map((i) => `<span>${clock(from + ((to - from) * i) / 4)}</span>`).join("") + "<span>now</span>";
    return `<ha-card>${states.length ? `<div class="strip">${strip}</div><div class="legend">${legend}</div>` : ""}
      ${series}<div class="times">${times}</div></ha-card>`;
  }
}

if (typeof customElements !== "undefined") {
  customElements.define("flamekeeper-history-card", FlamekeeperHistoryCard);
  customElements.define("flamekeeper-exchanger-card", FlamekeeperExchangerCard);
  customElements.define("flamekeeper-fuel-card", FlamekeeperFuelCard);
}
