// The strategy against a made-up Home Assistant: node --test tests/*.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ENTITIES, dashboard, exchangerModel, exchangerZones, fuelModel, fuelRangeText, plotPath,
  choiceName, dialModel, dialStep, durationText, monoxideModel, numberStep, powerModel, rowShown,
} from "../dist/flamekeeper-dashboard.js";

const device = (id, name) => ({ id, name, manufacturer: "flamekeeper" });

/** A registry for one board: every entity under ids of the user's own choosing. */
function registry(deviceId, prefix, { aux = false } = {}) {
  return Object.entries(ENTITIES)
    .filter(([, e]) => aux || !e.boards)
    .map(([key, e]) => ({ entity_id: `${e.domain}.${prefix}_${key}`, device_id: deviceId, original_name: e.name }));
}

const hass = (...devices) => ({ devices: Object.fromEntries(devices.map((d) => [d.id, d])) });

function entityIds(node, out = new Set()) {
  if (typeof node === "string") {
    if (/^[a-z_]+\.[a-z0-9_]+$/.test(node) && !node.startsWith("button.press")) out.add(node);
  } else if (node && typeof node === "object") {
    Object.values(node).forEach((v) => entityIds(v, out));
  }
  return out;
}

const headings = (view) => view.sections.flatMap((s) => s.cards).map((c) => c.heading || c.title).filter(Boolean);

test("every card gets this heater's ids, whatever the user renamed them to", () => {
  const reg = registry("a", "van_heater");
  const out = dashboard({}, hass(device("a", "Van")), reg);
  assert.equal(out.title, "Van");
  assert.deepEqual(out.views.map((v) => v.title), ["Overview", "Details", "Settings", "Advanced"]);
  assert.ok(!JSON.stringify(out).includes('"$'), "a key was left unfilled");
  const known = new Set(reg.map((e) => e.entity_id));
  const used = [...entityIds(out)];
  assert.deepEqual(used.filter((id) => !known.has(id)), []);
  assert.equal(used.length, known.size, "an entity the board has is on no page");
  const all = registry("a", "h", { aux: true });
  const onPages = entityIds(dashboard({}, hass(device("a", "Van")), all));
  assert.deepEqual(all.map((e) => e.entity_id).filter((id) => !onPages.has(id)), [], "an entity only some boards have is on no page");
});

test("the AUX wires show only on a board that has them", () => {
  const without = dashboard({}, hass(device("a", "Van")), registry("a", "h"));
  assert.ok(!headings(without.views[1]).includes("AUX wires"));
  assert.ok(!headings(without.views[1]).includes("Not found on this heater"));
  const withAux = dashboard({}, hass(device("a", "Van")), registry("a", "h", { aux: true }));
  assert.ok(headings(withAux.views[1]).includes("AUX wires"));
});

test("an entity the firmware no longer has, or a disabled one, is left out and named on Details", () => {
  const reg = registry("a", "h").filter((e) => e.original_name !== "Fuel left")
    .map((e) => (e.original_name === "Supply voltage" ? { ...e, disabled_by: "user" } : e));
  const out = dashboard({}, hass(device("a", "Van")), reg);
  assert.ok(!JSON.stringify(out).includes('"$'));
  assert.ok(![...entityIds(out)].includes("sensor.h_supply_voltage"));
  const details = JSON.stringify(out.views[1]);
  assert.ok(details.includes("Not found on this heater") && details.includes("Fuel left") && details.includes("Supply voltage"));
});

test("with no heater the dashboard is one note on how to add it", () => {
  const out = dashboard({}, hass(), []);
  assert.equal(out.views.length, 1);
  assert.match(JSON.stringify(out), /No Flamekeeper heater was found/);
});

