// A detour from the woods and pond. The book remembers one illustration.
// A side trip or demonstration borrows the stage, then returns it intact.
let echo=null
const echoScenes={
  ...walkScenes,
  peek:{page:1,title:'指缝里的小尖尖',bg:'path',line:'这一片，给你。',side:'clip'},
  slide:{page:1,title:'水珠滑梯',bg:'oak',line:'水珠滚起来了。',side:'blocks'},
  echo:{page:4,title:'谁把叶子推回来了？',bg:'water',line:'小小的树叶，漂呀漂。'},
  memory:{page:4,title:'没有字的小书',bg:'oak',line:'我把树叶收进书里。',back:'echo'},
  clip:{page:1,title:'晒叶子的木夹子',bg:'path',line:'叶子晃一晃。',back:'peek'},
  blocks:{page:1,title:'积木小水路',bg:'cloth',line:'水珠滚起来了。',back:'slide'},
  dock:{page:4,title:'我来开小码头',bg:'water',line:'水波，一圈一圈。',back:'echo'},
  dance:{page:4,title:'小鸭学我跳舞',bg:'water',line:'一只小鸭游过来了。',back:'echo'}
}
function echoGuide(){
  if(echo.play!=='echo')return echo.play
  if(['tail','half','swim'].includes(echo.stage))return 'tail'
  return items.length===2?'gift':'echo'
}
function echoLine(){
  if(echo.play==='hanky'&&echo.walk.tip)return '小鸭出来啦。'
  const key=echoGuide()
  return key==='gift'?'你一片，我一片。':key==='tail'&&echo.stage!=='tail'?'小鱼出来啦。':echoScenes[echo.play].line
}
function echoWords(){
  if(echo.walk){
    if(echo.play==='puddle')return ['water','waves','more']
    if(echo.play==='traffic')return ['duck']
    return ['duck','help','more']
  }
  if(echo.play==='dance')return ['duck','waves','more']
  if(echo.play==='slide'||echo.play==='blocks')return ['drop','help','more']
  if(echo.play==='dock')return ['waves','more','help']
  if(echo.play==='echo')return ['waves',...(echo.seen?['fish']:[]),'give','mine','more']
  return ['give','mine','more','help']
}
function echoLinks(){
  return '<div class="echoLinks">'+btn('echo-peek','从手心开始','hand')+
    btn('echo-echo','谁把叶子推回来了？','waves','green')+
    btn('echo-memory','无字小书','book')+'</div>'
}
function echoUI(){
  const {play,stage}=echo,s=echoScenes[play]
  document.body.dataset.play=play
  $('heading').textContent=s.title
  canvas.setAttribute('aria-label',s.title+'，轻点试试')
  $('tools').innerHTML=''
  $('dots').innerHTML=''
  $('dots').removeAttribute('aria-label')
  if(preview)return
  if(echo.walk)return walkUI()
  $('index').innerHTML=icon('book')+'<span>树叶的故事</span>'
  const side=play==='echo'?(items.length>1?'dance':'dock'):s.side
  if(side)$('tools').innerHTML=btn('echo-'+side,echoScenes[side].title,side)
  if(play==='peek')$('tools').innerHTML+=btn('echo-echo','去池塘','waves')
  if(play==='echo'&&stage!=='still')$('tools').innerHTML+=btn('echo-echo','再推一次','rotate')
  const next={peek:['水珠滑梯','drop'],slide:['去池塘','waves'],echo:['无字小书','book'],
    memory:echo.open?['合上书','book']:['打开书','book']}[play]||['回去玩','back']
  $('right').innerHTML=round('prev',play==='peek'?'回林间':'返回','back')+btn('next',...next,'bright')
  if(s.back&&play!=='memory')$('right').innerHTML=btn('prev','回去玩','back','bright')
}
function echoSnapshot(){
  return {echo,items,fish,rings,clock,entered,recentPlay,textUntil,captionTime,line:$('line').innerHTML}
}
function restoreEcho(state){
  // Times on the held page (including a return wave) are relative to its own clock.
  echo=state.echo;items=state.items;fish=state.fish;rings=state.rings
  clock=state.clock;entered=state.entered;recentPlay=state.recentPlay
  textUntil=textMode==='auto'?state.textUntil:0
  hands.clear();after=[];guide=null;$('guide').hidden=true
  $('backdrop').style.backgroundImage='url("'+assets[echo.bg]+'")'
  dirty=true;ui()
  $('line').innerHTML=state.line;captionTime=state.captionTime
}
function goEcho(play){
  const s=echoScenes[play]
  if(!s||preview)return
  releaseHands()
  const parent=echo&&s.back===echo.play?echoSnapshot():null
  jump(s.page,play,false,{parent,from:echo?.play,fruit:orchard?.fruit??echo?.fruit})
}
function echoBack(){
  if(echo.walk)return walkTurn(-1)
  const {play,parent}=echo
  if(parent){stopReading();restoreEcho(parent);return}
  if(play==='peek')return jump(1)
  goEcho(echoScenes[play].back|| (play==='echo'?'slide':'peek'))
}
function echoNext(){
  if(echo.walk)return walkTurn(1)
  if(echo.play==='memory')return turnMemory()
  if(echoScenes[echo.play].back)return echoBack()
  goEcho({peek:'slide',slide:'echo',echo:'memory'}[echo.play])
}
function initEcho(play,carry={}){
  echo={play,bg:echoScenes[play].bg,at:clock,parent:carry.parent,fruit:carry.fruit??0}
  items=[];fish=null;rings=[]
  if(Object.hasOwn(walkScenes,play))beginWalk()
  if(play==='echo')startEchoPond(carry.from)
  if(play==='slide'||play==='blocks')Object.assign(echo,{drop:'apple',route:0})
  if(play==='peek')Object.assign(echo,{palm:false,closed:false,fold:0})
  if(play==='clip')Object.assign(echo,{pinned:1,opened:false,fall:0})
  if(play==='dock')Object.assign(echo,{go:false,phase:0,flag:0})
  if(play==='dance')Object.assign(echo,{beats:[],bird:{...newBird(0),x:.5,y:.61}})
  if(play==='memory')echo.picture=book.echo||{kind,action:'leaf'}
}
function echoRemember(action,id=0){
  dirty=true
  if(preview)return
  const first=!echo.touched
  if(first){showText(false);echo.touched=true}
  if(action){
    const prior=book.echo,seen=!!echo.seen
    if(!prior||prior.kind!==kind||prior.action!==action||prior.seen!==seen||prior.id!==id){
      book.echo={action,kind,id,seen}
      save();return
    }
  }
  if(first)save()
}
function repeatEcho(){
  if(echo.walk){releaseHands();beginWalk();ui();return}
  if(echo.play==='memory'){if(!echo.open)turnMemory();else replayMemory();return}
  if(echo.play==='echo')return goEcho('echo')
  echoTap(...echoTarget())
}
function echoDown(id,x,y){
  const h={x0:x,y0:y,x,y,at:clock}
  if(echo.walk&&(hands.size||!walkDown(h)))return
  if(echo.play==='echo'){
    h.stage=echo.stage
    h.p=hit(x,y)
    if(h.p){
      if([...hands.values()].some(g=>g.p===h.p))return
      h.ox=h.p.x-x;h.oy=h.p.y-y
      if(h.stage==='pair')h.before={x:h.p.x,y:h.p.y,drift:h.p.drift,wings:echo.wings}
    }else if(fish)h.tail=touchesFish(x,y,fish)
  }
  if(echo.play==='slide'&&!catchHand()&&x>.523&&y<.612&&nearEcho(x,y,...catchSpot(),.153))h.catch=true
  if(echo.play==='clip'&&nearEcho(x,y,.5,.323,.124))h.peg=true
  if(echo.play==='peek')h.leaf=nearEcho(x,y,...peekSpot(),.19)
  hands.set(id,h);dirty=true
}
function echoMove(h,x,y){
  h.x=x;h.y=y
  if(Math.hypot((x-h.x0)*W,(y-h.y0)*H)>9)h.drag=true
  if(!h.drag)return
  if(echo.play==='echo'&&!h.p&&clock-(h.ripple??0)>.10){ripple(x,y,.58);h.ripple=clock}
  dirty=true
}
function echoUp(id,h,x,y,cancel){
  if(!cancel)echoMove(h,x,y)
  hands.delete(id);dirty=true
  if(cancel||pauseTime()){
    if(h.before&&h.drag){
      const {x,y,drift,wings}=h.before
      Object.assign(h.p,{x,y,drift});echo.wings=wings
    }
    if(h.catch&&echo.drop==='caught'&&!catchHand())setDrop('fall')
    return
  }
  if(echo.walk)return tapWalk(h)
  switch(echo.play){
    case 'echo':touchEchoPond(h,x,y);break
    case 'memory':if(!echo.open)turnMemory();else replayMemory();break
    case 'peek':touchPeek(h,x,y);break
    case 'slide':case 'blocks':touchSlide(h,x,y);break
    case 'clip':touchClip(h,x,y);break
    case 'dock':case 'dance':touchBay(x,y);break
  }
}
function echoTap(x,y){
  echoDown(-1,x,y)
  const h=hands.get(-1)
  if(h)echoUp(-1,h,x,y,false)
}
function echoTarget(){
  if(echo.walk)return walkTarget()
  switch(echo.play){
    case 'peek':return peekSpot()
    case 'slide':return echo.drop==='pool'?[.2,.395]:[.413,.483]
    case 'blocks':return echo.route?[.25,.42]:[.735,.374]
    case 'clip':return echo.opened?[.305,.651]:[.5,.323]
    case 'dock':return [.763,.458]
    case 'dance':return [echo.bird.face<0?.68:.32,.56]
    case 'memory':return [.58,.49]
    case 'echo':
      if(echo.stage==='offer')return [fish.x,fish.y]
      if(echo.stage==='tail')return [fish.x+.113*U/W,fish.y]
      return [items[0].x,items[0].y]
  }
}
function echoDemo(){
  releaseHands()
  preview=echoSnapshot()
  const {play,fruit}=echo
  initEcho(play,{fruit})
  ui()
  const beats=walkScenes[play]?.demo||{peek:[.6,1.6,2.8],slide:[1.25,2.75],echo:[.55,4.23,5.45,7.9],
    memory:[.65,1.98],clip:[1.17,2.37,3.43],blocks:[1.04,1.95],dock:[.65,3.18],dance:[.65,1.13,1.66,2.02]}[play]
  for(const t of beats){
    schedule(t-.38,()=>{
      const [x,y]=echoTarget()
      $('guide').innerHTML=icon('hand')
      $('guide').style.left=x*100+'%';$('guide').style.top=y*100+'%';$('guide').hidden=false
    })
    schedule(t,()=>{echoTap(...echoTarget());$('guide').hidden=true})
  }
  schedule(beats.at(-1)+2.3,stopDemo)
  dirty=true
}
function nearEcho(x,y,u,v,size){
  return Math.hypot((x-u)*W,(y-v)*H)<Math.max(32,size*U)
}
function easeEcho(t){t=clamp(t);return t*t*(3-2*t)}
function echoArt(c,art,x,y,w,angle=0,sy=1,shadow=0){
  const im=textures[art],d=w*U,h=d*im.height/im.width
  c.save();c.translate(x*W,y*H);c.rotate(angle);c.scale(1,sy)
  if(shadow){c.shadowColor='#251b1394';c.shadowBlur=shadow*U*ratio;c.shadowOffsetY=shadow*U*ratio*.86}
  c.drawImage(im,-d/2,-h/2,d,h)
  c.restore()
}
function drawEcho(dt){
  const c=clearSurface()
  if(echo.bg==='water'){
    if(!reduced)rings=rings.filter(r=>(r[2]+=dt)<2)
    if(echo.play==='echo')moveEchoPond(dt)
    const shadows=items.map(p=>({...p,shadow:true,opacity:p.opacity*.62,y:p.y+.018*U/H,size:p.size*1.14}))
    renderScene([...shadows,...items],clock,echoRipples(),true)
    echoShore(c)
    if(echo.play==='echo')paintEchoPond(c)
    else paintBay(c,dt)
  }else{
    if(!echo.cleared){renderScene([],0,[],false);echo.cleared=true}
    if(echo.walk)return drawWalk(c,dt)
    if(echo.play==='memory')paintMemory(c)
    if(echo.play==='peek')paintPeek(c,dt)
    if(echo.play==='slide'||echo.play==='blocks')paintSlide(c)
    if(echo.play==='clip')paintClip(c)
  }
}
