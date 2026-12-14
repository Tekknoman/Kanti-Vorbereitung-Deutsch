import json
import re
import sys
from pathlib import Path

root = Path("dist")
tasks = json.loads((root / "aufgaben.json").read_text())
layout = {}
categories = {}
for task in tasks:
    key = task["id"]
    assert re.fullmatch(r"[a-zA-Z0-9_-]+", key) and key not in layout, key
    for name in ("topic", "sub", "kind", "source"):
        value = task[name]
        assert value.strip(), key
        if name != "source":
            canonical = re.sub(r"\s+", "", value.casefold())
            assert categories.setdefault((name, canonical), value) == value, (key, value)
    assert type(task["page"]) is int and task["page"] > 0, key
    if task.get("image"):
        image = (root / task["image"]).resolve()
        assert image.is_relative_to((root / "bilder").resolve()) and image.is_file(), key
    else:
        assert task["prompt"].strip(), key
    assert task["fields"], key
    layout[key] = []
    for field in task["fields"]:
        assert field["label"].strip(), key
        layout[key].append(field["label"])
        answers = field["answers"]
        assert isinstance(answers, list) and answers and all(a.strip() for a in answers), key
        if "options" in field:
            options = field["options"]
            assert len(set(options)) == len(options) and set(answers) <= set(options), key
        for flag in ("review", "strict"):
            assert isinstance(field.get(flag, False), bool), key

snapshot = Path("tests/fields-v1.json")
previous = json.loads(snapshot.read_text()) if snapshot.exists() else {}
for key, labels in previous.items():
    assert layout.get(key) == labels, f"{key}: Zuordnung des Lernstands prüfen"
if "--extend" in sys.argv:
    snapshot.write_text(json.dumps(layout, ensure_ascii=False, indent=2) + "\n")
else:
    assert previous == layout, "Neue IDs mit python3 tests/catalog.py --extend erfassen"
print(len(layout), "Aufgaben,", sum(map(len, layout.values())), "Antwortfelder")
