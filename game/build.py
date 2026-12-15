"""Assemble a single portable, offline page. No external requests at runtime."""
import base64
import json
from pathlib import Path
import random
import struct
from xml.etree import ElementTree as ET
import zlib

here = Path(__file__).resolve().parent
root = here.parent

def read(name):
    return (here / name).read_text(encoding="utf-8")

def grain():
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind+data))
    rng = random.Random(21)
    pixels = b''.join(b'\x00'+bytes(rng.randrange(256) for _ in range(144)) for j in range(144))
    png = (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB',144,144,8,0,0,0,0)) +
           chunk(b'IDAT',zlib.compress(pixels)) + chunk(b'IEND',b''))
    return base64.b64encode(png).decode()

world=json.loads(read('../output/growth.json'))
data={k:world[k] for k in ('cards','places','rhythm','cast','settings','kinds','sources','changes','homeExamples','initiations')}
assert len(data['places'])==8 and len(data['cards'])==78
# Reuse the island's drawing library, keeping only definitions.
drawings=[]
for name in ['../design/island/island.svg','../design/island/art.svg','paint.svg','landmarks.svg','props.svg']:
    defs=read(name).split('<defs>',1)[1].split('</defs>',1)[0]
    drawings.append(defs)
art='<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute" width="0" height="0" aria-hidden="true"><defs>'+''.join(drawings)+'</defs></svg>'
ids=[n.get('id') for n in ET.fromstring(art).iter() if n.get('id')]
assert len(ids)==len(set(ids))
css=read('game.css').replace('@@grain@@',grain())
code='\n'.join(read(n+'.js') for n in ['../design/growth/planner','game','map','scenes','family','storage','controls'])
html=(read('page.html').replace('@@data@@',json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
      .replace('@@css@@',css).replace('@@art@@',art).replace('@@js@@',code))
assert '@@' not in html
(root/'index.html').write_text(html,encoding='utf-8')
print('看呀岛 · index.html ·',len(html.encode()),'bytes ·',len(ids),'drawing elements')
