#!/usr/bin/env python3
"""Build what is generated from dashboard/*.yaml and entities.yaml.

    dist/flamekeeper-dashboard.js   the dashboard strategy Home Assistant loads: src/strategy.js with
                                    the pages and the entity list put in, then src/cards.js
    docs/entities.md                the entity reference
    examples/dashboard.yaml         the pages as a plain dashboard, for a heater left at its default
                                    name, for people who do not install the plugin

    uv run --with pyyaml tools/build.py           write them
    uv run --with pyyaml tools/build.py --check   exit 1 if one is out of date
"""
import json
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
PAGES = ["overview", "details", "settings", "advanced"]
DOMAINS = [
    ("climate", "Thermostat"), ("select", "Selects"), ("switch", "Switches"), ("number", "Numbers"),
    ("button", "Buttons"), ("text", "Text"), ("sensor", "Sensors"),
]
BOARDS = {"rev_a2": "rev A2"}


def strategy(views, entities):
    data = {key: {k: v for k, v in e.items() if k != "note"} for key, e in entities.items()}
    return (
        "// Flamekeeper dashboard for Home Assistant. Built by tools/build.py from src/strategy.js,\n"
        "// dashboard/*.yaml and entities.yaml: change those, not this file.\n"
        f"export const VIEWS = {json.dumps(views, ensure_ascii=False, separators=(',', ':'))};\n"
        f"export const ENTITIES = {json.dumps(data, ensure_ascii=False, separators=(',', ':'))};\n\n"
        + (ROOT / "src/strategy.js").read_text()
        + "\n"
        + (ROOT / "src/cards.js").read_text()
    )


def reference(entities):
    out = [
        "# Entities", "",
        "What a Flamekeeper board shows in Home Assistant, by the name the firmware gives each entity.",
        "Home Assistant puts the heater's name in front and builds the entity id from both. Written by",
        "`tools/build.py` from `entities.yaml`.", "",
    ]
    for domain, title in DOMAINS:
        rows = [e for e in entities.values() if e["domain"] == domain]
        if not rows:
            continue
        out += [f"## {title}", "", "| Name | What it is |", "|---|---|"]
        for e in rows:
            only = f" Only on {', '.join(BOARDS.get(b, b) for b in e['boards'])}." if e.get("boards") else ""
            out.append(f"| {e['name']} | {e.get('note', '')}{only} |")
        out.append("")
    out += [
        "## Actions", "",
        "`esphome.<device name>_set_parameter` with `parameter` (the id) and `value` sets one heater",
        "parameter. A change to the heater's own parameters waits for **Save settings to heater**.", "",
        "`esphome.<device name>_set_fuel_level` with `percent` (0-100) sets the fuel in the tank, as the",
        "app's **Set fuel level**. **Fuel tank filled** is the same at 100 %.", "",
    ]
    return "\n".join(out)


def example(views, entities):
    """The pages with ids built on the firmware's default name ("Diesel heater", the board profile's
    friendly_name); a real board's ids also carry part of its MAC address."""
    def fill(node):
        if isinstance(node, str) and node.startswith("$"):
            name = node.lstrip("$?")
            return f"{entities[name]['domain']}.diesel_heater_{name}"
        if isinstance(node, list):
            return [fill(n) for n in node]
        if isinstance(node, dict):
            return {k: fill(v) for k, v in node.items()}
        return node
    head = (
        "# The Flamekeeper dashboard as plain YAML, for people who do not install the plugin: make a new\n"
        "# dashboard, open its raw configuration editor and paste this. Every entity id starts with\n"
        "# `diesel_heater_`, from the name a new board has (\"Diesel heater\"). A board adds part of its\n"
        "# address to that name, and you may have renamed it: replace `diesel_heater_` everywhere with\n"
        "# what your heater's ids start with (open one of its entities to see). It does not follow\n"
        "# firmware updates as the plugin does. Three cards are the plugin's own (the heat exchanger, the\n"
        "# fuel tank and the last hours, each `custom:flamekeeper-...`): install the plugin for them, or\n"
        "# take those cards out. Written by tools/build.py.\n"
    )
    return head + yaml.safe_dump({"views": fill(views)}, sort_keys=False, allow_unicode=True, width=110)


def main():
    views = [yaml.safe_load((ROOT / f"dashboard/{p}.yaml").read_text()) for p in PAGES]
    entities = yaml.safe_load((ROOT / "entities.yaml").read_text())
    files = {
        "dist/flamekeeper-dashboard.js": strategy(views, entities),
        "docs/entities.md": reference(entities),
        "examples/dashboard.yaml": example(views, entities),
    }
    stale = []
    for name, text in files.items():
        path = ROOT / name
        if path.exists() and path.read_text() == text:
            continue
        stale.append(name)
        if "--check" not in sys.argv:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text)
    if "--check" in sys.argv and stale:
        sys.exit("out of date, run tools/build.py: " + ", ".join(stale))
    print("up to date" if not stale else "written: " + ", ".join(stale))


if __name__ == "__main__":
    main()
