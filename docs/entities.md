# Entities

What a Flamekeeper board shows in Home Assistant, by the name the firmware gives each entity.
Home Assistant puts the heater's name in front and builds the entity id from both. Written by
`tools/build.py` from `entities.yaml`.

## Thermostat

| Name | What it is |
|---|---|
| Heater | The heater as a thermostat: off, heat or fan only, with the target and the room temperature. |

## Selects

| Name | What it is |
|---|---|
| Heat mode | Heat at a fixed power level, or to a temperature. |
| Room temperature source | The thermometer the thermostat goes by: the wired sensor, a Bluetooth thermometer, Home Assistant, the intake air (not precise: the heater's own heat warms it) or the board's web API. Only this one is used: with no reading from it, the room temperature is unknown. |

## Switches

| Name | What it is |
|---|---|
| Pause when warm | Lets the thermostat stop the heater when the room is warm enough, and start it again when the room cools. |
| Altitude fuel trim | Takes fuel away as the altitude rises (from the heater's pressure sensor), so the heater burns clean in thin air. |
| Frost protection | Starts the heater by itself when the room gets this cold, and stops it once the room is warmer again. |
| Track carbon buildup | Counts carbon building up when the heater burns cool, and clearing when it burns hot. Off: no carbon buildup or alert. |
| Track glow plug wear | Watches the glow plug's resistance at each start for wear. Off: no wear alert; the readings are still taken. |
| AUX1 switch | AUX wire 1 as an output: on or off. Only on rev A2. |
| AUX2 switch | AUX wire 2 as an output: on or off. Only on rev A2. |

## Numbers

| Name | What it is |
|---|---|
| Pump size | Fuel per pump stroke, marked on the pump: 0.022 mL on most heaters. Every fuel figure scales with it. |
| Tank size | How much the fuel tank holds, to estimate the fuel left. The lowest setting turns the estimate off. |
| Low fuel alert at | Alerts when the estimated fuel left falls to this. The lowest setting never alerts. |
| Stop the heater at | At this much fuel left the heater stops and refuses starts, before the pump draws air. The lowest setting never stops. |
| Carbon builds below | Burning with the heat exchanger cooler than this adds to the carbon buildup. |
| Carbon burns off above | Burning with the heat exchanger hotter than this takes carbon off, faster the hotter it runs. |
| Glow plug wear alert at | How far from its first readings the glow plug may drift, three starts in a row, before the alert. |
| Carbon buildup full after | Hours of burning cold that take the carbon buildup to 100 %. |
| Carbon clear time | Time above Carbon burns off above that clears a full carbon buildup. |
| Low battery cut-off | Below this the heater stops and will not start, to keep the battery able to restart it. The lowest setting is off. |
| Frost protection temperature | The room temperature at which frost protection starts the heater. |
| Frost protection stop above | Frost protection stops the heater once the room is this much above its temperature. |
| Frost protection power | The fixed power a frost protection run burns at, until the room reaches the stop temperature. |
| Home Assistant temperature offset | Added to the room temperature from Home Assistant. |
| Bluetooth thermometer offset | Added to the Bluetooth thermometer's readings. |
| Wired sensor temperature offset | Added to the room temperature from the wired sensor. |
| Intake air temperature offset | Added to the intake air temperature. |
| Web API temperature offset | Added to the room temperature from the web API. |
| Power | The power the heater runs at in power level mode, and the fan's in fan only. |
| Fuel trim | Adds or removes fuel at every power level. Less if the exhaust smokes; more if the flame goes out. 0 after a restart. |
| Fan trim | Adds or removes fan speed at every power level. More air burns cleaner; less is quieter. 0 after a restart. |
| Thermostat band | How far below the target the room must be for full power. Smaller reacts harder; larger is gentler. |
| Thermostat catch-up time | Adds power little by little while the room stays below the target. 60 is slow, 30 medium, 15 fast; 0: off. |
| Thermostat min power | The least power the thermostat asks for. Higher keeps the heater cleaner; lower holds a mild room more evenly. |
| Thermostat max power | The most power the heater runs at in temperature mode. Lower is quieter and uses less fuel, but warms slower. |
| Thermostat ramp up per minute | How fast the thermostat may raise power, per minute. Slower is gentler on the heater; the lowest setting is no limit. |
| Thermostat ramp down per minute | How fast the thermostat may lower power, per minute. Slower keeps it from hunting; the lowest setting is no limit. |
| Thermostat stop above target | With Pause when warm on: the heater stops once the room is this much above the target. |
| Thermostat start below target | With Pause when warm on: the heater starts again once the room is this much below the target. |
| Thermostat min run time | With Pause when warm on: the heater runs at least this long before the thermostat may stop it, so it burns clean. |
| Thermostat min off time | With Pause when warm on: the heater stays off at least this long before the thermostat may start it again. |
| Power without room temperature | The power the heater runs at while no room temperature is known, for example when the sensor stops reporting. |
| Altitude offset | Added to the altitude the heater's pressure sensor reads, to make it the real one. |
| Altitude fuel reduction per 1000 m | Fuel taken away for every 1000 m above the altitude trim minimum elevation. |
| Altitude max fuel reduction | The most fuel the altitude trim may take away. |
| Altitude smoothing time | Averages the altitude over this long, so weather and gusts do not move the fuel. The lowest setting does not average. |
| Altitude trim deadband | The trim changes only once the ideal trim is this far from it, so the fuel does not step back and forth. |
| Altitude trim minimum elevation | The altitude the heater's mixture is set for. The altitude trim takes fuel away only above it, counted from it. |

## Buttons

| Name | What it is |
|---|---|
| Prime fuel pump | Runs the fuel pump with the heater off, to fill the fuel line. Use it only when you are at the heater. |
| Stop priming | Stops the fuel pump while priming. |
| Save settings to heater | Sends the heater parameters changed with the set_parameter action to the heater. |
| Discard setting changes | Drops the heater parameter changes that were not saved. |
| Update safety chip firmware | Updates the firmware of the board's safety chip. The heater must be off. |
| Reset heater fault | Clears the heater's fault, so it can start again. |
| Fuel tank filled | Sets the fuel level back to full. |
| Turn automatic starts back on | Turns the automatic starts (frost protection and the timers) back on after a problem turned them off. |
| Clear alerts | Clears the alerts that are not about something still wrong. |
| Reset carbon buildup | Sets the carbon buildup back to 0, for a heater cleaned by hand. |
| New glow plug installed | Forgets the old glow plug's readings and starts over with the new one. |
| Clear heater fault log | Empties the heater's fault log. |

## Text

| Name | What it is |
|---|---|
| Heater name | The heater's name in the apps and over Bluetooth. Empty puts the default back. |
| Room temperature sensor | The Home Assistant sensor the room temperature comes from, such as sensor.bedroom_temperature. Empty for none. |

## Sensors

| Name | What it is |
|---|---|
| Room temperature | The room temperature from the chosen source. |
| Fuel left | The fuel left in the tank, counted from the pump's strokes since the tank was last filled. |
| Carbon buildup | The carbon buildup, as a share of the level that raises the alert. |
| Fuel used | Fuel burnt since the board was first used, in litres. A total that only grows: the fuel cost sensors are built on it. |
| Fuel used this run | Fuel burnt by the run in progress, in litres. Between runs it holds the last run's, and it goes back to 0 when the next run starts. |
| Fuel rate | The fuel the pump is moving now, in litres an hour: 0 while nothing burns. The fuel tank's card works out the time left from it. |
| Burner hours | Hours the heater has burnt. |
| Glow plug hours | Hours the glow plug has been on. |
| Heat exchanger temperature | The heat exchanger's temperature. |
| Supply voltage | The battery voltage at the heater. |
| Fan speed | The fan's speed. |
| Fuel pump rate | The fuel pump's rate, in strokes a second. |
| Glow plug power (measured) | The power the glow plug takes, measured: the mean of the last second. |
| Glow plug target power | The power the board asks of the glow plug. |
| Glow plug voltage | The glow plug's voltage. |
| Glow plug current | The glow plug's current. |
| Fan voltage | The fan's voltage. |
| Power demand | The power the heater is burning at. |
| Target power | The power the heater heads for, in %; unknown when there is none (off, priming). |
| Power from thermostat | The part of the target power that comes from the room temperature: below 0 above the target. Unknown while the thermostat does not make the power. |
| Power from boost | The part of the target power that comes from Boost below target. Unknown while the thermostat does not make the power. |
| Altitude | The altitude the altitude fuel trim goes by. |
| Priming time left | Seconds left while the fuel pump is priming; 0 otherwise. |
| Carbon monoxide | Carbon monoxide at the board, on a board with the sensor. |
| Setting changes pending | How many heater parameter changes wait to be saved. |
| Safety chip update progress | How far the safety chip's firmware update is. |
| Heater fault log entries | How many faults the heater's log holds. |
| Paired phones | How many phones are paired with the board. |
| Wi-Fi signal | The board's Wi-Fi signal. |
| Uptime | Time since the board last restarted. |
| Run state | What the heater is doing: Off, Starting, Heating, Fan only, Stopping, Cooling down, Priming, Check up (the heater tests its parts, started from the Flamekeeper app), Updating safety chip, or Paused (the thermostat holds the heat run while the room is warm enough). |
| Controller status | What the board is doing with the heater: idle, starting, running, priming, stopping, or no reply from the heater. |
| Setup | "Set up", or what is still to be set before the heater may start. |
| Fault | The heater's fault, or "None". |
| Fault reason | Why the last run stopped by itself, or "None". |
| Power reason | Why the power is what it is: the thermostat (At target, At maximum, At minimum, No room temperature), Ramping, or what the heater does or holds it by. |
| CO sensor | The carbon monoxide sensor's state; "Not installed" on a board without one. |
| Run started by | What started this heat run (Home Assistant, Phone, Timer, Frost protection, A wired input, and so on); "Check up", "Fan only" or "Priming" for a run with no heat; "Not running" when off. |
| Alerts | The alerts raised, as a list ("Fuel low", "Battery low", and so on), or "None". The alert notification blueprint watches this. |
| Safety chip firmware | The firmware version of the board's safety chip. |
| Settings status | Whether the heater's parameters have been read and saved. |
| Safety chip update status | The state of the safety chip's firmware update. |
| Relay | The connection to the internet relay the apps use away from home. |
| Last heater fault | The newest entry of the heater's fault log. |
| Last reset reason | Why the board last restarted. |
| Barometric pressure | The air pressure at the board. It gives the altitude for the altitude fuel trim. Only on rev A2. |
| AUX1 voltage | The voltage on AUX wire 1 while it is an input. Only on rev A2. |
| AUX2 voltage | The voltage on AUX wire 2 while it is an input. Only on rev A2. |
| Board temperature | The temperature of the board at its thermistor. Only on rev A2. |
| Fan current | The average current of the fan motor. Only on rev A2. |
| Pump current | The average current of the fuel pump. Only on rev A2. |
| AUX1 | What AUX wire 1 is set up as, and its state. Only on rev A2. |
| AUX2 | What AUX wire 2 is set up as, and its state. Only on rev A2. |

## Actions

`esphome.<device name>_set_parameter` with `parameter` (the id) and `value` sets one heater
parameter. A change to the heater's own parameters waits for **Save settings to heater**.

`esphome.<device name>_set_fuel_level` with `percent` (0-100) sets the fuel in the tank, as the
app's **Set fuel level**. **Fuel tank filled** is the same at 100 %.
