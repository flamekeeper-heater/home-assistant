#!/usr/bin/env python3
"""Draw the dashboard's views as static HTML pages, for review without a Home Assistant.

It reads the same dashboard/*.yaml the dashboard is built from and the states in
design/sample-states.yaml, and writes design/mockups/<view>.html. A sketch of Home Assistant's
stock cards, close enough to judge what is on each page and where; not a pixel copy.

    uv run --with pyyaml tools/render_mockup.py
"""
from html import escape
from pathlib import Path

import json
import math

import yaml

ROOT = Path(__file__).resolve().parent.parent
ORDER = ["overview", "details", "settings", "advanced"]
ENTITIES = yaml.safe_load((ROOT / "entities.yaml").read_text())
STATES = yaml.safe_load((ROOT / "design/sample-states.yaml").read_text())

ICONS = {
    "climate": "radiator", "switch": "toggle-switch-outline", "select": "format-list-bulleted",
    "number": "ray-vertex", "button": "gesture-tap-button", "text": "form-textbox", "sensor": "eye",
}
ICON_FOR = {
    "run_state": "fire-circle", "room_temperature": "home-thermometer", "fuel_left": "gauge",
    "supply_voltage": "car-battery", "controller_status": "remote", "alerts": "bell-alert",
    "setup": "clipboard-check-outline", "fault": "alert-circle-outline", "heat_mode": "tune-variant",
    "power": "fire", "power_demand": "fire", "run_started_by": "account-arrow-right",
    "failsafe_time_left": "timer-alert", "heat_exchanger_temperature": "thermometer-high",
    "carbon_buildup": "smoke", "carbon_monoxide": "molecule-co", "co_sensor": "molecule-co",
    "frost_protection": "snowflake-thermometer", "frost_protection_temperature": "snowflake-thermometer",
    "clear_alerts": "bell-off-outline", "reset_heater_fault": "restart",
    "turn_automatic_starts_back_on": "shield-refresh-outline", "prime_fuel_pump": "gas-station",
    "stop_priming": "stop-circle-outline", "reset_carbon_buildup": "smoke", "fan_speed": "fan",
    "new_glow_plug_fitted": "lightbulb-on-outline", "clear_heater_fault_log": "delete-sweep-outline",
    "update_safety_chip_firmware": "chip", "fuel_pump_rate": "pump", "wi_fi_signal": "wifi",
    "tank_size": "barrel", "low_battery_cut_off": "car-battery", "altitude": "image-filter-hdr",
    "save_settings_to_heater": "content-save", "discard_setting_changes": "undo",
    "fuel_tank_filled": "gas-station", "heater_name": "rename", "uptime": "timer-outline",
    "burner_hours": "timer-outline", "fuel_used": "water", "relay": "cloud-outline",
}
HVAC = {"off": ("power", "Off"), "heat": ("fire", "Heating"), "fan_only": ("fan", "Fan only")}


def key(ref):
    return ref.lstrip("$?") if isinstance(ref, str) and ref.startswith("$") else ref


def state(ref):
    value = STATES.get(key(ref), "unknown")
    return (str(value[0]), value[1]) if isinstance(value, list) else (str(value), "")


def text(ref):
    value, unit = state(ref)
    if ENTITIES.get(key(ref), {}).get("domain") == "climate":
        return HVAC.get(value, ("", value))[1]
    return f"{value} {unit}".strip().capitalize() if value in ("on", "off", "unknown") else f"{value} {unit}".strip()


def name(card, ref=None):
    return escape(card.get("name") or ENTITIES[key(ref or card["entity"])]["name"])


def icon(card, ref=None):
    k = key(ref or card.get("entity", ""))
    chosen = card.get("icon", "").removeprefix("mdi:") or ICON_FOR.get(k) or ICONS.get(ENTITIES.get(k, {}).get("domain"), "eye")
    return f'<i class="mdi mdi-{chosen}"></i>'


