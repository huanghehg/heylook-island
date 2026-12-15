'use strict'
const el=id=>document.getElementById(id)
const W=JSON.parse(el('data').textContent)
const places=W.places, areas=Object.fromEntries(places.map(p=>[p.key,p]))
const cards=W.abilities, frames=Object.fromEntries(W.frames.map(f=>[f[0],f]))
const visited = new Map()
let current='forest',age=0,choice=null,skill='B3.3',lengthMode=1,frame='letter',state='playing',historyStack=[]
const pressed=(flag)=>'aria-pressed="'+!!flag+'"'
const svg=(name,transform='')=>'<use href="#'+name+'" transform="'+transform+'"/>'
const portrait=id=>'<div class="portrait" aria-hidden="true" style="background:'+W.cast[id][6]+'"><svg viewBox="-52 -60 104 104">'+svg(id)+'</svg></div>'
const option=(key,label)=>'<option value="'+key+'">'+label+'</option>'
const mapLink=k=>'<a class="pill" href="#map/'+k+'">'+areas[k].name+' ↗</a>'
const chip=id=>'<a class="pill" href="#skills/'+id+'">'+id+' '+cards[id].title+'</a>'
const intro=(tag,title,desc,right='')=>'<div class="opening row"><div><div class="eyebrow">'+tag+'</div><h1>'+title+'</h1><p>'+desc+'</p></div>'+right+'</div>'
const group=(label,desc)=>'<div class="metric"><b class="small-title">'+label+'</b>'+desc+'</div>'
const areaOptions=places.map(p=>option(p.key,p.name)).join('')
const placesPreview=places.map((p,i)=>'<button data-place="'+p.key+'" class="pin" style="left:'+p.x/12+'%;top:'+p.y/7.2+'%" aria-label="'+p.name+'"><i>'+(i+1)+'</i><span>'+p.name+'</span></button>').join('')
el('pins').innerHTML=placesPreview
el('quick').innerHTML=places.map((p,i)=>'<button data-place="'+p.key+'"><b>'+(i+1)+'</b>'+p.name+'</button>').join('')
el('ages').innerHTML=W.visits.map(([v],i)=>'<button data-age-index="'+i+'">'+v+'</button>').join('')
function setMap(){
 document.querySelectorAll('[data-age-index]').forEach(node=>node.setAttribute('aria-pressed',Number(node.dataset.ageIndex)===age))
 document.querySelectorAll('[data-age]').forEach(node=>node.style.display=Number(node.dataset.age)>age?'none':'')
 document.querySelectorAll('[data-place]').forEach(node=>node.setAttribute('aria-pressed',node.dataset.place===current))
 const p=areas[current],pet=W.cast[p.pet]
 choice=visited.get(current)??null
 for (const b of document.querySelectorAll('.pin')) b.classList.toggle('picked',visited.has(b.dataset.place))
 el('season').innerHTML='<b>'+W.visits[age][1]+'</b><p>'+W.visits[age][2]+'</p>'
 el('detail').innerHTML='<div class="pet">'+portrait(p.pet)+'<div><div class="eyebrow">'+pet[1]+' · '+pet[0]+'</div><h2>'+p.name+'</h2></div></div>'+
 '<div><h3>'+p.label+'</h3><p>'+p.scene+'</p></div><div class="inline">'+p.choice.map((c,i)=>'<button data-choice="'+i+'">'+c+'</button>').join('')+'</div>'+
 '<div class="outcome" aria-live="polite"></div><div class="fieldnote"><div class="small-title">一起玩时</div><p>'+p.take+'</p></div><div class="exit-row"><a href="#skills/'+p.focus+'">'+cards[p.focus].title+' ↗</a><a href="#day/'+p.key+'">怎么一起玩 →</a></div>'
 showOutcome()
}
function showOutcome(){
 const p=areas[current]
 document.querySelectorAll('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.choice)===choice))
 let next=(current==='station'&&choice===1)?'house':p.next
 const line=choice===null?'<div>'+W.visits[age][0]+' · 岛上变化</div><p>'+p.visits[age]+'</p>':
 '<div>选择之后</div><p>'+p.result[choice]+'</p><div class="row"><a href="#map/'+next+'">去'+areas[next].name+' →</a><button class="undo" data-undo>再选一次</button></div>'
 el('detail').querySelector('.outcome').innerHTML=line
 const small=el('detail').querySelector('.fieldnote')
 small.innerHTML=choice===null?'<div class="small-title">一起玩时</div><p>'+p.take+'</p>':'<div class="small-title">'+W.visits[age][0]+' · 背景变化</div><p>'+p.visits[age]+'</p>'
 document.querySelector('.pin[aria-pressed=true]').classList.toggle('picked',choice!==null)
}
function storyPage(){
 el('storyPage').innerHTML=intro('岛上故事　/　四个片段',W.title,W.premise,'<a class="action" href="#board">跟纸船去河湾 →</a>')+
 '<div class="quiet">'+W.rule+'</div><h2 class="section">从一封信到一场画展</h2><div class="spread">'+W.chapters.map(([title,story,end,locations],i)=>'<article class="entry"><h3><span class="number">0'+(i+1)+'</span>'+title+'</h3><p>'+story+'</p><p class="aside">'+end+'</p><div class="tags">'+locations.split(' ').map(mapLink).join('')+'</div></article>').join('')+
 '</div><p class="aside">四个片段是故事顺序。地图上可以跳过、回访或反向走，不解锁、不扣分。去森林可以从家里的信开始，也可以直接在河边遇见小兔。</p>'+
 '<h2 class="section">岛上的四位朋友</h2><div class="spread">'+Object.entries(W.cast).map(([id,[name,role,bio,arc,offer,respect]])=>
 '<article class="entry"><div class="pet">'+portrait(id)+'<div><h3>'+name+'</h3><small>'+role+'</small></div></div><p>'+bio+'</p><p><b class="small-title">从相遇到熟悉　</b>'+arc+'</p><div class="quote">“'+offer+'”<br>孩子不愿意时，“'+respect+'”</div><div class="tags">'+places.filter(p=>p.pet===id).map(p=>mapLink(p.key)).join('')+'</div></article>').join('')+
 '</div><h2 class="section">一次决定，下一回合还算数</h2><div class="paper"><div class="split"><div><h3>画留在哪里？</h3><p>孩子选了画夹，伙伴下次不能擅自展示。挂在树上的画允许随时取下。没有作品时，伙伴提供自己的画供继续探索。</p></div><div><h3>伙伴会记住什么？</h3><p>未来只需在本机保留选过的图案、摆放位置和停下的地方，允许删除。朋友不因为离开而难过，花不会枯萎。回访先呈现旧景，再由孩子决定要不要看新变化。</p></div></div></div>'+
 '<p class="aside">当前手册只在打开的页面中演示选择。切换月份展示三种美术状态，重载后回到默认示例。首章分镜还可以模拟一次图案不同的重访。</p>'
}
function initSkills(){
 el('skillsPage').innerHTML=intro('设计索引　/　6 项全局 · 72 项专项','在岛上，怎样看见一个目标？','选择一个地点或一种能力，对照原图谱的五档目标。每一项只标出一个主要场景，其他地方也可以用。')+
 '<div class="filters"><input id="q" type="search" aria-label="搜索能力" placeholder="搜分享、求助或编号"><select id="region" aria-label="筛选区域">'+option('','全岛与全局')+option('core','全局能力')+areaOptions+'</select><select id="axis" aria-label="筛选核心能力">'+option('','所有核心能力')+W.core.map(([k])=>option(k,k+' '+cards[k].title)).join('')+'</select><button id="clear">清空筛选</button></div>'+
 '<div class="catalogue"><aside><div class="title-count" id="count"></div><div class="menu" id="menu"></div></aside><article class="paper" id="skill" aria-live="polite"></article></div>'
 el('q').oninput=()=>filterSkills()
 el('axis').onchange=el('region').onchange=()=>filterSkills()
 el('clear').onclick=()=>{clearFilters();filterSkills()}
}
function clearFilters(){el('region').value=el('axis').value=el('q').value=''}
const skillOrder=[...W.core.map(([k])=>k),...places.flatMap(p=>Object.keys(W.routes).filter(k=>W.routes[k].place===p.key))]
function filterSkills(direct=false){
 const q=el('q').value.trim().toLowerCase(),region=el('region').value,core=el('axis').value
 const ids=skillOrder.filter(k=>{
  const route=W.routes[k],c=cards[k]
  return (!region||region===(route?.place||'core'))&&(!core||core===k||c.core.includes(core))&&
   [k,c.title,c.direction,c.game,route?.example,areas[route?.place]?.name].join(' ').toLowerCase().includes(q)
 })
 if(direct&&!ids.includes(skill)){clearFilters();return filterSkills()}
 el('count').textContent='找到 '+ids.length+' 项能力'
 if(!ids.length){el('menu').innerHTML='';el('skill').textContent='没有匹配项。试试清空筛选或换个词。';return}
 if(!ids.includes(skill)){skill=ids[0];history.replaceState(null,'','#skills/'+skill)}
 let prev=''
 el('menu').innerHTML=ids.map(k=>{
  const name=areas[W.routes[k]?.place]?.name||'贯穿全岛',h=name===prev?'':'<div class="group">'+name+'</div>'
  prev=name;return h+'<button data-skill="'+k+'" '+pressed(k===skill)+'><span>'+k+'</span>'+cards[k].title+'</button>'
 }).join('')
 showSkill()
 const button=el('menu').querySelector('[aria-pressed=true]')
 el('menu').scrollTop=button.offsetTop-el('menu').firstElementChild.offsetTop-60
}
function showSkill(){
 const c=cards[skill],route=W.routes[skill],p=areas[route?.place],mode=W.modes[c.mode],core=W.core.find(r=>r[0]===skill)
 const context=p?route.example:core[1]+' '+core[2]
 el('skill').innerHTML='<div class="row"><h2>'+skill+'　'+c.title+'</h2><span class="tag">'+mode[0]+'</span></div><div class="tags">'+(p?mapLink(p.key):'')+c.core.map(chip).join('')+'</div>'+
 '<div class="quiet room"><b>'+(p?p.name+' · '+p.label:'贯穿所有场景')+'</b><p>'+context+'</p><p class="sub">'+mode[1]+'</p></div>'+
 '<h3 class="topic">五档示例 · '+c.game+'</h3><p class="eyeline">以下沿用玩法手册的原活动。按当前需要选一档，可以保留帮助或跳过。</p>'+
 c.stages.map(s=>'<div class="stage"><b>'+s.stage+'　'+s.label+'</b><div><small>'+s.goal+'</small>'+s.action+'</div></div>').join('')+
 '<div class="tip"><b>可以留意</b><p>'+c.observe+'。</p><p class="sub">'+c.professional+'</p></div><div class="row room"><a href="playbook.html#cards/'+skill+'">看原卡与依据 ↗</a>'+(p?'<a href="#day/'+p.key+'">这个区域的共玩安排 →</a>':'<a href="#map">回到全岛 →</a>')+'</div>'
}
function dayPage(){
 el('dayPage').innerHTML=intro('家庭共玩　/　一次只选一件事','今天想在哪里停一停？','时间只是家庭安排的示例。可以拆开、缩短或不玩，任何一步都可以先停。')+
 '<div class="paper"><div class="row"><div class="pet" id="dayTitle"></div><div class="controls"><select id="dayLocation" aria-label="选择共玩地点">'+areaOptions+'</select><div class="switch"><button data-min="1">约 30 分钟</button><button data-min="2">约 10 分钟</button></div></div></div><div id="plan" aria-live="polite"></div></div>'+
 '<div class="spread room"><article class="entry"><h3>今天先做一件事</h3><p>把惯用的沟通工具放在手边。听见“不”、看见转开或推开，先停止和照顾需要。成人可以按孩子明确表达的选择代为操作。</p></article><article class="entry"><h3>另一天再看</h3><p>想看换情境时能否使用，只换一个条件。想看过段时间能否再用，回到原条件并写下间隔。没有机会就留空。游戏里的记录无法单独证明能力变化。</p></article></div>'+
 '<p class="aside">当前为共玩设计示例。手册不采集家庭资料，不改变已有照护、专业服务或辅助工具。<a href="playbook.html#family">试试不同记录方式 ↗</a>　<a href="pdf/river-family.pdf">家庭共玩纸卡 ↗</a></p>'
 el('dayLocation').value=current
 el('dayLocation').onchange=()=>{current=el('dayLocation').value;choice=null;history.replaceState(null,'','#day/'+current);showPlan()}
 showPlan()
}
function showPlan(){
 const p=areas[current]
 document.querySelectorAll('[data-min]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.min)===lengthMode))
 el('dayTitle').innerHTML=portrait(p.pet)+'<div><h2>'+p.name+'</h2><a class="sub" href="#skills/'+p.focus+'">'+p.focus+' · '+cards[p.focus].title+' ↗</a></div>'
 const actions=['备好孩子愿意接触的材料。可以选“'+p.choice.join('”或“')+'”，也能都不选。',p.take+' 伙伴可以说“'+p.say+'”',p.off,'把屏幕放下，按孩子意愿独处、陪伴或结束。无需等待时间走完。',p.life,p.note]
 el('plan').innerHTML='<div class="time">'+W.rhythm.map(r=>'<div><b>'+r[lengthMode]+' 分钟</b><span>'+r[0]+'</span></div>').join('')+'</div>'+
 W.rhythm.map((r,i)=>'<div class="line"><b><u>0'+(i+1)+'</u>'+r[0]+'</b><div>'+actions[i]+'</div></div>').join('')+
 '<div class="row room"><span>想按孩子的兴趣与近期观察调整玩法？</span><a class="action" id="growthLink" href="growth.html#today/'+p.key+'/'+lengthMode+'" target="_blank" rel="noopener">试试家庭共玩模拟器 ↗</a></div>'+
 '<div class="quiet"><b>再短也可以</b><p>今天只有几分钟，直接跳到“一起动手”也行。地图环节只预留 '+W.rhythm[1][lengthMode]+' 分钟，其余可离开设备。没有补做和打卡要求。</p></div>'
}
function illustration(id,small=false){
 const ear=id.endsWith('Ears'),use=svg
 const pic=use('postcard')+use(ear?'earmark':'watermark','scale(1.5)')
 const art={
  letter:use('ripples','translate(553 274) scale(1.42)')+use('paperboat','translate(547 255) scale(1.47)')+use('earmark','translate(593 241) scale(.32)')+use('bigLeaf','translate(214 247) rotate(-14)'),
  leaf:use('pawprint','translate(233 299) rotate(50)')+use('pawprint','translate(292 243) rotate(7)')+use('pawprint','translate(247 201) rotate(-35)')+use('bigLeaf','translate(220 159) rotate(7)')+use('ripples','translate(567 244)'),
  boat:use('paperboat','translate(619 218) scale(.9)')+use('ripples','translate(550 257)')+use('bun','translate(208 225) scale(1.6)')+use('bigLeaf','translate(226 243) rotate(-3) scale(1.74 2.2)'),
  ears:use('rabbit','translate(244 173) scale(2.4)')+use('bigLeaf','translate(293 72) rotate(-15) scale(.54)')+use('bigLeaf','translate(227 291) scale(1.94 1.72)')+use('ripples','translate(574 276)')+use('paperboat','translate(584 251)'),
  water:'<g opacity=".76">'+use('bun','translate(552 219) scale(1.87 -1.32)')+'</g>'+use('ripples','translate(552 254) scale(1.54)')+use('paperboat','translate(703 251) scale(.64)')+use('bigLeaf','translate(222 213) scale(1.28)')
 }
 let scene=art[id]
 if(id.startsWith('print'))scene='<path fill="#274d45" opacity=".27" d="M0 0H800V400H0Z"/><g transform="translate(401 196) rotate(-4) scale(1.85)">'+pic+'</g>'
 if(id.startsWith('hang'))scene='<path d="M96 40Q383 151 768 55" fill="none" stroke="#80553f" stroke-width="7"/><g transform="translate(389 190) rotate(-3) scale(1.28)">'+pic+'<rect x="-12" y="-99" width="24" height="42" rx="5" fill="#ce733a"/></g>'+use('paperboat','translate(637 273) scale(.73)')
 if(id.startsWith('private'))scene='<g transform="translate(403 191) rotate(-5) scale(1.3)"><rect x="-135" y="-96" width="270" height="203" rx="13" fill="#84583d"/><rect x="-133" y="-99" width="270" height="195" rx="13" fill="#327765"/><path d="M-107-98V96" stroke="#95bd8e" stroke-width="6"/><path d="M55-101V-40L77-57L99-40V-101Z" fill="#eda55f"/><rect x="-59" y="-38" width="137" height="98" rx="6" fill="#fff7dc"/>'+use(ear?'earmark':'watermark','translate(9 11)')+'</g>'
 if(id==='returnEars')scene=use('earmark','translate(178 270)')+use('bigLeaf','translate(258 184) rotate(47) scale(.84)')+use('bigLeaf','translate(356 177) rotate(-46) scale(.8)')+'<path d="M307 228v60" stroke="#679f44" stroke-width="8" stroke-linecap="round"/>'+use('paperboat','translate(600 237)')
 if(id==='returnWater')scene=use('paperboat','translate(573 225)')+use('ripples','translate(551 268)')+'<ellipse cx="464" cy="299" rx="61" ry="17" fill="#589859"/><path d="M464 298Q411 267 435 250L451 263Q464 209 477 261Q515 229 499 277Z" fill="#ffcfbf" stroke="#d8836d" stroke-width="3"/>'
 return '<svg viewBox="0 0 800 400" '+(small?'aria-hidden="true"':'role="img" aria-label="'+frames[id][2]+'"')+'>'+use('bank')+scene+'</svg>'
}
const touchAreas={
 letter:[[547,229,215,156],[214,247,210,132]],
 boat:[[565,242,273,154],[211,153,204,171]],
 leaf:[[245,223,186,250],[565,245,235,117]],
 ears:[[243,134,194,228],[570,257,254,149]],
 water:[[566,257,277,165],[212,218,204,160]]
}
function hotspots(id){
 return (touchAreas[id]||[]).map(([x,y,w,h],i)=>{
  const [name,to]=frames[id][7][i]
  return '<button class="spot" aria-label="画面 · '+name+'" data-go="'+to+'" style="left:'+x/8+'%;top:'+y/4+'%;width:'+w/8+'%;height:'+h/4+'%"></button>'
 }).join('')
}
function boardPage(){
 el('boardPage').innerHTML=intro('首版范围　/　秘密森林 · 河湾','纸船是谁寄来的？','可点击的分镜草稿。开场可点画面里的纸船或树叶，也可用图形按钮。下方能直接跳到任意一格。','<a class="pill" href="#map/forest">回到秘密森林 ↗</a>')+
 '<div class="board-grid"><div class="scene-view" id="demo"></div><div class="paper board-info" id="instructions" aria-live="polite"></div></div>'+
 '<div class="row section"><h2>全部分镜</h2><small>13 格包含不同走法，不必逐格完成。</small></div>'+
 '<div class="frame-nav">'+W.frames.map(([id,title],i)=>'<button data-goto="'+id+'">'+illustration(id,true)+'<span>'+(i+1)+' · '+title+'</span></button>').join('')+'</div>'+
 '<details class="paper decisions" open><summary>第一版做到哪里</summary>'+
 [['体验边界','先做河湾一个地点、一位小兔伙伴、纸船与树叶两条开场。孩子随时可以换路、求助、结束。原手册的扶桥、过河和讲述留给纸卡或下一段故事。'],
 ['输入与节奏','未来儿童端优先支持点选画面中的大物件，提供可替代的图形按钮、键盘和伙伴代操作。分镜的前五格支持点选景物，其余画面用下方图形按钮。静止画面无自动计时，声音可选，不要求朗读、眼神接触或精细拖拽。'],
 ['两条回访路径','耳朵画对应新芽，水纹画对应睡莲。画在树上或在画夹里都能回来。首版只需在本机记住图案、位置和停下的一格，支持删除。此处只模拟，刷新后清空。'],
 ['随时求助或离开','求助后暂停，伙伴确认意思并协助。暂停不自动恢复。结束时回到安静画面，可重新开始或从原处接上。离开时不弹连续奖励。'],
 ['首版暂缓','其余七个区域保留设计图。暂缓账号、排行榜、自动评估、远程分享、录音和摄像。角色只接收明确选择，伙伴在现实中回应社交信号。'],
 ['通过条件','两条路线无需说话或分享即可收尾。四种画作去向都可以撤回。逐格核对暂停、求助和续玩能否回到原处。分开记录点选、回应和主动发起。无法判断就只记事实。'],
 ['试用前','先由照护者和相关专业人员走读分镜。若邀请家庭试用，先说明用途、退出和隐私，获得监护人同意并尊重孩子持续意愿。任何拒绝都优先停止。先观察可用性，不用游戏记录判断疗效。']].map(([t,desc])=>'<div class="line"><b>'+t+'</b><div>'+desc+'</div></div>').join('')+
 '</details><p class="aside">查看相关片段　<a href="playbook.html#story/3">主动分享的五种反应 ↗</a>　<a href="playbook.html#story/5">过河的不同解法 ↗</a></p>'
 showFrame()
}
function setFrame(id,keep=true){
 if(keep)historyStack.push(frame)
 frame=id;state='playing'
 history.replaceState(null,'','#board/'+frame);showFrame()
}
function showFrame(){
 const f=frames[frame]
 const [id,title,text,skillID,visual,say,note,choices]=f
 const active=state==='playing'
 const prompt={help:['需要帮忙','可以把画面指给身边的人，也可以用平时的方式请人帮忙。'],pause:['歇一歇','想回来的时候再回来。'],end:['今天就到这里','这一页还在。关掉页面也可以。']}[state]
 const buttons=choices.map(([label,to])=>{
  let icon=({boat:'paperboat',leaf:'bigLeaf',water:'ripples',ears:'earmark'})[to]||(to.startsWith('private')?'folder':to.startsWith('hang')?'postcard':to.startsWith('return')?'round':to.endsWith('Ears')?'earmark':'watermark')
  let image=icon==='folder'?'<rect x="-57" y="-34" width="114" height="76" rx="7" fill="#498676"/><path d="M16-38V0L31-10L46 0V-38" fill="#ffbb68"/>':
   icon==='ripples'?'<ellipse rx="88" ry="48" fill="#58aaa8"/>'+svg(icon,'scale(.78 1.1)'):
   svg(icon,({round:'translate(0 48) scale(1.15)',paperboat:'translate(0 36) scale(.97)',bigLeaf:'scale(.86)',postcard:'scale(.6)',earmark:'scale(1.4)',watermark:'scale(1.4)'})[icon])
  return '<button data-go="'+to+'"><svg viewBox="-83 -58 166 116" color="#76a450" aria-hidden="true">'+image+'</svg>'+label+'</button>'
 }).join('')
 el('demo').innerHTML=active?'<div class="stagebar"><b>河湾 · '+(frame.startsWith('return')?'再会':'初遇')+'</b><div class="inline"><button data-act="help">帮帮我</button><button data-act="pause">歇一歇</button><button data-act="end">结束</button></div></div><div class="frame">'+illustration(id)+hotspots(id)+'</div><div class="screen-choices">'+buttons+'</div><p class="frameNote">'+text+'</p>':
 '<div class="frame"><div style="aspect-ratio:2"></div><div class="overlay">'+portrait('rabbit')+'<h2>'+prompt[0]+'</h2><p>'+prompt[1]+'</p><div class="inline"><button data-act="resume">从这里继续</button>'+(state==='end'?'<a href="#map/forest" class="action">回到地图</a>':'<button data-act="end">结束</button>')+'</div></div></div>'
 el('instructions').innerHTML='<div class="eyebrow">分镜 '+String(W.frames.indexOf(f)+1).padStart(2,'0')+'　/　'+cards[skillID].title+'</div><h2>'+title+'</h2>'+
 (active?group('画面与反馈',visual)+group('伙伴怎么接',say)+group('观察边界',note):group('当前停在这一格',state==='help'?'先回应求助并立即提供需要的帮助。伙伴代点要单独记，孩子愿意再继续。':'停止引导。没有再次参与的意愿就收尾。'))+
 '<div class="tags">'+chip(skillID)+'</div><div class="inline">'+(historyStack.length?'<button class="smallAction" data-act="back">← 退回上一格</button>':'')+'<button class="smallAction" data-act="start">重新开始</button></div>'
 document.querySelectorAll('[data-goto]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.goto===id))
}
function route(){
 let [page,key]=location.hash.slice(1).split('/')
 if(!['map','day','story','board','skills'].includes(page))page='map'
 for(const section of document.querySelectorAll('main>section'))section.hidden=section.id!==page+'Page'
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 if((page==='map'||page==='day')&&Object.hasOwn(areas,key)&&key!==current){current=key;choice=null}
 if(page==='map')setMap()
 if(page==='story')storyPage()
 if(page==='day')dayPage()
 if(page==='skills'){
  if(Object.hasOwn(cards,key))skill=key
  if(!el('q'))initSkills()
  filterSkills(true)
 }
 if(page==='board'){
  if(Object.hasOwn(frames,key)&&frame!==key){historyStack=[];frame=key;state='playing'}
  boardPage()
 }
 window.scrollTo(0,0)
}
function focusGame(){
 if(el('demo').getBoundingClientRect().top<0)el('demo').scrollIntoView({block:'start'})
 el('demo').querySelector('.screen-choices button, [data-act="resume"]')?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.place){
  current=d.place;choice=null
  history.replaceState(null,'','#map/'+current);setMap()
  if(matchMedia('(max-width:730px)').matches)el('detail').scrollIntoView({block:'nearest'})
 }
 if(d.ageIndex!=null){age=Number(d.ageIndex);choice=null;setMap()}
 if(d.choice!=null){choice=Number(d.choice);visited.set(current,choice);showOutcome()}
 if(d.undo!=null){choice=null;visited.delete(current);showOutcome()}
 if(d.min){lengthMode=Number(d.min);showPlan()}
 if(d.skill){
  skill=d.skill;history.replaceState(null,'','#skills/'+skill)
  document.querySelectorAll('[data-skill]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.skill===skill))
  showSkill()
  if(matchMedia('(max-width:730px)').matches||el('skill').getBoundingClientRect().top<0)el('skill').scrollIntoView()
 }
 if(d.go||d.goto){
  if(d.goto)historyStack=[]
  setFrame(d.go||d.goto,!!d.go)
  if(d.goto)el('demo').scrollIntoView({block:'start'})
  focusGame()
 }
 if(d.act){
  if(d.act==='back')setFrame(historyStack.pop()||'letter',false)
  else if(d.act==='start'){historyStack=[];setFrame('letter',false)}
  else{state=d.act==='resume'?'playing':d.act;showFrame()}
  focusGame()
 }
})
window.addEventListener('hashchange',route)
route()
