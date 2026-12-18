// The strategy against a made-up Home Assistant: node --test tests/
import assert from "node:assert/strict";
import { test } from "node:test";
import { ENTITIES, dashboard, exchangerZones, fuelRangeText, plotPath } from "../dist/flamekeeper-dashboard.js";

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

const headings = (view) => view.sections.flatMap((s) => s.cards).filter((c) => c.type === "heading").map((c) => c.heading);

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

test("an entity the firmware no longer has is left out and named on Details", () => {
  const reg = registry("a", "h").filter((e) => e.original_name !== "Fuel left");
  const out = dashboard({}, hass(device("a", "Van")), reg);
  assert.ok(!JSON.stringify(out).includes('"$'));
  const details = JSON.stringify(out.views[1]);
  assert.ok(details.includes("Not found on this heater") && details.includes("Fuel left"));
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
});

test("the heat exchanger and the fuel tank are the dashboard's own cards, with their settings' ids", () => {
  const out = dashboard({}, hass(device("a", "Van")), registry("a", "h"));
  const cards = out.views[0].sections.flatMap((s) => s.cards);
  const exchanger = cards.find((c) => c.type === "custom:flamekeeper-exchanger-card");
  assert.equal(exchanger.builds_below, "number.h_carbon_builds_below");
  assert.equal(cards.find((c) => c.type === "custom:flamekeeper-fuel-card").stop, "number.h_stop_the_heater_at");
});

test("the heat exchanger's zones follow the settings, and fold away with tracking off", () => {
  const on = exchangerZones({ flameOut: 100, buildsBelow: 135, burnsOff: 200, tracking: true });
  assert.deepEqual(on.tops, [100, 135, 220, 245, 255, 270]); // green to 220 C at least
  assert.deepEqual([14, 120, 210, 230, 250, 300].map((c) => on.zoneAt(c).key),
    ["cold", "burning_cold", "clean_burn", "burn_off", "throttling", "overheat"]);
  const off = exchangerZones({ flameOut: 0, buildsBelow: 135, burnsOff: 200, tracking: false });
  assert.deepEqual(off.tops, [100, 100, 245, 245, 255, 270]);
  assert.equal(off.zoneAt(187).key, "clean_burn");
});

test("the fuel range is worded as in the app, and absent when nothing burns", () => {
  assert.equal(fuelRangeText(0.15, 0.2), "45 min at this rate");
  assert.equal(fuelRangeText(0.667, 0.2), "3 h 20 min at this rate");
  assert.equal(fuelRangeText(10.8, 0.28), "39 h at this rate");
  assert.equal(fuelRangeText(10.8, 0), "");
  assert.equal(fuelRangeText(10.8, null), "");
});

test("a card keeps its place when the heater lacks an entity the page marks optional", () => {
  const reg = registry("a", "h").filter((e) => e.original_name !== "Fuel used this run");
  const cards = dashboard({}, hass(device("a", "Van")), reg).views[0].sections.flatMap((s) => s.cards);
  const fuel = cards.find((c) => c.type === "custom:flamekeeper-fuel-card");
  assert.ok(fuel && !("this_run" in fuel));
});

test("a history line spans the window on its own scale and is held to now", () => {
  const { line, low, high } = plotPath([[0, 10], [50, 30]], 0, 100);
  assert.equal(line, "M0.0 96.0L500.0 4.0L1000 4.0");
  assert.deepEqual([low, high], [10, 30]);
  assert.equal(plotPath([], 0, 100).line, "");
});