def holds(cond):
    kind = cond["condition"]
    if kind in ("or", "and"):
        results = [holds(c) for c in cond["conditions"]]
        return any(results) if kind == "or" else all(results)
    value = state(cond["entity"])[0]
    if kind == "numeric_state":
        number = float(value) if value.replace(".", "", 1).lstrip("-").isdigit() else None
        return number is not None and number > cond.get("above", float("-inf")) and number < cond.get("below", float("inf"))
    if "state" in cond:
        return value in (cond["state"] if isinstance(cond["state"], list) else [cond["state"]])
    excluded = cond["state_not"]
    return value not in (excluded if isinstance(excluded, list) else [excluded])


def spark(seed, cls="spark"):
    points, y = [], 14.0
    for i in range(25):
        y += ((seed * (i + 3) * 7919) % 11 - 5) * 0.55
        y = min(22, max(4, y))
        points.append(f"{i * 10},{y:.1f}")
    return f'<svg class="{cls}" viewBox="0 0 240 26" preserveAspectRatio="none"><polyline points="{" ".join(points)}"/></svg>'


def feature(card, feat):
    ref, kind = card["entity"], feat["type"]
    value, unit = state(ref)
    if kind == "climate-hvac-modes":
        cells = "".join(
            f'<span class="{"on" if mode == value else ""}"><i class="mdi mdi-{HVAC[mode][0]}"></i></span>'
            for mode in feat["hvac_modes"]
        )
        return f'<div class="modes">{cells}</div>'
    if kind == "select-options":
        return f'<div class="select">{escape(value)} <i class="mdi mdi-menu-down"></i></div>'
    if kind == "target-temperature":
        target, target_unit = state("$target_temperature")
        return f'<div class="stepper"><span>−</span><b>{target} {target_unit}</b><span>+</span></div>'
    if kind == "numeric-input":
        return f'<div class="slider"><div style="width:{float(value):.0f}%"></div></div>'
    if kind == "bar-gauge":
        pct = 100 * (float(value) - feat["min"]) / (feat["max"] - feat["min"])
        return f'<div class="bar"><div style="width:{pct:.0f}%"></div></div>'
    if kind == "trend-graph":
        return spark(len(key(ref)))
    if kind == "toggle":
        return f'<div class="toggle {value}"><span></span></div>'
    return ""


def tile(card):
    ref = card["entity"]
    value = state(ref)[0]
    feats = "".join(feature(card, f) for f in card.get("features", []))
    inline = card.get("features_position") == "inline"
    if card.get("hide_state"):
        line = ""
    elif "hvac_action" in card.get("state_content", []):
        line = f'{HVAC[value][1]} · {text("$room_temperature")}'
    elif "last_changed" in card.get("state_content", []):
        line = f"{escape(text(ref))} · 1 hour ago"
    else:
        line = escape(text(ref))
    active = value not in ("off", "unknown", "None", "0") and not card.get("hide_state")
    tint = card.get("color", "accent" if active else "idle")
    body = f'<div class="row"><div class="ico {tint}">{icon(card)}</div><div class="txt"><b>{name(card)}</b><span>{line}</span></div>{feats if inline else ""}</div>'
    return f'<div class="card tile">{body}{"" if inline else feats}</div>'


def entities(card):
    rows = []
    for row in card["entities"]:
        ref = row["entity"]
        domain = ENTITIES[key(ref)]["domain"]
        value = state(ref)[0]
        if domain == "switch":
            right = f'<div class="toggle {value}"><span></span></div>'
        elif domain == "button":
            right = '<span class="press">Press</span>'
        elif domain in ("number", "text"):
            right = f'<span class="box">{escape(text(ref))}</span>'
        elif domain == "select":
            right = f'<span class="box">{escape(value)} <i class="mdi mdi-menu-down"></i></span>'
        else:
            right = f"<span>{escape(text(ref))}</span>"
        rows.append(f'<div class="erow"><div class="eico">{icon(row, ref)}</div><div class="ename">{name(row, ref)}</div>{right}</div>')
    return f'<div class="card ents">{"".join(rows)}</div>'


