"""Build the offline family simulator from the map, card library and fictional examples."""
import json
from pathlib import Path
from xml.etree import ElementTree

here = Path(__file__).resolve().parent
out = here.parents[1] / 'output'


def read(path):
    return path.read_text(encoding='utf-8')


def require(ok, key):
    if not ok:
        raise ValueError(f'Check growth data for {key}')


book = json.loads(read(out / 'playbook.json'))
island = json.loads(read(out / 'island.json'))
data = json.loads(read(here / 'examples.json'))
cards = book['cards']
places = {p['key']: p for p in island['places']}
routes = island['routes']
core = [r[0] for r in island['core']]
require(len(places) == 8 and len(core) == 6 and len(routes) == 72, 'coverage')
require(set(cards) == set(routes) | set(core), 'skill IDs')
require(set(data['initiations']) <= set(cards), 'initiation examples')
for k, card in cards.items():
    require([s['stage'] for s in card['stages']] == [1, 2, 3, 4, 5], k)
    require(k in core or routes[k]['place'] in places, k)
for key, place in places.items():
    require(len(data['homeExamples'][key]) == 3, key)
    require(routes[place['focus']]['place'] == key and cards[place['focus']]['mode'] != 'G', key)
for profile in data['profiles']:
    require(profile['likes'] and set(profile['likes']) <= set(places), profile['name'])
    for k, stage in profile['starts'].items():
        require(cards[k]['mode'] != 'G' and stage in range(1, 6), k)
    last = 0
    for event in profile['events']:
        k = event['skill']
        event.setdefault('place', routes.get(k, {}).get('place', profile['likes'][0]))
        require(k in core or routes[k]['place'] == event['place'], k)
        require(last <= event['day'] < profile['day'] and event['stage'] in range(1, 6), k)
        last = event['day']
        for field in ['channel', 'operator', 'change', 'source', 'kind']:
            event.setdefault(field, 'same' if field == 'change' else 'unknown')
            require(event[field] in data[field + 's'], field)
        require((event['kind'] == 'tap') == (event['source'] == 'screen'), k)
        require(cards[k]['mode'] != 'G', k)
data.update(version='2026-12-14', scope=book['scope'], modes=book['modes'],
            references=[data.pop('reference')] + [book['references'][k] for k in ('03','04','05','08','09')],
            map='island.json', playbook='playbook.json', core=core, routes=routes,
            rhythm=island['rhythm'], places=places, cast=island['cast'], cards=cards)
html = read(here / 'index.html')
for key in ('style.css', 'planner.js', 'app.js'):
    html = html.replace('@@' + key + '@@', read(here / key))
# The riverbank and portraits share the island's original drawing definitions.
drawing = read(here.parent / 'island/island.svg')
art = read(here.parent / 'island/art.svg')
defs, landscape = drawing.split('<defs>', 1)[1].split('</defs>', 1)
art = art.replace('<defs>', '<defs>' + defs + '<g id="islandMap">' +
                  landscape.split('</svg>')[0] + '</g>')
ElementTree.fromstring(art)
html = html.replace('@@art@@', art).replace('@@data@@', json.dumps(data, ensure_ascii=False).replace('</', '<\\/'))
require('@@' not in html, 'template')
(out / 'growth.json').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
(out / 'growth.html').write_text(html, encoding='utf-8')
print(f"{len(data['profiles'])} simulated families · {len(cards)} cards · {len(places)} locations")
