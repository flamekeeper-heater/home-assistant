// Flamekeeper dashboard for Home Assistant. Built by tools/build.py from src/strategy.js,
// dashboard/*.yaml and entities.yaml: change those, not this file.
export const VIEWS = [{"title":"Overview","path":"overview","icon":"mdi:radiator","type":"sections","max_columns":2,"sections":[{"type":"grid","cards":[{"type":"custom:flamekeeper-dial-card","entity":"$heater","state":"$run_state","fault":"$?fault","started_by":"$?run_started_by","heat_mode":"$?heat_mode","power":"$?power","grid_options":{"columns":"full","rows":"auto"}}]},{"type":"grid","cards":[{"type":"custom:flamekeeper-notice-card","entity":"$run_state","title":"Heater board not reachable","text":"Home Assistant has no answer from the board.","since":true,"icon":"mdi:lan-disconnect","grid_options":{"columns":"full","rows":"auto"},"visibility":[{"condition":"state","entity":"$run_state","state":"unavailable"}]},{"type":"custom:flamekeeper-notice-card","entity":"$fault","tone":"fault","text":"Check the heater, then reset the fault.","since":true,"button":"$?reset_heater_fault","action":"Reset","question":"Reset the heater's fault?","grid_options":{"columns":"full","rows":"auto"},"visibility":[{"condition":"state","entity":"$fault","state_not":["None","unavailable","unknown"]}]},{"type":"custom:flamekeeper-notice-card","entity":"$alerts","button":"$?clear_alerts","action":"Clear","grid_options":{"columns":"full","rows":"auto"},"visibility":[{"condition":"state","entity":"$alerts","state_not":["None","unavailable","unknown"]}]},{"type":"custom:flamekeeper-notice-card","entity":"$setup","text":"Finish the setup in the Flamekeeper app.","icon":"mdi:clipboard-check-outline","grid_options":{"columns":"full","rows":"auto"},"visibility":[{"condition":"state","entity":"$setup","state_not":["Set up","unavailable","unknown"]}]},{"type":"custom:flamekeeper-exchanger-card","entity":"$heat_exchanger_temperature","carbon":"$?carbon_buildup","builds_below":"$?carbon_builds_below","burns_off":"$?carbon_burns_off_above","tracking":"$?track_carbon_buildup","grid_options":{"columns":"full","rows":"auto"}},{"type":"custom:flamekeeper-fuel-card","entity":"$fuel_left","tank_size":"$tank_size","low":"$?low_fuel_alert_at","stop":"$?stop_the_heater_at","this_run":"$?fuel_used_this_run","rate":"$?fuel_rate","filled":"$?fuel_tank_filled","grid_options":{"columns":"full","rows":"auto"}},{"type":"custom:flamekeeper-reading-card","entity":"$fuel_used_this_run","name":"This run","icon":"mdi:fire","tone":"heating","cells":[{"entity":"$fuel_rate","name":"Fuel rate"},{"entity":"$run_started_by","name":"Started by"}],"grid_options":{"columns":"full","rows":"auto"},"visibility":[{"condition":"state","entity":"$run_started_by","state_not":["Not running","Fan only","Priming","Check up","unavailable","unknown"]}]},{"type":"custom:flamekeeper-power-card","entity":"$power_demand","state":"$run_state","mode":"$?heat_mode","target":"$?power","reason":"$?power_reason","target_power":"$?target_power","from_room":"$?power_from_thermostat","from_boost":"$?power_from_boost","minimum":"$?thermostat_min_power","climate":"$?heater","room":"$?room_temperature","pause":"$?pause_when_warm","stop_above":"$?thermostat_stop_above_target","ramp_up":"$?thermostat_ramp_up_per_minute","ramp_down":"$?thermostat_ramp_down_per_minute","grid_options":{"columns":"full","rows":"auto"}},{"type":"custom:flamekeeper-reading-card","entity":"$fuel_pump_rate","name":"Fuel pump","icon":"mdi:water-outline","tone":"fuel","small":true,"grid_options":{"columns":6,"rows":"auto"}},{"type":"custom:flamekeeper-reading-card","entity":"$fan_speed","name":"Fan speed","icon":"mdi:fan","tone":"fan","small":true,"grid_options":{"columns":6,"rows":"auto"}},{"type":"custom:flamekeeper-reading-card","entity":"$glow_plug_power_measured","name":"Glow plug","icon":"mdi:lightning-bolt-outline","tone":"glow","line":[{"entity":"$glow_plug_target_power","name":"Target"},{"entity":"$glow_plug_voltage"},{"entity":"$glow_plug_current"}],"grid_options":{"columns":"full","rows":"auto"},"visibility":[{"condition":"or","conditions":[{"condition":"numeric_state","entity":"$glow_plug_power_measured","above":0},{"condition":"numeric_state","entity":"$glow_plug_target_power","above":0}]}]},{"type":"custom:flamekeeper-monoxide-card","entity":"$carbon_monoxide","sensor":"$co_sensor","grid_options":{"columns":"full","rows":"auto"},"visibility":[{"condition":"state","entity":"$co_sensor","state_not":["Not installed","unavailable","unknown"]}]},{"type":"custom:flamekeeper-reading-card","entity":"$supply_voltage","name":"Battery","icon":"mdi:car-battery","tone":"green","grid_options":{"columns":"full","rows":"auto"}},{"type":"markdown","text_only":true,"content":"This run stops by itself if Home Assistant is away for 15 minutes.","visibility":[{"condition":"state","entity":"$run_started_by","state":"Home Assistant"}]}]}]},{"title":"Details","path":"details","icon":"mdi:chart-line","type":"sections","max_columns":2,"sections":[{"type":"grid","cards":[{"type":"custom:flamekeeper-history-card","title":"Last 12 hours","hours":12,"state":"$run_state","series":[{"entity":"$heat_exchanger_temperature","name":"Heat exchanger","tone":"burn_off"},{"entity":"$room_temperature","name":"Room","tone":"cold"},{"entity":"$fuel_pump_rate","name":"Fuel pump","tone":"burning_cold"},{"entity":"$fan_speed","name":"Fan speed","tone":"clean_burn"}],"grid_options":{"columns":"full","rows":"auto"}},{"type":"custom:flamekeeper-list-card","title":"Burner","icon":"mdi:fire","tone":"heating","plain":true,"rows":[{"entity":"$power_demand","name":"Power"},{"entity":"$target_power"},{"entity":"$power_reason"},{"entity":"$fuel_rate"},{"entity":"$fuel_used_this_run"},{"entity":"$glow_plug_power_measured","name":"Glow plug power"},{"entity":"$glow_plug_target_power"},{"entity":"$glow_plug_voltage"},{"entity":"$glow_plug_current"},{"entity":"$fan_voltage"},{"entity":"$fan_current"},{"entity":"$pump_current"},{"entity":"$altitude"},{"entity":"$fault_reason"}],"grid_options":{"columns":"full","rows":"auto"}}]},{"type":"grid","cards":[{"type":"custom:flamekeeper-list-card","title":"Power now","icon":"mdi:speedometer","tone":"heating","plain":true,"rows":[{"entity":"$thermostat_min_power","name":"Minimum power","dot":"minimum"},{"entity":"$power_from_thermostat","name":"Thermostat","dot":"room","signed":true},{"entity":"$power_from_boost","name":"Boost below target","dot":"heating","signed":true},{"entity":"$target_power"}],"grid_options":{"columns":"full","rows":"auto"},"visibility":[{"condition":"state","entity":"$power_from_thermostat","state_not":["unavailable","unknown"]},{"condition":"state","entity":"$power_reason","state_not":"Warming up"}]},{"type":"custom:flamekeeper-list-card","title":"Upkeep","icon":"mdi:wrench-outline","tone":"glow","plain":true,"rows":[{"entity":"$carbon_buildup"},{"entity":"$burner_hours"},{"entity":"$glow_plug_hours"},{"entity":"$fuel_used"},{"entity":"$last_heater_fault"},{"entity":"$heater_fault_log_entries"},{"entity":"$clear_heater_fault_log","ask":"Clear the heater's fault log?"}],"grid_options":{"columns":"full","rows":"auto"}},{"type":"custom:flamekeeper-list-card","title":"AUX wires","icon":"mdi:electric-switch","tone":"fan","plain":true,"rows":[{"entity":"$aux1"},{"entity":"$aux1_voltage"},{"entity":"$aux1_switch"},{"entity":"$aux2"},{"entity":"$aux2_voltage"},{"entity":"$aux2_switch"}],"grid_options":{"columns":"full","rows":"auto"}},{"type":"custom:flamekeeper-list-card","title":"Board","icon":"mdi:chip","tone":"green","plain":true,"rows":[{"entity":"$controller_status"},{"entity":"$board_temperature"},{"entity":"$barometric_pressure"},{"entity":"$wi_fi_signal"},{"entity":"$relay"},{"entity":"$paired_phones"},{"entity":"$uptime"},{"entity":"$last_reset_reason"}],"grid_options":{"columns":"full","rows":"auto"}},{"type":"custom:flamekeeper-list-card","title":"Safety chip firmware","icon":"mdi:shield-outline","tone":"cooling","plain":true,"rows":[{"entity":"$safety_chip_firmware","name":"Version"},{"entity":"$safety_chip_update_status","name":"Update status"},{"entity":"$safety_chip_update_progress","name":"Update progress"},{"entity":"$update_safety_chip_firmware","ask":"Update the safety chip's firmware now? The heater must be off."}],"grid_options":{"columns":"full","rows":"auto"}}]}]},{"title":"Settings","path":"settings","icon":"mdi:cog","type":"sections","max_columns":2,"sections":[{"type":"grid","column_span":2,"cards":[{"type":"custom:flamekeeper-settings-card","grid_options":{"columns":"full","rows":"auto"},"groups":[{"title":"Heater","pages":[{"key":"about","title":"Heater name","title_entity":"$?heater_name","icon":"mdi:fire","tile":"#5c5c60","sections":[{"help":true,"rows":[{"entity":"$heater_name"}]}]},{"key":"battery","title":"Battery","icon":"mdi:battery","tile":"#20844a","sections":[{"rows":[{"entity":"$supply_voltage"}]},{"help":true,"rows":[{"entity":"$low_battery_cut_off"}],"note":"The heater stops when the battery stays below the cut-off for 30 seconds."}]},{"key":"thermostat","title":"Thermostat","icon":"mdi:thermometer","tile":"#e2401c","sections":[{"title":"Room sensor","rows":[{"entity":"$room_temperature_source","choices":true}]},{"help":true,"rows":[{"entity":"$room_temperature"},{"entity":"$room_temperature_sensor","name":"Home Assistant sensor","when":{"entity":"$?room_temperature_source","state":"Home Assistant"}},{"entity":"$wired_sensor_temperature_offset","when":{"entity":"$?room_temperature_source","state":"Wired sensor"}},{"entity":"$bluetooth_thermometer_offset","when":{"entity":"$?room_temperature_source","state":"Bluetooth thermometer"}},{"entity":"$home_assistant_temperature_offset","when":{"entity":"$?room_temperature_source","state":"Home Assistant"}},{"entity":"$intake_air_temperature_offset","when":{"entity":"$?room_temperature_source","state":"Intake air"}},{"entity":"$web_api_temperature_offset","when":{"entity":"$?room_temperature_source","state":"Web API"}}]},{"title":"Thermostat","help":true,"rows":[{"entity":"$thermostat_max_power"},{"entity":"$pause_when_warm"},{"entity":"$thermostat_stop_above_target","when":{"entity":"$?pause_when_warm","state":"on"}},{"entity":"$thermostat_start_below_target","when":{"entity":"$?pause_when_warm","state":"on"}},{"entity":"$thermostat_min_run_time","when":{"entity":"$?pause_when_warm","state":"on"}},{"entity":"$thermostat_min_off_time","when":{"entity":"$?pause_when_warm","state":"on"}},{"view":"advanced","name":"Advanced"}]}]},{"key":"mixture","title":"Fuel mixture","icon":"mdi:fan","tile":"#2d48b4","sections":[{"title":"Fuel pump","rows":[{"entity":"$pump_size"}],"note":"The size is how much fuel the pump moves in one stroke, as marked on the pump."},{"title":"Trims","help":true,"rows":[{"entity":"$fuel_trim"},{"entity":"$fan_trim"}],"note":"Change these as the app's Tuning guide says: after setup, or when the heater burns cold, smokes or loses its flame. A wrong fuel and air mix can damage the heater. The heater size and the pump and fan limits are set in the app."},{"title":"Altitude","help":true,"rows":[{"entity":"$altitude_fuel_trim"},{"view":"advanced","name":"Advanced"}]}]},{"key":"fuel","title":"Fuel usage","icon":"mdi:gas-station","tile":"#b06a00","sections":[{"rows":[{"entity":"$fuel_left","tank_size":"$tank_size","low":"$?low_fuel_alert_at","stop":"$?stop_the_heater_at","rate":"$?fuel_rate"},{"entity":"$fuel_used","name":"Lifetime"},{"entity":"$fuel_tank_filled","name":"Tank filled","ask":"Mark the tank as full?"}],"note":"The heater counts fuel from the pump's strokes; it does not measure the tank. Tap Tank filled after refueling."},{"fold":"Configure","help":true,"rows":[{"entity":"$tank_size"},{"entity":"$low_fuel_alert_at"},{"entity":"$stop_the_heater_at"}]},{"title":"Fuel line","rows":[{"entity":"$prime_fuel_pump","name":"Prime the fuel line","ask":"Prime the fuel line? Use it only when you are at the heater."},{"entity":"$priming_time_left","when":{"entity":"$?run_state","state":"Priming"}},{"entity":"$stop_priming","when":{"entity":"$?run_state","state":"Priming"}}],"note":"Runs the pump alone to fill an empty line. Only from off."}]},{"key":"maintenance","title":"Maintenance","icon":"mdi:wrench","tile":"#7a6a8a","sections":[{"title":"Carbon buildup","rows":[{"entity":"$track_carbon_buildup"},{"entity":"$carbon_buildup","bar":true},{"entity":"$reset_carbon_buildup","name":"Reset","ask":"Set the carbon buildup back to 0?"}],"note":"Burning cold leaves carbon (soot) in the heater. This is an estimate of it: it grows while the heater burns cold and shrinks while it burns hot. Reset sets it to 0 after cleaning the heater by hand."},{"fold":"How it is counted","help":true,"rows":[{"entity":"$carbon_builds_below"},{"entity":"$carbon_buildup_full_after"},{"entity":"$carbon_burns_off_above"},{"entity":"$carbon_clear_time"}]},{"title":"Glow plug","rows":[{"entity":"$track_glow_plug_wear"},{"entity":"$glow_plug_wear_alert_at"},{"entity":"$new_glow_plug_installed","ask":"Forget the old glow plug's readings?"}],"note":"At each start the heater measures the glow plug's resistance while hot. A worn plug drifts away from its first readings. Three starts in a row past the limit raise an alert."}]}]},{"title":"Schedule","pages":[{"key":"frost","title":"Frost protection","icon":"mdi:snowflake","tile":"#1678e8","sections":[{"rows":[{"entity":"$frost_protection"},{"entity":"$frost_protection_temperature","name":"Start below"},{"entity":"$frost_protection_stop_above","name":"Stop when warmer by"},{"entity":"$frost_protection_power","name":"Power"}],"note":"Starts the heater at a fixed power when the room gets this cold, and stops it once the room is that much warmer. Turning the heater off during such a run turns frost protection off."},{"rows":[{"entity":"$turn_automatic_starts_back_on"}],"note":"After a problem, frost protection and the timers wait until you turn them on again. Timers are set in the Flamekeeper app."}]}]}]}]}]},{"title":"Advanced","path":"advanced","icon":"mdi:tune-vertical-variant","type":"sections","max_columns":2,"sections":[{"type":"grid","cards":[{"type":"custom:flamekeeper-list-card","title":"Thermostat","help":true,"rows":[{"entity":"$thermostat_band"},{"entity":"$thermostat_catch_up_time","name":"Boost below target","choices":[{"name":"Off","value":0},{"name":"Slow","value":60},{"name":"Medium","value":30},{"name":"Fast","value":15}],"help":"Adds power little by little while the room stays below the target. Fast gets there sooner but may overshoot a little."},{"entity":"$thermostat_min_power"},{"entity":"$thermostat_ramp_up_per_minute"},{"entity":"$thermostat_ramp_down_per_minute"},{"entity":"$power_without_room_temperature"}],"grid_options":{"columns":"full","rows":"auto"}}]},{"type":"grid","cards":[{"type":"custom:flamekeeper-list-card","title":"Altitude","help":true,"rows":[{"entity":"$altitude"},{"entity":"$altitude_offset"},{"entity":"$altitude_trim_minimum_elevation"},{"entity":"$altitude_fuel_reduction_per_1000_m"},{"entity":"$altitude_max_fuel_reduction"},{"entity":"$altitude_smoothing_time"},{"entity":"$altitude_trim_deadband"}],"grid_options":{"columns":"full","rows":"auto"}},{"type":"custom:flamekeeper-list-card","title":"Heater parameters","rows":[{"entity":"$settings_status"},{"entity":"$setting_changes_pending"},{"entity":"$save_settings_to_heater"},{"entity":"$discard_setting_changes"}],"note":"Not in effect until you save them to the heater.","grid_options":{"columns":"full","rows":"auto"},"visibility":[{"condition":"numeric_state","entity":"$setting_changes_pending","above":0}]}]}]}];
export const ENTITIES = {"heater":{"domain":"climate","name":"Heater"},"pause_when_warm":{"domain":"switch","name":"Pause when warm","note":"Lets the thermostat stop the heater when the room is warm enough, and start it again when the room cools."},"altitude_fuel_trim":{"domain":"switch","name":"Altitude fuel trim","note":"Takes fuel away as the altitude rises (from the heater's pressure sensor), so the heater burns clean in thin air."},"frost_protection":{"domain":"switch","name":"Frost protection","note":"Starts the heater by itself when the room gets this cold, and stops it once the room is warmer again."},"track_carbon_buildup":{"domain":"switch","name":"Track carbon buildup","note":"Counts carbon building up when the heater burns cool, and clearing when it burns hot. Off: no carbon buildup or alert."},"track_glow_plug_wear":{"domain":"switch","name":"Track glow plug wear","note":"Watches the glow plug's resistance at each start for wear. Off: no wear alert; the readings are still taken."},"heat_mode":{"domain":"select","name":"Heat mode","note":"Heat at a fixed power level, or to a temperature."},"room_temperature_source":{"domain":"select","name":"Room temperature source","note":"The thermometer the thermostat goes by: the wired sensor, a Bluetooth thermometer, Home Assistant, the intake air (not precise: the heater's own heat warms it) or the board's web API. Only this one is used: with no reading from it, the room temperature is unknown."},"pump_size":{"domain":"number","name":"Pump size","note":"Fuel per pump stroke, marked on the pump: 0.022 mL on most heaters. Every fuel figure scales with it."},"tank_size":{"domain":"number","name":"Tank size","note":"How much the fuel tank holds, to estimate the fuel left. The lowest setting turns the estimate off."},"low_fuel_alert_at":{"domain":"number","name":"Low fuel alert at","note":"Alerts when the estimated fuel left falls to this. The lowest setting never alerts."},"stop_the_heater_at":{"domain":"number","name":"Stop the heater at","note":"At this much fuel left the heater stops and refuses starts, before the pump draws air. The lowest setting never stops."},"carbon_builds_below":{"domain":"number","name":"Carbon builds below","note":"Burning with the heat exchanger cooler than this adds to the carbon buildup."},"carbon_burns_off_above":{"domain":"number","name":"Carbon burns off above","note":"Burning with the heat exchanger hotter than this takes carbon off, faster the hotter it runs."},"glow_plug_wear_alert_at":{"domain":"number","name":"Glow plug wear alert at","note":"How far from its first readings the glow plug may drift, three starts in a row, before the alert."},"carbon_buildup_full_after":{"domain":"number","name":"Carbon buildup full after","note":"Hours of burning cold that take the carbon buildup to 100 %."},"carbon_clear_time":{"domain":"number","name":"Carbon clear time","note":"Time above Carbon burns off above that clears a full carbon buildup."},"low_battery_cut_off":{"domain":"number","name":"Low battery cut-off","note":"Below this the heater stops and will not start, to keep the battery able to restart it. The lowest setting is off."},"frost_protection_temperature":{"domain":"number","name":"Frost protection temperature","note":"The room temperature at which frost protection starts the heater."},"frost_protection_stop_above":{"domain":"number","name":"Frost protection stop above","note":"Frost protection stops the heater once the room is this much above its temperature."},"frost_protection_power":{"domain":"number","name":"Frost protection power","note":"The fixed power a frost protection run burns at, until the room reaches the stop temperature."},"home_assistant_temperature_offset":{"domain":"number","name":"Home Assistant temperature offset","note":"Added to the room temperature from Home Assistant."},"bluetooth_thermometer_offset":{"domain":"number","name":"Bluetooth thermometer offset","note":"Added to the Bluetooth thermometer's readings."},"wired_sensor_temperature_offset":{"domain":"number","name":"Wired sensor temperature offset","note":"Added to the room temperature from the wired sensor."},"intake_air_temperature_offset":{"domain":"number","name":"Intake air temperature offset","note":"Added to the intake air temperature."},"web_api_temperature_offset":{"domain":"number","name":"Web API temperature offset","note":"Added to the room temperature from the web API."},"power":{"domain":"number","name":"Power","note":"The power the heater runs at in power level mode, and the fan's in fan only."},"fuel_trim":{"domain":"number","name":"Fuel trim","note":"Adds or removes fuel at every power level. Less if the exhaust smokes; more if the flame goes out. 0 after a restart."},"fan_trim":{"domain":"number","name":"Fan trim","note":"Adds or removes fan speed at every power level. More air burns cleaner; less is quieter. 0 after a restart."},"thermostat_band":{"domain":"number","name":"Thermostat band","note":"How far below the target the room must be for full power. Smaller reacts harder; larger is gentler."},"thermostat_catch_up_time":{"domain":"number","name":"Thermostat catch-up time","note":"Adds power little by little while the room stays below the target. 60 is slow, 30 medium, 15 fast; 0: off."},"thermostat_min_power":{"domain":"number","name":"Thermostat min power","note":"The least power the thermostat asks for. Higher keeps the heater cleaner; lower holds a mild room more evenly."},"thermostat_max_power":{"domain":"number","name":"Thermostat max power","note":"The most power the heater runs at in temperature mode. Lower is quieter and uses less fuel, but warms slower."},"thermostat_ramp_up_per_minute":{"domain":"number","name":"Thermostat ramp up per minute","note":"How fast the thermostat may raise power, per minute. Slower is gentler on the heater; the lowest setting is no limit."},"thermostat_ramp_down_per_minute":{"domain":"number","name":"Thermostat ramp down per minute","note":"How fast the thermostat may lower power, per minute. Slower keeps it from hunting; the lowest setting is no limit."},"thermostat_stop_above_target":{"domain":"number","name":"Thermostat stop above target","note":"With Pause when warm on: the heater stops once the room is this much above the target."},"thermostat_start_below_target":{"domain":"number","name":"Thermostat start below target","note":"With Pause when warm on: the heater starts again once the room is this much below the target."},"thermostat_min_run_time":{"domain":"number","name":"Thermostat min run time","note":"With Pause when warm on: the heater runs at least this long before the thermostat may stop it, so it burns clean."},"thermostat_min_off_time":{"domain":"number","name":"Thermostat min off time","note":"With Pause when warm on: the heater stays off at least this long before the thermostat may start it again."},"power_without_room_temperature":{"domain":"number","name":"Power without room temperature","note":"The power the heater runs at while no room temperature is known, for example when the sensor stops reporting."},"altitude_offset":{"domain":"number","name":"Altitude offset","note":"Added to the altitude the heater's pressure sensor reads, to make it the real one."},"altitude_fuel_reduction_per_1000_m":{"domain":"number","name":"Altitude fuel reduction per 1000 m","note":"Fuel taken away for every 1000 m above the altitude trim minimum elevation."},"altitude_max_fuel_reduction":{"domain":"number","name":"Altitude max fuel reduction","note":"The most fuel the altitude trim may take away."},"altitude_smoothing_time":{"domain":"number","name":"Altitude smoothing time","note":"Averages the altitude over this long, so weather and gusts do not move the fuel. The lowest setting does not average."},"altitude_trim_deadband":{"domain":"number","name":"Altitude trim deadband","note":"The trim changes only once the ideal trim is this far from it, so the fuel does not step back and forth."},"altitude_trim_minimum_elevation":{"domain":"number","name":"Altitude trim minimum elevation","note":"The altitude the heater's mixture is set for. The altitude trim takes fuel away only above it, counted from it."},"prime_fuel_pump":{"domain":"button","name":"Prime fuel pump"},"stop_priming":{"domain":"button","name":"Stop priming"},"save_settings_to_heater":{"domain":"button","name":"Save settings to heater"},"discard_setting_changes":{"domain":"button","name":"Discard setting changes"},"update_safety_chip_firmware":{"domain":"button","name":"Update safety chip firmware"},"reset_heater_fault":{"domain":"button","name":"Reset heater fault"},"fuel_tank_filled":{"domain":"button","name":"Fuel tank filled"},"turn_automatic_starts_back_on":{"domain":"button","name":"Turn automatic starts back on"},"clear_alerts":{"domain":"button","name":"Clear alerts"},"reset_carbon_buildup":{"domain":"button","name":"Reset carbon buildup"},"new_glow_plug_installed":{"domain":"button","name":"New glow plug installed"},"clear_heater_fault_log":{"domain":"button","name":"Clear heater fault log"},"heater_name":{"domain":"text","name":"Heater name","note":"The heater's name in the apps and over Bluetooth. Empty puts the default back."},"room_temperature_sensor":{"domain":"text","name":"Room temperature sensor","note":"The Home Assistant sensor the room temperature comes from, such as sensor.bedroom_temperature. Empty for none."},"room_temperature":{"domain":"sensor","name":"Room temperature"},"fuel_left":{"domain":"sensor","name":"Fuel left"},"carbon_buildup":{"domain":"sensor","name":"Carbon buildup"},"fuel_used":{"domain":"sensor","name":"Fuel used"},"fuel_used_this_run":{"domain":"sensor","name":"Fuel used this run"},"fuel_rate":{"domain":"sensor","name":"Fuel rate"},"burner_hours":{"domain":"sensor","name":"Burner hours"},"glow_plug_hours":{"domain":"sensor","name":"Glow plug hours"},"heat_exchanger_temperature":{"domain":"sensor","name":"Heat exchanger temperature"},"supply_voltage":{"domain":"sensor","name":"Supply voltage"},"fan_speed":{"domain":"sensor","name":"Fan speed"},"fuel_pump_rate":{"domain":"sensor","name":"Fuel pump rate"},"glow_plug_power_measured":{"domain":"sensor","name":"Glow plug power (measured)"},"glow_plug_target_power":{"domain":"sensor","name":"Glow plug target power"},"glow_plug_voltage":{"domain":"sensor","name":"Glow plug voltage"},"glow_plug_current":{"domain":"sensor","name":"Glow plug current"},"fan_voltage":{"domain":"sensor","name":"Fan voltage"},"power_demand":{"domain":"sensor","name":"Power demand"},"target_power":{"domain":"sensor","name":"Target power"},"power_from_thermostat":{"domain":"sensor","name":"Power from thermostat"},"power_from_boost":{"domain":"sensor","name":"Power from boost"},"altitude":{"domain":"sensor","name":"Altitude"},"priming_time_left":{"domain":"sensor","name":"Priming time left"},"carbon_monoxide":{"domain":"sensor","name":"Carbon monoxide"},"setting_changes_pending":{"domain":"sensor","name":"Setting changes pending"},"safety_chip_update_progress":{"domain":"sensor","name":"Safety chip update progress"},"heater_fault_log_entries":{"domain":"sensor","name":"Heater fault log entries"},"paired_phones":{"domain":"sensor","name":"Paired phones"},"wi_fi_signal":{"domain":"sensor","name":"Wi-Fi signal"},"uptime":{"domain":"sensor","name":"Uptime"},"run_state":{"domain":"sensor","name":"Run state"},"controller_status":{"domain":"sensor","name":"Controller status"},"setup":{"domain":"sensor","name":"Setup"},"fault":{"domain":"sensor","name":"Fault"},"fault_reason":{"domain":"sensor","name":"Fault reason"},"power_reason":{"domain":"sensor","name":"Power reason"},"co_sensor":{"domain":"sensor","name":"CO sensor"},"run_started_by":{"domain":"sensor","name":"Run started by"},"alerts":{"domain":"sensor","name":"Alerts"},"safety_chip_firmware":{"domain":"sensor","name":"Safety chip firmware"},"settings_status":{"domain":"sensor","name":"Settings status"},"safety_chip_update_status":{"domain":"sensor","name":"Safety chip update status"},"relay":{"domain":"sensor","name":"Relay"},"last_heater_fault":{"domain":"sensor","name":"Last heater fault"},"last_reset_reason":{"domain":"sensor","name":"Last reset reason"},"aux1_switch":{"domain":"switch","name":"AUX1 switch","boards":["rev_a2"],"note":"AUX wire 1 as an output: on or off."},"aux2_switch":{"domain":"switch","name":"AUX2 switch","boards":["rev_a2"],"note":"AUX wire 2 as an output: on or off."},"barometric_pressure":{"domain":"sensor","name":"Barometric pressure","boards":["rev_a2"]},"aux1_voltage":{"domain":"sensor","name":"AUX1 voltage","boards":["rev_a2"]},"aux2_voltage":{"domain":"sensor","name":"AUX2 voltage","boards":["rev_a2"]},"board_temperature":{"domain":"sensor","name":"Board temperature","boards":["rev_a2"]},"fan_current":{"domain":"sensor","name":"Fan current","boards":["rev_a2"]},"pump_current":{"domain":"sensor","name":"Pump current","boards":["rev_a2"]},"aux1":{"domain":"sensor","name":"AUX1","boards":["rev_a2"]},"aux2":{"domain":"sensor","name":"AUX2","boards":["rev_a2"]}};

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