def history(card):
    rows = []
    for i, row in enumerate(card["entities"]):
        ref = row["entity"]
        if state(ref)[1]:
            rows.append(f'<div class="hrow"><span>{name(row, ref)}</span>{spark(i * 5 + len(key(ref)), "line c" + str(i))}</div>')
        else:
            rows.append(f'<div class="hrow"><span>{name(row, ref)}</span><div class="timeline"><i style="flex:5" class="t0">Off</i><i style="flex:1" class="t1"></i><i style="flex:6" class="t2">{escape(state(ref)[0])}</i></div></div>')
    return f'<div class="card hist">{"".join(rows)}<div class="axis"><span>{card["hours_to_show"]} h ago</span><span>now</span></div></div>'


def gauge(card):
    value, unit = state(card["entity"])
    low, high = card["min"], card["max"]
    at = lambda v: min(1, max(0, (v - low) / (high - low)))
    point = lambda f: f"{60 - 50 * math.cos(math.pi * f):.1f} {60 - 50 * math.sin(math.pi * f):.1f}"
    arcs = ""
    # With no segments Home Assistant fills the arc to the value in the accent colour.
    segments = card.get("segments") or [{"from": low, "color": "var(--accent)"}, {"from": float(value), "color": "none"}]
    for i, seg in enumerate(segments):
        start = at(seg["from"])
        end = at(segments[i + 1]["from"]) if i + 1 < len(segments) else 1
        if end > start:
            arcs += f'<path d="M{point(start)} A50 50 0 0 1 {point(end)}" fill="none" stroke="{seg["color"]}" stroke-width="11"/>'
    turn = 180 * at(float(value))
    return (
        f'<div class="card gauge"><svg viewBox="0 0 120 68"><path d="M10 60 A50 50 0 0 1 110 60" class="track"/>{arcs}'
        f'<line x1="60" y1="60" x2="16" y2="60" class="needle" transform="rotate({turn:.0f} 60 60)"/></svg>'
        f"<b>{value} {unit}</b><span>{name(card)}</span></div>"
    )


def thermostat(card):
    value = state(card["entity"])[0]
    room, target = text("$room_temperature"), text("$target_temperature")
    modes = feature(card, card["features"][0]) if card.get("features") else ""
    # A 270° ring: grey track, the part up to the target in the heating colour.
    ring = lambda share, cls: (
        f'<circle cx="100" cy="100" r="84" class="{cls}" stroke-dasharray="{395.8 * share:.0f} 600" transform="rotate(135 100 100)"/>'
    )
    return (
        f'<div class="card thermo"><div class="tname">{name(card)}</div>'
        f'<svg viewBox="0 0 200 180">{ring(1, "ttrack")}{ring(0.62, "tfill")}</svg>'
        f'<div class="tmid"><small>{HVAC[value][1]}</small><b>{room}</b><span><i class="mdi mdi-thermometer"></i> {target}</span></div>'
        f"{modes}</div>"
    )


def custom(card):
    """One of the dashboard's own cards: the real element, drawn by the script at the page's foot."""
    def keys(node):
        if isinstance(node, list):
            return [keys(n) for n in node]
        if isinstance(node, dict):
            return {k: keys(v) for k, v in node.items()}
        return key(node)
    config = keys({k: v for k, v in card.items() if k not in ("type", "grid_options")})
    tag = card["type"].removeprefix("custom:")
    return f"<{tag} data-config='{escape(json.dumps(config), quote=True)}'></{tag}>"


def heading(card):
    badges = "".join(f'<span class="hb">{icon(b)} {escape(text(b["entity"]))}</span>' for b in card.get("badges", []))
    style = card.get("heading_style", "title")
    return f'<div class="heading {style}">{icon(card)} <span>{escape(card["heading"])}</span><div class="hbs">{badges}</div></div>'


def markdown(card):
    return f'<div class="note">{escape(card["content"])}</div>'


CARDS = {
    "tile": tile, "entities": entities, "history-graph": history, "gauge": gauge, "heading": heading,
    "markdown": markdown, "thermostat": thermostat,
    "custom:flamekeeper-exchanger-card": custom, "custom:flamekeeper-fuel-card": custom,
    "custom:flamekeeper-history-card": custom,
}


