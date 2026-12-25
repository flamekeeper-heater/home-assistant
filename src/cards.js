// The dashboard's own cards: the readings, drawn as the board's web page draws them (a round card with
// an icon, a name and a figure, and a bar with its marks), the notices and the last hours. The dial is
// in dial.js, the lists of settings in settings.js. They are part of this one file, so there is nothing
// more to install. Plain elements and CSS, the theme's own colours for text and surfaces. Each card
// works out a model from the states (exported, for the tests), then draws it, and draws again only when
// one of its own entities, the theme or the locale changes.

// The app's zone colours, for a light theme and a dark one.
const ZONES = [
  { key: "cold", name: "Cold", colours: ["#378cdf", "#3b8fe0"] },
  { key: "burning_cold", name: "Burning cold", colours: ["#a86400", "#f29e22"] },
  { key: "clean_burn", name: "Clean burn", colours: ["#4a9954", "#4fa45a"] },
  { key: "burn_off", name: "Burn-off", colours: ["#d44a0c", "#ff6a1c"] },
  { key: "derating", name: "Derating", colours: ["#bf2a22", "#d9453c"] },
  { key: "overheat", name: "Overheat", colours: ["#8a1a13", "#b0281f"] },
];
const FUEL = ["#ab830b", "#f2c230"];
const STOP = ["#bf2a22", "#d9453c"];
// The safety chip's own settings, at their defaults: Home Assistant has no entity for them. Cooldown
// to (parameter 0x41, 50 °C) is the scale's start, Overheat derate (0x50, 235 °C) where the fuel is
// turned down, Overheat stop (0x51, 250 °C) where the heater stops. The scale ends at the board's
// hardware overheat cut-out, about 270 °C.
const COOLED = 50, DERATE = 235, OVERHEAT = 250, SCALE_END = 270;
// The top of the cold zone: under it the heater does not burn well.
const COLD_TOP = 100;
// The clean burn shows green up to this at least, also with a lower "Carbon burns off above".
const CLEAN_TOP = 220;
// An inner tick nearer than this share of the bar to its neighbour is left out, so no two overlap.
const TICK_GAP = 0.08;

// The web page's colours: `--t-<name>` for a shape, `--i-<name>` for words in it.
const TONES = `
  :host { --t-off: #8e8881; --t-starting: #b47e12; --t-heating: #de650f; --t-fan: #2b92bf; --t-cooling: #7a6ee0; --t-priming: #8c6d4a; --t-fault: #c0161f;
    --i-off: #625e58; --i-starting: #7d570c; --i-heating: #9c4105; --i-fan: #1e6584; --i-cooling: #584cbc; --i-priming: #6b5136; --i-fault: #a9131b;
    --t-fuel: #ab830b; --t-glow: #b23f78; --t-green: #4a9954; --t-amber: #a86400; --t-red: #bf2a22; --t-grey: #6b6863; --t-orange: #b8600a; --t-minimum: #8e8e93; --t-room: #378cdf;
    --live: #17692f; --on: #fff; --caution: #855400; --caution-wash: rgba(255,176,0,.16); --fault-wash: rgba(200,22,31,.07);
    --track: rgba(120,110,100,.16); --hair: var(--divider-color, rgba(0,0,0,.12)); }
  :host(.dark) { --t-off: #9a958e; --t-starting: #e8a317; --t-heating: #f0731a; --t-fan: #2f9fd0; --t-priming: #b08a5e; --t-fault: #ff7067;
    --i-off: #aaa59d; --i-starting: #f2b84a; --i-heating: #ffa348; --i-fan: #5cb6e0; --i-cooling: #9d95e8; --i-priming: #c9a27a; --i-fault: #ff7067;
    --t-fuel: #f2c230; --t-glow: #e07aa8; --t-green: #4fa45a; --t-amber: #f29e22; --t-red: #e5564e; --t-grey: #a5a19b; --t-orange: #f0952a; --t-room: #3b8fe0;
    --live: #4fa45a; --on: #1b1a18; --caution: #ffc857; --caution-wash: rgba(255,180,20,.13); --fault-wash: rgba(255,80,70,.14);
    --track: rgba(255,244,230,.12); }`;

