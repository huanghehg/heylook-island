from pathlib import Path
import json
here=Path(__file__).resolve().parent
out=here.parent/'output'
atlas=json.loads((out/'ability-atlas.json').read_text())
def lines(n):
    return [row.split('|') for row in (here/n).read_text().splitlines() if row.strip()]
def dump(z,pretty=None):return json.dumps(z,ensure_ascii=False,indent=pretty)
refs={s[0]:dict(zip(['source','finding','use','url'],s[1:])) for s in lines('refs.txt')}
rules={r[0]:r[1:] for r in lines('rules.txt')}
groups=[dict(id='K',title='全局核心',precautions='贯穿所有场景，只标记与本次有关的部分。同一次行为不按核心、专项重复计分。',skills=atlas['core'],area='跨领域')]+[dict(g,area=d['title']) for d in atlas['domains'] for g in d['directions']]
activities=lines('activities.txt')
modes={'S':['屏幕可练','只记录具体操作和提示。生活中的应用另看。'],'P':['亲子共玩','画面提供情境，由真实伙伴接住信号。没有伙伴时可自由玩，不判断社交表现。'],'R':['生活为主','用图示预告即可，练习发生在日常。照护与安全始终优先。'],'G':['沿用专业支持','只讨论参与和沟通。涉及身体功能、设备适配或困难时，先请相应专业人员评估。']}
cards={}
for g in groups:
    rationale,limit,sources=rules[g['id']]
    for s in g['skills']:
        ix=len(cards)
        key,game,entry,*rest=activities[ix]
        assert len(rest)==9
        sid,mode=key.split()
        assert sid==s['id'] and sid not in cards and mode in modes,(sid,s['id'])
        stages=[dict(stage=i+1,label=atlas['stages'][i],goal=t,action=rest[i]) for i,t in enumerate(s['targets'])]
        assert len(stages)==5
        cards[sid]=dict(id=sid,title=s['title'],area=g['area'],direction=g['title'],core=s.get('relatedCore',[]),mode=mode,game=game,entry=entry,stages=stages,prompt=rest[5],response=rest[6],observe=rest[7],later=rest[8],precaution=g['precautions'],method=rationale,professional=limit,references=sources.split()+(['10'] if sid=='D3.1' else []))
assert len(cards)==len(activities)==78
scenes=[]
for row in (here/'scenes.txt').read_text().strip().split('\n\n'):
    header,*variants=row.splitlines()
    title,short,ids,what,partner,life=header.split('|')
    opts=[v.split('|') for v in variants]
    assert all(len(r)==4 for r in opts)
    scenes.append(dict(title=title,short=short,ids=ids.split(),what=what,partner=partner,life=life,options=opts))
assert all(k in cards for sc in scenes for k in sc['ids'])
assert all(k in refs for c in cards.values() for k in c['references'])
data=dict(title='能力训练机制与游戏交互设计',version='2026-12-14 · 01',scope='以 3～6 岁家庭共玩为例。原创设计草案，未作临床验证，不用于诊断、分级或代替专业服务。',principles=['孩子可随时停下、拒绝、换玩法，任何时刻都可获得照料和帮助。','五档是供选择的情境，逐项独立，允许跳过、回到熟悉情境、保留长期辅助。','一次只观察一个目标，区分可及支持、任务提示、操作执行人和沟通发起人。','每卡第 5 档给出变化情境的例子，迁移也可在任意起点只换一个条件观察。保持指隔一段时间再用，二者单独记录。','引用支持设计原则，未验证单张卡、阶段顺序、时长或实际疗效。'],modes=modes,cards=cards,scenes=scenes,references=refs)
(out/'playbook.json').write_text(dump(data,2))
def render(name):
    return (here/name).read_text().replace('@@DATA@@',dump(data)).replace('@@MAP@@',(here/'river.svg').read_text())
if (here/'river.svg').exists():
    for name,dest in [('guide.html',out/'playbook.html'),('paper.html',here/'paper-preview.html')]:
        if (here/name).exists():dest.write_text(render(name))
print(len(cards),sum(len(c['stages']) for c in cards.values()),len(scenes),sum(len(s['options']) for s in scenes),{k:sum(c['mode']==k for c in cards.values()) for k in modes})