def span(card):
    options = card.get("grid_options", {})
    default = 6 if card["type"] == "tile" and card.get("features_position") != "inline" else 12
    columns = options.get("columns", default)
    return 12 if columns == "full" else columns


def render(view, views):
    tabs = "".join(
        f'<a href="{v["path"]}.html" class="{"on" if v is view else ""}"><i class="mdi mdi-{v["icon"].removeprefix("mdi:")}"></i> {escape(v["title"])}</a>'
        for v in views
    )
    badges = "".join(
        f'<span class="badge">{icon(b)}<span><small>{name(b)}</small>{escape(text(b["entity"]))}</span></span>'
        for b in view.get("badges", [])
    )
    sections = []
    for section in view["sections"]:
        cards = [
            f'<div style="grid-column: span {span(card)}">{CARDS[card["type"]](card)}</div>'
            for card in section["cards"]
            if all(holds(c) for c in card.get("visibility", []))
        ]
        sections.append(f'<section>{"".join(cards)}</section>')
    hass = {k: {"state": state(k)[0], "attributes": {"unit_of_measurement": state(k)[1]}} for k in STATES}
    script = SCRIPT.replace("__STATES__", json.dumps(hass)).replace("__PLUGIN__", (ROOT / "dist/flamekeeper-dashboard.js").read_text())
    page = PAGE.format(title=escape(view["title"]), tabs=tabs, badges=badges, sections="".join(sections), columns=view.get("max_columns", 4))
    return page.replace("<!--script-->", script)