const STYLE = `${TONES}
  :host { display: block; }
  * { box-sizing: border-box; }
  /* Without Home Assistant's own transition: it would run at each drawing. */
  ha-card { transition: none; padding: 12px 14px 14px; border-radius: 26px; color: var(--primary-text-color); font-variant-numeric: tabular-nums; }
  ha-card[role=button] { cursor: pointer; }
  :focus-visible { outline: 3px solid var(--primary-color); outline-offset: 2px; }
  button { font: inherit; color: inherit; cursor: pointer; touch-action: manipulation; }
  button:disabled { cursor: default; opacity: .45; }
  .head { display: flex; align-items: center; gap: 10px; min-height: 34px; font-size: 16px; line-height: 22px; font-weight: 600; }
  .icon { flex: none; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center;
    background: color-mix(in srgb, var(--tint) 15%, transparent); color: var(--tint); --mdc-icon-size: 20px; }
  .name { flex: 1; min-width: 0; }
  .value { white-space: nowrap; }
  .sub { font-size: 13px; line-height: 18px; color: var(--secondary-text-color); }
  .scale { position: relative; height: 8px; margin: 14px 0 10px; }
  .bar { position: absolute; inset: 0; border-radius: 4px; overflow: hidden; display: flex; background: var(--track); }
  .bar i { display: block; height: 100%; }
  .marker, .mark { position: absolute; top: -4px; height: 16px; width: 4px; margin-left: -2px; border-radius: 2px;
    background: var(--primary-text-color); box-shadow: 0 0 0 2px var(--ha-card-background, var(--card-background-color, #fff)); }
  .mark { width: 2px; margin-left: -1px; }
  .ticks { position: relative; height: 15px; margin-bottom: 4px; font-size: 11px; line-height: 15px; font-weight: 500; color: var(--secondary-text-color); }
  .ticks span { position: absolute; top: 0; transform: translateX(-50%); white-space: nowrap; }
  .ticks span.first { transform: none; }
  .ticks span.last { transform: translateX(-100%); }
  .loud { font-weight: 600; color: var(--tint); }
  .foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .pill { flex: none; border: 0; border-radius: 999px; min-height: 36px; padding: 6px 16px; font-size: 14px; font-weight: 600;
    background: var(--track); }
  .fill { display: flex; height: 100%; border-radius: 4px; overflow: hidden; }
  .why { font-size: 14px; color: var(--primary-text-color); }
  .foot.sub span:last-child:not(:first-child) { flex: none; }
  .made { display: flex; flex-wrap: wrap; gap: 0 12px; min-height: 18px; margin-top: 4px; }
  .made span { white-space: nowrap; }
  .made i { display: inline-block; width: 9px; height: 9px; border-radius: 50%; margin-right: 6px; }
  .cells { display: flex; justify-content: space-between; gap: 12px; margin-top: 8px; }
  .cells div:last-child:not(:first-child) { text-align: right; }
  .cells b { display: block; font-weight: 600; font-size: 14px; line-height: 20px; }
  .small { display: flex; align-items: center; gap: 6px; font-size: 14px; line-height: 20px; color: var(--secondary-text-color); --mdc-icon-size: 20px; }
  .small ha-icon { color: var(--tint); }
  .figure { font-size: 25px; line-height: 32px; font-weight: 600; white-space: nowrap; margin: 4px 0 2px; }
  .off { opacity: .6; }
  .notice { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border-radius: 20px; font-size: 14px; line-height: 19px;
    color: var(--primary-text-color); background: var(--caution-wash); }
  .notice ha-icon { color: var(--caution); }
  .notice div { flex: 1; min-width: 0; }
  .notice strong { display: block; font-size: 16px; line-height: 22px; font-weight: 600; }
  .notice .pill { align-self: center; }
  .notice.fault { background: var(--fault-wash); }
  .notice.fault ha-icon, .notice.fault strong { color: var(--i-fault); }
  .strip { display: flex; height: 8px; margin-top: 10px; border-radius: 4px; overflow: hidden; background: var(--track); }
  .strip i { display: block; height: 100%; }
  .legend { display: flex; flex-wrap: wrap; gap: 2px 12px; margin-top: 8px; font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
  .legend i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 5px; }
  .series { display: flex; align-items: baseline; justify-content: space-between; margin: 12px 0 6px; font-size: 14px; line-height: 20px; color: var(--secondary-text-color); }
  .series b { font-weight: 600; color: var(--primary-text-color); }
  .plot { position: relative; height: 64px; }
  .plot svg { position: absolute; left: 0; top: 0; width: calc(100% - 44px); height: 100%; overflow: visible; }
  .plot path { fill: none; stroke: var(--tint); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
  .plot path.area { stroke: none; fill: color-mix(in srgb, var(--tint) 14%, transparent); }
  .plot span { position: absolute; right: 0; font-size: 11px; line-height: 13px; color: var(--secondary-text-color); }
  .plot span.max { top: 0; } .plot span.min { bottom: 0; }
  .times { display: flex; justify-content: space-between; margin: 6px 44px 0 0; font-size: 11px; line-height: 13px; color: var(--secondary-text-color); }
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
 * this rate" (to 10 min), "14 h at this rate" (whole hours from 10 h), "3 days at this rate". Empty when nothing burns or
 * either number is unknown.
 */
export function fuelRangeText(left, perHour) {
  if (!(left >= 0) || !(perHour > 0)) return "";
  const exact = Math.round((left / perHour) * 60);
  const minutes = exact < 60 ? exact : exact < 600 ? Math.round(exact / 10) * 10 : Math.round(exact / 60) * 60;
  const h = Math.floor(minutes / 60), m = minutes % 60;
  if (h >= 48) return `${Math.round(h / 24)} days at this rate`;
  return `${h === 0 ? `${m} min` : m === 0 ? `${h} h` : `${h} h ${m} min`} at this rate`;
}

/** The zones' tops in °C from the board's settings, each at or above the one before it. */
export function exchangerZones({ buildsBelow, burnsOff, tracking }) {
  let below = COOLED;
  const tops = [COLD_TOP, tracking ? buildsBelow ?? 135 : COLD_TOP, tracking ? Math.max(burnsOff ?? 200, CLEAN_TOP) : DERATE, DERATE, OVERHEAT, SCALE_END]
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
  const zones = exchangerZones({ buildsBelow: setting(config.builds_below), burnsOff: burnsOffC, tracking });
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
  // Until the heater stops for fuel, not until the tank is empty.
  const range = left === null ? "" : fuelRangeText(left - (tank * (stop ?? 0)) / 100, rate);
  const parts = [];
  if (range) parts.push(`${amount(left)} left`, `${amount(rate * 24)}/day`, range);
  else {
    if (tank === 0) parts.push("Set the tank size in Settings to see the fuel level");
    if (left !== null) parts.push(`${amount(left)} left of ${amount(tank)}`);
    if (run !== null && run > 0) parts.push(`${amount(run)} this run`);
  }
  const name = config.name || "Fuel";
  const value = percent === null ? "—" : `About ${formatNumber(hass, percent)} % left`;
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
  Priming: "burning_cold", "Check up": "cold", "Updating safety chip": "derating", Paused: "cold",
};
const tone = (hass, key) => themed(hass, (ZONES.find((z) => z.key === key) || ZONES[0]).colours);

/** A line and the area under it for readings [[time, value], ...] in a 1000 x 100 box; the scale's ends. */
export function plotPath(readings, from, to) {
  if (!readings.length) return { line: "", area: "", low: null, high: null };
  // Home Assistant keeps a reading only when it changes: over a longer gap the last one held.
  const points = readings.flatMap((p, i) => (i && p[0] - readings[i - 1][0] > (to - from) / 50 ? [[p[0], readings[i - 1][1]], p] : [p]));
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

/** The carbon monoxide card: three zones of one width, to 50, 300 and 1000 ppm. */
export function monoxideModel(hass, config) {
  const ppm = number(hass, config.entity);
  const sensor = (config.sensor && hass.states[config.sensor] && hass.states[config.sensor].state) || "";
  const alarm = sensor === "Alarm";
  const zone = ppm === null ? "" : ppm < 50 ? "green" : ppm < 300 ? "amber" : "red";
  const words = alarm ? "Alarm · heater stopped" : sensor === "Too cold" ? "Too cold to trust the reading"
    : sensor === "OK" ? { "": "", green: "Sensor OK", amber: "Raised · ventilate the space", red: "Alarm level · ventilate the space" }[zone]
      : sensor;
  return {
    value: ppm === null ? "—" : `${formatNumber(hass, ppm)} ppm`,
    marker: ppm === null ? null : (100 * Math.min(3, ppm < 50 ? ppm / 50 : ppm < 300 ? 1 + (ppm - 50) / 250 : 2 + (ppm - 300) / 700)) / 3,
    tone: alarm ? "red" : zone, words,
    wordsTone: alarm || (sensor === "OK" && zone === "red") ? "red" : sensor === "Too cold" || sensor === "Sensor fault" || (sensor === "OK" && zone === "amber") ? "amber" : "",
  };
}

// Why the running power is, or is not, the target power: the board's word, then the web page's words and
// their colour. `#` is the target power.
const POWER_WHY = {
  "At target": ["At target", "green"], "Not heating": ["Not heating", "off"], Starting: ["Starting: self-test and preheat", "priming"],
  Lighting: ["Lighting at the ignition power", "priming"], "Clearing the burner": ["Clearing the burner before the next try", "priming"],
  "Warming up": ["Warming up", "heating"], Ramping: ["Rising to #", "heating"],
  "Fan behind": ["Fuel held back: the fan is behind", "orange"], "Heat exchanger hot": ["Fuel trimmed: heat exchanger hot", "orange"],
  "Board hot": ["Held down: the board is hot", "orange"], "Supply current limit": ["Held down: supply current at its limit", "orange"],
  Stopping: ["Stopping: flame burning out, then cooling down", "cooling"], Fault: ["Stopped by a fault", "red"],
  "Paused: warm enough": ["Paused: the room is warm enough", "fan"],
};
const POWER_STEP = { Starting: "Starting", Lighting: "Starting", "Clearing the burner": "Starting", Stopping: "Stopping", Fault: "Stopped", "Paused: warm enough": "Paused" };
const signed = (hass, value) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${formatNumber(hass, Math.abs(value))} %`;

/** "Room 0.1 °C below target", to 0.1 in °F too; "" with no room temperature or no target. */
export function roomText(hass, room, target, unit) {
  if (room === null || target === null) return "";
  // Half a tenth rounds away from 0, the same above and below.
  const off = Math.round(Number((Math.abs(target - room) * 10).toFixed(6))) / 10;
  return off ? `Room ${formatNumber(hass, off, 1)} ${unit} ${room < target ? "below" : "above"} target` : "Room at target";
}

/**
 * The bar in pieces up to the running power: [percent, tone]. A thermostat part below 0 shortens the boost's
 * piece; what is above the parts, while the power eases down, is pale.
 */
export function powerPieces(running, { minimum, room, boost }) {
  let left = running;
  return [[minimum, "minimum"], [room, "room"], [boost + Math.min(0, room), "heating"], [100, "pale"]].map(([percent, tone]) => {
    const size = Math.max(0, Math.min(percent, left));
    left -= size;
    return [size, tone];
  }).filter(([size]) => size > 0);
}

/**
 * The Power card. From a board that says why (`reason`): its words, as the apps and the web page have them,
 * and in temperature mode what makes up the power, or what holds it. From an older one: the running power,
 * and in power level mode the power set.
 */
export function powerModel(hass, config) {
  const said = (id) => (id && hass.states[id] && hass.states[id].state) || "";
  const running = number(hass, config.entity), reason = said(config.reason);
  if (!reason || running === null || reason === "unavailable" || reason === "unknown") return olderPowerModel(hass, config);

  const target = number(hass, config.target_power), room = number(hass, config.from_room), boost = number(hass, config.from_boost);
  const minimum = number(hass, config.minimum);
  const parts = room !== null && boost !== null && minimum !== null && target !== null ? { minimum, room, boost } : null;
  const near = target !== null && Math.abs(running - target) < 2;
  // At the thermostat's power, or within 1 % of it on its way: no reason of the heater's own.
  const settled = ["At target", "At maximum", "At minimum"].includes(reason) || (reason === "Ramping" && near);
  const percent = (value) => `${formatNumber(hass, value)} %`;
  const climate = hass.states[config.climate], unit = (hass.config && hass.config.unit_system.temperature) || "°C";
  const set = climate && Number.isFinite(climate.attributes.temperature) ? climate.attributes.temperature : null;

  let [words, tone] = POWER_WHY[reason] || [`Running at ${percent(running)}`, "off"];
  if (reason === "Ramping" && target !== null && running > target) words = "Easing down to #";
  if (reason === "No room temperature" || (parts && settled && number(hass, config.room) === null)) [words, tone] = ["No room temperature", "orange"];
  else if (parts && settled) [words, tone] = [roomText(hass, number(hass, config.room), set, unit) || "At target", "heating"];
  else if (reason === "At target" && said(config.mode) === "Power level" && said(config.state) === "Heating") words = "Set by you";

  let line = "", legend = [];
  const ramp = parts && reason === "Ramping" && !near ? number(hass, running > target ? config.ramp_down : config.ramp_up) : null;
  if (reason === "No room temperature") line = "Running at the fallback power";
  else if (ramp > 0) line = `Limited to ${percent(ramp)} per minute`;
  else if (parts && reason === "At maximum") line = `At your maximum of ${percent(target)}`;
  else if (parts && reason === "At minimum") {
    const above = said(config.pause) === "on" ? number(hass, config.stop_above) : null;
    line = "At your minimum";
    if (above !== null && set !== null) {
      // The setting is a difference in °C.
      const at = set + (unit === "°F" && unitOf(hass, config.stop_above) !== "°F" ? above * 1.8 : above);
      line += `, pauses at ${formatNumber(hass, at, unit === "°F" ? 0 : 1)} ${unit}`;
    }
  } else if (parts && (settled || reason === "Ramping")) {
    legend = [[`Minimum ${percent(minimum)}`, "minimum"]];
    if (room) legend.push([`Thermostat ${signed(hass, room)}`, "room"]);
    if (boost) legend.push([`Boost ${signed(hass, boost)}`, "heating"]);
  }
  // The warm-up runs at a power of its own: the target is what comes after it, said in the line.
  const warming = reason === "Warming up";
  if (warming && target !== null) {
    line = said(config.mode) === "Power level" ? `Then your ${percent(target)}`
      : parts ? `Then the thermostat sets ${percent(target)}` : `Then the fallback power of ${percent(target)}`;
  }
  const off = reason === "Not heating";
  return {
    value: off ? "Off" : running > 0 ? percent(running) : POWER_STEP[reason] || percent(0),
    level: off ? 0 : Math.min(100, running), pieces: parts && !off && !warming ? powerPieces(running, parts) : [],
    target: off || warming ? null : target, tone, words: words.replace("#", target === null ? "" : percent(target)).trim(), line, legend, reasoned: true,
  };
}

function olderPowerModel(hass, config) {
  const state = (hass.states[config.state] || {}).state;
  const running = number(hass, config.entity);
  const byPower = config.mode && (hass.states[config.mode] || {}).state === "Power level";
  const heating = state === "Heating";
  const target = heating && byPower ? number(hass, config.target) : null;
  const word = { Off: "Not heating", "Fan only": "Not heating", Starting: "Self-test, preheat and lighting", Stopping: "Flame burning out, then cooling down",
    "Cooling down": "Cooling down", Paused: "Paused: the room is warm enough" }[state];
  const idle = !heating;  // in fan only the board gives the fan's power here
  return {
    value: running === null ? "—" : idle ? ({ Starting: "Starting", Stopping: "Stopping", Paused: "Paused" }[state] || "Off") : `${formatNumber(hass, running)} %`,
    level: idle ? 0 : Math.min(100, running), pieces: [], target,
    tone: heating ? (target !== null && Math.abs(target - running) <= 1 ? "green" : "heating") : state === "Starting" ? "priming" : state === "Paused" ? "fan" : state === "Stopping" || state === "Cooling down" ? "cooling" : "off",
    words: word || (heating ? (byPower ? (target !== null && Math.abs(target - running) <= 1 ? "At target" : "On its way to the target") : "Set by the thermostat") : ""),
    line: "", legend: [], reasoned: false,
  };
}

// Node, where the tests run, has no elements.
const Base = typeof HTMLElement === "undefined" ? class {} : HTMLElement;

/** Seconds as "3 h 5 min" or "1 d 18 h". */
export function durationText(seconds) {
  const minutes = Math.floor(seconds / 60), h = Math.floor(minutes / 60);
  return h < 24 ? `${h} h ${minutes % 60} min` : `${Math.floor(h / 24)} d ${h % 24} h`;
}

/** The state of an entity in words, with its unit, as Home Assistant's own cards say it. */
const stateText = (hass, id) => {
  const s = id && hass.states[id];
  if (!s || s.state === "unavailable" || s.state === "unknown") return "—";
  const unit = unitOf(hass, id), value = Number(s.state);
  if (unit === "s" && value >= 3600) return durationText(value);
  if (!unit && s.state !== "" && Number.isInteger(value)) return formatNumber(hass, value);  // a count: "3", not "3.0"
  // "62 %", as the bars' own figures say it.
  return (hass.formatEntityState ? hass.formatEntityState(s) : `${s.state} ${unitOf(hass, id)}`.trim()).replace(/(\d)%$/, "$1 %");
};
/** A button's press, after its question. Home Assistant shows a refusal itself. */
const press = (hass, id, question) => {
  if (!question || window.confirm(question)) hass.callService("button", "press", {}, { entity_id: id }).catch(() => {});
};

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

  connect() {
    const open = () => this.moreInfo(this._config.entity);
    this.shadowRoot.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button) this.act(button); else open();
    });
    this.shadowRoot.addEventListener("keydown", (event) => {
      if (event.target.closest("button") || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      open();
    });
  }

  act() {}

  moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.connect();
    }
    // Home Assistant sets hass on every change of any entity: draw only on a change of this card's.
    const seen = [hass.themes && hass.themes.darkMode, hass.locale, ...this.watched(this._config).map((id) => id && hass.states[id])];
    if (this._seen && seen.length === this._seen.length && seen.every((s, i) => s === this._seen[i])) return;
    this._seen = seen;
    this.redraw();
  }

  redraw() {
    this.classList.toggle("dark", Boolean(this._hass.themes && this._hass.themes.darkMode));
    this.shadowRoot.innerHTML = `<style>${STYLE}${this.css || ""}</style>${this.draw(this._hass, this._config)}`;
  }

  getCardSize() { return 2; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
}

/** The card's frame: a button that opens the entity, named for a screen reader. */
const frame = (label, tint, body, off) => `<div class="${off ? "off" : ""}" style="--tint:${tint}"><ha-card role="button" tabindex="0" aria-label="${escapeHtml(label)}">${body}</ha-card></div>`;
const head = (icon, name, value, tint) => `<div class="head"><span class="icon"><ha-icon icon="${icon}"></ha-icon></span><span class="name">${escapeHtml(name)}</span>
  <span class="value"${tint ? ` style="color:${tint}"` : ""}>${escapeHtml(value)}</span></div>`;
const ticksHtml = (ticks) => `<div class="ticks">${ticks.map((t, i) => `<span class="${i === 0 ? "first" : i === ticks.length - 1 ? "last" : ""}" style="left:${100 * t.at}%">${t.text}</span>`).join("")}</div>`;
const place = (percent) => `left:calc(2px + ${percent / 100} * (100% - 4px))`;

/** The heat exchanger's scale of zones. */
class FlamekeeperExchangerCard extends FlamekeeperCard {
  watched(config) {
    return [config.entity, config.carbon, config.builds_below, config.burns_off, config.tracking];
  }

  draw(hass, config) {
    const m = exchangerModel(hass, config);
    const bands = m.bands.map((b) => `<i style="width:${b.width}%;background:${b.colour}"></i>`).join("");
    const carbon = !m.carbon ? "" : `<div class="sub${m.carbon.tint ? " loud" : ""}" style="--tint:${m.carbon.tint || "inherit"}">Carbon buildup ${m.carbon.percent} %${m.carbon.words ? ` · ${m.carbon.words}` : ""}</div>`;
    return frame(m.label, m.tint, `${head("mdi:thermometer", m.name, m.value, m.marker === null ? "" : m.tint)}
      <div class="scale"><div class="bar">${bands}</div>${m.marker === null ? "" : `<div class="marker" style="${place(m.marker)}"></div>`}</div>
      ${ticksHtml(m.ticks)}${carbon}`, m.marker === null);
  }
}

/** The tank's bar with its marks, and the line of amounts under it; also a row of Settings' Fuel usage. */
const fuelBar = (m) => `<div class="scale"><div class="bar"><i style="width:${m.level ?? 0}%;background:${m.tint};border-radius:4px"></i></div>${m.marks.map((k) => `<div class="mark" style="${place(k.at)};background:${k.colour}"></div>`).join("")}</div>`;

/** The fuel tank's level, and the button for a filled one. */
class FlamekeeperFuelCard extends FlamekeeperCard {
  watched(config) {
    return [config.entity, config.tank_size, config.low, config.stop, config.this_run, config.rate];
  }

  act() {
    press(this._hass, this._config.filled, "Mark the tank as full?");
  }

  draw(hass, config) {
    const m = fuelModel(hass, config);
    const filled = config.filled ? '<button class="pill">Tank filled</button>' : "";
    return frame(m.label, m.tint, `${head("mdi:gas-station", m.name, m.value, m.low ? "var(--caution)" : "")}${fuelBar(m)}
      ${m.line || filled ? `<div class="foot"><span class="sub">${escapeHtml(m.line)}</span>${filled}</div>` : ""}`, m.level === null);
  }
}

/** The running power on its bar with the target as a mark, why it is what it is, and what makes it up. */
class FlamekeeperPowerCard extends FlamekeeperCard {
  watched(config) {
    return ["entity", "state", "mode", "target", "reason", "target_power", "from_room", "from_boost", "minimum", "climate", "room", "pause",
      "stop_above", "ramp_up", "ramp_down"].map((key) => config[key]);
  }

  draw(hass, config) {
    const m = powerModel(hass, config);
    const name = config.name || "Power";
    const bar = m.pieces.length
      ? `<div class="fill" style="width:${m.level}%">${m.pieces.map(([size, tone]) => `<i style="flex:${size};background:${tone === "pale" ? "color-mix(in srgb, var(--t-heating) 35%, transparent)" : `var(--t-${tone})`}"></i>`).join("")}</div>`
      : `<i style="width:${m.level}%;background:var(--t-${m.tone});border-radius:4px"></i>`;
    // Its place is kept while it says nothing, so the card keeps its height.
    const line = !m.reasoned ? "" : `<div class="sub made">${m.legend.length ? m.legend.map(([text, tone]) => `<span><i style="background:var(--t-${tone})"></i>${text}</span>`).join("") : m.line}</div>`;
    const said = [m.words, m.legend.map(([text]) => text).join(", ") || m.line].filter(Boolean).join(". ");
    return frame(`${name}: ${m.value}. ${said}`, `var(--i-${m.tone}, var(--t-${m.tone}))`, `${head("mdi:speedometer", name, m.value, m.tone === "off" ? "" : "var(--tint)")}
      <div class="scale"><div class="bar">${bar}</div>${m.target === null ? "" : `<div class="marker" style="${place(m.target)}"></div>`}</div>
      <div class="foot sub"><span${m.reasoned ? ' class="why"' : ""}>${m.words}</span>${m.target === null ? "" : `<span>Target ${formatNumber(hass, m.target)} %</span>`}</div>${line}`);
  }
}

/** Carbon monoxide on its three zones. */
class FlamekeeperMonoxideCard extends FlamekeeperCard {
  watched(config) {
    return [config.entity, config.sensor];
  }

  draw(hass, config) {
    const m = monoxideModel(hass, config);
    const name = config.name || "Carbon monoxide";
    const bands = ["green", "amber", "red"].map((z) => `<i style="width:33.34%;background:var(--t-${z})"></i>`).join("");
    const ticks = [0, 50, 300, 1000].map((v, i) => ({ at: i / 3, text: formatNumber(hass, v) }));
    return frame(`${name}: ${m.value}. ${m.words}`, `var(--t-${m.tone || "grey"})`, `${head("mdi:molecule-co", name, m.value, m.tone ? "var(--tint)" : "")}
      <div class="scale"><div class="bar">${bands}</div>${m.marker === null ? "" : `<div class="marker" style="${place(m.marker)}"></div>`}</div>
      ${ticksHtml(ticks)}<div class="sub"${m.wordsTone ? ` style="color:var(--t-${m.wordsTone});font-weight:600"` : ""}>${escapeHtml(m.words)}</div>`);
  }
}

/**
 * One reading. `small`: half a column, the figure under its name. Else the name and the figure on one
 * line, with `cells` ({entity, name}) or a line of figures (`line`: {entity, name}) under it.
 */
class FlamekeeperReadingCard extends FlamekeeperCard {
  watched(config) {
    return [config.entity, ...(config.cells || []).map((c) => c.entity), ...(config.line || []).map((c) => c.entity)];
  }

  draw(hass, config) {
    const value = stateText(hass, config.entity);
    const tint = `var(--t-${config.tone || "grey"})`;
    const label = `${config.name}: ${value}`;
    if (config.small) {
      return frame(label, tint, `<div class="small"><ha-icon icon="${config.icon}"></ha-icon>${escapeHtml(config.name)}</div><div class="figure">${escapeHtml(value)}</div>`, value === "—");
    }
    const cells = (config.cells || []).map((c) => `<div><span class="sub">${escapeHtml(c.name)}</span><b>${escapeHtml(stateText(hass, c.entity))}</b></div>`).join("");
    const line = (config.line || []).map((c) => `${c.name ? `${c.name} ` : ""}${stateText(hass, c.entity)}`).join(", ");
    return frame(label, tint, `${head(config.icon, config.name, value)}${cells ? `<div class="cells">${cells}</div>` : ""}${line ? `<div class="sub">${escapeHtml(line)}</div>` : ""}`, value === "—");
  }
}

/**
 * A notice over the readings: the entity's words (`title` in their place), a line, and a button that
 * presses `button`. `tone: fault` in red, and a CO alarm always. The page's `visibility` says when it shows.
 */
class FlamekeeperNoticeCard extends FlamekeeperCard {
  act() {
    press(this._hass, this._config.button, this._config.question);
  }

  draw(hass, config) {
    const said = config.title ? [config.title] : stateText(hass, config.entity).split(", ");
    const state = hass.states[config.entity];
    const since = config.since && state ? ` Since ${formatTime(hass, state.last_changed)}.` : "";
    const red = config.tone === "fault" || said.includes("CO alarm");
    return `<div class="notice${red ? " fault" : ""}" role="alert"><ha-icon icon="${config.icon || "mdi:alert-outline"}"></ha-icon>
      <div>${said.map((s) => `<strong>${escapeHtml(s)}</strong>`).join("")}${config.text || since ? escapeHtml((config.text || "") + since) : ""}</div>
      ${config.button ? `<button class="pill">${escapeHtml(config.action)}</button>` : ""}</div>`;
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
    const title = config.title ? `<div style="--tint:var(--t-heating)">${head("mdi:chart-line", config.title, "")}</div>` : "";
    if (!this._model) {
      const words = this._failed ? "Home Assistant gave no history. It is asked again in five minutes." : `Reading the last ${config.hours} hours…`;
      return `<ha-card>${title}<div class="sub">${words}</div></ha-card>`;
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
    const strips = states.length
      ? `<div class="strip" role="img" aria-label="${escapeHtml(`The last ${config.hours} hours: ${said}.`)}">${strip}</div>`
        + `<div class="legend" aria-hidden="true">${legend}</div>`
      : "";
    return `<ha-card role="button" tabindex="0">${title}${strips}${lines}<div class="times" aria-hidden="true">${times}</div></ha-card>`;
  }
}

if (typeof customElements !== "undefined") {
  customElements.define("flamekeeper-history-card", FlamekeeperHistoryCard);
  customElements.define("flamekeeper-exchanger-card", FlamekeeperExchangerCard);
  customElements.define("flamekeeper-fuel-card", FlamekeeperFuelCard);
  customElements.define("flamekeeper-power-card", FlamekeeperPowerCard);
  customElements.define("flamekeeper-monoxide-card", FlamekeeperMonoxideCard);
  customElements.define("flamekeeper-reading-card", FlamekeeperReadingCard);
  customElements.define("flamekeeper-notice-card", FlamekeeperNoticeCard);
}
