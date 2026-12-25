#!/usr/bin/env python3
"""Keep entities.yaml in step with the firmware's Home Assistant entities.

The dashboard never names an entity id: its views say `$fuel_left`, and entities.yaml says that
key is the sensor the firmware calls "Fuel left". This tool reads the firmware's ESPHome files and

    --write   rewrites entities.yaml: keys, domains and names from the firmware; with
              `tuning=<the firmware's tuning.cpp>`, the note of each board setting from its help
              text there; the other notes already in the file are kept
    --check   exits 1 if the firmware has an entity the file lacks, the file has one the firmware
              dropped, or a view uses a key the file does not have; with
              `alerts=<the firmware's automation.cpp>`, also if the alert notification blueprint's
              list of alerts, or its list of sentences, is not the firmware's; with `tuning=`, also
              if a board setting's note is not its help text; with `states=<the firmware's
              components/flamekeeper folder>`, also if a state a page tests or a run state the cards
              colour is not a word the firmware writes

A board file given as `<board>=<path>` marks its entities as that board's only (`boards`): the
dashboard does not report them missing on another board.

Entity and alert names change only by adding: a board on any 1.x firmware keeps them all. A key
reported as gone is a firmware change to undo, not a key to remove here.

    uv run --with pyyaml tools/sync_entities.py --check ../firmware/esp32/packages/flamekeeper.yaml \
        rev_a2=../firmware/esp32/flamekeeper-rev-a2.yaml \
        alerts=../firmware/esp32/components/flamekeeper/automation.cpp \
        tuning=../firmware/esp32/components/flamekeeper/tuning.cpp \
        states=../firmware/esp32/components/flamekeeper
"""
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "entities.yaml"
VIEWS = ROOT / "dashboard"
CARDS = ROOT / "src/cards.js"
DIAL = ROOT / "src/dial.js"

# ESPHome platform -> Home Assistant domain.
DOMAINS = {
    "climate": "climate", "switch": "switch", "select": "select", "number": "number",
    "button": "button", "text": "text", "sensor": "sensor", "text_sensor": "sensor",
    "binary_sensor": "binary_sensor",
}
# States Home Assistant itself writes: the climate's modes, and an entity with no value.
OWN_STATES = {"unavailable", "unknown", "off", "heat", "fan_only"}

# Entities that keep a name of their own: the board setting's name -> the entity's.
ENTITY_NAMES = {"Boost below target": "Thermostat catch-up time"}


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


def helps(source):
    """entity name -> help text of every board setting in the firmware's tuning.cpp."""
    text = Path(source).read_text()
    found = re.findall(r'"([^"]+)",\s*G::\w+,\s*L::\w+\},\s*((?:"(?:[^"\\]|\\.)*"\s*)+)\}', text)
    return {ENTITY_NAMES.get(name, name): "".join(re.findall(r'"((?:[^"\\]|\\.)*)"', parts)) for name, parts in found}


def keys_used():
    used = {}
    for view in sorted(VIEWS.glob("*.yaml")):
        for key in re.findall(r"\$\??([a-z0-9_]+)", view.read_text()):
            used.setdefault(key, view.name)
    return used


def states_used():
    """word -> where: every state a page's condition or a row's `when` tests, and every run state the cards colour."""
    used = {}

    def walk(node, where):
        if isinstance(node, dict):
            if node.get("condition") == "state" or set(node) == {"entity", "state"}:
                for field in ("state", "state_not"):
                    words = node.get(field, [])
                    for word in [words] if isinstance(words, str) else words:
                        used.setdefault(word, where)
            for value in node.values():
                walk(value, where)
        elif isinstance(node, list):
            for value in node:
                walk(value, where)

    for view in sorted(VIEWS.glob("*.yaml")):
        walk(yaml.safe_load(view.read_text()), view.name)
    for path, name in ((CARDS, "STATE_TONES"), (CARDS, "POWER_WHY"), (DIAL, "DIAL_STATES")):
        block = re.search(name + r" = \{(.*?)\};", path.read_text(), re.S)
        for word in re.findall(r'(?:"([^"]+)"|(\w+)):\s*(?:"\w+"|\[)', block.group(1)):
            used.setdefault(word[0] or word[1], path.name)
    return {word: where for word, where in used.items() if word not in OWN_STATES}


def state_problems(folder):
    folder = Path(folder)
    sources = [*folder.glob("*.cpp"), folder / "select.py"]
    words = set()
    for source in sources:
        words.update(re.findall(r'"((?:[^"\\]|\\.)*)"', source.read_text()))
    return [f"{where} tests the state \"{word}\", which the firmware never writes"
            for word, where in states_used().items() if word not in words]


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
    mode, *args = sys.argv[1:] or ["--help"]
    named = {}
    files = []
    for arg in args:
        name, sep, value = arg.partition("=")
        if sep and name in ("alerts", "tuning", "states"):
            named[name] = value
        else:
            files.append(arg)
    if mode not in ("--write", "--check") or not files:
        sys.exit(__doc__)
    now = firmware(files)
    old = yaml.safe_load(MANIFEST.read_text()) if MANIFEST.exists() else {}
    board_helps = helps(named["tuning"]) if "tuning" in named else {}

    if mode == "--write":
        for key, entry in now.items():
            if entry["name"] in board_helps:
                entry["note"] = board_helps[entry["name"]]
            elif "note" in old.get(key, {}):
                entry["note"] = old[key]["note"]
        lines = [
            "# What the dashboard, the blueprints and the entity reference call each entity.",
            "# key: the firmware's name for it (Home Assistant keeps that name whatever the user",
            "# renames). Written by tools/sync_entities.py from the firmware; the note of a board",
            "# setting is its help text in the firmware, the other notes are kept by hand.",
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
    for key, entry in old.items():
        if entry["name"] in board_helps and entry.get("note") != board_helps[entry["name"]]:
            problems.append(f"the note of {key} is not the firmware's help text: run --write")
    if "alerts" in named:
        problems += alert_problems(named["alerts"])
    if "states" in named:
        problems += state_problems(named["states"])
    if problems:
        sys.exit("\n".join(problems))
    print(f"in step: {len(old)} entities, {len(keys_used())} used by the views")


if __name__ == "__main__":
    main()
