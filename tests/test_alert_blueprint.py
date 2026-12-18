"""The alert notification blueprint's templates, rendered with jinja2 as Home Assistant renders them.

    uv run --with jinja2,pyyaml python -m unittest discover -s tests
"""
import unittest
from pathlib import Path

import jinja2
import yaml


class Loader(yaml.SafeLoader):
    pass


Loader.add_constructor("!input", lambda loader, node: loader.construct_scalar(node))

BLUEPRINT = yaml.load(
    (Path(__file__).resolve().parent.parent / "blueprints/automation/flamekeeper/alert_notification.yaml").read_text(),
    Loader=Loader,
)
STEPS = BLUEPRINT["actions"][0]["variables"]
NOTIFY = BLUEPRINT["actions"][2]["repeat"]["sequence"][0]["data"]
DEFAULTS = {name: spec.get("default") for name, spec in BLUEPRINT["blueprint"]["input"].items()}


class State:
    def __init__(self, state):
        self.state = state


def notify(before, after, trigger_id="alerts", fault_reason="None", **inputs):
    """The message, the data and whether anything is sent, for the Alerts sensor going before -> after."""
    env = jinja2.Environment()
    given = {**DEFAULTS, **inputs}
    names = {"alerts": "wanted", "notify_device": "phones"}
    values = {names.get(k, k): v for k, v in given.items()}
    values.update(urgent=BLUEPRINT["variables"]["urgent"], sentences=BLUEPRINT["variables"]["sentences"])
    values["trigger"] = {
        "id": trigger_id, "entity_id": "sensor.h_alerts",
        "from_state": None if before is None else State(before), "to_state": State(after),
    }
    values["states"] = lambda entity: fault_reason
    values["device_attr"] = lambda *args: None
    for name, template in STEPS.items():
        out = env.from_string(template).render(**values)
        values[name] = out if name in ("heater", "reason") else eval(out) if out.startswith("[") else out == "True"
    sent = values["lost"] and values["unreachable_minutes"] > 0 or len(values["new"]) > 0
    message = env.from_string(NOTIFY["message"]).render(**values)
    data = env.from_string(NOTIFY["data"]).render(**values)
    return sent, message, data


class AlertNotification(unittest.TestCase):
    def test_a_new_alert_is_sent_once(self):
        self.assertEqual(notify("None", "Fuel low")[:2], (True, "Fuel low. Refuel soon."))
        self.assertFalse(notify("Fuel low", "Fuel low")[0])

    def test_two_at_once_each_on_a_line_and_a_name_with_no_sentence_as_it_is(self):
        sent, message, _ = notify("None", "Fuel low, CO alarm, Something new", alerts=["Fuel low", "CO alarm", "Something new"])
        self.assertTrue(sent)
        self.assertEqual(message.split("\n"), ["Fuel low. Refuel soon.", "CO alarm: the heater was stopped. Ventilate the space.", "Something new"])

    def test_the_urgent_ones_are_sent_again_after_a_reconnect(self):
        sent, message, _ = notify("unavailable", "Fuel low, CO alarm")
        self.assertTrue(sent)
        self.assertEqual(message, "CO alarm: the heater was stopped. Ventilate the space.")
        self.assertFalse(notify(None, "Fuel low")[0])

    def test_a_co_alarm_is_critical_and_a_burn_problem_says_why(self):
        _, _, data = notify("None", "CO alarm")
        self.assertIn("'critical': 1", data)
        self.assertEqual(notify("None", "CO alarm", co_critical=False)[2], "{}")
        _, message, _ = notify("None", "Burn problem", fault_reason="Flame went out", fault_reason_sensor="sensor.h_fault_reason")
        self.assertEqual(message, "Burn problem: the heater stopped by itself or reported a fault. Reason: Flame went out.")

    def test_an_unreachable_board_is_told_unless_turned_off(self):
        sent, message, _ = notify("None", "unavailable", trigger_id="unreachable")
        self.assertTrue(sent)
        self.assertEqual(message, "The heater's board has not been reachable for 15 minutes. Check its power and Wi-Fi.")
        self.assertFalse(notify("None", "unavailable", trigger_id="unreachable", unreachable_minutes=0)[0])

    def test_the_default_is_the_apps_every_alert_but_the_room_sensor(self):
        offered = BLUEPRINT["blueprint"]["input"]["alerts"]["selector"]["select"]["options"]
        self.assertEqual(DEFAULTS["alerts"], [a for a in offered if a != "No reading from the room sensor"])


if __name__ == "__main__":
    unittest.main()
