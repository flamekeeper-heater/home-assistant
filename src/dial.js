
// The heater's dial and its four mode buttons, as the board's web page has them: the room (or the
// power) in the middle, the target under it, − and +, and Off, Heat to temperature, Fixed power, Fan only.

const DIAL_STATES = { Starting: "starting", Heating: "heating", "Fan only": "fan", Stopping: "cooling", "Cooling down": "cooling", Priming: "priming" };

/** What the dial shows and its − and + change, from the states: the target, the power, or the fan's power. */
export function dialModel(hass, config) {
  const climate = hass.states[config.entity];
  const said = (id) => (id && hass.states[id] && hass.states[id].state) || "";
  if (!climate || climate.state === "unavailable" || climate.state === "unknown") {
    return { live: false, tone: "off", word: "Not reachable", measure: "target", fraction: 0, value: null, room: null };
  }
  const a = climate.attributes;
  const byPower = said(config.heat_mode) === "Power level";
  const measure = climate.state === "fan_only" ? "fan" : byPower ? "power" : "target";
  const power = config.power && hass.states[config.power];
  const limits = measure === "target"
    ? { min: a.min_temp, max: a.max_temp, step: hass.config && hass.config.unit_system.temperature === "°F" ? 1 : 0.5 }
    : { min: Math.max(5, power ? power.attributes.min : 0), max: power ? power.attributes.max : 100, step: 5 };
  const value = measure === "target" ? a.temperature ?? null : number(hass, config.power);
  const fault = said(config.fault);
  const faulty = Boolean(fault) && !["None", "unavailable", "unknown"].includes(fault);
  const state = said(config.state);
  const by = said(config.started_by);
  let word = state === "Paused" ? "Paused\nwarm enough" : state === "Updating safety chip" ? "Updating\nsafety chip" : state || "—";
  if (state === "Starting" || state === "Heating") word += by === "Timer" ? " · timer" : by === "Frost protection" ? "\nfrost protection" : "";
  const from = measure === "target" ? limits.min : 0, to = measure === "target" ? limits.max : 100;
  return {
    live: true, measure, limits, value, room: a.current_temperature ?? null, unit: (hass.config && hass.config.unit_system.temperature) || "°C",
    fraction: value === null ? 0 : Math.min(1, Math.max(0, (value - from) / (to - from))),
    tone: faulty ? "fault" : DIAL_STATES[state] || "off", word: faulty ? "Fault" : word, faulty,
    mode: climate.state === "fan_only" ? "fan_only" : climate.state === "heat" ? (byPower ? "power" : "temperature") : "off",
  };
}

/** The value one tap on − (`way` -1) or + (1) gives, on the dial's own steps inside the limits; null at the end. */
export function dialStep({ value, limits }, way) {
  if (value === null || !limits) return null;
  const { min, max, step } = limits;
  const next = Math.min(max, Math.max(min, way > 0 ? (Math.floor(value / step + 1e-6) + 1) * step : (Math.ceil(value / step - 1e-6) - 1) * step));
  return Math.abs(next - value) < 1e-6 ? null : next;
}

