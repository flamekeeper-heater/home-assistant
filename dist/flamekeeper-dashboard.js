// Flamekeeper dashboard for Home Assistant. Built by tools/build.py from src/strategy.js,
// dashboard/*.yaml and entities.yaml: change those, not this file.
export const VIEWS = [{"title":"Overview","path":"overview","icon":"mdi:radiator","type":"sections","max_columns":2,"badges":[{"type":"entity","entity":"$room_temperature"},{"type":"entity","entity":"$fuel_left"},{"type":"entity","entity":"$supply_voltage"}],"sections":[{"type":"grid","cards":[{"type":"heading","heading":"Heater","icon":"mdi:radiator"},{"type":"tile","entity":"$run_state","name":"Heater board not reachable","icon":"mdi:lan-disconnect","color":"red","state_content":["last_changed"],"grid_options":{"columns":"full"},"visibility":[{"condition":"state","entity":"$run_state","state":"unavailable"}]},{"type":"tile","entity":"$setup","name":"Setup","grid_options":{"columns":"full"},"color":"orange","visibility":[{"condition":"state","entity":"$setup","state_not":["Set up","unavailable","unknown"]}]},{"type":"tile","entity":"$alerts","name":"Alerts","color":"red","grid_options":{"columns":6},"visibility":[{"condition":"state","entity":"$alerts","state_not":["None","unavailable","unknown"]}]},{"type":"tile","entity":"$clear_alerts","name":"Clear","hide_state":true,"grid_options":{"columns":6},"tap_action":{"action":"perform-action","perform_action":"button.press","target":{"entity_id":"$clear_alerts"}},"visibility":[{"condition":"state","entity":"$alerts","state_not":["None","unavailable","unknown"]}]},{"type":"tile","entity":"$fault","name":"Heater fault","color":"red","state_content":["state","last_changed"],"grid_options":{"columns":6},"visibility":[{"condition":"state","entity":"$fault","state_not":["None","unavailable","unknown"]}]},{"type":"tile","entity":"$reset_heater_fault","name":"Reset","hide_state":true,"grid_options":{"columns":6},"tap_action":{"action":"perform-action","perform_action":"button.press","target":{"entity_id":"$reset_heater_fault"},"confirmation":{"text":"Reset the heater's fault?"}},"visibility":[{"condition":"state","entity":"$fault","state_not":["None","unavailable","unknown"]}]},{"type":"thermostat","entity":"$heater","name":"Heater","show_current_as_primary":true,"grid_options":{"columns":"full","rows":5},"features":[{"type":"climate-hvac-modes","style":"icons","hvac_modes":["off","heat","fan_only"]}]},{"type":"tile","entity":"$heat_mode","name":"Heat by","icon":"mdi:tune-variant","grid_options":{"columns":"full","rows":1},"features_position":"inline","features":[{"type":"select-options"}]},{"type":"tile","entity":"$power","name":"Power","icon":"mdi:speedometer","grid_options":{"columns":"full","rows":1},"features_position":"inline","features":[{"type":"numeric-input","style":"slider"}],"visibility":[{"condition":"or","conditions":[{"condition":"state","entity":"$heat_mode","state":"Power level"},{"condition":"state","entity":"$heater","state":"fan_only"}]}]},{"type":"tile","entity":"$run_state","name":"State","state_content":["state","last_changed"],"grid_options":{"columns":6}},{"type":"tile","entity":"$power_demand","name":"Burning at","grid_options":{"columns":6}},{"type":"tile","entity":"$run_started_by","name":"Started by","grid_options":{"columns":6},"visibility":[{"condition":"state","entity":"$run_started_by","state_not":["Not running","unavailable","unknown"]}]},{"type":"markdown","text_only":true,"content":"This run stops by itself if Home Assistant is away for 15 minutes.","visibility":[{"condition":"state","entity":"$run_started_by","state":"Home Assistant"}]},{"type":"tile","entity":"$failsafe_time_left","name":"Failsafe","grid_options":{"columns":6},"visibility":[{"condition":"state","entity":"$run_started_by","state":"Home Assistant"},{"condition":"numeric_state","entity":"$failsafe_time_left","above":0}]},{"type":"heading","heading":"Fuel and battery","icon":"mdi:barrel"},{"type":"custom:flamekeeper-fuel-card","entity":"$fuel_left","tank_size":"$tank_size","low":"$low_fuel_alert_at","stop":"$stop_the_heater_at","this_run":"$?fuel_used_this_run","rate":"$?fuel_rate","grid_options":{"columns":"full","rows":"auto"}},{"type":"tile","entity":"$fuel_tank_filled","name":"Tank filled","icon":"mdi:gas-station","hide_state":true,"vertical":true,"grid_options":{"columns":6,"rows":2},"tap_action":{"action":"perform-action","perform_action":"button.press","target":{"entity_id":"$fuel_tank_filled"},"confirmation":{"text":"Mark the tank as full?"}}},{"type":"tile","entity":"$supply_voltage","name":"Battery","grid_options":{"columns":6},"features":[{"type":"trend-graph","hours_to_show":12}]},{"type":"tile","entity":"$carbon_monoxide","name":"Carbon monoxide","grid_options":{"columns":6},"visibility":[{"condition":"state","entity":"$co_sensor","state_not":["Not fitted","unavailable","unknown"]}]},{"type":"tile","entity":"$co_sensor","name":"CO sensor","grid_options":{"columns":6},"visibility":[{"condition":"state","entity":"$co_sensor","state_not":["Not fitted","Alarm","Sensor fault","Too cold","unavailable","unknown"]}]},{"type":"tile","entity":"$co_sensor","name":"CO sensor","color":"red","grid_options":{"columns":6},"visibility":[{"condition":"state","entity":"$co_sensor","state":["Alarm","Sensor fault","Too cold"]}]}]},{"type":"grid","cards":[{"type":"heading","heading":"Burn","icon":"mdi:fire","badges":[{"type":"entity","entity":"$room_temperature"}]},{"type":"custom:flamekeeper-exchanger-card","entity":"$heat_exchanger_temperature","carbon":"$carbon_buildup","flame_out":"$low_flame_stop_temperature","builds_below":"$carbon_builds_below","burns_off":"$carbon_burns_off_above","tracking":"$track_carbon_buildup","grid_options":{"columns":"full","rows":"auto"}},{"type":"gauge","entity":"$fuel_pump_rate","visibility":[{"condition":"state","entity":"$fuel_pump_rate","state_not":["unavailable","unknown"]}],"name":"Fuel pump","needle":true,"min":0,"max":6,"grid_options":{"columns":6,"rows":3}},{"type":"gauge","entity":"$fan_speed","visibility":[{"condition":"state","entity":"$fan_speed","state_not":["unavailable","unknown"]}],"name":"Fan","needle":true,"min":0,"max":6000,"grid_options":{"columns":6,"rows":3}},{"type":"custom:flamekeeper-history-card","hours":12,"state":"$run_state","series":[{"entity":"$heat_exchanger_temperature","name":"Heat exchanger","tone":"burn_off"},{"entity":"$room_temperature","name":"Room","tone":"cold"}],"grid_options":{"columns":"full","rows":"auto"}},{"type":"heading","heading":"Automatic starts","icon":"mdi:snowflake-thermometer"},{"type":"tile","entity":"$frost_protection","name":"Frost protection","grid_options":{"columns":"full"},"features_position":"inline","features":[{"type":"toggle"}]},{"type":"tile","entity":"$frost_protection_temperature","name":"Starts at","grid_options":{"columns":6}},{"type":"tile","entity":"$turn_automatic_starts_back_on","name":"Turn back on","grid_options":{"columns":6},"hide_state":true,"tap_action":{"action":"perform-action","perform_action":"button.press","target":{"entity_id":"$turn_automatic_starts_back_on"}}},{"type":"markdown","text_only":true,"content":"Timers are set in the Flamekeeper app."}]}]},{"title":"Details","path":"details","icon":"mdi:chart-line","type":"sections","max_columns":2,"sections":[{"type":"grid","cards":[{"type":"heading","heading":"Burner","icon":"mdi:fire"},{"type":"custom:flamekeeper-history-card","hours":6,"state":"$run_state","series":[{"entity":"$fuel_pump_rate","name":"Fuel pump","tone":"clean_burn"},{"entity":"$fan_speed","name":"Fan","tone":"cold"}],"grid_options":{"columns":"full","rows":"auto"}},{"type":"entities","entities":[{"entity":"$power_demand"},{"entity":"$fuel_rate"},{"entity":"$fuel_used_this_run"},{"entity":"$glow_plug_power_measured"},{"entity":"$glow_plug_target_power"},{"entity":"$glow_plug_voltage"},{"entity":"$glow_plug_current"},{"entity":"$fan_voltage"},{"entity":"$fan_current"},{"entity":"$pump_current"},{"entity":"$intake_air_temperature"},{"entity":"$altitude"},{"entity":"$fault_reason"}]},{"type":"heading","heading":"Priming","heading_style":"subtitle","icon":"mdi:gas-station"},{"type":"tile","entity":"$prime_fuel_pump","name":"Prime fuel pump","hide_state":true,"grid_options":{"columns":6},"tap_action":{"action":"perform-action","perform_action":"button.press","target":{"entity_id":"$prime_fuel_pump"},"confirmation":{"text":"Prime the fuel pump? Use it only when you are at the heater."}}},{"type":"tile","entity":"$stop_priming","name":"Stop priming","hide_state":true,"grid_options":{"columns":6},"tap_action":{"action":"perform-action","perform_action":"button.press","target":{"entity_id":"$stop_priming"}}},{"type":"tile","entity":"$priming_time_left","name":"Priming time left","grid_options":{"columns":"full"},"visibility":[{"condition":"numeric_state","entity":"$priming_time_left","above":0}]},{"type":"heading","heading":"Board","icon":"mdi:chip"},{"type":"entities","entities":[{"entity":"$controller_status"},{"entity":"$board_temperature"},{"entity":"$barometric_pressure"},{"entity":"$wi_fi_signal"},{"entity":"$relay"},{"entity":"$paired_phones"},{"entity":"$uptime"},{"entity":"$last_reset_reason"}]}]},{"type":"grid","cards":[{"type":"heading","heading":"Upkeep","icon":"mdi:wrench-clock"},{"type":"entities","entities":[{"entity":"$carbon_buildup"},{"entity":"$burner_hours"},{"entity":"$glow_plug_hours"},{"entity":"$fuel_used"},{"entity":"$last_heater_fault"},{"entity":"$heater_fault_log_entries"}]},{"type":"tile","entity":"$reset_carbon_buildup","name":"Reset carbon buildup","hide_state":true,"grid_options":{"columns":"full"},"tap_action":{"action":"perform-action","perform_action":"button.press","target":{"entity_id":"$reset_carbon_buildup"},"confirmation":{"text":"Set the carbon buildup back to 0?"}}},{"type":"tile","entity":"$new_glow_plug_fitted","name":"New glow plug fitted","hide_state":true,"grid_options":{"columns":"full"},"tap_action":{"action":"perform-action","perform_action":"button.press","target":{"entity_id":"$new_glow_plug_fitted"},"confirmation":{"text":"Forget the old glow plug's readings?"}}},{"type":"tile","entity":"$clear_heater_fault_log","name":"Clear heater fault log","grid_options":{"columns":"full"},"hide_state":true,"tap_action":{"action":"perform-action","perform_action":"button.press","target":{"entity_id":"$clear_heater_fault_log"},"confirmation":{"text":"Clear the heater's fault log?"}}},{"type":"heading","heading":"AUX wires","heading_style":"subtitle","icon":"mdi:electric-switch"},{"type":"entities","entities":[{"entity":"$aux1"},{"entity":"$aux1_voltage"},{"entity":"$aux1_switch"},{"entity":"$aux2"},{"entity":"$aux2_voltage"},{"entity":"$aux2_switch"}]},{"type":"heading","heading":"Safety chip firmware","icon":"mdi:progress-upload"},{"type":"entities","entities":[{"entity":"$safety_chip_firmware"},{"entity":"$safety_chip_update_status"},{"entity":"$safety_chip_update_progress"}]},{"type":"tile","entity":"$update_safety_chip_firmware","name":"Update safety chip firmware","grid_options":{"columns":"full"},"hide_state":true,"tap_action":{"action":"perform-action","perform_action":"button.press","target":{"entity_id":"$update_safety_chip_firmware"},"confirmation":{"text":"Update the safety chip's firmware now? The heater must be off."}}}]}]},{"title":"Settings","path":"settings","icon":"mdi:tune","type":"sections","max_columns":2,"sections":[{"type":"grid","cards":[{"type":"heading","heading":"Basic settings","icon":"mdi:radiator"},{"type":"entities","entities":[{"entity":"$heater_name"},{"entity":"$heat_mode"},{"entity":"$low_battery_cut_off"}]},{"type":"heading","heading":"Fuel mixture","icon":"mdi:fire"},{"type":"entities","entities":[{"entity":"$fuel_trim"},{"entity":"$fan_trim"},{"entity":"$altitude_fuel_trim"}]},{"type":"markdown","text_only":true,"content":"Heater size, pump and fan ranges and the check up are set in the Flamekeeper app; use its tuning guide before changing the trims."},{"type":"heading","heading":"Maintenance","icon":"mdi:wrench-clock"},{"type":"entities","entities":[{"entity":"$track_carbon_buildup"},{"entity":"$carbon_buildup_full_after"},{"entity":"$track_glow_plug_wear"}]}]},{"type":"grid","cards":[{"type":"heading","heading":"Thermostat","icon":"mdi:thermostat"},{"type":"entities","entities":[{"entity":"$room_temperature_source"},{"entity":"$room_temperature_sensor"},{"entity":"$pause_when_warm"},{"entity":"$thermostat_max_power"}]},{"type":"heading","heading":"Fuel usage","icon":"mdi:barrel"},{"type":"entities","entities":[{"entity":"$tank_size"},{"entity":"$low_fuel_alert_at"},{"entity":"$stop_the_heater_at"},{"entity":"$fuel_tank_filled"}]},{"type":"heading","heading":"Frost protection","icon":"mdi:snowflake-thermometer"},{"type":"entities","entities":[{"entity":"$frost_protection"},{"entity":"$frost_protection_temperature"},{"entity":"$frost_protection_stop_above"},{"entity":"$frost_protection_power"},{"entity":"$turn_automatic_starts_back_on"}]}]}]},{"title":"Advanced","path":"advanced","icon":"mdi:tune-vertical-variant","type":"sections","max_columns":2,"sections":[{"type":"grid","cards":[{"type":"heading","heading":"Thermostat","icon":"mdi:thermostat"},{"type":"entities","entities":[{"entity":"$thermostat_band"},{"entity":"$thermostat_catch_up_time"},{"entity":"$thermostat_min_power"},{"entity":"$thermostat_ramp_up_per_minute"},{"entity":"$thermostat_ramp_down_per_minute"},{"entity":"$thermostat_stop_above_target"},{"entity":"$thermostat_start_below_target"},{"entity":"$thermostat_min_run_time"},{"entity":"$thermostat_min_off_time"},{"entity":"$power_without_room_temperature"}]},{"type":"heading","heading":"Room temperature","icon":"mdi:home-thermometer"},{"type":"entities","entities":[{"entity":"$wired_sensor_temperature_offset"},{"entity":"$bluetooth_thermometer_offset"},{"entity":"$home_assistant_temperature_offset"}]},{"type":"heading","heading":"Other","icon":"mdi:dots-horizontal"},{"type":"entities","entities":[{"entity":"$low_flame_stop_temperature"},{"entity":"$pump_size"}]},{"type":"markdown","text_only":true,"content":"Heater size, pump and fan ranges and the check up are set in the Flamekeeper app; use its tuning guide before changing the pump size."},{"type":"heading","heading":"Heater parameters","heading_style":"subtitle","icon":"mdi:playlist-edit","visibility":[{"condition":"numeric_state","entity":"$setting_changes_pending","above":0}]},{"type":"entities","visibility":[{"condition":"numeric_state","entity":"$setting_changes_pending","above":0}],"entities":[{"entity":"$settings_status"},{"entity":"$setting_changes_pending"},{"entity":"$save_settings_to_heater"},{"entity":"$discard_setting_changes"}]}]},{"type":"grid","cards":[{"type":"heading","heading":"Fuel mixture","icon":"mdi:fire"},{"type":"entities","entities":[{"entity":"$altitude"},{"entity":"$altitude_offset"},{"entity":"$altitude_trim_minimum_elevation"},{"entity":"$altitude_fuel_reduction_per_1000_m"},{"entity":"$altitude_max_fuel_reduction"},{"entity":"$altitude_smoothing_time"},{"entity":"$altitude_trim_deadband"}]},{"type":"heading","heading":"Maintenance","icon":"mdi:wrench-clock"},{"type":"entities","entities":[{"entity":"$carbon_builds_below"},{"entity":"$carbon_burns_off_above"},{"entity":"$carbon_clear_time"},{"entity":"$glow_plug_wear_alert_at"}]}]}]}];
export const ENTITIES = {"heater":{"domain":"climate","name":"Heater"},"pause_when_warm":{"domain":"switch","name":"Pause when warm"},"altitude_fuel_trim":{"domain":"switch","name":"Altitude fuel trim"},"frost_protection":{"domain":"switch","name":"Frost protection"},"track_carbon_buildup":{"domain":"switch","name":"Track carbon buildup"},"track_glow_plug_wear":{"domain":"switch","name":"Track glow plug wear"},"heat_mode":{"domain":"select","name":"Heat mode"},"room_temperature_source":{"domain":"select","name":"Room temperature source"},"pump_size":{"domain":"number","name":"Pump size"},"tank_size":{"domain":"number","name":"Tank size"},"low_fuel_alert_at":{"domain":"number","name":"Low fuel alert at"},"stop_the_heater_at":{"domain":"number","name":"Stop the heater at"},"carbon_builds_below":{"domain":"number","name":"Carbon builds below"},"carbon_burns_off_above":{"domain":"number","name":"Carbon burns off above"},"glow_plug_wear_alert_at":{"domain":"number","name":"Glow plug wear alert at"},"carbon_buildup_full_after":{"domain":"number","name":"Carbon buildup full after"},"carbon_clear_time":{"domain":"number","name":"Carbon clear time"},"low_flame_stop_temperature":{"domain":"number","name":"Low flame stop temperature"},"low_battery_cut_off":{"domain":"number","name":"Low battery cut-off"},"frost_protection_temperature":{"domain":"number","name":"Frost protection temperature"},"frost_protection_stop_above":{"domain":"number","name":"Frost protection stop above"},"frost_protection_power":{"domain":"number","name":"Frost protection power"},"home_assistant_temperature_offset":{"domain":"number","name":"Home Assistant temperature offset"},"bluetooth_thermometer_offset":{"domain":"number","name":"Bluetooth thermometer offset"},"wired_sensor_temperature_offset":{"domain":"number","name":"Wired sensor temperature offset"},"power":{"domain":"number","name":"Power"},"fuel_trim":{"domain":"number","name":"Fuel trim"},"fan_trim":{"domain":"number","name":"Fan trim"},"thermostat_band":{"domain":"number","name":"Thermostat band"},"thermostat_catch_up_time":{"domain":"number","name":"Thermostat catch-up time"},"thermostat_min_power":{"domain":"number","name":"Thermostat min power"},"thermostat_max_power":{"domain":"number","name":"Thermostat max power"},"thermostat_ramp_up_per_minute":{"domain":"number","name":"Thermostat ramp up per minute"},"thermostat_ramp_down_per_minute":{"domain":"number","name":"Thermostat ramp down per minute"},"thermostat_stop_above_target":{"domain":"number","name":"Thermostat stop above target"},"thermostat_start_below_target":{"domain":"number","name":"Thermostat start below target"},"thermostat_min_run_time":{"domain":"number","name":"Thermostat min run time"},"thermostat_min_off_time":{"domain":"number","name":"Thermostat min off time"},"power_without_room_temperature":{"domain":"number","name":"Power without room temperature"},"altitude_offset":{"domain":"number","name":"Altitude offset"},"altitude_fuel_reduction_per_1000_m":{"domain":"number","name":"Altitude fuel reduction per 1000 m"},"altitude_max_fuel_reduction":{"domain":"number","name":"Altitude max fuel reduction"},"altitude_smoothing_time":{"domain":"number","name":"Altitude smoothing time"},"altitude_trim_deadband":{"domain":"number","name":"Altitude trim deadband"},"altitude_trim_minimum_elevation":{"domain":"number","name":"Altitude trim minimum elevation"},"prime_fuel_pump":{"domain":"button","name":"Prime fuel pump"},"stop_priming":{"domain":"button","name":"Stop priming"},"save_settings_to_heater":{"domain":"button","name":"Save settings to heater"},"discard_setting_changes":{"domain":"button","name":"Discard setting changes"},"update_safety_chip_firmware":{"domain":"button","name":"Update safety chip firmware"},"reset_heater_fault":{"domain":"button","name":"Reset heater fault"},"fuel_tank_filled":{"domain":"button","name":"Fuel tank filled"},"turn_automatic_starts_back_on":{"domain":"button","name":"Turn automatic starts back on"},"clear_alerts":{"domain":"button","name":"Clear alerts"},"reset_carbon_buildup":{"domain":"button","name":"Reset carbon buildup"},"new_glow_plug_fitted":{"domain":"button","name":"New glow plug fitted"},"clear_heater_fault_log":{"domain":"button","name":"Clear heater fault log"},"heater_name":{"domain":"text","name":"Heater name"},"room_temperature_sensor":{"domain":"text","name":"Room temperature sensor"},"room_temperature":{"domain":"sensor","name":"Room temperature"},"fuel_left":{"domain":"sensor","name":"Fuel left"},"carbon_buildup":{"domain":"sensor","name":"Carbon buildup"},"fuel_used":{"domain":"sensor","name":"Fuel used"},"fuel_used_this_run":{"domain":"sensor","name":"Fuel used this run"},"fuel_rate":{"domain":"sensor","name":"Fuel rate"},"burner_hours":{"domain":"sensor","name":"Burner hours"},"glow_plug_hours":{"domain":"sensor","name":"Glow plug hours"},"heat_exchanger_temperature":{"domain":"sensor","name":"Heat exchanger temperature"},"supply_voltage":{"domain":"sensor","name":"Supply voltage"},"fan_speed":{"domain":"sensor","name":"Fan speed"},"fuel_pump_rate":{"domain":"sensor","name":"Fuel pump rate"},"glow_plug_power_measured":{"domain":"sensor","name":"Glow plug power (measured)"},"glow_plug_target_power":{"domain":"sensor","name":"Glow plug target power"},"glow_plug_voltage":{"domain":"sensor","name":"Glow plug voltage"},"glow_plug_current":{"domain":"sensor","name":"Glow plug current"},"fan_voltage":{"domain":"sensor","name":"Fan voltage"},"power_demand":{"domain":"sensor","name":"Power demand"},"altitude":{"domain":"sensor","name":"Altitude"},"priming_time_left":{"domain":"sensor","name":"Priming time left"},"intake_air_temperature":{"domain":"sensor","name":"Intake air temperature"},"carbon_monoxide":{"domain":"sensor","name":"Carbon monoxide"},"setting_changes_pending":{"domain":"sensor","name":"Setting changes pending"},"safety_chip_update_progress":{"domain":"sensor","name":"Safety chip update progress"},"failsafe_time_left":{"domain":"sensor","name":"Failsafe time left"},"heater_fault_log_entries":{"domain":"sensor","name":"Heater fault log entries"},"paired_phones":{"domain":"sensor","name":"Paired phones"},"wi_fi_signal":{"domain":"sensor","name":"Wi-Fi signal"},"uptime":{"domain":"sensor","name":"Uptime"},"run_state":{"domain":"sensor","name":"Run state"},"controller_status":{"domain":"sensor","name":"Controller status"},"setup":{"domain":"sensor","name":"Setup"},"fault":{"domain":"sensor","name":"Fault"},"fault_reason":{"domain":"sensor","name":"Fault reason"},"co_sensor":{"domain":"sensor","name":"CO sensor"},"run_started_by":{"domain":"sensor","name":"Run started by"},"alerts":{"domain":"sensor","name":"Alerts"},"safety_chip_firmware":{"domain":"sensor","name":"Safety chip firmware"},"settings_status":{"domain":"sensor","name":"Settings status"},"safety_chip_update_status":{"domain":"sensor","name":"Safety chip update status"},"relay":{"domain":"sensor","name":"Relay"},"last_heater_fault":{"domain":"sensor","name":"Last heater fault"},"last_reset_reason":{"domain":"sensor","name":"Last reset reason"},"aux1_switch":{"domain":"switch","name":"AUX1 switch"},"aux2_switch":{"domain":"switch","name":"AUX2 switch"},"barometric_pressure":{"domain":"sensor","name":"Barometric pressure"},"aux1_voltage":{"domain":"sensor","name":"AUX1 voltage"},"aux2_voltage":{"domain":"sensor","name":"AUX2 voltage"},"board_temperature":{"domain":"sensor","name":"Board temperature"},"fan_current":{"domain":"sensor","name":"Fan current"},"pump_current":{"domain":"sensor","name":"Pump current"},"aux1":{"domain":"sensor","name":"AUX1"},"aux2":{"domain":"sensor","name":"AUX2"}};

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

/** A row of an `entities` card: named as the firmware names it, unless the page gives a name. */
function row(source, ids) {
  const filled = fill(source, ids);
  if (hasMissing(filled)) return null;
  const key = typeof source.entity === "string" && source.entity.slice(1);
  return filled.name || !ENTITIES[key] ? filled : { ...filled, name: ENTITIES[key].name };
}

/** A card with its ids filled in; null when the heater lacks an entity it needs. */
function card(source, ids) {
  if (source.type === "entities") {
    const rows = source.entities.map((r) => row(r, ids)).filter(Boolean);
    const rest = fill({ ...source, entities: [] }, ids);
    return rows.length && !hasMissing(rest) ? { ...rest, entities: rows } : null;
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
  // An entity the firmware has, missing here: the firmware and this dashboard are out of step.
  const lost = Object.entries(ENTITIES).filter(([key]) => !ids[key]).map(([, entity]) => entity.name);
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
  Priming: "burning_cold", "Updating firmware": "turning_down", Paused: "cold",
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
