# Flamekeeper for Home Assistant

A dashboard, three automation blueprints and fuel cost sensors for a
[Flamekeeper](https://flamekeeper.app) diesel heater board in Home Assistant. The board itself needs
nothing from here: it shows up through Home Assistant's ESPHome integration.

![The Overview page](design/mockups/overview.png)

## Before you start

A new board has Home Assistant off. In the Flamekeeper app:

1. Connect the heater to the same network as Home Assistant (**Settings > Wi-Fi**).
2. In **Settings > Home Assistant**, turn Home Assistant on. The heater restarts, so this is
   refused while it runs; the same when you turn it off.
3. In Home Assistant, open **Settings > Devices & services**. The ESPHome integration finds the
   heater: tap **Configure** on it.
4. When it asks for the encryption key, paste the key from the app's Home Assistant page (**Show
   key**), or scan its code.

## Done in the Flamekeeper app

Home Assistant shows and changes what the board shares with it. These stay in the app:

- the first setup: the heater's size, the pump and fan ranges, and the check up;
- the tuning guide, before you change the fuel and fan trims or the pump size;
- the timers;
- Wi-Fi, and the Home Assistant switch itself.

## The dashboard

Four pages for one heater:

- **Overview**, as the board's own web page: the dial with its mode buttons, anything that needs
  attention, and the readings.
- **Details**: the last 12 hours, every reading, the upkeep counters and the board.
- **Settings**, as the Flamekeeper app's: the same categories, names and words, for the settings the
  board shares with Home Assistant.
- **Advanced**: what the app keeps under Advanced on its settings pages.

The cards are the plugin's own, in its one file, in the colours of a light or a dark theme.

![The Settings page: the categories beside the open page](design/mockups/settings.png)

![On a phone: Overview, Settings, and a settings page in the dark theme](design/mockups/phone.png)

![The Overview page in the dark theme](design/mockups/overview-dark.png)

It finds the heater's entities by itself, whatever the heater or its entities were renamed to, and
leaves out what a board does not have. An update of the plugin updates the dashboard, and the dashboard
works with a board on any 1.x firmware. It needs Home Assistant 2026.11 or newer, and the board added to Home Assistant (see [Before you start](#before-you-start)).

1. In **Settings > Marketplace**, open the menu and pick **Custom repositories**. Add
   `https://github.com/flamekeeper-heater/home-assistant` with the type **Dashboard**, then install
   **Flamekeeper**.
2. In **Settings > Dashboards**, **Add dashboard** and pick **Flamekeeper** under Community
   dashboards.
3. With more than one heater, add the dashboard once per heater and pick the heater in each one's
   settings.

To change the pages by hand, use the dashboard's **Take control**: it gives the same pages as plain
YAML with your heater's ids, and then no longer follows updates.

## Blueprints

| Blueprint | What it does | Import |
|---|---|---|
| Warm by a set time | Starts the heater some minutes before a time of day, on the days you pick, and can stop it again later. For a fixed time, use the app's timers: they run in the board with no Home Assistant and no network. Use this for what only Home Assistant knows, such as who is home or a calendar. | [![Import](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fflamekeeper-heater%2Fhome-assistant%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fflamekeeper%2Fpreheat_before_time.yaml) |
| Alert notification | Tells one or more phones when the heater raises an alert (by default all but "No reading from the room sensor", as the app), or when its board has been unreachable for some minutes: what happened and what to do. | [![Import](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fflamekeeper-heater%2Fhome-assistant%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fflamekeeper%2Falert_notification.yaml) |
| Stop when a window opens | Turns the heater off when a door or window has been open for some minutes while it heats, or when it is turned on with one open. | [![Import](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fflamekeeper-heater%2Fhome-assistant%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fflamekeeper%2Fstop_on_open_window.yaml) |

The Marketplace does not install blueprints: import each with its button, and use **Re-import
blueprint** in Home Assistant to get a newer version.

A run started from Home Assistant is stopped by the board itself when Home Assistant has been away
for 15 minutes.

## Fuel cost

[`packages/flamekeeper_fuel_cost.yaml`](packages/flamekeeper_fuel_cost.yaml) adds a fuel price, the
fuel used today, and what today and the run in progress (between runs, the last one) cost. The file
says how to install it. The same on the Helpers page, with no file:

1. A **Number** helper, "Flamekeeper fuel price": what a litre costs you, or a gallon if the
   heater's **Fuel used** shows gallons.
2. A **Utility meter** helper on the heater's **Fuel used** sensor, reset daily: "Flamekeeper fuel used
   today".
3. Two **Template** sensor helpers, each a fuel amount times the price: one on "Flamekeeper fuel used
   today", one on the heater's **Fuel used this run**.

For a second heater, copy the file and add a suffix to every name in it (`flamekeeper_fuel_price_boat`
and so on), or the second copy replaces the first.

## Entities

[`docs/entities.md`](docs/entities.md) lists every entity a board shows and what it means.

## Working on this

| | |
|---|---|
| `dashboard/` | The four pages. Entities are written as keys (`$fuel_left`), not ids. |
| `entities.yaml` | What each key is: the domain and the name the firmware gives the entity, with a line on what it means. |
| `src/strategy.js` | The dashboard strategy: finds the heater and fills the ids in. |
| `src/cards.js` | The cards for the readings, the notices and the last hours. |
| `src/dial.js` | The dial and its mode buttons. |
| `src/settings.js` | The lists of settings, and the Settings page with its categories. |
| `dist/`, `docs/entities.md` | Built from the above by `tools/build.py`. |
| `tools/sync_entities.py` | Rewrites or checks `entities.yaml` against the firmware, with the notes of the board's settings; checks the alert blueprint's alerts and their sentences, and the states the pages and cards test. |
| `tests/` | The strategy and the cards (`node --test tests/*.test.mjs`), the alert blueprint's templates (Python). |
| `design/mockups/` | Pictures of the pages, with made-up readings. |

With the [firmware](https://github.com/flamekeeper-heater/firmware) checked out beside this folder:

```bash
uv run --with pyyaml tools/sync_entities.py --check ../firmware/esp32/packages/flamekeeper.yaml rev_a2=../firmware/esp32/flamekeeper-rev-a2.yaml alerts=../firmware/esp32/components/flamekeeper/automation.cpp tuning=../firmware/esp32/components/flamekeeper/tuning.cpp states=../firmware/esp32/components/flamekeeper
```

```bash
uv run --with pyyaml tools/build.py
```

```bash
node --test tests/*.test.mjs
```

```bash
uv run --with jinja2,pyyaml python -m unittest discover -s tests
```

The same run on every push and pull request (`.github/workflows/checks.yaml`), with HACS's own
check.

## Licence

GPL-3.0. See [LICENSE](LICENSE).