const DIAL_CSS = `
  .dial { position: relative; width: 300px; height: 262px; margin: 0 auto; }
  .dial > svg { position: absolute; top: 0; left: 0; width: 300px; height: 270px; overflow: visible; }
  .dial circle { fill: none; }
  .arc { stroke-width: 18; stroke-linecap: round; transition: stroke-dasharray .25s; }
  @media (prefers-reduced-motion: reduce) { .arc { transition: none; } }
  .mid { position: absolute; left: 48px; width: 204px; top: 62px; height: 134px; display: flex; flex-direction: column; align-items: center;
    justify-content: center; text-align: center; border: 0; background: none; padding: 0; --mdc-icon-size: 20px; }
  .state { font-size: 17px; line-height: 21px; font-weight: 600; white-space: pre-line; color: var(--ti); }
  .big { font-size: 62px; line-height: 70px; font-weight: 300; letter-spacing: -1.5px; white-space: nowrap; color: var(--primary-text-color); font-variant-numeric: tabular-nums; }
  .big small { font-size: 24px; font-weight: 400; vertical-align: 26px; letter-spacing: 0; margin-left: 3px; }
  .set { display: flex; align-items: center; gap: 5px; font-size: 17px; line-height: 23px; font-weight: 500; color: var(--ti); font-variant-numeric: tabular-nums; }
  .mid .warn { --mdc-icon-size: 72px; color: var(--t); }
  .steps { position: absolute; left: 0; right: 0; bottom: 0; text-align: center; }
  .round { width: 52px; height: 52px; border-radius: 26px; padding: 0; margin: 0 9px; border: 0; background: var(--ha-card-background, var(--card-background-color, #fff));
    box-shadow: 0 0 0 1px var(--hair); color: var(--primary-text-color); --mdc-icon-size: 24px; }
  .modes { display: flex; border-radius: 999px; padding: 5px; margin-top: 28px; background: var(--ha-card-background, var(--card-background-color, #fff)); box-shadow: 0 0 0 1px var(--hair); }
  .modes button { flex: 1; min-width: 0; border: 0; background: none; border-radius: 999px; min-height: 48px; padding: 0; color: var(--secondary-text-color); --mdc-icon-size: 24px; }
  .modes [aria-pressed=true] { background: var(--t); color: var(--on); }
  .cap { text-align: center; min-height: 20px; margin: 8px 0 0; font-size: 14px; line-height: 20px; color: var(--secondary-text-color); }`;

const MODES = [
  { key: "off", name: "Off", icon: "mdi:power" },
  { key: "temperature", name: "Heat to temperature", icon: "mdi:thermometer" },
  { key: "power", name: "Fixed power", icon: "mdi:fire" },
  { key: "fan_only", name: "Fan only", icon: "mdi:fan" },
];

class FlamekeeperDialCard extends FlamekeeperCard {
  css = DIAL_CSS;

  watched(config) {
    return [config.entity, config.state, config.fault, config.started_by, config.heat_mode, config.power];
  }

