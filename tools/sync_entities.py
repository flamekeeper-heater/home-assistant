#!/usr/bin/env python3
"""Keep entities.yaml in step with the firmware's Home Assistant entities.

The dashboard never names an entity id: its views say `$fuel_left`, and entities.yaml says that
key is the sensor the firmware calls "Fuel left". This tool reads the firmware's ESPHome files and

    --write   rewrites entities.yaml (keys, domains and names from the firmware; `former` names
              and notes already in the file are kept)
    --check   exits 1 if the firmware has an entity the file lacks, the file has one the firmware
              dropped, or a view uses a key the file does not have; with `alerts=<the firmware's
              automation.cpp>`, also if the alert notification blueprint's list of alerts, or its
              list of sentences, is not the firmware's

A renamed entity shows up as one added and one removed: move the old name to the new key's
`former` list, so the dashboard still finds it on boards running the older firmware.

    uv run --with pyyaml tools/sync_entities.py --check ../firmware/esp32/packages/flamekeeper.yaml \
        rev_a2=../firmware/esp32/flamekeeper-rev-a2.yaml \
        alerts=../firmware/esp32/components/flamekeeper/automation.cpp
"""
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "entities.yaml"
VIEWS = ROOT / "dashboard"

# ESPHome platform -> Home Assistant domain.
DOMAINS = {
    "climate": "climate", "switch": "switch", "select": "select", "number": "number",
    "button": "button", "text": "text", "sensor": "sensor", "text_sensor": "sensor",
    "binary_sensor": "binary_sensor",
}


class Loader(yaml.SafeLoader):
    pass


# !include, !secret, !lambda: not needed here.
Loader.add_multi_constructor("!", lambda loader, suffix, node: None)


def key_of(name):
    return re.sub(r"[^a-z0-9]+", "_", name.lower()).strip("_")


def entities_in(path):
    """(domain, name) for every entity an ESPHome file shows to Home Assistant."""
    found = []
    doc = yaml.load(Path(path).read_text(), Loader=Loader) or {}
    for platform, domain in DOMAINS.items():
        for item in doc.get(platform) or []:
            if not isinstance(item, dict) or item.get("internal"):
                continue
            if "name" in item:
                found.append((domain, item["name"]))
            # A hub platform: one item, each of its keys an entity.
            for value in item.values():
                if isinstance(value, dict) and "name" in value and not value.get("internal"):
                    found.append((domain, value["name"]))
    return found


def firmware(args):
    """key -> {domain, name, boards?} from the shared package and the board files."""
    out = {}
    for arg in args:
        board, _, path = arg.rpartition("=")
        for domain, name in entities_in(path):
            entry = out.setdefault(key_of(name), {"domain": domain, "name": name})
            if entry["domain"] != domain:
                sys.exit(f"two entities share the key {key_of(name)}: give one a key by hand")
            if board:
                entry.setdefault("boards", []).append(board)
    return out


def keys_used():
    used = {}
    for view in sorted(VIEWS.glob("*.yaml")):
        for key in re.findall(r"\$\??([a-z0-9_]+)", view.read_text()):
            used.setdefault(key, view.name)
    return used


def alert_problems(source):
    """The alert names the blueprint offers against the firmware's (the "Alerts" sensor's text)."""
    block = re.search(r"NAMES\[\] = \{(.*?)\};", Path(source).read_text(), re.S)
    firmware_names = re.findall(r'"([^"]+)"', block.group(1)) if block else []
    blueprint = yaml.load((ROOT / "blueprints/automation/flamekeeper/alert_notification.yaml").read_text(), Loader=Loader)
    offered = blueprint["blueprint"]["input"]["alerts"]["selector"]["select"]["options"]
    problems = []
    if firmware_names != offered:
        problems.append(f"alert_notification.yaml offers {offered}, the firmware has {firmware_names}")
    sentences = list(blueprint["variables"]["sentences"])
    if firmware_names != sentences:
        problems.append(f"alert_notification.yaml has sentences for {sentences}, the firmware has {firmware_names}")
    return problems


def main():
    mode, *files = sys.argv[1:] or ["--help"]
    alerts = [f.partition("=")[2] for f in files if f.startswith("alerts=")]
    files = [f for f in files if not f.startswith("alerts=")]
    if mode not in ("--write", "--check") or not files:
        sys.exit(__doc__)
    now = firmware(files)
    old = yaml.safe_load(MANIFEST.read_text()) if MANIFEST.exists() else {}

    if mode == "--write":
        for key, entry in now.items():
            for kept in ("former", "note"):
                if kept in old.get(key, {}):
                    entry[kept] = old[key][kept]
        lines = [
            "# What the dashboard, the blueprints and the entity reference call each entity.",
            "# key: the firmware's name for it (Home Assistant keeps that name whatever the user",
            "# renames). Written by tools/sync_entities.py from the firmware; `former` (names older",
            "# firmware used) and `note` are kept by hand.",
            "",
        ]
        for key, entry in now.items():
            lines.append(f"{key}: {yaml.safe_dump(entry, default_flow_style=True, sort_keys=False, width=2000, allow_unicode=True).strip()}")
        MANIFEST.write_text("\n".join(lines) + "\n")
        print(f"{MANIFEST.name}: {len(now)} entities")
        return

    problems = []
    for key in now.keys() - old.keys():
        problems.append(f"new in the firmware: {now[key]['domain']} \"{now[key]['name']}\"")
    for key in old.keys() - now.keys():
        problems.append(f"gone from the firmware: {old[key]['domain']} \"{old[key]['name']}\" ({key})")
    for key, view in keys_used().items():
        if key not in old:
            problems.append(f"{view} uses ${key}, which entities.yaml does not have")
    for source in alerts:
        problems += alert_problems(source)
    if problems:
        sys.exit("\n".join(problems))
    print(f"in step: {len(old)} entities, {len(keys_used())} used by the views")


if __name__ == "__main__":
    main()
