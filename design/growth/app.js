'use strict'
const el=id=>document.getElementById(id)
const D=JSON.parse(el('data').textContent), planner=createPlanner(D)
const {cards,places,routes,kinds,sources,changes,operators,channels,settings}=D
const entries=Object.entries
const dialog=el('dialog')
const paths={
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 down:'m6 9 6 6 6-6',right:'M4 12h16m-6-6 6 6-6 6',close:'M6 6l12 12M6 18 18 6',
 note:'M13 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-7M17 3l4 4-9 9-5 1 1-5Z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 leaf:'M4 17C0 4 15 7 21 2c2 13-4 21-15 17m-3 3 12-12',
 day:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 3v4m8-4v4M3 10h18M9 15h6m-3-3 3 3-3 3',
 book:'M12 6Q7 3 2 5v14q6-2 10 1 4-3 10-1V5q-5-2-10 1v14'
}
const icon=name=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
const use=(name,t='')=>'<use href="#'+name+'" transform="'+t+'"/>'
const option=(value,label,active)=>'<option value="'+value+'"'+(String(active)===String(value)?' selected':'')+'>'+label+'</option>'
const options=(items,current)=>entries(items).map(([v,s])=>option(v,s,current)).join('')
const pressed=flag=>' aria-pressed="'+!!flag+'"'
const buttons=(name,items,value)=>entries(items).map(([k,s])=>'<button data-'+name+'="'+k+'"'+pressed(k===String(value))+'>'+s+'</button>').join('')
const segment=(name,label,items,value)=>'<div class="seg" role="group" aria-label="'+label+'">'+buttons(name,items,value)+'</div>'
const group=(title,text)=>'<div class="group"><b>'+title+'</b><p>'+text+'</p></div>'
const link=(file,label)=>'<a target="_blank" rel="noopener" href="'+file+'">'+label+' ↗</a>'
const placeOf=id=>routes[id]?.place||current.place
const kindLabel=e=>e.kind==='self'&&D.initiations[e.skill]?D.initiations[e.skill]:kinds[e.kind]
const mode=id=>D.modes[cards[id].mode][0]
const mention=id=>id+' · '+cards[id].title
const startLabel=id=>current.starts[id]?cards[id].stages[current.starts[id]-1].label:'起点留空'
function newFamily(p) {
 const f=structuredClone(p)
 return Object.assign(f,planner.suggest(f),{mood:'pair',budget:1,choice:null,step:null,undo:null})
}
const families=D.profiles.map(newFamily)
let familyIndex=0,current=families[0],page='today',selected=current.id,filter='',region='',scope='',draft=null
function decide() {
 return planner.advice(current,current.id,current.place,current.mood)
}
function choose(id,place=placeOf(id),reason='manual'){
 if(current.place!==place)current.choice=null
 Object.assign(current,{id,place,reason,step:null})
 selected=id
}
function modal(title,html) {
 dialog.innerHTML='<div class="inside"><div class="row modal-top"><h2 id="dialog-title">'+title+'</h2><button class="x" data-close aria-label="关闭">'+icon('close')+'</button></div>'+html+'</div>'
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 dialog.querySelector('.x').focus({preventScroll:true})
}
function familyBar() {
 const f=current
 el('family').innerHTML='<div class="row"><div class="profile"><div class="avatar" aria-hidden="true" style="background:'+D.cast[f.pet][6]+'"><svg viewBox="-52 -64 104 104">'+use(f.pet)+'</svg></div>'+
 '<div class="who"><small>切换虚构家庭</small><select id="profile" aria-label="切换虚构家庭">'+families.map((p,i)=>option(i,p.name,familyIndex)).join('')+'</select></div>'+
 '<div class="bio"><p>'+f.interest+'</p><div class="sub">'+f.access+'</div></div></div>'+
 '<div class="line day"><span class="sub">模拟日历</span><button data-calendar>'+icon('day')+'第 '+f.day+' 天'+icon('down')+'</button></div></div>'
}
function illustration(p,choice) {
 let scene=''
 if(p.key==='forest'){
  scene=use('bank')+use('rabbit',choice===0?'translate(242 181) scale(2.37)':'translate(240 210) scale(2.28)')+
   use('bigLeaf','translate(230 285) rotate(-7) scale(1.7 1.8)')+
   use('bigLeaf',choice===0?'translate(105 249) rotate(24) scale(1.16)':'translate(299 236) rotate(12) scale(1.12)')+
   use('ripples','translate(557 279) scale(1.32)')+use('paperboat','translate(564 257) scale(1.21)')+
   '<path d="M399 174q33-48 65-36t-11 24q-40 0 21-60" stroke="#fffee1" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 10" fill="none"/>'+
   '<g transform="translate(484 92) rotate(22)"><path d="M0 0Q-38-31-34-5Q-25 9-11 6Q-23 21-10 21L0 5Q24 31 19 8Q47-21 18-18Z" fill="#f58d51"/><path d="M-3 9 4-6" stroke="#975132" stroke-width="5" stroke-linecap="round"/></g>'
  if(choice===1)scene+=use('ripples','translate(442 337) scale(.71)')+'<path d="M429 338q-42-40-4-22 10-50 21 0 35-18-2 22" fill="#ffb2ac"/>'
 }else{
  const x=p.x-190,y=p.y-152
  scene='<svg width="800" height="400" viewBox="'+x+' '+y+' 380 190">'+use('islandMap')+'</svg>'+
   '<ellipse cx="195" cy="346" rx="82" ry="18" fill="#215542" opacity=".25"/>'+use(p.pet,'translate(195 246) scale(1.74)')+
   (choice===null?'':use(choice===0?'paperboat':'bigLeaf','translate(585 273) rotate(-9) scale(.87)'))
 }
 return '<svg role="img" aria-label="'+p.name+' · '+p.label+'" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice">'+scene+'</svg>'
}
function scene(p,quiet){
 const f=current
 return '<div class="scene" data-location="'+p.key+'"><div class="land">'+illustration(p,f.choice)+
 (quiet?'':'<button data-map>'+icon('pin')+p.name+icon('down')+'</button>')+'</div>'+
 (quiet?'':'<div class="story"><p aria-live="polite">'+(f.choice===null?p.scene:p.result[f.choice])+'</p><div class="line">'+
 buttons('choice',p.choice,f.choice)+'<button class="link" data-choice="clear">只看看</button></div></div>')+'</div>'
}
function dayPlan(p,c,s) {
 const f=current
 const main=p.focus===c.id
 const departure=f.choice===null?'两条路都可以，允许只看或离开。':'刚才选了「'+p.choice[f.choice]+'」，可以随时换。'
 const take=main?p.take:(routes[c.id]?.example||c.entry)
 const [setup,response,atHome]=D.homeExamples[p.key]
 const handsOn=main?setup+(s.stage===5?'':s.action+'。')+response:
   s.stage===5?c.entry+'。'+c.response+'。':s.action+'。'+c.response+'。'
 const life=c.id==='D3.6'?'只用玩偶或安全故事。成人立即处理实际危险，绝不在真实风险中测试。':
   s.stage===5?s.action+'。':main?atHome:c.mode==='R'?'在日常需要自然出现时，按原有支持参与。'+c.response:
   '下次生活里自然遇到类似机会时，沿用今天的支持。'+c.observe+'。'
 const actions=[departure,c.id==='D3.6'?take:c.mode==='R'?'只用画面预告，活动留在生活里。'+take:take,
  handsOn,'放下设备。安静陪伴、自己待着或结束都可以。',life,c.observe+'。']
 if(decide().code==='revisit'){
  actions[2]=c.later+'。先沿用原来的材料、伙伴和支持。'
  actions[4]='这次只看原情境。生活里碰巧有其他发现就单独记，不额外换条件。'
 }
 const steps=D.rhythm.map((r,i)=>'<button data-step="'+i+'"'+pressed(i===f.step)+'><span class="num">'+(i+1)+'</span><b>'+r[0]+'</b><span class="duration">'+r[f.budget]+' 分钟</span><span>'+actions[i]+'</span></button>').join('')
 return '<article class="paper"><div class="row"><h2>今天怎么一起玩</h2><span class="tag">'+icon('clock')+'约 '+(f.budget===1?30:10)+' 分钟</span></div><p class="sub">点一下标记玩到哪了。可以拆开、跳过或提前结束。</p><div class="steps">'+steps+'</div></article>'
}
function storyWhy(p,c) {
 const f=current, items=planner.history(f,c.id,p.key)
 const picks=f.likes.map(k=>places[k].name).join('、')
 const reasons={interest:'先从感兴趣的地方开始。',revisit:'喜欢的地点里，这里有可以隔时重访的活动。',manual:'家人手动选了这项活动。'}
 return '<article class="note"><h3>为什么选这里？</h3><p>'+reasons[f.reason]+'这次只看「'+c.title+'」。</p><p class="sub">兴趣地点 · '+picks+'</p><div class="row"><button class="link" data-like '+(f.likes[0]===p.key?'disabled':'')+'>'+(f.likes[0]===p.key?'已是首选地点':'设为首选地点')+'</button><button class="link" data-auto>重新推荐</button></div></article>'+
 '<article class="paper"><div class="row"><h3>同一玩法的记录</h3><a href="#journal/all" class="sub">全部手记 →</a></div>'+
 (items.length?items.slice(-2).reverse().map(eventRow).join(''):'<p class="sub">还没遇到，先留空。</p>')+'</article>'
}
function today() {
 const f=current,c=cards[f.id],p=places[f.place],a=decide()
 const s=c.stages[(f.starts[f.id]||1)-1]
 const paused=['stop','solo'].includes(a.code), light=f.mood==='quiet'
 const controls='<div class="toolbar row">'+segment('mood','现在想怎样玩',{pair:'一起玩',quiet:'轻松一点',solo:'自己玩',stop:'先休息'},f.mood)+
 (paused||light?'':segment('budget','可用的家庭时间',{1:'约 30 分钟',2:'约 10 分钟'},f.budget))+'</div>'
 if(paused)return controls+'<div class="hero">'+scene(p,true)+'<div class="coach"><div class="eyebrow">按孩子的意愿来</div><h1>'+a.title+'</h1><p>'+a.why+'</p><p>'+a.action+'</p><p class="sub">'+f.access+'</p><div class="line actions"><button data-mood="pair" class="primary">孩子愿意再一起玩了</button><a href="#journal">查看手记</a></div></div></div>'
 const body='<div class="coach"><div class="row"><a class="tag" href="#start/'+f.id+'">'+icon('leaf')+mention(f.id)+'</a><span class="badge">'+mode(f.id)+'</span></div>'+
 '<div><h1>'+c.game+'</h1><p class="sub" style="margin-top:8px">'+(light?'今天只看孩子愿意接近什么。':s.action+'。')+'</p></div>'+
 '<div class="approach" aria-live="polite"><b>'+a.title+'</b><p>'+a.action+'</p><p class="sub">'+a.why+'</p>'+
 (a.next?'<button data-preview>看看变化后的玩法 '+icon('right')+'</button>':'')+'</div>'+
 '<div class="line actions"><button class="primary" data-log>'+icon('note')+'记下这一刻</button><button data-swap>换个玩法</button></div></div>'
 const how='<details class="sheet"><summary>这次留意什么 · '+startLabel(f.id)+'</summary>'+group('这一档的例子',s.goal)+group('准备好',c.entry)+group('伙伴如何接住',c.response)+group('额外提示',c.prompt)+group('看见什么',c.observe)+
 '<p class="sub">'+c.precaution+' '+c.professional+'</p><div class="row">'+link('playbook.html#cards/'+c.id,'原玩法卡')+link('island.html#map/'+p.key,'回到地图')+'</div></details>'
 const plan=light?'<article class="paper"><h2>留一小会儿就好</h2><p>'+c.entry+'。把材料放好，跟着孩子的选择。只看、离开和拒绝都可以。</p></article>':dayPlan(p,c,s)
 return controls+'<div class="hero">'+scene(p,false)+body+'</div><div class="below"><div class="stack">'+plan+how+'</div><div class="stack">'+storyWhy(p,c)+'</div></div>'
}
function intro(title,desc,action=''){
 return '<div class="intro row"><div><h1>'+title+'</h1><p>'+desc+'</p></div>'+action+'</div>'
}
function stageList(id) {
 const c=cards[id],at=current.starts[id]
 return '<div class="stage-list">'+c.stages.map(s=>'<button data-stage="'+s.stage+'"'+pressed(s.stage===at)+'><span class="n">'+s.stage+'</span><span><b>'+s.label+'</b>'+s.goal+'<small>'+s.action+'</small></span></button>').join('')+'</div>'
}
function menu(selectFirst=false) {
 const hits=Object.values(cards).filter(c=>{
  const where=routes[c.id]?.place||'core'
  const match=region==='used'?!!current.starts[c.id]:region==='blank'?!current.starts[c.id]&&c.mode!=='G':!region||where===region
  return match && [c.id,c.title,c.direction,c.area,c.game,...c.core].join(' ').toLowerCase().includes(filter.trim().toLowerCase())
 })
 if(selectFirst){
  if(hits.length&&!hits.some(c=>c.id===selected))selected=hits[0].id
  el('skill').hidden=!hits.length
  if(hits.length)skillSheet()
 }
 const groups=[['core','全局核心'],...entries(places).map(([k,p])=>[k,p.name])]
 el('menu').innerHTML=groups.map(([k,name])=>{
  const items=hits.filter(c=>(routes[c.id]?.place||'core')===k)
  return items.length?'<div class="group-label">'+name+'</div>'+items.map(c=>'<button data-id="'+c.id+'"'+pressed(selected===c.id)+'>'+mention(c.id)+'<small>'+(c.mode==='G'?'仅供讨论':current.starts[c.id]?startLabel(c.id):'留空')+'</small></button>').join(''):''
 }).join('')||'<p class="sub">没有找到。可以试试「分享」或「表达」。</p>'
 el('matches').textContent=hits.length+' 项'
}
function skillSheet() {
 const c=cards[selected],p=places[placeOf(c.id)],locked=c.mode==='G'
 const actions=locked?'<article class="note"><h3>只供成人讨论</h3><p>'+D.modes.G[1]+c.professional+'</p></article>':
 '<p class="sub">点一个最像平时玩法的例子，或先留空。可以随时换，不用逐档通过。</p>'+stageList(c.id)+
 '<div class="row"><button data-stage="0" class="link">起点留空</button><button class="primary" data-use>带去'+p.name+icon('right')+'</button></div>'
 el('skill').innerHTML='<div class="row"><b class="tag">'+(routes[c.id]?p.name:'全岛都可以')+' · '+c.id+'</b><span class="badge">'+mode(c.id)+'</span></div>'+
 '<h2 style="margin-top:10px">'+c.title+'</h2><p>'+c.game+' · '+(routes[c.id]?.example||c.entry)+'</p><br>'+actions+
 '<div class="row" style="margin-top:14px"><span class="sub">'+(locked?'不安排家庭挑战':'当前 · '+startLabel(c.id))+'</span>'+link('playbook.html#cards/'+c.id,'玩法与边界')+'</div>'
}
function starts() {
 const locations={...Object.fromEntries(entries(places).map(([id,p])=>[id,p.name]))}
 return intro('从一件熟悉的小事开始','不用填完一张表。先想一个最近常玩的片段，选一个愿意尝试的情境。每项单独记，留空也能玩。')+
 '<div class="columns"><article class="paper"><div class="search"><input id="search" type="search" placeholder="找能力、玩法或编号" aria-label="找能力、玩法或编号"><select id="region" aria-label="筛选能力">'+options({'':'全部能力',used:'已选起点',blank:'起点留空',core:'全局核心',...locations},region)+'</select><button data-clear>清除</button></div><small id="matches" style="margin-top:11px"></small><div id="menu" class="menu"></div></article><article class="paper" id="skill" aria-live="polite"></article></div>'
}
function eventRow(e) {
 const extras=[e.source==='screen'?null:changes[e.change],e.channel!=='unknown'?channels[e.channel]:null,e.operator!=='unknown'?operators[e.operator]:null].filter(Boolean)
 return '<div class="note-row"><div class="row"><b>第 '+e.day+' 天 · '+(e.skill==='D3.6'?'玩偶演示':sources[e.source])+'</b><span class="label">'+kindLabel(e)+'</span></div>'+
 '<small>'+places[e.place].name+' · '+cards[e.skill].title+' · '+cards[e.skill].stages[e.stage-1].label+'</small>'+
 (e.detail?'<p>'+e.detail+'</p>':'')+(extras.length?'<small>'+extras.join(' · ')+'</small>':'')+'</div>'
}
function journal() {
 const all=current.events,ids=[...new Set([current.id,...all.map(e=>e.skill)])]
 const list=all.filter(e=>!scope||e.skill===scope)
 const {transfers,repeats}=planner.review(list)
 const headings={self:'孩子主动发起',free:'自然回应',asked:'提问或提醒后',model:'示范后跟做',tap:'仅看到点按'}
 const moments=entries(headings).map(([kind,label])=>{
  const notes=list.filter(e=>e.kind===kind)
  return '<div class="note-row"><b>'+label+'</b><p class="sub">'+(notes.map(e=>'第 '+e.day+' 天 · '+sources[e.source]+(scope?'':' · '+cards[e.skill].title)).join('，')||'暂无记录')+'</p></div>'
 }).join('')
 const review='<article class="paper"><h2>换了条件以后</h2>'+(transfers.length?transfers.map(eventRow).join(''):'<p class="sub">还没有只换伙伴、地点或物品的互动观察。</p>')+'<br><h2>隔一段时间再看</h2>'+
 (repeats.length?repeats.map(r=>'<div class="note-row"><b>第 '+r.prior.day+' 天 → 第 '+r.event.day+' 天 · 间隔 '+r.gap+' 天</b><p>'+cards[r.event.skill].title+' · '+sources[r.event.source]+' · '+kinds[r.event.kind]+'</p></div>').join(''):'<p class="sub">暂时没有同一情境、来源与发起方式，且相隔至少 '+settings.revisitDays+' 天的两次观察。</p>')+'</article>'
 return intro('每一次，都有它的情境','把谁先发起、谁在操作、换了什么条件分开看。记录有多少，取决于遇到的机会，不能据此判断进步或退步。',
 '<select id="scope" aria-label="选择手记能力">'+option('','全部记录',scope)+ids.map(id=>option(id,mention(id),scope)).join('')+'</select>')+
 '<div class="below"><div class="stack"><article class="paper"><div class="row"><h2>这几天发生了什么</h2>'+(current.undo?'<button class="link" data-undo>撤销最近一笔</button>':'')+'</div>'+
 (list.length?list.slice().reverse().map(eventRow).join(''):'<p class="sub">这项暂时留白就好。</p>')+'</article><div class="note">'+group('下次有机会时',cards[scope||current.id].later)+'<p class="sub">当前关注 · '+mention(scope||current.id)+'</p></div></div>'+
 '<div class="stack"><article class="paper"><h2>按发起方式回看</h2>'+moments+'<small>拒绝、疲劳、没有机会和意图不清只保留在原记录里。</small></article>'+review+'</div></div>'
}
function rules(){
 const {windowDays,differentDays,revisitDays}=settings
 return intro('建议是怎么来的','以 3～6 岁家庭生活为设计示例。没有总分、通关门槛或自动升级。建议可以忽略，也可以由家人改选。')+
 '<div class="split"><div class="stack"><article class="paper"><h2>一次只做一个决定</h2>'+
 D.rationale.map(([title,text],i)=>'<div class="numbered"><span>0'+(i+1)+'</span><div><h3>'+title+'</h3><p>'+text+'</p></div></div>').join('')+'</article>'+
 '<article class="note"><h3>模拟参数，尚未验证</h3><p>本例看最近 '+windowDays+' 天，至少有 '+differentDays+' 个不同日子的相同观察才提示一种可选变化。距上次至少 '+revisitDays+' 天时可提醒回访。加过提示、换过条件、只点屏幕的记录不累计到变化建议里。</p><p>这些数字只用于演示，不能用作干预剂量或掌握标准。30 分钟和 10 分钟也只是可拆分的家庭时间。</p></article>'+
 '<article class="paper"><h2>家庭与专业支持</h2>'+entries(D.modes).map(([id,v])=>group(v[0],v[1])).join('')+'</article></div>'+
 '<article class="paper"><h2>哪些原则有出处</h2><p class="sub">这些资料支持设计取舍。虚构档案、情境顺序、推荐逻辑与时长均为本项目提出，尚未验证效果。打开原文需要联网。</p><br>'+
 D.references.map(r=>'<div class="reference">'+link(r.url,r.source)+'<p>'+r.finding+'</p><p class="sub">'+r.use+'</p></div>').join('')+'</article></div>'
}
function render(){
 familyBar()
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 el('page').innerHTML=({today,start:starts,journal,rules})[page]()
 if(page==='start'){
  el('search').value=filter
  menu(true)
  const active=el('menu').querySelector('[aria-pressed=true]')
  if(active)el('menu').scrollTop=active.offsetTop-el('menu').offsetTop-55
 }
 if(page==='today')el('status').textContent=current.name+'，'+places[current.place].name+'，'+decide().title
}
function navigate(target) {
 if(dialog.open)dialog.close()
 if(location.hash==='#'+target)route()
 else location.hash=target
}
function route(){
 if(dialog.open)dialog.close()
 let [view,key,time]=location.hash.slice(1).split('/')
 page=['today','start','journal','rules'].includes(view)?view:'today'
 if(page==='today'&&Object.hasOwn(places,key)){
  choose(places[key].focus,key)
  if(['1','2'].includes(time))current.budget=Number(time)
  history.replaceState(null,'','#today')
 }
 if(page==='start'){
  filter=region=''
  selected=Object.hasOwn(cards,key)?key:current.id
 }
 if(page==='journal')scope=key==='all'?'':current.id
 render()
 window.scrollTo(0,0)
}
function chooseMap() {
 modal('想去哪里看看？','<p class="sub">换地方会带出当地的主要玩法。所有地点都能去。</p>'+
 '<svg class="miniMap" viewBox="0 0 1200 720" aria-hidden="true">'+use('islandMap')+
 entries(places).map(([key,p])=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="12" fill="'+(key===current.place?'#ce572f':'#1a6652')+'" stroke="white" stroke-width="5"/>').join('')+'</svg>'+
 '<div class="opts places">'+entries(places).map(([key,p])=>'<button data-place="'+key+'"'+pressed(key===current.place)+'>'+p.name+'<small>'+cards[p.focus].title+'</small></button>').join('')+'</div>')
}
function swap(){
 const items=Object.values(cards).filter(c=>routes[c.id]?.place===current.place&&c.mode!=='G')
 modal('换个玩法','<p class="sub">'+places[current.place].name+' · 只改今天想关注的事。</p>'+
 '<div class="stage-list">'+items.map(c=>'<button data-swap-id="'+c.id+'"'+pressed(c.id===current.id)+'><span class="n">'+icon('leaf')+'</span><span><b>'+c.game+'</b><small>'+mention(c.id)+' · '+startLabel(c.id)+'</small></span></button>').join('')+'</div>'+
 '<div class="foot row"><button data-start>看全部能力与起点 '+icon('right')+'</button></div>')
}
function preview(){
 const c=cards[current.id],next=decide().next
 if(!next)return
 const old=c.stages[current.starts[c.id]-1]
 modal('先比较，再决定','<div class="stack">'+group('现在 · '+old.label,old.action)+
 '<div class="note">'+group('可选 · '+next.label,next.action)+'<p class="sub">'+next.goal+'</p></div>'+
 '<p>只换这项玩法的情境。孩子需要的沟通、感官和操作支持全部保留。原来的观察仍留在手记里。</p></div>'+
 '<div class="foot row"><button data-close>继续原来的</button><button class="primary" data-accept>试试这个情境</button></div>')
}
function calendar(){
 modal('模拟过几天','<p>仅改变这个虚构家庭的日期。不会添加记录或改变起点。</p><div class="stage-list">'+
 [1,3,7].map(n=>'<button data-days="'+n+'"><span class="n">+'+n+'</span><span><b>第 '+(current.day+n)+' 天</b><small>'+n+' 天后，重新查看建议</small></span></button>').join('')+'</div>'+
 '<p class="sub">下一天保留选中的活动，重新确认是否愿意参与。可以再点「重新推荐」换到感兴趣的地方。</p>'+
 '<div class="foot row"><button data-reset>重置这个家庭的模拟</button></div>')
}
function field(name,label,items,value) {
 return '<label class="field">'+label+'<select id="'+name+'">'+options(items,value)+'</select></label>'
}
function openLog(){
 const f=current, c=cards[f.id]
 const available=f.id==='D3.6'?{pair:'玩偶演示'}:c.mode==='R'?{life:sources.life}:sources
 const share=['B3.2','B3.3','B3.4','B3.5','B3.6'].includes(c.id)
 const acting={self:D.initiations[c.id]||kinds.self,free:kinds.free,asked:'问过以后才回应',model:'看了示范再跟做'}
 if(share)Object.assign(acting,{help:'想让人帮忙',want:'想得到物品'})
 const source=f.id==='D3.6'?'pair':c.mode==='R'||f.starts[f.id]===5?'life':'pair'
 draft={source,kind:'',channel:'unknown',operator:'unknown',change:f.mood==='quiet'?'unknown':'same'}
 modal('刚才发生了什么？','<p class="sub">'+mention(f.id)+' · '+c.observe+'。</p>'+
 '<div id="sources">'+segment('source','观察发生在哪里',available,source)+'</div>'+
 '<div id="facts"><fieldset><legend>这次关注的行为</legend><div class="opts">'+buttons('kind',acting,'')+'</div></fieldset>'+
 '<fieldset><legend>也可以只记当时的情况</legend><div class="opts">'+buttons('kind',Object.fromEntries(['unclear','access','confused','none','miss','decline','tired'].map(k=>[k,kinds[k]])),'')+'</div></fieldset>'+
 '<div style="margin-top:12px">'+field('change','当时的条件',changes,draft.change)+'</div></div>'+
 '<div id="tap" class="note" hidden><h3>只记录点按</h3><p>屏幕上的选择不说明沟通意图。即使点中了目标，也不会记录为主动分享。</p></div>'+
 '<details id="details"><summary>补充表达方式与操作人（可选）</summary><div class="stack"><div id="means">'+field('channel','怎么表达的',channels,draft.channel)+'</div>'+field('operator','谁操作设备',operators,draft.operator)+'</div></details>'+
 '<div class="foot row"><small id="decision" role="status">选择最像的一项</small><button class="primary" data-save>记入手记</button></div>')
}
function updateDraft() {
 const screen=draft.source==='screen'
 el('facts').hidden=screen
 el('tap').hidden=!screen
 el('means').hidden=screen
 dialog.querySelectorAll('[data-source]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.source===draft.source))
 dialog.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===draft.kind))
 if(screen&&draft.operator==='none'){draft.operator='unknown';el('operator').value='unknown'}
 el('operator').querySelector('option[value=none]').disabled=screen
 el('decision').textContent=draft.kind?kindLabel({...draft,skill:current.id}):'选择最像的一项'
}
function saveObservation() {
 if(!draft.kind){
  el('decision').textContent='请选一项，也可选「意图不清」'
  return
 }
 const f=current, before=decide()
 const entry={...draft,day:f.day,skill:f.id,stage:f.starts[f.id]||1,place:f.place}
 if(entry.source==='screen'){
  entry.change='unknown'
  entry.channel='unknown'
  if(entry.operator==='none')entry.operator='unknown'
 }
 f.undo={event:entry,mood:f.mood}
 f.events.push(entry)
 if(['decline','tired'].includes(entry.kind))f.mood='stop'
 const after=decide()
 render()
 const cross={help:'B2.3',want:'B2.1'}[entry.kind]
 const more=cross?'<p class="sub">可以另看 '+link('playbook.html#cards/'+cross,mention(cross))+'，这次不自动转记。</p>':''
 modal('这一刻已记下',eventRow(entry)+'<div class="note"><small>原建议 · '+before.title+'</small><h3>现在 · '+after.title+'</h3><p>'+after.action+'</p><p class="sub">'+after.why+'</p></div>'+
 more+'<p class="sub">这次记录没有改变能力起点。常用支持始终保留。</p>'+
 '<div class="foot row"><button data-undo>撤销这笔</button><button data-journal>看手记</button><button class="primary" data-close>知道了</button></div>')
 draft=null
}
function refresh(){
 if(dialog.open)dialog.close()
 const previous=document.activeElement
 const attr=previous?.getAttributeNames?.().find(k=>k.startsWith('data-'))
 render()
 if(attr)document.querySelector('['+attr+'="'+CSS.escape(previous.getAttribute(attr))+'"]')?.focus({preventScroll:true})
}
document.addEventListener('change',e=>{
 const {id,value}=e.target
 if(id==='profile'){
  familyIndex=Number(value)
  current=families[familyIndex]
  selected=current.id
  scope=current.id
  filter=region=''
  render()
  el('profile').focus({preventScroll:true})
 }else if(id==='region'){region=value;menu(true)}
 else if(id==='scope'){scope=value;render();el('scope').focus({preventScroll:true})}
 else if(draft&&['change','operator','channel'].includes(id))draft[id]=value
})
document.addEventListener('input',e=>{
 if(e.target.id==='search'){filter=e.target.value;menu(true)}
})
document.addEventListener('click',event=>{
 const b=event.target.closest('button')
 if(!b)return
 const d=b.dataset,f=current
 if('close' in d){dialog.close();return}
 if('map' in d)return chooseMap()
 if('swap' in d)return swap()
 if('preview' in d)return preview()
 if('calendar' in d)return calendar()
 if('log' in d)return openLog()
 if('save' in d)return saveObservation()
 if('journal' in d)return navigate('journal')
 if('start' in d)return navigate('start/'+f.id)
 if('source' in d){
  draft.source=d.source
  draft.kind=d.source==='screen'?'tap':''
  updateDraft()
  return
 }
 if('kind' in d){draft.kind=d.kind;updateDraft();return}
 if('id' in d){
  selected=d.id
  el('menu').querySelectorAll('[data-id]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.id===selected))
  skillSheet()
  if(window.innerWidth<=740)el('skill').scrollIntoView({block:'start'})
  return
 }
 if('clear' in d){filter=region='';el('search').value=el('region').value='';menu(true);return}
 if('stage' in d){
  if(cards[selected].mode==='G')return
  if(d.stage==='0')delete f.starts[selected]
  else f.starts[selected]=Number(d.stage)
  const scroll=el('menu').scrollTop
  menu()
  el('menu').scrollTop=scroll
  skillSheet()
  el('skill').querySelector('[data-stage="'+d.stage+'"]').focus({preventScroll:true})
  el('status').textContent=mention(selected)+' · '+startLabel(selected)
  return
 }
 if('use' in d){choose(selected);return navigate('today')}
 if('reset' in d)return modal('重置这个家庭？','<p>将恢复「'+f.name+'」的示例起点、日期与手记。其他家庭不变。</p><div class="foot row"><button data-close>取消</button><button class="primary" data-confirm>恢复示例</button></div>')
 if('confirm' in d){
  current=families[familyIndex]=newFamily(D.profiles[familyIndex])
  selected=scope=current.id
  filter=region=''
 }else if('days' in d){
  f.day+=Number(d.days)
  f.step=f.choice=null
 }else if('accept' in d){
  const next=decide().next
  if(next)f.starts[f.id]=next.stage
 }else if('undo' in d&&f.undo){
  if(f.events.at(-1)===f.undo.event){
   const entry=f.events.pop()
   if(entry.day===f.day&&['decline','tired'].includes(entry.kind)&&f.mood==='stop')f.mood=f.undo.mood
  }
  f.undo=null
 }else if('like' in d){
  f.likes=[f.place,...f.likes.filter(k=>k!==f.place)]
  f.reason='manual'
 }else if('auto' in d){
  const {place,id,reason}=planner.suggest(f)
  choose(id,place,reason)
 }else if('choice' in d)f.choice=d.choice==='clear'?null:Number(d.choice)
 else if('mood' in d)f.mood=d.mood
 else if('budget' in d)f.budget=Number(d.budget)
 else if('step' in d)f.step=f.step===Number(d.step)?null:Number(d.step)
 else if('place' in d)choose(places[d.place].focus,d.place)
 else if('swapId' in d)choose(d.swapId)
 refresh()
})
window.addEventListener('hashchange',route)
route()
