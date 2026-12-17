# Flamekeeper for Home Assistant

A dashboard, three automation blueprints and fuel cost sensors for a
[Flamekeeper](https://flamekeeper.app) diesel heater board in Home Assistant. The board itself needs
nothing from here: it shows up through Home Assistant's ESPHome integration.

![The Overview page](design/mockups/overview.png)

## The dashboard

Four pages for one heater: **Overview** (what it is doing, the daily controls, anything that needs
attention), **Details** (every reading, the upkeep counters, the board), **Settings** and
**Advanced** (grouped as the app's settings pages are). Home Assistant's own cards, and three this
plugin draws itself: the heat exchanger on its scale of zones and the fuel tank's level with its low
and stop marks, as the app draws them, and the last hours as a strip of what the heater did over a
line for each reading. They are part of the plugin's one file, in the colours of a light or a dark
theme.

It finds the heater's entities by itself, whatever the heater or its entities were renamed to, and
leaves out what a board does not have. An update of the plugin updates the dashboard. It needs Home
Assistant 2026.11 or newer, and the board added to Home Assistant (**Settings > Devices & services**
finds it as an ESPHome device).

1. In **Settings > Marketplace**, open the menu and pick **Custom repositories**. Add
   `https://github.com/flamekeeper-heater/home-assistant` with the type **Dashboard**, then install
   **Flamekeeper**.
2. In **Settings > Dashboards**, **Add dashboard** and pick **Flamekeeper** under Community
   dashboards.
3. With more than one heater, add the dashboard once per heater and pick the heater in each one's
   settings.

To change the pages by hand, use the dashboard's **Take control**; it then no longer follows
updates. Without the plugin, [`examples/dashboard.yaml`](examples/dashboard.yaml) is the same
dashboard as plain YAML, less the three cards the plugin draws.

## Blueprints

| Blueprint | What it does | Import |
|---|---|---|
| Warm by a set time | Starts the heater some minutes before a time of day, on the days you pick, and can stop it again later. | [![Import](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fflamekeeper-heater%2Fhome-assistant%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fflamekeeper%2Fpreheat_before_time.yaml) |
| Alert notification | Tells a phone when the heater raises an alert (low fuel, low battery, or any other you pick): what happened and what to do. | [![Import](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fflamekeeper-heater%2Fhome-assistant%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fflamekeeper%2Falert_notification.yaml) |
| Stop when a window opens | Turns the heater off when a door or window has been open for some minutes while it heats. | [![Import](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2Fflamekeeper-heater%2Fhome-assistant%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fflamekeeper%2Fstop_on_open_window.yaml) |

The Marketplace does not install blueprints: import each with its button, and use **Re-import
blueprint** in Home Assistant to get a newer version.

A run started from Home Assistant is stopped by the board itself when Home Assistant has been away
for 15 minutes.

## Fuel cost

[`packages/flamekeeper_fuel_cost.yaml`](packages/flamekeeper_fuel_cost.yaml) adds a fuel price, the
fuel used today, and what today and the run in progress (between runs, the last one) cost. The file
says how to install it. The same on the Helpers page, with no file:

1. A **Number** helper, "Flamekeeper fuel price": what a litre costs you.
2. A **Utility meter** helper on the heater's **Fuel used** sensor, reset daily: "Flamekeeper fuel used
   today".
3. Two **Template** sensor helpers, each a fuel amount times the price: one on "Flamekeeper fuel used
   today", one on the heater's **Fuel used this run**.

## Entities

[`docs/entities.md`](docs/entities.md) lists every entity a board shows and what it means.

## Working on this

| | |
|---|---|
| `dashboard/` | The four pages. Entities are written as keys (`$fuel_left`), not ids. |
| `entities.yaml` | What each key is: the domain and the name the firmware gives the entity, with a line on what it means. |
| `src/strategy.js` | The dashboard strategy: finds the heater and fills the ids in. |
| `src/cards.js` | The three cards the dashboard draws itself. |
| `dist/`, `docs/entities.md`, `examples/` | Built from the above by `tools/build.py`. |
| `tools/sync_entities.py` | Rewrites or checks `entities.yaml`, and the alert blueprint's alerts and their sentences, against the firmware. |
| `tools/render_mockup.py` | Draws the pages as static HTML (`design/mockups/`) from made-up readings. |

With the [firmware](https://github.com/flamekeeper-heater/firmware) checked out beside this folder:

```bash
uv run --with pyyaml tools/sync_entities.py --check ../firmware/esp32/packages/flamekeeper.yaml rev_a2=../firmware/esp32/flamekeeper-rev-a2.yaml alerts=../firmware/esp32/components/flamekeeper/automation.cpp
```

```bash
uv run --with pyyaml tools/build.py
```

```bash
node --test tests/
```

## Licence

GPL-3.0. See [LICENSE](LICENSE).