PAGE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flamekeeper dashboard mock-up: {title}</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@mdi/font@7.4.47/css/materialdesignicons.min.css">
<style>
:root {{ --fg:#141414; --dim:#6b6b6b; --line:#e0e0e0; --card:#fff; --bg:#f5f5f5; --accent:#f57c00; --blue:#0b8ee6; }}
* {{ box-sizing:border-box; }}
body {{ margin:0; background:var(--bg); color:var(--fg); font:14px/1.35 -apple-system, "Segoe UI", Roboto, sans-serif; }}
header {{ background:var(--card); border-bottom:1px solid var(--line); padding:0 24px; display:flex; align-items:center; gap:28px; flex-wrap:wrap; }}
header h1 {{ font-size:20px; font-weight:400; margin:14px 0; }}
nav {{ display:flex; gap:4px; }}
nav a {{ color:var(--dim); text-decoration:none; padding:16px 14px 13px; border-bottom:3px solid transparent; white-space:nowrap; }}
nav a.on {{ color:var(--blue); border-color:var(--blue); }}
main {{ max-width:1000px; margin:0 auto; padding:16px 24px 40px; }}
.badges {{ display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin:4px 0 20px; }}
.badge {{ display:flex; align-items:center; gap:8px; background:var(--card); border:1px solid var(--line); border-radius:18px; padding:5px 14px 5px 10px; font-weight:500; }}
.badge .mdi {{ font-size:20px; color:var(--dim); }}
.badge small {{ display:block; font-size:10px; color:var(--dim); font-weight:400; }}
.sections {{ display:grid; grid-template-columns:repeat({columns}, minmax(0, 1fr)); gap:8px 28px; align-items:start; }}
@media (max-width:1050px) {{ .sections {{ grid-template-columns:repeat(2, minmax(0, 1fr)); }} }}
@media (max-width:700px) {{ .sections {{ grid-template-columns:minmax(0, 1fr); }} main {{ padding:12px; }} header {{ padding:0 12px; gap:8px; }} nav a {{ padding:10px 8px 8px; }} }}
section {{ display:grid; grid-template-columns:repeat(12, minmax(0, 1fr)); gap:8px; align-content:start; }}
.card {{ background:var(--card); border:1px solid var(--line); border-radius:12px; height:100%; }}
.heading {{ display:flex; align-items:center; gap:8px; padding:14px 4px 2px; font-size:18px; }}
.heading.subtitle {{ font-size:14px; color:var(--dim); padding-top:10px; }}
.heading .mdi {{ font-size:20px; color:var(--dim); }}
.hbs {{ margin-left:auto; display:flex; gap:10px; font-size:13px; color:var(--dim); }}
.hb .mdi {{ font-size:15px; }}
.tile {{ padding:10px; display:flex; flex-direction:column; gap:10px; justify-content:center; min-height:56px; }}
.row {{ display:flex; align-items:center; gap:10px; min-width:0; }}
.ico {{ flex:none; width:36px; height:36px; border-radius:50%; display:grid; place-items:center; font-size:20px; }}
.ico.idle {{ background:#ececec; color:#707070; }} .ico.accent {{ background:#fdebd3; color:var(--accent); }}
.ico.red {{ background:#fbdcdc; color:#d32f2f; }} .ico.orange {{ background:#fdebd3; color:var(--accent); }}
.txt {{ min-width:0; flex:1; }} .txt b {{ display:block; font-weight:500; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }}
.txt span {{ font-size:12px; color:var(--dim); display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }}
.modes {{ display:grid; grid-template-columns:repeat(3, 1fr); gap:6px; }}
.modes span {{ background:#ececec; border-radius:10px; height:40px; display:grid; place-items:center; font-size:20px; color:#707070; }}
.modes span.on {{ background:#fdebd3; color:var(--accent); }}
.select {{ flex:none; background:#ececec; border-radius:10px; padding:9px 8px 9px 14px; white-space:nowrap; }}
.stepper {{ display:flex; align-items:center; justify-content:space-between; background:#ececec; border-radius:10px; height:40px; padding:0 18px; font-size:16px; }}
.slider, .bar {{ background:#ececec; border-radius:10px; height:40px; overflow:hidden; flex:1; min-width:90px; }}
.slider div {{ height:100%; background:#f9c98d; border-right:4px solid var(--accent); }}
.bar {{ height:8px; border-radius:4px; flex:none; }} .bar div {{ height:100%; background:var(--accent); border-radius:4px; }}
.spark {{ width:100%; height:26px; }} .spark polyline, .line polyline {{ fill:none; stroke:var(--accent); stroke-width:1.5; }}
.toggle {{ flex:none; width:38px; height:22px; border-radius:11px; background:#c4c4c4; position:relative; }}
.toggle span {{ position:absolute; top:3px; left:3px; width:16px; height:16px; border-radius:50%; background:#fff; }}
.toggle.on {{ background:var(--blue); }} .toggle.on span {{ left:19px; }}
.ents {{ padding:6px 14px; }}
.erow {{ display:flex; align-items:center; gap:14px; min-height:42px; }}
.eico {{ color:#5f8fb5; font-size:22px; width:24px; text-align:center; flex:none; }}
.ename {{ flex:1; min-width:0; }}
.erow > span {{ color:var(--fg); text-align:right; white-space:nowrap; }}
.box {{ border-bottom:1px solid #9a9a9a; background:#f1f1f1; border-radius:4px 4px 0 0; padding:6px 10px; min-width:76px; }}
.press {{ color:var(--blue) !important; font-weight:500; text-transform:uppercase; font-size:13px; }}
.hist {{ padding:12px 14px; }}
.hrow {{ display:flex; align-items:center; gap:10px; margin-bottom:8px; }} .hrow > span {{ width:104px; flex:none; font-size:12px; color:var(--dim); }}
.line {{ flex:1; height:44px; }} .line.c2 polyline {{ stroke:#d32f2f; }} .line.c1 polyline {{ stroke:var(--blue); }}
.timeline {{ flex:1; display:flex; height:22px; border-radius:4px; overflow:hidden; font-size:11px; color:#fff; }}
.timeline i {{ font-style:normal; padding:3px 6px; overflow:hidden; white-space:nowrap; }} .t0 {{ background:#9e9e9e; }} .t1 {{ background:#f2a33a; }} .t2 {{ background:#e65100; }}
.axis {{ display:flex; justify-content:space-between; font-size:11px; color:var(--dim); padding-left:114px; }}
.gauge {{ padding:12px 10px 10px; text-align:center; }} .gauge svg {{ width:78%; }}
.track {{ fill:none; stroke:#e4e4e4; stroke-width:11; }} .needle {{ stroke:var(--fg); stroke-width:3; stroke-linecap:round; }}
.gauge b {{ display:block; font-size:20px; font-weight:400; margin-top:-6px; }} .gauge span {{ color:var(--dim); }}
.note {{ color:var(--dim); font-size:13px; padding:2px 4px; }}
:root {{ --primary-text-color:var(--fg); --secondary-text-color:var(--dim); --card-background-color:var(--card); --divider-color:#e4e4e4; }}
.thermo {{ padding:12px; display:flex; flex-direction:column; align-items:center; position:relative; }}
.thermo .tname {{ align-self:flex-start; font-weight:500; padding:0 4px; }}
.thermo svg {{ width:210px; margin-top:-6px; }} .thermo circle {{ fill:none; stroke-width:16; stroke-linecap:round; }}
.ttrack {{ stroke:#ececec; }} .tfill {{ stroke:var(--accent); }}
.tmid {{ position:absolute; top:84px; left:0; right:0; text-align:center; }}
.tmid small {{ display:block; color:var(--accent); font-weight:500; font-size:13px; }}
.tmid b {{ display:block; font-size:34px; font-weight:400; line-height:42px; }} .tmid span {{ color:var(--dim); }}
.thermo .modes {{ width:100%; margin-top:-14px; }}
footer {{ color:var(--dim); font-size:12px; text-align:center; padding:0 12px 24px; }}
</style></head><body>
<header><h1>Diesel heater</h1><nav>{tabs}</nav></header>
<main><div class="badges">{badges}</div><div class="sections">{sections}</div></main>
<!--script-->
<footer>Mock-up drawn from dashboard/*.yaml with made-up readings. The heat exchanger, the fuel tank and the last hours are the plugin's real cards; the others sketch Home Assistant's own.</footer>
</body></html>
"""


# The dashboard's own cards are the real ones: the plugin file itself, with stand-ins for the two
# Home Assistant elements they use.
SCRIPT = """<script type="module">
const GLYPHS = { "mdi:thermometer": "\\u{F050F}", "mdi:gas-station": "\\u{F0298}" };
customElements.define("ha-card", class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML =
      "<style>:host{display:block;background:var(--card-background-color);border:1px solid #e0e0e0;border-radius:12px}</style><slot></slot>";
  }
});
customElements.define("ha-icon", class extends HTMLElement {
  connectedCallback() {
    this.attachShadow({ mode: "open" }).innerHTML =
      `<span style="font:normal 20px/1 'Material Design Icons'">${GLYPHS[this.getAttribute("icon")] || ""}</span>`;
  }
});
__PLUGIN__
// A made-up history: off, a start, then heating, each reading wandering around its value now.
const hass = { states: __STATES__, themes: { darkMode: false }, locale: { language: "en" }, callWS: async (msg) => {
  const from = Date.parse(msg.start_time) / 1000, to = Date.parse(msg.end_time) / 1000, at = (share) => from + (to - from) * share;
  return Object.fromEntries(msg.entity_ids.map((id, n) => {
    const now = Number(hass.states[id].state);
    if (!Number.isFinite(now)) return [id, [{ s: "Off", lu: from }, { s: "Starting", lu: at(0.42) }, { s: "Heating", lu: at(0.47) }]];
    const idle = id.includes("room") ? now - 4 : now * 0.08;
    return [id, Array.from({ length: 73 }, (_, i) => {
      const share = i / 72, rise = Math.min(1, Math.max(0, (share - 0.42) / 0.12));
      return { s: String(idle + (now - idle) * rise + Math.sin(i * (n + 2) * 0.7) * now * 0.012), lu: at(share) };
    })];
  }));
} };
for (const el of document.querySelectorAll("[data-config]")) {
  el.setConfig(JSON.parse(el.dataset.config));
  el.hass = hass;
}
</script>"""


def main():
    views = [yaml.safe_load((ROOT / f"dashboard/{name}.yaml").read_text()) for name in ORDER]
    out = ROOT / "design/mockups"
    out.mkdir(parents=True, exist_ok=True)
    for view in views:
        (out / f'{view["path"]}.html').write_text(render(view, views))
        print(out / f'{view["path"]}.html')


if __name__ == "__main__":
    main()