test("with two heaters the picked one is shown", () => {
  const two = hass(device("a", "Van"), device("b", "Boat"));
  const reg = [...registry("a", "van"), ...registry("b", "boat")];
  const picked = dashboard({ device_id: "a" }, two, reg);
  assert.equal(picked.title, "Van");
  assert.ok([...entityIds(picked)].every((id) => id.includes(".van_")));
  const unpicked = dashboard({}, two, reg);
  assert.equal(unpicked.title, "Boat");
  assert.match(JSON.stringify(unpicked.views[0].sections[0].cards[0]), /first of 2 heaters/);
  const gone = dashboard({ device_id: "c" }, two, reg);
  assert.match(JSON.stringify(gone.views[0].sections[0].cards[0]), /picked in this dashboard's settings is gone; showing \*\*Boat/);
});

test("the heat exchanger and the fuel tank are the dashboard's own cards, with their settings' ids", () => {
  const out = dashboard({}, hass(device("a", "Van")), registry("a", "h"));
  const cards = out.views[0].sections.flatMap((s) => s.cards);
  const exchanger = cards.find((c) => c.type === "custom:flamekeeper-exchanger-card");
  assert.equal(exchanger.builds_below, "number.h_carbon_builds_below");
  assert.equal(cards.find((c) => c.type === "custom:flamekeeper-fuel-card").stop, "number.h_stop_the_heater_at");
});

test("the heat exchanger's zones follow the settings, and fold away with tracking off", () => {
  const on = exchangerZones({ buildsBelow: 135, burnsOff: 200, tracking: true });
  assert.deepEqual(on.tops, [100, 135, 220, 235, 250, 270]); // green to 220 C at least
  assert.deepEqual([14, 120, 210, 230, 240, 300].map((c) => on.zoneAt(c).key),
    ["cold", "burning_cold", "clean_burn", "burn_off", "derating", "overheat"]);
  const off = exchangerZones({ buildsBelow: 135, burnsOff: 200, tracking: false });
  assert.deepEqual(off.tops, [100, 100, 235, 235, 250, 270]);
  assert.equal(off.zoneAt(187).key, "clean_burn");
});

/** A Home Assistant with these states: id -> [state, unit]. */
const withStates = (states, { dark = false } = {}) => ({
  states: Object.fromEntries(Object.entries(states).map(([id, [state, unit]]) => [id, { state: String(state), attributes: unit ? { unit_of_measurement: unit } : {} }])),
  themes: { darkMode: dark },
  locale: { language: "en", number_format: "language" },
});
const exchanger = {
  entity: "sensor.x", carbon: "sensor.carbon", builds_below: "number.builds",
  burns_off: "number.burns", tracking: "switch.track",
};
const settingsC = { "number.builds": [135, "°C"], "number.burns": [200, "°C"], "switch.track": ["on"] };

test("the heat exchanger card reads °F against settings in °C", () => {
  const m = exchangerModel(withStates({ ...settingsC, "sensor.x": [400, "°F"], "sensor.carbon": [0, "%"] }), exchanger);
  assert.equal(m.state, "Clean burn");
  assert.equal(m.value, "400 °F");
  assert.deepEqual(m.ticks.map((t) => t.text), ["122", "212", "275", "428", "518"]);
});

test("the heat exchanger card says burning off above the board's own setting", () => {
  const m = exchangerModel(withStates({ ...settingsC, "sensor.x": [210, "°C"], "sensor.carbon": [24, "%"] }), exchanger);
  assert.equal(m.state, "Clean burn"); // the zone stays green to 220 C
  assert.deepEqual([m.carbon.percent, m.carbon.words], [24, "burning off"]);
  assert.equal(m.label, "Heat exchanger: 210 °C, Clean burn. Carbon buildup 24 %, burning off.");
});

test("close settings drop the tick that would overlap", () => {
  const m = exchangerModel(withStates({ ...settingsC, "number.builds": [105, "°C"], "sensor.x": [150, "°C"] }), exchanger);
  assert.deepEqual(m.ticks.map((t) => t.text), ["50", "100", "220", "270"]);
});

test("with every state unavailable the cards say so", () => {
  const none = withStates({});
  const m = exchangerModel(none, exchanger);
  assert.deepEqual([m.value, m.state, m.marker], ["—", "No reading", null]);
  const f = fuelModel(none, { entity: "sensor.fuel", tank_size: "number.tank" });
  assert.deepEqual([f.value, f.level, f.line], ["—", null, ""]);
});

test("the fuel card asks for a tank size, and converts a run in gallons to the tank's litres", () => {
  const card = { entity: "sensor.fuel", tank_size: "number.tank", low: "number.low", stop: "number.stop", this_run: "sensor.run", rate: "sensor.rate" };
  const empty = fuelModel(withStates({ "sensor.fuel": [0, "%"], "number.tank": [0, "L"], "number.low": [20, "%"] }), card);
  assert.match(empty.line, /^Set the tank size/);
  assert.deepEqual(empty.marks, []);
  const gallons = fuelModel(withStates({ "sensor.fuel": [50, "%"], "number.tank": [20, "L"], "sensor.run": [1, "gal"], "sensor.rate": [0, "gal/h"] }), card);
  assert.equal(gallons.line, "10.0 L left of 20.0 L · 3.8 L this run");
  // While it burns: the time until the heater stops at its fuel level, as the app counts it.
  const burning = fuelModel(withStates({ "sensor.fuel": [18, "%"], "number.tank": [20, "L"], "number.stop": [10, "%"], "sensor.rate": [0.28, "L/h"] }), card);
  assert.equal(burning.line, "3.6 L left · 6.7 L/day · 5 h 40 min at this rate");
});

test("a zone's colour follows a dark theme", () => {
  const states = { ...settingsC, "sensor.x": [180, "°C"] };
  assert.equal(exchangerModel(withStates(states), exchanger).tint, "#4a9954");
  assert.equal(exchangerModel(withStates(states, { dark: true }), exchanger).tint, "#4fa45a");
});

test("the fuel range is worded as in the app, and absent when nothing burns", () => {
  assert.equal(fuelRangeText(0.15, 0.2), "45 min at this rate");
  assert.equal(fuelRangeText(0.667, 0.2), "3 h 20 min at this rate");
  assert.equal(fuelRangeText(10.8, 0.28), "39 h at this rate");
  assert.equal(fuelRangeText(20, 0.28), "3 days at this rate");
  assert.equal(fuelRangeText(10.8, 0), "");
  assert.equal(fuelRangeText(10.8, null), "");
});

test("a card keeps its place when the heater lacks an entity the page marks optional", () => {
  const reg = registry("a", "h").filter((e) => e.original_name !== "Fuel used this run");
  const cards = dashboard({}, hass(device("a", "Van")), reg).views[0].sections.flatMap((s) => s.cards);
  const fuel = cards.find((c) => c.type === "custom:flamekeeper-fuel-card");
  assert.ok(fuel && !("this_run" in fuel));
});

test("a history line spans the window on its own scale, and a reading holds until the next", () => {
  const { line, low, high } = plotPath([[0, 10], [50, 30]], 0, 100);
  assert.equal(line, "M0.0 96.0L500.0 96.0L500.0 4.0L1000 4.0");
  assert.deepEqual([low, high], [10, 30]);
  assert.equal(plotPath([], 0, 100).line, "");
});

const dial = { entity: "climate.h", state: "sensor.state", fault: "sensor.fault", started_by: "sensor.by", heat_mode: "select.mode", power: "number.power" };
const climate = (state, extra = {}, unit = "°C") => {
  const hass = withStates({ "sensor.state": ["Heating"], "sensor.fault": ["None"], "sensor.by": ["Phone"], "select.mode": ["Temperature"], ...extra });
  hass.config = { unit_system: { temperature: unit } };
  hass.states["climate.h"] = { state, attributes: { temperature: 20, current_temperature: 18.4, min_temp: 5, max_temp: 35 } };
  hass.states["number.power"] = { state: "60", attributes: { min: 1, max: 100, unit_of_measurement: "%" } };
  return hass;
};

test("the dial changes what the heater runs by: the target, the power, or the fan's power", () => {
  const target = dialModel(climate("heat"), dial);
  assert.deepEqual([target.measure, target.value, target.mode, target.tone], ["target", 20, "temperature", "heating"]);
  const power = dialModel(climate("heat", { "select.mode": ["Power level"] }), dial);
  assert.deepEqual([power.measure, power.value, power.mode], ["power", 60, "power"]);
  const fan = dialModel(climate("fan_only", { "sensor.state": ["Fan only"] }), dial);
  assert.deepEqual([fan.measure, fan.value, fan.mode, fan.tone], ["fan", 60, "fan_only", "fan"]);
  const off = dialModel(climate("off", { "sensor.state": ["Off"], "select.mode": ["Power level"] }), dial);
  assert.deepEqual([off.measure, off.mode], ["power", "off"]);
});

test("the dial says a fault, and locks while the board is away", () => {
  assert.equal(dialModel(climate("off", { "sensor.fault": ["Flame-out"] }), dial).word, "Fault");
  assert.equal(dialModel(climate("unavailable"), dial).live, false);
});

test("− and + step on the dial's grid and stop at the board's limits", () => {
  const c = { min: 5, max: 35, step: 0.5 };
  assert.deepEqual([dialStep({ value: 20, limits: c }, 1), dialStep({ value: 20.3, limits: c }, 1), dialStep({ value: 20.3, limits: c }, -1)], [20.5, 20.5, 20]);
  assert.equal(dialStep({ value: 35, limits: c }, 1), null);
  assert.equal(dialStep({ value: 62, limits: { min: 5, max: 100, step: 5 } }, -1), 60);
});

test("a setting's − and + stay on the number's own grid and inside its range", () => {
  assert.equal(numberStep(0.022, { min: 0.01, max: 0.1, step: 0.001 }, 1), 0.023);
  assert.equal(numberStep(-0.1, { min: -10, max: 10, step: 0.1 }, 1), 0);
  assert.equal(numberStep(100, { min: 1, max: 100, step: 1 }, 1), null);
});

test("carbon monoxide is said in words, and an alarm over all", () => {
  const card = { entity: "sensor.co", sensor: "sensor.s" };
  const said = (ppm, s) => monoxideModel(withStates({ "sensor.co": [ppm, "ppm"], "sensor.s": [s] }), card);
  assert.deepEqual([said(3, "OK").words, said(3, "OK").tone], ["Sensor OK", "green"]);
  assert.match(said(80, "OK").words, /ventilate/);
  assert.deepEqual([said(20, "Alarm").words, said(20, "Alarm").tone], ["Alarm · heater stopped", "red"]);
});

test("the power card marks a target only in power level mode", () => {
  const card = { entity: "sensor.p", state: "sensor.state", mode: "select.mode", target: "number.power" };
  const said = (mode, state, p) => powerModel(withStates({ "sensor.p": [p, "%"], "sensor.state": [state], "select.mode": [mode], "number.power": [60, "%"] }), card);
  assert.deepEqual([said("Temperature", "Heating", 40).target, said("Power level", "Heating", 40).target], [null, 60]);
  assert.equal(said("Power level", "Off", 0).value, "Off");
  assert.deepEqual([said("Temperature", "Fan only", 15).value, said("Temperature", "Fan only", 15).level], ["Off", 0]); // the fan's power is not the burner's
});

test("Settings keeps the app's pages in order and drops a row the board lacks", () => {
  const reg = registry("a", "h").filter((e) => e.original_name !== "Web API temperature offset");
  const card = dashboard({}, hass(device("a", "Van")), reg).views[2].sections[0].cards[0];
  assert.deepEqual(card.groups[0].pages.map((p) => p.key), ["about", "battery", "thermostat", "mixture", "fuel", "maintenance"]);
  const rows = card.groups[0].pages[2].sections.flatMap((s) => s.rows);
  assert.ok(!JSON.stringify(rows).includes("web_api"));
  assert.ok(rows.find((r) => r.entity === "switch.h_pause_when_warm").help);
});

test("a row shows by its condition, and also when its condition's entity is unknown", () => {
  const h = withStates({ "switch.pause": ["off"] });
  assert.equal(rowShown(h, { when: { entity: "switch.pause", state: "on" } }), false);
  assert.equal(rowShown(h, { when: { state: "on" } }), true);
});

test("a long time is said in hours or days", () => {
  assert.deepEqual([durationText(11100), durationText(154321)], ["3 h 5 min", "1 d 18 h"]);
});

test("Boost below target names the board's minutes, and says a value of its own as custom", () => {
  const cards = dashboard({}, hass(device("a", "Van")), registry("a", "h")).views[3].sections.flatMap((s) => s.cards);
  const { choices, name } = cards.flatMap((c) => c.rows || []).find((r) => r.entity === "number.h_thermostat_catch_up_time");
  assert.equal(name, "Boost below target");
  assert.deepEqual(choices.map((c) => [c.name, c.value]), [["Off", 0], ["Slow", 60], ["Medium", 30], ["Fast", 15]]);
  assert.deepEqual([choiceName(choices, 30, "30 min"), choiceName(choices, 45, "45 min"), choiceName(choices, null, "")], ["Medium", "Custom (45 min)", "—"]);
});
