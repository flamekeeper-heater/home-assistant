#!/usr/bin/env python3
"""Build what is generated from dashboard/*.yaml and entities.yaml.

    dist/flamekeeper-dashboard.js   the dashboard strategy Home Assistant loads: src/strategy.js with
                                    the pages and the entity list put in, then the cards:
                                    src/cards.js, src/dial.js and src/settings.js
    docs/entities.md                the entity reference

    uv run --with pyyaml tools/build.py           write them
    uv run --with pyyaml tools/build.py --check   exit 1 if one is out of date
"""
import json
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
BOARDS = {"rev_a2": "rev A2"}
PAGES = ["overview", "details", "settings", "advanced"]
DOMAINS = [
    ("climate", "Thermostat"), ("select", "Selects"), ("switch", "Switches"), ("number", "Numbers"),
    ("button", "Buttons"), ("text", "Text"), ("sensor", "Sensors"),
]


def strategy(views, entities):
    # The words on a setting go with it: the pages show them under its row, as the app does.
    helped = ("switch", "select", "number", "text")
    data = {key: {k: v for k, v in e.items() if k != "note" or e["domain"] in helped} for key, e in entities.items()}
    return (
        "// Flamekeeper dashboard for Home Assistant. Built by tools/build.py from src/strategy.js,\n"
        "// dashboard/*.yaml and entities.yaml: change those, not this file.\n"
        f"export const VIEWS = {json.dumps(views, ensure_ascii=False, separators=(',', ':'))};\n"
        f"export const ENTITIES = {json.dumps(data, ensure_ascii=False, separators=(',', ':'))};\n\n"
        + (ROOT / "src/strategy.js").read_text()
        + "\n"
        + "".join((ROOT / f"src/{name}.js").read_text() for name in ("cards", "dial", "settings"))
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


def main():
    views = [yaml.safe_load((ROOT / f"dashboard/{p}.yaml").read_text()) for p in PAGES]
    entities = yaml.safe_load((ROOT / "entities.yaml").read_text())
    files = {
        "dist/flamekeeper-dashboard.js": strategy(views, entities),
        "docs/entities.md": reference(entities),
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
