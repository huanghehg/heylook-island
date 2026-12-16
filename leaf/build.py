"""Build a self-contained, offline picture book with the island's ability cards."""
import base64
import json
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parent

def read(name):
    return (here / name).read_text(encoding="utf-8")

def pack(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

cards = json.loads(read('../output/growth.json'))['cards']
actions = json.loads(read('actions.json'))
skills = {key: {field: cards[key][field] for field in ['title', 'observe', 'stages']}
          for group in actions for action in group for key in action[1].split()}
assert len(actions) == 7 and all(len(c['stages']) == 5 for c in skills.values())
assets = {p.stem: 'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode()
          for p in sorted((here / 'assets').glob('*.webp'))}
narration = {p.stem: base64.b64encode(p.read_bytes()).decode()
             for p in sorted((here / 'narration').glob('*.mp3'))}
assert narration, 'Missing narration clips'
code = '\n'.join(read(name + '.js') for name in ['render', 'audio', 'discoveries', 'story', 'gestures', 'family'])
html = (read('page.html').replace('@@css@@', read('book.css')).replace('@@js@@', code)
        .replace('@@narration@@', pack(narration))
        .replace('@@actions@@', pack(actions)).replace('@@skills@@', pack(skills)).replace('@@assets@@', pack(assets)))
assert '@@' not in html
(root / 'leaf.html').write_text(html, encoding='utf-8')
print('一片树叶的旅行 ·', len(html.encode()), 'bytes ·', len(skills), 'ability cards ·', len(narration), 'voice clips')