  connect() {
    this.shadowRoot.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const { mode, way } = button.dataset;
      if (mode) this.setMode(mode);
      else if (way) this.step(Number(way));
      else this.moreInfo(this._config.entity);
      const focus = mode ? `[data-mode=${mode}]` : way ? `[data-way="${way}"]` : ".mid";
      const again = this.shadowRoot.querySelector(focus);
      if (again) again.focus({ preventScroll: true });
    });
  }

  /** The model with the value just tapped in place of the board's. */
  model() {
    const m = dialModel(this._hass, this._config);
    if (!this._want || this._want.measure !== m.measure || !m.live) return m;
    const from = m.measure === "target" ? m.limits.min : 0, to = m.measure === "target" ? m.limits.max : 100;
    return { ...m, value: this._want.value, setting: true, fraction: (this._want.value - from) / (to - from) };
  }

  // − and +: the value shows at once and goes to the board when the taps stop.
  step(way) {
    const m = this.model();
    const value = dialStep(m, way);
    if (value === null) return;
    const mine = (this._want = { measure: m.measure, value });
    this.redraw();
    clearTimeout(this._settle);
    this._settle = setTimeout(async () => {
      const target = m.measure === "target";
      try {
        await this._hass.callService(target ? "climate" : "number", target ? "set_temperature" : "set_value",
          target ? { temperature: value } : { value }, { entity_id: target ? this._config.entity : this._config.power });
        // The board's own answer takes over; without one, its last value shows again.
        await new Promise((done) => setTimeout(done, 1500));
      } catch (error) { /* Home Assistant shows the refusal */ }
      if (this._want === mine) { this._want = null; this.redraw(); }
    }, 600);
  }

  async setMode(mode) {
    const hass = this._hass, { entity, heat_mode } = this._config;
    const now = dialModel(hass, this._config).mode;
    const option = { temperature: "Temperature", power: "Power level" }[mode];
    try {
      const other = option && heat_mode && hass.states[heat_mode] && hass.states[heat_mode].state !== option;
      if (other) await hass.callService("select", "select_option", { option }, { entity_id: heat_mode });
      // In a heat run, the other heat button only changes how the run heats.
      if (other && (now === "temperature" || now === "power")) return;
      await hass.callService("climate", "set_hvac_mode", { hvac_mode: option ? "heat" : mode }, { entity_id: entity });
    } catch (error) { /* Home Assistant shows the refusal */ }
  }

  draw(hass, config) {
    const m = this.model();
    const degrees = (value, digits) => formatNumber(hass, value, m.unit === "°F" ? 0 : digits);
    const angle = ((135 + 270 * m.fraction) * Math.PI) / 180;
    const knob = `cx="${(150 + 112 * Math.cos(angle)).toFixed(1)}" cy="${(145 + 112 * Math.sin(angle)).toFixed(1)}"`;
    const big = !m.live ? "" : m.measure === "power" ? `${m.value === null ? "—" : formatNumber(hass, m.value)}<small>%</small>`
      : m.room === null ? "—" : `${degrees(m.room, 1)}<small>${m.unit}</small>`;
    const target = m.value === null ? "—" : `${degrees(m.value, m.value % 1 ? 1 : 0)} ${m.unit}`;
    const set = !m.live ? "" : m.measure === "target" ? `<ha-icon icon="mdi:target"></ha-icon>${target}`
      : m.measure === "power" ? `<ha-icon icon="mdi:thermometer"></ha-icon>${m.room === null ? "—" : `${degrees(m.room, 1)} ${m.unit}`}`
        : `Fan ${m.value === null ? "—" : formatNumber(hass, m.value)} %`;
    const middle = m.faulty ? '<ha-icon class="warn" icon="mdi:alert-outline"></ha-icon>' : "";
    const what = { target: "target", power: "power", fan: "fan power" }[m.measure];
    const button = (way, icon, name) => `<button class="round" data-way="${way}" aria-label="${name} ${what}"${m.live && dialStep(m, way) !== null ? "" : " disabled"}><ha-icon icon="${icon}"></ha-icon></button>`;
    const mode = MODES.find((x) => x.key === m.mode);
    const caption = m.setting ? `Setting ${m.measure === "target" ? target : `${formatNumber(hass, m.value)} %`}…` : mode ? mode.name : "";
    return `<div style="--t:var(--t-${m.tone});--ti:var(--i-${m.tone})">
      <div class="dial"><svg viewBox="0 0 300 270" aria-hidden="true">
        <defs><radialGradient id="g"><stop offset="0" stop-color="var(--t)" stop-opacity=".22"/><stop offset="1" stop-color="var(--t)" stop-opacity="0"/></radialGradient></defs>
        ${m.tone === "off" ? "" : '<circle cx="150" cy="145" r="126" style="fill:url(#g)"/>'}
        <circle class="arc" cx="150" cy="145" r="112" stroke-dasharray="527.8 703.8" transform="rotate(135 150 145)" style="stroke:var(--track)"/>
        ${m.live && m.value !== null ? `<circle class="arc" cx="150" cy="145" r="112" stroke-dasharray="${(527.8 * m.fraction).toFixed(1)} 703.8" transform="rotate(135 150 145)" style="stroke:var(--t)"/>
        <circle ${knob} r="12" stroke-width="4" style="fill:var(--ha-card-background, var(--card-background-color, #fff));stroke:var(--t)"/>` : ""}</svg>
        <button class="mid" aria-label="${escapeHtml(`Heater: ${m.word.replace("\n", ", ")}. More`)}">${middle}<span class="state">${escapeHtml(m.word)}</span>
          ${m.faulty ? "" : `<span class="big">${big}</span><span class="set">${set}</span>`}</button>
        <div class="steps" role="group" aria-label="${what}">${button(-1, "mdi:minus", "Lower")}${button(1, "mdi:plus", "Raise")}</div></div>
      <div class="modes" role="group" aria-label="Mode">${MODES.map((x) => `<button data-mode="${x.key}" aria-label="${x.name}" title="${x.name}" aria-pressed="${m.mode === x.key}"${m.live ? "" : " disabled"}><ha-icon icon="${x.icon}"></ha-icon></button>`).join("")}</div>
      <p class="cap" role="status">${caption}</p></div>`;
  }

  getCardSize() { return 7; }
}

if (typeof customElements !== "undefined") customElements.define("flamekeeper-dial-card", FlamekeeperDialCard);
