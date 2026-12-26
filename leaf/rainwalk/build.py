"""Package the parent-facing storyboard, separately from the playable book."""
import base64
import json
from pathlib import Path

here = Path(__file__).resolve().parent
output = here.parents[1] / 'output'
scenes = json.loads((here / 'scenes.json').read_text())
cards = json.loads((output / 'growth.json').read_text())['cards']
for scene in scenes:
    assert len(scene['beats']) == 3
    scene['skills'] = [[key, cards[key]['title']] for key in scene['skills']]
names = 'maple green ginkgo path duck cloth limb ground sky water oak sunset'
assets = {}
for name in names.split():
    data = (here.parent / 'assets' / (name + '.webp')).read_bytes()
    assets[name] = 'data:image/webp;base64,' + base64.b64encode(data).decode()

html = (here / 'book.html').read_text()
html = html.replace('@@art@@', (here / 'art.js').read_text())
html = html.replace('@@scenes@@', json.dumps(scenes, ensure_ascii=False))
html = html.replace('@@assets@@', json.dumps(assets))
assert '@@' not in html
(output / 'leaf-rainwalk.html').write_text(html, encoding='utf-8')
print(len(scenes), 'scenes,', len(html.encode()), 'bytes')
