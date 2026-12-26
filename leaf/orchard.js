// The orchard is an optional walk from the woodland page. Keep a compact
// description of the fruit before each action, never a recording of touches.
let orchard=null
const fruitTitles={orchard:'树上的苹果',wash:'洗苹果',picnic:'你一半，我一半'}
const fruitLines={
  appleTree:'树上有个红苹果。',manyApples:'一枝上有三个苹果。',againApple:'再摘一个。',
  pickApple:'摘下来啦。',pickRed:'我摘了一个红苹果。',pickGreen:'我摘了一个青苹果。',pickSmall:'小小的红苹果。',basket:'篮子接住了。',
  washApple:'来，洗苹果。',tapOn:'水流出来了。',tapOff:'水停了。',splash:'水花跳起来了。',
  scrub:'轻轻搓一搓。',rinse:'苹果洗干净了。',washPair:'一起洗苹果。',swapApple:'换一个苹果。',
  picnic:'我们来分苹果。',splitApple:'苹果分成两半。',offer:'这一半，给你。',take:'这一半，给我。',
  shareApple:'你一半，我一半。',samePlate:'都放在一起。'
}
function newOrchard(play,s={}){
  return {play,many:!!s.many,reverse:!!s.reverse,bag:[...(s.bag||[])],fruit:s.fruit??0,
    washed:[...(s.washed||[])],open:play==='wash'&&!!s.open,split:play==='picnic'&&!!s.split,
    sides:play==='picnic'&&s.sides?[...s.sides]:[-1,-1],basketX:s.basketX??.272,
    last:null,falls:[],moves:[],burst:-5,washedAt:-5,splitAt:-5}
}
function fruitState(){
  const {many,reverse,bag,fruit,washed,open,split,sides,basketX}=orchard
  return {many,reverse,bag:[...bag],fruit,washed:[...washed],open,split,sides:[...sides],basketX}
}
function fruitSentence(){
  if(orchard.play==='wash')return fruitLines.washApple
  if(orchard.play==='picnic')return fruitLines.picnic
  if(orchard.bag.length)return orchard.bag.length===fruitCount()?fruitLines.basket:fruitLines.againApple
  return orchard.many?fruitLines.manyApples:fruitLines.appleTree
}
function fruitArt(id,cut=false){
  return (id===1?'granny':'ruby')+(cut?'Cut':'')
}
function fruitCount(){return orchard.many?3:1}
function treeSpot(id){
  if(!orchard.many)return [.631,.431,.287]
  const i=orchard.reverse?2-id:id
  return [(.615+(i-1)*.221),[.419,.419,.367][i],[.217,.213,.162][id]]
}
function basketSpot(){
  return [orchard.basketX,H<540&&W>H?.557:.604,H<540&&W>H?.405:.437]
}
function fruitInBasket(id){
  const [x,y,w]=basketSpot(),i=orchard.bag.indexOf(id)
  const offset=orchard.many?[-.113,.103,-.01][i]:0
  return [x+offset*U/W,y-(i===2?.095:.011)*U/H,id===2?.137:orchard.many?.185:w*.49]
}
function plateSpot(side){
  return [side?.779:.221,W/H<1.08?.615:.56,.352]
}
function halfSpot(id,sides=orchard.sides){
  const side=sides[id],scale=orchard.fruit===2?.81:1
  if(side<0)return [.5+(id?1:-1)*.114*U/W,W/H<1.08?.406:.516,.196*scale]
  const [x,y]=plateSpot(side)
  const together=sides[1-id]===side
  return [x+(together?(id?1:-1)*.072*U/W:0),y,(together?.139:.209)*scale]
}
function appleSpot(){
  if(orchard.play==='wash'){
    const size=orchard.fruit===2?.26:.328
    return [.50,.577-size*.319*U/H,size]
  }
  return [.5,W/H<1.08?.408:.516,orchard.fruit===2?.19:.253]
}
function nearFruit(x,y,[a,b,w],r=.51){
  return Math.hypot((x-a)*W,(y-b)*H)<Math.max(32,w*U*r)
}
function orchardLink(){
  return btn('path-orchard','<img src="'+assets.ruby+'" alt="">去果园','','bright orchardLink')
}
function orchardTools(){
  const go=(name,label,symbol,style='')=>btn('path-'+name,label,symbol,style)
  const back=go('orchard','回果园','back')
  if(orchard.play==='orchard'){
    const full=orchard.bag.length===fruitCount()
    return go('wood','回林间','back')+btn('crop',orchard.many?'只摘一个':'多摘几个','leaf')+
      (full?btn('repick','再摘一次','rotate'):'')+go('wash','去洗洗','drop','bright')
  }
  if(orchard.play==='wash')return back+btn('tap',orchard.open?'关水':'开水','drop',orchard.open?'bright':'')+
    (orchard.bag.length>1?btn('swapApple','换一个','swap'):'')+btn('echo-slide','水珠滑梯','drop')+go('picnic','分苹果','family','bright')
  return go('wash','去洗洗','drop')+btn('resplit','再分一次','rotate')+go('orchard','回果园','leaf','bright')
}
function fruitCue(c){
  const o=orchard
  c.hidden=!!(preview||hands.size)
  if(c.hidden)return
  let x=.5,y=.68,label=''
  if(o.play==='orchard'){
    if(!o.bag.length){
      x=o.many?.645:.652;y=o.many?.596:.625;label=o.many?'选一个苹果':'点苹果'
    }else if(!o.falls.length&&o.bag.length===fruitCount()){
      x=o.basketX>.5?.29:.675;y=.55;label='点篮子，去洗洗'
    }
  }else if(o.play==='wash'){
    if(!o.washed.includes(o.fruit)){x=W/H<1.08?.5:.76;y=W/H<1.08?.712:.456;label='碰一碰苹果'}
  }else if(!o.split){y=W/H<1.08?.52:.692;label='点苹果，分两半'}
  else if(o.sides.includes(-1)){y=.704;label='点盘子，放进去'}
  c.hidden=!label
  c.innerHTML=icon('hand')+'<span>'+label+'</span>'
  c.style.left=x*100+'%';c.style.top=y*100+'%'
}
function fruitEvent(type,action,before){
  dirty=true
  if(preview)return
  const args={play:orchard.play,before,action,fruit:orchard.fruit}
  record(type,args)
  orchard.last={type,args}
  $('line').textContent=fruitLines[type];captionTime=0
  if(clock-(orchard.lastVoice??-4)>2.4){
    readAloud(fruitLines[type])
    orchard.lastVoice=clock
  }
  cue()
}
function refreshFruit(){
  if(!preview)$('tools').innerHTML=orchardTools()
  dirty=true;cue()
}
function freshBranch(many){
  const reverse=many&&orchard.many&&!orchard.reverse
  releaseHands()
  orchard=newOrchard('orchard',{many,reverse})
  recentPlay=null
  ui();dirty=true
  narrate(fruitSentence(),0)
}
function orchardTouchAt(x,y){
  const o=orchard
  if(o.play==='orchard'){
    for(let id=0;id<fruitCount();id++){
      if(!o.bag.includes(id)&&nearFruit(x,y,treeSpot(id),.6))return {part:'fruit',id}
    }
    const [bx,by,w]=basketSpot()
    if(Math.abs(x-bx)*W<w*U*.54&&Math.abs(y-by-.052*U/H)*H<.146*U)return {part:'basket'}
    if(o.bag.length===fruitCount()&&x>.25&&y<.54)return {part:'branch'}
  }else if(o.play==='wash'){
    if(nearFruit(x,y,appleSpot(),.6))return {part:'wash'}
    if(x>.42&&x<.92&&y<.292)return {part:'tap'}
    if(y>=.292&&y<.72)return {part:'splash'}
  }else{
    if(!o.split)return nearFruit(x,y,appleSpot(),.68)?{part:'split'}:null
    for(const id of [0,1])if(nearFruit(x,y,halfSpot(id)))return {part:'half',id}
    for(const side of [0,1])if(nearFruit(x,y,plateSpot(side),.58))return {part:'plate',side}
  }
}
function partnerHand(part,id){
  return [...hands.values()].find(h=>h.part===part&&h.id===id)
}
function fruitDown(pointer,x,y){
  const h=orchardTouchAt(x,y)
  if(!h||partnerHand(h.part,h.id))return
  Object.assign(h,{x,y,x0:x,y0:y,start:clock})
  hands.set(pointer,h)
  if(h.part==='basket')h.origin=orchard.basketX
  if(h.part==='tap')h.open=orchard.open
  cue();dirty=true
}
function fruitMove(h,x,y){
  if(Math.hypot((x-h.x0)*W,(y-h.y0)*H)>8)h.drag=true
  if(!h.drag)return
  if(h.part==='basket'){
    const inset=.244*U/W
    orchard.basketX=clamp(h.origin+x-h.x0,inset,1-inset)
  }
  if(h.part==='wash'){
    h.travel=(h.travel||0)+Math.hypot((x-h.x)*W,(y-h.y)*H)/U
    if(!reduced&&h.travel>.025)orchard.burst=clock
  }
  h.x=clamp(x,.065,.935);h.y=clamp(y,.204,.706)
  dirty=true
}
function fruitUp(h,x,y){
  const o=orchard
  switch(h.part){
    case 'basket':
      if(!h.drag&&!h.used&&clock-h.start<.48&&o.bag.length&&!hands.size)handle('path-wash')
      break
    case 'branch':
      if(!h.drag&&o.bag.length===fruitCount())freshBranch(o.many)
      break
    case 'fruit':{
      const grip=partnerHand('basket')
      if(grip)grip.used=true
      fruitAction({op:'pick',id:h.id,shared:!!grip},h.drag?[h.x,h.y]:null)
      break
    }
    case 'tap':
      if(!h.used)fruitAction({op:'tap',on:!h.open})
      break
    case 'wash':{
      const grip=partnerHand('tap')
      if(grip)grip.used=true
      fruitAction({op:'wash',shared:!!grip,rub:h.travel>.085})
      break
    }
    case 'splash':fruitAction({op:'splash',x:clamp(x,.28,.72),y:clamp(y,.55,.64)});break
    case 'split':fruitAction({op:'split'});break
    case 'plate':{
      let id=o.sides.indexOf(-1)
      if(id<0)id=o.sides.findIndex(v=>v!==h.side)
      if(id>=0)fruitAction({op:'place',id,side:h.side})
      break
    }
    case 'half':{
      const side=h.drag?Number(x>=.5):o.sides[h.id]<0?h.id:1-o.sides[h.id]
      fruitAction({op:'place',id:h.id,side},h.drag?[h.x,h.y]:null)
      break
    }
  }
}
function fruitAction(a,from){
  const o=orchard,before=fruitState()
  let type
  switch(a.op){
    case 'pick':{
      if(o.bag.includes(a.id))return
      o.fruit=a.id;o.bag.push(a.id)
      if(!reduced)o.falls.push({at:clock,id:a.id,from:from||treeSpot(a.id),drag:!!from})
      type=a.shared?'basket':o.many?['pickRed','pickGreen','pickSmall'][a.id]:'pickApple'
      refreshFruit()
      break
    }
    case 'tap':
      o.open=a.on
      o.burst=-5
      type=a.on?'tapOn':'tapOff'
      refreshFruit()
      break
    case 'splash':
      o.splash=[a.x,a.y];o.burst=clock
      type='splash';tone(330);break
    case 'wash':
      o.washedAt=clock;o.burst=clock;o.splash=null
      if(!o.washed.includes(o.fruit))o.washed.push(o.fruit)
      type=a.shared?'washPair':a.rub?'scrub':'rinse'
      tone(294);break
    case 'swap':
      o.fruit=o.bag[(o.bag.indexOf(o.fruit)+1)%o.bag.length]
      o.washedAt=-5;o.burst=-5
      type='swapApple';break
    case 'split':
      o.split=true;o.splitAt=clock;o.sides=[-1,-1];o.moves=[]
      type='splitApple';tone(349);break
    case 'place':{
      const start=from||halfSpot(a.id)
      o.sides[a.id]=a.side
      if(!reduced)o.moves[a.id]={at:clock,from:start}
      type=o.sides.includes(-1)?a.side?'offer':'take':o.sides[0]===o.sides[1]?'samePlate':'shareApple'
      tone(a.side?392:330);break
    }
  }
  fruitEvent(type,a,before)
}
function fruitExample(){
  const o=orchard,before=fruitState()
  let action,type
  if(o.play==='orchard'){
    if(before.bag.length===fruitCount())before.bag=[]
    const id=[0,1,2].find(i=>!before.bag.includes(i))
    type='pickApple';action={op:'pick',id}
  }else if(o.play==='wash'){
    type='rinse';action={op:'wash'}
  }else if(!o.split){
    type='splitApple';action={op:'split'}
  }else{
    if(!before.sides.includes(-1))before.sides=[-1,-1]
    const id=before.sides.indexOf(-1),side=Number(before.sides[1-id]!==1)
    type=before.sides[1-id]<0?'offer':'shareApple'
    action={op:'place',id,side}
  }
  return {page,kind,type,args:{play:o.play,before,action,fruit:o.fruit}}
}
function fruitTarget(a){
  if(a.op==='pick')return treeSpot(a.id)
  if(a.op==='place')return plateSpot(a.side)
  if(a.op==='tap')return [.668,.204]
  if(a.op==='splash')return [a.x,a.y]
  return appleSpot()
}
function repeatFruit(){
  releaseHands()
  const {play,before,action}=(orchard.last||fruitExample()).args
  orchard=newOrchard(play,before)
  refreshFruit()
  fruitAction(action)
}
function fruitGuide(type){
  if(type==='word')return 'fruitWords'
  if(orchard.play==='orchard'){
    if(type==='basket')return 'basket'
    return orchard.many?'chooseFruit':'pickApple'
  }
  if(orchard.play==='wash'){
    if(type==='washPair')return type
    return ['tapOn','tapOff','splash'].includes(type)?'tapOn':'rinse'
  }
  if(type==='samePlate')return type
  return ['offer','take','shareApple'].includes(type)?'offer':'splitApple'
}
