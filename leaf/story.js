const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name}"/></svg>`
function btn(act,label,symbol='',style='',extra=''){
  return `<button data-do="${act}" class="${style}" ${extra}>${symbol?icon(symbol):''}${label}</button>`
}
function round(act,name,sym){return btn(act,'',sym,'round','aria-label="'+name+'"')}
const titles=['发现树叶','捡起树叶','抛起树叶','一起玩树叶','树叶漂流','我的树叶收藏册']
const names={maple:'红枫叶',ginkgo:'银杏叶',green:'绿叶'}
const kinds=Object.keys(names)
const landscapes=['ground','path','sky','path','water','ground']
const modes={follow:'跟着抛',together:'一起抛',pair:'两人玩'}
const descriptions={
  ...fruitLines,
  beetle:'你一片，我一片。',breeze:'两片叶子，飞呀飞。',
  handOver:'这一片，给你。',palmUp:'一片叶子飞起来。',trade:'两片叶子一起飞。',
  passLeaf:'树叶漂给你。',floatBoth:'两片叶子，一起落水。',floatDrop:'叶子落在水上。',
  dew:'下雨了。',merge:'两颗水珠碰到一起了。',roll:'水珠滚起来了。',drip:'滴答，落到水里啦。',
  duck:'一只小鸭游过来了。',paddle:'小鸭追着水波游。',flock:'跟着妈妈，排好队。',
  duckHide:'小鸭藏起来了。',duckFind:'小鸭出来啦。',shake:'小鸭抖一抖。',
  hide:'小鱼藏起来了。',found:'小鱼出来啦。',feed:'撒一点鱼食。',arrive:'看，一条金色的大鱼。',join:'我们一起喂鱼。',
  eatSmall:'小鱼来吃啦。',eatBig:'大鱼来吃啦。',compare:'一条大鱼，一条小鱼。',bigBubbles:'大鱼吐泡泡。',
  sun:'阳光穿过了叶子。',fish:'小鱼来找树叶了。',bubbles:'小鱼吐泡泡。',rock:'叶子晃一晃。',
  find:'我发现了一片',lift:'我捡起了',rub:'我揉了揉叶子。',flip:'我把叶子翻了个面。',zoom:'我看到了细细的叶脉。',
  choose:'我选了',throw:'我把叶子抛起来。',catch:'我接住了叶子。',give:'我把另一片递过去。',
  follow:'一片先飞，一片跟上。',together:'两片叶子一起飞。',pair:'两片叶子，飞呀飞。',solo:'一片叶子飞起来。',water:'我的叶子漂在水上。'
}
const fresh=()=>({page:0,kind:'maple',events:[],kept:[]})
const storageKey='heylook.leaf.v1'
let textMode='auto',seenText={},textUntil=0
let canSave=true,book=fresh(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,historyBooks=[]
try{
  const saved=JSON.parse(localStorage.getItem(storageKey))
  if(saved){
    book=saved.book;historyBooks=saved.historyBooks;reduced=saved.reduced
    Object.assign(levels,saved.levels)
    autoRead=saved.autoRead??true
    textMode=saved.textMode??'auto'
    seenText=saved.seenText??{}
  }
}catch{canSave=false}
function save(){
  if(!canSave)return
  try{localStorage.setItem(storageKey,JSON.stringify({book,historyBooks,reduced,levels,autoRead,textMode,seenText}))}
  catch{canSave=false}
}
let recentPlay=null
let page=book.page,kind=book.kind,reading=false,mode='follow',given=false,zoom=false,flipped=false
let clock=0,entered=0,captionTime=0,guide=null,after=[],rings=[],preview=null,albumIndex=0,archive=0
let noticeUntil=0,items=[],hands=new Map(),held=new Map(),dirty=true
// One short introduction on entry and one on the first action. Repainting
// the controls, reading a card and replaying a scene never spend a turn.
function updateText(){
  $('story').classList.remove('fading')
  const hide=!reading&&page!==5&&(textMode==='off'||textMode==='auto'&&!textUntil)
  document.body.classList.toggle('pictures',hide)
}
function showText(entering){
  if(entering)textUntil=0
  if(!reading&&page!==5&&!preview&&textMode==='auto'&&(entering||textUntil)){
    const key=echo?.play||orchard?.play||pond.play||page
    const count=seenText[key]||0
    if(count<2){
      seenText[key]=count+1
      textUntil=clock+5
    }else textUntil=0
  }
  updateText()
}
function other(){return kind==='ginkgo'?'maple':'ginkgo'}
function record(type,args={},onEntry=false){
  if(preview||reading||page===5)return
  if(!onEntry)showText(false)
  const event={page,kind,type,args}
  recentPlay=event
  book.events=book.events.filter(e=>e.page!==page||e.type!==type||e.kind!==kind||e.args.play!==args.play)
  book.events.push(event)
  if(!book.kept.includes(kind))book.kept.push(kind)
  save()
}
function restart(){
  if(book.events.length)historyBooks=[book,...historyBooks].slice(0,12)
  book=fresh();archive=0;kind='maple';mode='follow';reading=false
  enter(0)
}
function sentence(){
  if(echo)return echoLine()
  if(orchard)return fruitSentence()
  if(handPlay())return grove.palms?descriptions.beetle:descriptions.handOver
  if(page===1&&backlit)return '阳光穿过了叶子。'
  if(pond.play)return waterSentence()
  if(page===4&&pond.hiding)return descriptions.hide
  if(page===4&&pond.gold)return descriptions.compare
  if(page===4&&fish)return '小鱼和叶子，一起游。'
  return ['看，一片'+names[kind]+'。','我捡起一片'+names[kind]+'。','向上一抛，慢慢落下。',
    given?'你一片，我一片。':'这一片，给你。','小小的树叶，漂呀漂。','我把树叶收进书里。'][page]
}
function narrate(text,seconds=3){
  $('line').textContent=text
  captionTime=seconds?clock+seconds:0
  if(!preview)readAloud(text)
}
function notice(text,seconds=2.2){
  $('notice').hidden=false
  $('notice').textContent=text
  noticeUntil=clock+seconds
}
function schedule(delay,fn){after.push({at:clock+delay,fn})}
function position(i){
  const small=W/H<1.13
  if(page===0)return [.53,small?.56:.555,.535,.38,-.39]
  if(handPlay())return palmPosition(i)
  if(page===1&&i)return [small?.174:.215,small?.595:.536,.292,.16,-.35]
  if(page===1&&backlit)return [small?(grove?.bug?.57:.5):.586,small?.53:.485,small?.57:.614,.04,-.32]
  if(page===1&&grove?.bug)return [zoom?.594:small?.55:Math.max(.5,.211+.39*U/W),small?.54:.51,zoom?(small?.64:.72):.50,zoom?.06:.22,.12]
  if(page===1)return [zoom&&!small?.57:.5,small?.54:.51,zoom?(small?.68:.75):.50,zoom?.06:.22,.12]
  if(page===2)return [.5,.665,.31,.17,.12]
  if(page===3)return i===0?[.298,.624,.279,.17,-.27]:[given?.707:.468,given?.625:.495,.25,.17,.39]
  return [.45,.55,.293,.66,-.22]
}
function newLeaf(i){
  const [x,y,size,pitch,turn]=position(i)
  return {id:i,kind:i?other():kind,x,y,size,pitch,turn,roll:0,bend:1,phase:.5,opacity:1,flight:null,vx:0,vy:0}
}
function sceneBackground(play,n){
  return play==='picnic'?'cloth':Object.hasOwn(fruitTitles,play)?'ground':landscapes[n]
}
function enter(num,announce=true,play,dual=false,carry){
  stopReading()
  const oldPage=page,oldLeaf=items[0],oldPlay=echo?.play||orchard?.play||pond.play
  page=clamp(num,0,5)
  entered=clock;guide=null;after=[];rings=[];hands.clear();held.clear()
  zoom=false;flipped=false;given=false;noticeUntil=0
  fish=null;pond=newPond();backlit=false;$('foam').hidden=true
  grove=null;echo=null
  if(!preview){pondAction=null;recentPlay=null}
  $('notice').hidden=true;$('guide').hidden=true
  items=page===5?[]:page===3?[newLeaf(0),newLeaf(1)]:[newLeaf(0)]
  if(!reduced&&!reading&&!preview&&oldPage!==page&&page<5&&oldLeaf&&!oldLeaf.flight){
    const {x,y,size,turn,pitch}=oldLeaf
    if(page!==4)Object.assign(items[0],{x,y,size,turn,pitch})
    else rings.push([.45,.55,0,.7])
  }
  orchard=page===1&&!reading&&Object.hasOwn(fruitTitles,play)?newOrchard(play,carry):null
  if(!reading&&Object.hasOwn(echoScenes,play))initEcho(play,carry)
  if(page===1&&!echo&&!orchard&&!reading){
    grove={flips:0,bug:null}
    if(play==='beetle')inviteBug()
    if(play==='hands'){
      grove.offer=true
      items=[newLeaf(0)]
    }
  }
  if(orchard)renderScene([],0,[],false)
  if(page===4&&play&&!echo&&!reading)beginWater(play,dual)
  if(!preview)showText(true)
  if(!preview&&!reading){
    book.page=page;book.kind=kind;save()
  }
  if(page===5){archive=0;albumIndex=Math.max(0,book.events.length-1)}
  const bg=$('backdrop')
  if(oldLeaf&&oldPage!==page&&!reduced&&page!==5){
    const prior=document.createElement('div')
    prior.className='prior'
    prior.style.backgroundImage=bg.style.backgroundImage
    bg.append(prior)
    const fade=prior.animate([{opacity:1},{opacity:0}],{duration:820,easing:'ease-in-out'})
    fade.onfinish=()=>prior.remove()
  }
  bg.style.backgroundImage='url("'+assets[echo?.bg||sceneBackground(orchard?.play,page)]+'")'
  document.body.dataset.page=page
  dirty=true
  ui()
  if(announce&&guideOnTurn&&!preview&&!reading&&(page!==oldPage||play&&play!==oldPlay))openFamily(true)
  else if(announce)readAloud(sentence())
}
function home(p){
  const [x,y,size,pitch,turn]=position(p.id)
  return {x,y,size,pitch,turn,roll:leafRoll(p),bend:1}
}
function ui(){
  updateText()
  document.body.classList.toggle('quiet',reduced)
  document.body.classList.toggle('walking',!!echo?.walk)
  $('index').innerHTML=icon('book')+'<span>'+(reading?'安静阅读':'看呀岛')+'</span><i></i><span class="chapter">'+(page===0?'自然绘本':(page+1)+' / 6')+'</span>'
  document.body.dataset.play=orchard?.play||pond.play||(handPlay()?'hands':'')
  const title=handPlay()?'一片给你':fruitTitles[orchard?.play]||shoreTitles[pond.play]||titles[page]
  $('heading').textContent=page===0?'一片树叶的旅行':title
  $('story').hidden=page===5
  $('sound').innerHTML=icon(enabled?'sound':'mute')
  $('line').textContent=sentence();captionTime=0
  canvas.setAttribute('aria-label',reading?'安静阅读中':title+'，点一下试试')
  $('album').hidden=page!==5
  if(page===5)album()
  $('dots').innerHTML=titles.map((title,i)=>`<i class="${i===page?'current':''}"></i>`).join('')
  $('dots').setAttribute('aria-label','第 '+(page+1)+' 页，共六页')
  $('left').innerHTML=reading?btn('play','动手玩','hand'):btn('say','我想说','say')+
    (page===5?'':btn('demo','看一遍',page===4?'play':'show','subtle','aria-label="看一遍"'))
  const nextLabel=reading?'下一页':orchard?'抛树叶':['捡起来','去抛一抛','一起玩','去水边','收藏册'][page]
  $('right').innerHTML=(page?round('prev','上一页','back'):'')+
    (page===5?btn('finish','合上书','end','bright'):btn('next',nextLabel,'next','bright reverse'))
  $('tools').innerHTML=''
  if(!reading&&!preview&&!echo){
    if(orchard)$('tools').innerHTML=orchardTools()
    else if(handPlay())$('tools').innerHTML=handTools()
    else if(page===1)$('tools').innerHTML=btn('flip','翻一翻','rotate')+btn('zoom',zoom?'缩小':'放大','zoom')+btn('choose','换一片','swap')+bugButton()+orchardLink()
    if(page===4&&(!fish||pond.play)&&pond.play!=='ducks')$('tools').innerHTML=waterMenu()
    if(page===3&&given)$('tools').innerHTML=Object.entries(modes).map(([k,v])=>btn('mode-'+k,v,k,mode===k?'bright':'','aria-pressed="'+(mode===k)+'"')).join('')
  }
  if(preview){
    $('left').innerHTML=btn('stopDemo',preview.replay?'回到收藏册':'我来试试','hand','bright')
    $('right').innerHTML='';$('dots').innerHTML=''
    $('index').innerHTML=icon('show')+(preview.replay?'重温片段':'动作示范')
    $('index').disabled=true
  }else $('index').disabled=false
  if(echo)echoUI()
  updateSun()
  $('palms').hidden=!openPalm()
  if(echo){$('lily').hidden=true;$('surface').hidden=false}
  else pondTools()
  if(orchard||grove?.bug)$('surface').hidden=false
  cue()
}
function cue(){
  showKeys()
  const c=$('cue')
  if(echo){c.hidden=true;return}
  if(pond.play||orchard){
    c.classList.remove('palm')
    if(orchard)fruitCue(c)
    else shoreCue(c)
    return
  }
  c.hidden=!!(preview||reading||page===5||((hands.size||items.some(p=>p.flight))&&!(page===3&&!given))||zoom)
  if(c.hidden)return
  const handover=page===3&&!given
  const text=['碰一碰树叶','点一下，翻过来','点一下，抛起来',given?
    (mode==='pair'?($('keys').hidden?'一人按住一片':'按住举起，松开抛'):mode==='follow'?'你先抛，我跟着':'按住，松手一起抛'):'给你','划一划水面'][page]
  const label=handover?'给你':text
  c.innerHTML=icon('hand')+'<span>'+label+'</span>'
  c.classList.toggle('palm',handover)
  c.style.left=(handover?71:page===4?69:50)+'%'
  c.style.top=(handover?56:page===4?49:page===0?80:page===2?81:page===3?38:33)+'%'
  if(page===4&&fish&&pond.scoop){
    c.innerHTML=icon('hand')+'<span>点水面，撒鱼食</span>'
    c.style.left='50%';c.style.top='69%'
  }else if(page===1||page===4&&fish)c.hidden=true
}
function describe(e){
  if(e.type==='feed')return e.args.shared?descriptions.join:e.args.first?descriptions.arrive:e.args.big?descriptions.eatBig:descriptions.eatSmall
  if(e.type==='water')return '水面有了波纹。'
  return descriptions[e.type]+(['find','lift','choose'].includes(e.type)?names[e.kind]+'。':'')
}
function album(){
  const b=archive?historyBooks[archive-1]:book
  const total=b.events.length
  albumIndex=clamp(albumIndex,0,Math.max(0,total-1))
  const e=b.events[albumIndex],k=e?.kind||b.kind
  const phrase=e?describe(e):'书里还没有叶子。'
  const companion=e?.type==='fish'||e?.args.fish
  const farm=Object.hasOwn(fruitTitles,e?.args.play)
  const scene=farm?fruitArt(e.args.fruit,e.args.play==='picnic'):e?.args.play==='ducks'?'duck':e?.type==='hide'||e?.type==='found'?'lily':e?.type==='feed'||e?.type==='bigBubbles'?'gold':k
  const photo=e?`<div class="photo ${e.args.play||''} ${e.type==='sun'?'sunPhoto':''}" style="background-image:url(${assets[sceneBackground(e.args.play,e.page)]})">
    <img src="${assets[scene]}" alt="${farm?'苹果':scene==='lily'?'荷叶':scene==='gold'?'大鱼':scene==='duck'?'小鸭':names[k]}">${e.args.play==='picnic'?`<img src="${assets[scene]}" alt="">`:e.page===3||e.args.dual?`<img src="${assets[k==='ginkgo'?'maple':'ginkgo']}" alt="">`:companion?`<img src="${assets.koi}" alt="小鱼">`:''}</div>`:''
  $('album').innerHTML=`<article>
    <section><small>看呀岛　 /　 ${archive?'上一次的故事':'自然手记'}</small>
      <h2>我的树叶收藏册</h2>
      <div class="specimen"><img alt="${names[k]}" src="${assets[k]}"></div>
      <div class="saved">${b.kept.map(key=>btn('kept-'+key,`<img src="${assets[key]}">${names[key]}`,'',key===k?'active':'')).join('')}</div>
    </section>
    <section>${photo}<h3>${phrase}</h3>
      <div class="row">${e?(reading?'':btn('replay','重温','play','green'))+btn('revisit','去这一页','book'):btn('revisit','去找一片','leaf','green')}</div>
      <div class="row bookNav">${total>1?round('older','前一张','back')+(albumIndex+1)+' / '+total+round('newer','后一张','next'):''}
      ${historyBooks.length?btn('books',archive?'换一本':'以前的书','book'):''}</div>
    </section></article>`
  if(e?.args.play==='beetle'){
    const guest=new Image()
    guest.src=bugIcon;guest.alt='小瓢虫'
    $('album').querySelector('.photo').append(guest)
  }
}
function currentEvent(){return (archive?historyBooks[archive-1]:book).events[albumIndex]}
function pauseTime(){return panel.open||document.hidden||!!visit.end}
let lastTime=0,lastLayers=[]
function step(now){
  requestAnimationFrame(step)
  const elapsed=lastTime?Math.max(0,(now-lastTime)*.001):0
  const dt=Math.min(elapsed,.05)
  lastTime=now
  if(visit.end){
    if(!panel.open&&!document.hidden)drawDusk(elapsed)
    return
  }
  if(!pauseTime())advanceVisit(elapsed)
  if(pauseTime())return
  clock+=dt
  if(textUntil&&clock>=textUntil){textUntil=0;updateText()}
  else if(textUntil&&clock>=textUntil-.4)$('story').classList.add('fading')
  if(captionTime&&clock>=captionTime){
    $('line').textContent=sentence();captionTime=0
  }
  if(noticeUntil&&clock>=noticeUntil){$('notice').hidden=true;noticeUntil=0}
  for(const job of after.filter(a=>a.at<=clock)){
    if(!after.includes(job))break
    after.splice(after.indexOf(job),1)
    job.fn()
  }
  music()
  if(page===5){
    if(dirty)renderScene([],0,[],false)
    dirty=false;return
  }
  if(echo?.walk&&!dirty&&!echo.walk.moving&&!hands.size)return
  if(reduced&&!dirty&&!hands.size&&!after.length&&!guide&&!items.some(p=>p.flight))return
  dirty=false
  if(guide)demonstrate()
  if(echo){drawEcho(dt);return}
  if(orchard){drawOrchard();return}
  if(grove?.palms)liftPalms(dt)
  if(grove)drawPalms()
  const layers=grove?.bug?fallingLeaves():[]
  if(pond.play)shoreMotion(dt)
  for(const p of items){
    if(pond.play==='float')shoreLeaf(p,dt)
    else if(!pond.play)updateLeaf(p,dt)
    const air=p.flight||held.has(p.id)||page===1
    if(grove?.palms&&!p.flight&&!held.has(p.id)){
      layers.push({...p,y:p.y+.021*U/H,size:p.size*1.1,opacity:.46,shadow:true})
    }else if(page!==1&&page!==2&&!p.flight){
      layers.push({...p,x:p.x-.012,y:p.y+(air?.053:.023),size:p.size*1.26,opacity:air?.21:page===0?.72:.47,shadow:true})
    }
  }
  if(page===4&&!pond.play)pondMotion(dt)
  rings=rings.filter(r=>r[2]<2)
  if(!reduced)for(const r of rings)r[2]+=dt
  lastLayers=[...layers,...items]
  renderScene(lastLayers,clock,rings,page===4&&(!!pond.play||!!fish||rings.length>0||clock-entered>.78))
  if(page===4){drawSurface();drawFoam()}
  if(grove?.bug)drawVisitor()
}
// Links can open a particular play area without adding anything to the album.
function openChapter(){
  if(visit.end)return
  const key=location.hash.slice(1)
  const farm=Object.hasOwn(fruitTitles,key)
  const forest=farm||key==='beetle'||key==='hands'
  const play=forest||Object.hasOwn(shoreTitles,key)?key:null
  const chapter=forest?1:play?4:{sun:1,throw:2,pair:3,pond:4}[key]
  if(panel.open)close()
  if(preview)stopDemo()
  if(Object.hasOwn(echoScenes,key)){
    reading=false;enter(echoScenes[key].page,false,key)
  }else if(Number.isInteger(chapter)){
    reading=false
    if(chapter===3)mode='pair'
    enter(chapter,false,play)
  }else enter(page,false)
}
function start(){
  resize()
  renderScene=renderer()
  for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
  window.addEventListener('resize',()=>{resize();updateSun();moveLily();dirty=true})
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault())
  canvas.addEventListener('webglcontextrestored',()=>{renderScene=renderer();dirty=true})
  if(visit.end)showDusk(true)
  else openChapter()
  window.addEventListener('hashchange',openChapter)
  requestAnimationFrame(step)
}
ready.then(start)
