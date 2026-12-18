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
| Room temperature source | The thermometer the thermostat goes by: the wired sensor, a Bluetooth thermometer or Home Assistant. Only this one is used: with no reading from it, the room temperature is unknown. |

## Switches

| Name | What it is |
|---|---|
| Pause when warm | In temperature mode, lets the heater stop once the room is warm enough and start again when it cools. |
| Altitude fuel trim | Gives the heater less fuel as the altitude rises, so it burns clean in thin air. |
| Frost protection | Starts the heater by itself when the room falls to the frost protection temperature. |
| Track carbon buildup | Counts the carbon buildup from the heat exchanger's temperature, and alerts when it is full. |
| Track glow plug wear | Alerts when the glow plug's resistance has drifted from what it was when the plug was new. |
| AUX1 switch | AUX wire 1 as an output: on or off. Only on rev A2. |
| AUX2 switch | AUX wire 2 as an output: on or off. Only on rev A2. |

## Numbers

| Name | What it is |
|---|---|
| Pump size | Fuel per pump stroke, marked on the pump: 0.022 mL on most heaters. Every fuel figure scales with it. Set here, the pump rates stay as they are; the app can prorate them. |
| Tank size | The fuel tank's size. 0 turns the fuel level off. |
| Low fuel alert at | The fuel level that raises the low fuel alert. 0 for no alert. |
| Stop the heater at | The fuel level at which the heater stops, so the tank never runs dry. 0 for never. |
| Carbon builds below | Carbon builds up while the heat exchanger is cooler than this. |
| Carbon burns off above | Carbon burns off while the heat exchanger is hotter than this. |
| Glow plug wear alert at | How far the glow plug's resistance may drift before the alert. |
| Carbon buildup full after | Hours of cool burning that take the carbon buildup to 100 %. |
| Carbon clear time | Minutes of hot burning that clear a full carbon buildup. |
| Low flame stop temperature | A heat exchanger this cool while heating means the flame is out, and the run stops. 0 turns this check off; the safety chip's own flame-out check stays on. |
| Low battery cut-off | Under this supply voltage a start is refused and a run is stopped. 0 turns it off. |
| Frost protection temperature | The room temperature at which frost protection starts the heater. |
| Frost protection stop above | Frost protection stops the heater once the room is this much above the frost protection temperature. |
| Frost protection power | The fixed power a frost protection run burns at. |
| Home Assistant temperature offset | Added to the room temperature from Home Assistant. |
| Bluetooth thermometer offset | Added to the Bluetooth thermometer's readings. |
| Wired sensor temperature offset | Added to the room temperature from the wired sensor. |
| Power | The power the heater runs at in power level mode, and the fan's in fan only. |
| Fuel trim | More or less fuel at every power level. Back to 0 when the board restarts. |
| Fan trim | More or less fan speed at every power level. |
| Thermostat band | How far under the target the room is when the thermostat asks for its most power. |
| Thermostat catch-up time | While the room stays below the target, adds power little by little: the time to add as much again as the gap alone gives. Shorter catches up faster but may overshoot. 0 turns it off. |
| Thermostat min power | The least power the thermostat asks for. |
| Thermostat max power | The most power the thermostat asks for. Lower it for a quieter heater. |
| Thermostat ramp up per minute | How fast the thermostat may raise the power. |
| Thermostat ramp down per minute | How fast the thermostat may lower the power. |
| Thermostat stop above target | With Pause when warm on, the heater stops when the room is this far above the target. |
| Thermostat start below target | With Pause when warm on, the heater starts again when the room is this far below the target. |
| Thermostat min run time | With Pause when warm on, the shortest run before the thermostat may stop the heater. |
| Thermostat min off time | With Pause when warm on, the shortest time off before the thermostat may start the heater again. |
| Power without room temperature | The power the heater runs at in temperature mode when no thermometer gives a room temperature. |
| Altitude offset | Added to the altitude the board measures. |
| Altitude fuel reduction per 1000 m | How much less fuel the heater gets for every 1000 m of altitude. |
| Altitude max fuel reduction | The most the altitude fuel trim takes off. |
| Altitude smoothing time | How slowly the altitude fuel trim follows a change of altitude. |
| Altitude trim deadband | The altitude fuel trim changes only when it would move by more than this. |
| Altitude trim minimum elevation | Below this altitude the altitude fuel trim takes no fuel away. |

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
| New glow plug fitted | Forgets the old glow plug's readings and starts over with the new one. |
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
| Altitude | The altitude the altitude fuel trim goes by. |
| Priming time left | Seconds left while the fuel pump is priming; 0 otherwise. |
| Intake air temperature | The temperature of the air the heater draws in. |
| Carbon monoxide | Carbon monoxide at the board, on a board with the sensor. |
| Setting changes pending | How many heater parameter changes wait to be saved. |
| Safety chip update progress | How far the safety chip's firmware update is. |
| Failsafe time left | A run started from Home Assistant stops when Home Assistant has been away 15 minutes: the time left. |
| Heater fault log entries | How many faults the heater's log holds. |
| Paired phones | How many phones are paired with the board. |
| Wi-Fi signal | The board's Wi-Fi signal. |
| Uptime | Time since the board last restarted. |
| Run state | What the heater is doing: Off, Starting, Heating, Fan only, Stopping, Cooling down, Priming, Updating firmware, or Paused (the thermostat holds the heat run while the room is warm enough). |
| Controller status | What the board is doing with the heater: idle, starting, running, priming, stopping, or no reply from the heater. |
| Setup | "Set up", or what is still to be set before the heater may start. |
| Fault | The heater's fault, or "None". |
| Fault reason | Why the last run stopped by itself, or "None". |
| CO sensor | The carbon monoxide sensor's state; "Not fitted" on a board without one. |
| Run started by | What started this heat run (Home Assistant, Phone, Timer, Frost protection, A wired input, and so on); "Not running" with no heat run (off, fan only, priming). |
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
