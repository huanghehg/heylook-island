const planner=createPlanner(D)
const choices=(items,selected)=>Object.entries(items).map(([id,label])=>'<option value="'+id+'" '+(String(selected)===id?'selected':'')+'>'+label+'</option>').join('')
const select=(title,id,items,value)=>'<label class="pick">'+title+'<select id="'+id+'">'+choices(items,value)+'</select></label>'
const titles=Object.fromEntries(order.map(k=>[k,places[k].name]))
const familyState=()=>({day:touchDay(),events:save.book,starts:Object.fromEntries(order.map(k=>[places[k].focus,stage(k)])),likes:[save.prefer,...order.filter(k=>k!==save.prefer)]})
const timeLabel=day=>new Date(day*86400000).toISOString().slice(0,10).replaceAll('-','.')
const tabNames={plan:'今天怎么玩',record:'记一笔',notes:'手记',library:'玩法库',prefs:'设置'}
let adultTab='plan',adultPlace='house',libraryId='B3.3',gate=0,life='pair',draftKind='',notice='',guided=null
function familyGate(){
 const add=2+Math.floor(Math.random()*6),x=8+Math.floor(Math.random()*5)
 gate=add+x
 const options=[gate+2,gate-1,gate]
 options.push(...options.splice(0,x%3))
 popup('请家长进入','<p>家长可以在这里调整玩法、开启朗读和查看家庭手记。</p><div class="sum">'+x+' + '+add+' = ?</div><div class="bar">'+options.map(n=>btn('answer-'+n,n,'cream')).join('')+'</div><p class="minor" role="status" id="gateNote"></p>','small')
}
function adultStart(){
 adultPlace=screen==='scene'?key:planner.suggest(familyState()).place
 adultTab='plan'
 libraryId=places[adultPlace].focus
 draftKind=''
 life='pair'
 notice=''
 family()
}
function parentPlan(p,c,a){
 const f=familyState(), v=stage(p.key),index=save.minutes===30?1:2
 const [setup,play,lifeStep]=D.homeExamples[p.key]
 const rhythm=['让孩子选在哪里一起玩，也可以不选。',c.stages[v-1].action+'。',setup+play,
 '放下屏幕，想安静、想动一动，或今天到这里都可以。',v===5?c.stages[4].action+'。':lifeStep,c.observe+'。']
 const matches=planner.history(f,c.id,p.key)
 return '<div class="duo">'+select('家庭时间','minutes',{'10':'约 10 分钟','30':'约 30 分钟'},save.minutes)+
 select('这次从哪里开始','level',Object.fromEntries(c.stages.map(s=>[s.stage,s.label])),v)+'</div>'+
 '<article><b>'+c.title+' · '+c.stages[v-1].goal+'</b><p>'+c.stages[v-1].action+'。</p>'+
 '<p class="minor">游戏中 · '+adapt[p.key][v-1]+'</p></article>'+
 '<div class="bar">'+btn('guide','开始共玩 '+icon('play'),'green')+btn('fav',save.prefer===p.key?'已是首选地点':'设为首选地点','cream')+'</div>'+
 '<div class="timeline">'+D.rhythm.map((r,i)=>'<div><small>'+r[index]+' 分</small><span><b>'+r[0]+'</b>　'+rhythm[i]+'</span></div>').join('')+'</div>'+
 '<article class="tint"><b>'+a.title+'</b><p>'+a.action+'</p>'+(matches.length?'<small>'+a.why.replace(/第 (\d+) 天/g,(_,d)=>timeLabel(+d)).replace(/第 ([\d、]+) 天/g,(_,ds)=>ds.split('、').map(Number).map(timeLabel).join('、'))+'</small>':'')+
 (a.next?btn('advance','下次试试「'+a.next.label+'」','cream'):'')+'</article>'+
 '<p class="minor">开始共玩后，地图时间到了会提示休息。可以跳过、提前结束或改选。进入新情境须由家长决定，游戏中的操作不会算成能力进步。</p>'
}
const adapt={
 house:['从信封或纸船开始','挑一枚印章','多一枚叶子印章','可以重选信封或纸船','换到另一间屋，用实物开始'],
 garden:['点扇子看小船移动','换方向再扇一次','先选花朵，再观察停靠位置','改变风向，比较两次结果','用纸扇在桌上试一试'],
 forest:['叶子和水纹都能点','一起看看禾禾或睡莲','留出招呼家人的机会','增加一只会飞的蝴蝶','离开屏幕再找新鲜事'],
 market:['选一种花纹或都不要','拿两种真实布料对照','先等孩子表达偏好','选定花纹后还可以换颜色','让另一位家人接住选择'],
 mill:['先看河面和过河办法','加入短板，看看距离','可以搭桥、坐船或请帮忙','换一种方法试过河','在桌上换个玩具再试'],
 bay:['把船推过去','把船接回来','多来一回，由孩子决定','两个人可以换谁先推','在生活里换伙伴或玩具'],
 station:['看下一站的车票','选车票，再决定出发','可以等一等再走','在上车前重新选站','生活里看真实行程'],
 plaza:['看看画纸上的图案','用印章一起回想','选一件之前收进画夹的东西','可以画线索给别人看','另一天和没有到场的人聊聊']
}
function recordForm(p,c){
 const labels={...D.kinds,self:D.initiations[c.id]||'孩子主动发起'}
 const ids=life==='screen'?['tap']:['self','free','asked','model',...(c.id.startsWith('B3')?['help','want']:[]),'unclear','access','confused','none','miss','decline','tired']
 return '<p><b>'+c.title+'</b>　'+c.observe+'。</p>'+select('在哪里看到','origin',D.sources,life)+
 '<div class="responses">'+ids.map(id=>btn('observed-'+id,labels[id],'answer','aria-pressed="'+(draftKind===id)+'"')).join('')+'</div>'+
 (life==='screen'?'<p>只记下这次操作，不用来判断沟通或生活表现。</p>':select('和原来相比','condition',D.changes,'unknown'))+
 '<details><summary>补充表达与操作方式</summary><div class="duo">'+(life==='screen'?'':select('怎么表达','channel',{unknown:'暂不记录',gesture:'动作或手势',board:'图卡或沟通工具',voice:'声音或口语',mix:'多种方式'},'unknown'))+
 select('谁操作设备','operator',{unknown:'暂不记录',child:'孩子自己',adult:'家人代操作',both:'一起操作',...(life==='screen'?{}:{none:'没有设备'})},'unknown')+'</div></details>'+
 '<button data-act="log" class="green">记入手记</button><p id="missing" role="status" class="minor">'+(save.remember?'这条手记会留在本机当前浏览器。':'默认只保留到页面关闭或刷新。可在设置里选择保存。')+'</p>'
}
function notesPage(p,c){
 const list=save.book.filter(e=>e.skill===c.id)
 const {transfers,repeats}=planner.review(list)
 const channels={board:'图卡或沟通工具',gesture:'动作或手势',voice:'声音或口语',mix:'多种方式'}
 const operators={child:'孩子操作',adult:'家人代操作',both:'一起操作',none:'没有设备'}
 const item=e=>'<div class="entry"><small>'+timeLabel(e.day)+' · '+D.sources[e.source]+' · '+c.stages[e.stage-1].label+'</small><b>'+(e.kind==='self'?D.initiations[e.skill]||D.kinds.self:D.kinds[e.kind])+'</b><span>'+[e.source==='screen'?'':D.changes[e.change],channels[e.channel],operators[e.operator]].filter(Boolean).join(' · ')+'</span></div>'
 const recap=transfers.length||repeats.length?'<article><b>换了条件和隔时回看</b>'+
 transfers.map(e=>'<p>'+timeLabel(e.day)+' · '+D.changes[e.change]+' · '+D.kinds[e.kind]+'</p>').join('')+
 repeats.map(({prior,event,gap})=>'<p>'+timeLabel(prior.day)+' 到 '+timeLabel(event.day)+'，相隔 '+gap+' 天 · '+D.sources[event.source]+' · '+D.kinds[event.kind]+'</p>').join('')+'</article>':''
 return '<p>只显示「'+c.title+'」的家庭观察。换地点可查看其他手记。</p>'+recap+
 (list.length?list.slice().reverse().map(item).join('')+btn('undoNote','撤销这里最近一笔','cream'):'<article>还没记录，留空也可以。</article>')+
 '<p class="minor">过去 7 天同一玩法、来源和熟悉条件下，有至少 2 个不同日子的相同无额外提示记录时，可能建议一种变化。主动目标只参考孩子先发起的记录。隔时回看以 3 天为例。这些数字是设计假设，不能据此判断掌握程度或疗效。</p>'
}
function library(){
 const c=D.cards[libraryId]
 return select('家庭活动与观察例子','library',Object.fromEntries(Object.values(D.cards).map(c=>[c.id,c.id+' · '+c.title])),libraryId)+
 '<article><b>'+c.game+'</b><p>'+c.entry+'。</p></article>'+
 (c.mode==='G'?'<p>只供成人与专业人员讨论。'+c.professional+'</p>':c.stages.map(s=>'<div class="entry"><b>'+s.label+'</b><span>'+s.goal+'。'+s.action+'。</span></div>').join('')+
 '<p>'+c.observe+'。</p><p>'+c.later+'。</p>')+
 '<p class="minor">'+c.precaution+'</p>'
}
const toggle=(id,t,on)=>'<label class="toggle"><span>'+t+'</span><input type="checkbox" id="'+id+'" '+(on?'checked':'')+'></label>'
function preferences(){
 return toggle('slow','减少动态效果',save.slow)+toggle('voice','打开声音时朗读伙伴的话',save.voice)+
 '<p class="minor">'+(localVoice()?'使用设备自带的中文语音。':'没有检测到本地普通话语音时只播放音效。')+' 每次打开游戏默认静音。</p>'+
 toggle('remember','将家庭手记保存在这台设备上',save.remember)+
 '<p class="minor">每处保留最近一张小画，彩虹广场另存历次作品和未完成的画。默认保存进度、作品和偏好。开启后，已有及以后的手记也会保存在当前浏览器，关闭即删除已存手记副本，共用设备的其他人可能看到。无需姓名，不上传数据。移动文件、清除浏览器数据或使用隐私窗口可能导致存档丢失。</p>'+
 '<div class="bar">'+btn('eraseNotes','清空手记','cream')+btn('eraseGame','重置全部内容','cream')+'</div>'+
 '<p class="minor">看呀岛 · 家庭共玩版<br>以 3～6 岁家庭情境设计，尚未经过家庭试用与临床验证。家庭游戏不能代替专业评估或干预。保留沟通工具，尊重拒绝和休息，不要求对视或开口。生活中的照护与安全由成人保障。</p>'
}
function family(){
 const p=places[adultPlace],c=D.cards[p.focus],f=familyState(),a=planner.advice(f,c.id,adultPlace,'pair')
 const nav='<div class="tabs">'+Object.entries(tabNames).map(([id,t])=>btn('tab-'+id,t,'','aria-pressed="'+(adultTab===id)+'"')).join('')+'</div>'
 const selectPlace=['prefs','library'].includes(adultTab)?'':select('共玩地点','adultPlace',titles,adultPlace)
 const content=({plan:parentPlan,record:recordForm,notes:notesPage,library,prefs:preferences})[adultTab](p,c,a)
 popup('一起玩一会儿',nav+(!storeOK?'<p class="warn">当前浏览器无法保存，离开前请先下载喜欢的画。</p>':'')+(notice?'<p class="flash" role="status">'+notice+'</p>':'')+selectPlace+content,'adult')
 notice=''
}
function addNote(){
 if(!draftKind){$('missing').textContent='请先选一个观察到的情况。';return}
 const id=places[adultPlace].focus
 save.book.push({day:touchDay(),place:adultPlace,skill:id,stage:stage(adultPlace),source:life,kind:draftKind,
  change:$('condition')?.value||'unknown',operator:$('operator').value,channel:$('channel')?.value||'unknown'})
 persist()
 adultTab='notes'
 notice='记下了这一次。起点保持不变。'
 const stop=['decline','tired'].includes(draftKind)
 draftKind=''
 life='pair'
 if(stop){guided=null;pauseGame('记好了，今天可以到这里。')}
 else family()
}
function familyClick(id,v){
 switch(id){
 case 'answer':
  if(Number(v)!==gate){$('gateNote').textContent='再算算看。';return}
  adultStart();return
 case 'tab':adultTab=v;draftKind='';life='pair';break
 case 'fav':save.prefer=adultPlace;notice='首选地点已更新。';persist();break
 case 'guide':
  guided={remaining:(save.minutes===30?5:2)*60*1000,k:adultPlace}
  save.prefer=adultPlace;persist()
  if(screen==='scene'&&adultPlace===key&&!turn.done){sheet.close();render()}else go(adultPlace)
  return
 case 'advance':save.stage[adultPlace]=Math.min(5,stage(adultPlace)+1);persist();render();notice='新情境已选好，原来记录还在。';break
 case 'observed':
  draftKind=v
  for(const b of sheet.querySelectorAll('.answer'))b.setAttribute('aria-pressed',b.dataset.act==='observed-'+v)
  $('missing').textContent=D.kinds[v]
  return
 case 'log':addNote();return
 case 'undoNote':{
  const i=save.book.findLastIndex(e=>e.place===adultPlace)
  if(i>=0)save.book.splice(i,1)
  persist();notice='已撤销刚才的记录。';break
 }
 case 'eraseNotes':case 'eraseGame':
  popup('确定要清空吗？','<p>'+(id==='eraseGame'?'这台设备上的作品、进度、偏好和家庭手记都将删除。':'只清空这台设备上的家庭手记，保留作品和进度。')+'此操作无法撤销。</p><div class="bar">'+btn('tab-prefs','取消','cream')+btn('remove-'+id,'确定清空','green')+'</div>','small');return
 case 'remove':
  if(v==='eraseGame'){
   save=defaults();persist();sound=false;guided=null;key='house';turn={};goHome();return
  }
  save.book=[];persist();notice='手记已清空。';break
 default:return
 }
 family()
}
function familyChange(e){
 const {id,value,checked}=e.target
 if(id==='level'){save.stage[adultPlace]=Number(value);if(screen==='scene'&&key===adultPlace)render()}
 else if(id==='minutes')save.minutes=Number(value)
 else if(id==='library')libraryId=value
 else if(id==='adultPlace'){adultPlace=value;libraryId=places[value].focus;life='pair';draftKind=''}
 else if(id==='origin'){life=value;draftKind=value==='screen'?'tap':''}
 else if(['slow','remember','voice'].includes(id))save[id]=checked
 else return
 persist()
 document.body.classList.toggle('still',reduce())
 family()
}
function restTime(){
 const k=guided.k,p=places[k],home=D.homeExamples[k]
 guided=null
 popup('把屏幕放一放','<p>接下来可以一起动手，也可以直接休息。</p><article><b>'+p.name+'</b><p>'+home[0]+home[1]+'</p><p>'+home[2]+'</p></article><div class="bar">'+btn('close','继续玩','cream')+btn('pause','先休息','green')+'</div>','small')
}
let timerMark=performance.now()
setInterval(()=>{
 const now=performance.now(),elapsed=now-timerMark
 timerMark=now
 if(!guided||document.hidden||sheet.open)return
 guided.remaining-=Math.min(1000,elapsed)
 if(guided.remaining<=0)restTime()
},500)
