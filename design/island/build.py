"""Generate the offline island design guide using the original playbook's skill IDs."""
import json
from pathlib import Path
from xml.etree import ElementTree

here = Path(__file__).resolve().parent
out = here.parents[1] / "output"


def read(path):
    return path.read_text(encoding="utf-8")


def check(condition, message):
    if not condition:
        raise ValueError(message)


def unique(rows, key):
    names = [key(row) for row in rows]
    check(len(set(names)) == len(names), f"Duplicate key in {names}")
    return set(names)


places = json.loads(read(here / "places.json"))
world = json.loads(read(here / "story.json"))
book = json.loads(read(out / "playbook.json"))
cards = book["cards"]
keys = unique(places, lambda p: p["key"])
check(len(keys) == 8, "The story has eight places")
routes = {}
for line in read(here / "routes.txt").splitlines():
    if not line:
        continue
    if "|" not in line:
        region = line
        check(region in keys, region)
        continue
    skill, prompt = line.split("|")
    check(skill not in routes and prompt, skill)
    routes[skill] = {"place": region, "example": prompt}
core = unique(world["core"], lambda item: item[0])
check(core == {k for k in cards if k.startswith("K")}, "Global skills mismatch")
check(set(routes) == set(cards) - core, "Missing or unknown ability")
for place in places:
    check(place["pet"] in world["cast"] and place["next"] in keys, place["key"])
    check(routes[place["focus"]]["place"] == place["key"], place["focus"])
    check(len(place["visits"]) == len(world["visits"]) == 3, place["key"])
    check(len(place["choice"]) == len(place["result"]) == 2, place["key"])
for chapter in world["chapters"]:
    check(set(chapter[3].split()) <= keys, chapter[0])
graph = {}
ids = unique(world["frames"], lambda f: f[0])
for key, title, scene, skill, feedback, adult, observed, choices in world["frames"]:
    graph[key] = [destination for _, destination in choices]
    check(skill in cards and set(graph[key]) <= ids, key)
reached = set()
pending = ["letter"]
while pending:
    key = pending.pop()
    if key not in reached:
        reached.add(key)
        pending.extend(graph[key])
check(reached == ids, "Unreachable storyboard frames")
check([sum(r[i] for r in world["rhythm"]) for i in [1, 2]] == [30, 10], "Time budget")
world.update(places=places, routes=routes, playbook="playbook.json", version="2026-12-14")
html = read(here / "index.html")
for key in ("island.svg", "art.svg"):
    svg = read(here / key)
    ElementTree.fromstring(svg)
    html = html.replace("@@" + key + "@@", svg)
for key in ("style.css", "app.js"):
    html = html.replace("@@" + key + "@@", read(here / key))
# Keep the machine-readable map independent of duplicated playbook data.
(out / "island.json").write_text(json.dumps(world, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
world["abilities"] = {
    k: {name: card[name] for name in ["title", "mode", "core", "direction", "stages", "game", "professional", "observe"]}
    for k, card in cards.items()
}
world["modes"] = book["modes"]
html = html.replace("@@DATA@@", json.dumps(world, ensure_ascii=False).replace("</", "<\\/"))
check("@@" not in html, "Unfilled template section")
(out / "island.html").write_text(html, encoding="utf-8")
print(f"{len(places)} places · {len(routes)} skills + {len(core)} global · {len(reached)} frames")
