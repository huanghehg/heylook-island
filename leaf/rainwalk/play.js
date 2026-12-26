// The rain walk shares navigation, parent guides, demonstrations and the
// active visit with the pond. Change pictures only on deliberate page turns.
const walkScenes={
  puddle:{page:4,title:'我踩到天了',bg:'path',line:'看，一片红枫叶。',short:'踩水花',demo:[.7]},
  hanky:{page:4,title:'手帕下面的小脚',bg:'ground',line:'叶子晃一晃。',short:'掀手帕',demo:[.6,1.75]},
  bridge:{page:4,title:'桥矮了半片叶子',bg:'oak',line:'帮帮我',short:'搭桥',demo:[.6]},
  traffic:{page:4,title:'红灯把爸爸也停住了',bg:'ground',line:'一起玩',short:'红绿灯',demo:[.72,3.85]},
  shadow:{page:4,title:'一块布，装不下一只鸭',bg:'sunset',line:'小鸭',short:'影子戏',demo:[.65,2.2]}
}
const walkOrder=Object.keys(walkScenes)
function walkLinks(){
  return '<div class="walkTitle">树叶怎么长脚了？</div><div class="walkLinks">'+
    walkOrder.map(k=>btn('echo-'+k,'<canvas width="240" height="144" aria-hidden="true"></canvas>'+walkScenes[k].short,'',echo?.play===k?'selected':'')).join('')+'</div>'
}
function walkThumbnails(){
  panel.querySelectorAll('.walkLinks canvas').forEach((thumb,i)=>{
    const c=thumb.getContext('2d')
    c.scale(.2,.2)
    paint(c,textures,i,[1,0,2,1,0][i])
  })
}
function walkUI(){
  const i=walkOrder.indexOf(echo.play)
  const next=walkScenes[walkOrder[i+1]]
  $('index').innerHTML=icon('book')+'<span>雨后篇</span>'
  $('dots').innerHTML=walkOrder.map((_,j)=>'<i class="'+(j===i?'current':'')+'"></i>').join('')
  $('dots').setAttribute('aria-label','雨后篇第 '+(i+1)+' 幕，共五幕')
  $('right').innerHTML=round('prev',i?'上一幕':'回到水边','back')+
    (next?btn('next',next.short,'next','bright reverse'):btn('next','合上书','end','bright'))
}
function walkTurn(delta){
  const next=walkOrder[walkOrder.indexOf(echo.play)+delta]
  if(next)return goEcho(next)
  if(delta===1)return finishVisit()
  jump(4)
}
function beginWalk(){
  const w=echo.walk={started:clock,scene:walkOrder.indexOf(echo.play)}
  if(echo.play==='puddle')Object.assign(w,{x:420,y:315})
  if(echo.play==='hanky')Object.assign(w,{open:0,tip:0})
  if(echo.play==='bridge')Object.assign(w,{height:0,lower:0})
  if(echo.play==='traffic')Object.assign(w,{bus:166,phase:'approach',cross:0,turn:0,red:false})
  if(echo.play==='shadow')Object.assign(w,{grow:0,mask:document.createElement('canvas')})
  dirty=true
}
// One transform for painting, dragging and the demonstration hand, also
// after rotating the tablet. Keep both rows of controls off the illustration.
function walkFrame(){
  const room=Math.max(1,H-2*clamp(H*.099,55,91))
  const width=Math.min(W,room*1.84)
  const height=Math.min(room,width*.68)
  return {x:(W-width)/2,y:(H-height)/2,sx:width/1200,sy:height/720}
}
function walkPoint(x,y){
  const f=walkFrame()
  return [(x*W-f.x)/f.sx,(y*H-f.y)/f.sy]
}
function walkTarget(){
  const w=echo.walk
  const [x,y]=[[437,330],w.open<.5?[909,126]:[717,401],[628,246],[946,180],[763-337*(w.grow||0),596]][w.scene]
  const f=walkFrame()
  return [(f.x+x*f.sx)/W,(f.y+y*f.sy)/H]
}
function walkDown(h){
  const [x,y]=walkPoint(h.x,h.y)
  if(x<0||x>1200||y<0||y>720)return false
  const w=echo.walk
  h.u=x;h.v=y
  if(echo.play==='hanky')h.from=w.open
  if(echo.play==='bridge'){
    h.block=x<360||x>856||y<311-116*w.height
    h.from=w.height
  }
  if(echo.play==='shadow')h.from=w.grow
  return true
}
function walkDrag(h){
  const [x,y]=walkPoint(h.x,h.y)
  if(echo.play==='hanky')return clamp(h.from+(h.u-x)/536+(h.v-y)/660)
  if(h.block)return clamp(h.from+(h.v-y)/320)
  if(echo.play==='shadow')return clamp(h.from+(h.u-x)/337+(y-h.v)/540)
}
function tapWalk(h){
  const w=echo.walk
  const {u,v}=h
  const drag=h.drag?walkDrag(h):undefined
  switch(echo.play){
    case 'puddle':
      w.x=clamp(u,85,836);w.y=clamp(v,141,457)
      w.splash=clock
      w.first??=clock
      break
    case 'hanky':
      if(drag!==undefined){
        w.open=drag
        if(drag<.25)w.tip=0
      }else if(w.open<.72){w.open=1}
      else if(u<461||v<198){w.open=0;w.tip=0}
      else if(!w.tip){w.open=1;w.tip=1}
      else w.hop=clock
      break
    case 'bridge':{
      if(h.block){
        w.height=drag===undefined?1:Number(drag>.42)
        w.lower=0
      }else{
        w.height=0;w.lower=1
      }
      w.swim=clock
      break
    }
    case 'traffic':
      if(w.phase==='approach')stopBus(w)
      else if(w.phase==='waiting'||w.phase==='parked'){
        w.red=false;w.phase='driving'
      }else if(w.phase==='driving'){
        w.red=true;w.phase='parked'
      }else return
      break
    case 'shadow':
      w.grow=drag??(w.grow<.5?1:0)
      break
  }
  echoRemember()
  if(!preview){
    $('line').textContent=echoLine()
    captionTime=0
  }
}
function stopBus(w){
  w.red=true;w.phase='crossing';w.stop=clock;w.brake=w.bus
}
// A red light never releases a moving bus into the crossing. Even with
// no input it stops. Extra taps while the duck is crossing are ignored.
function street(w,dt){
  if(w.phase==='approach'){
    w.bus=reduced?274:mix(166,274,easeEcho((clock-w.started)/3))
    if(!reduced&&w.bus===274)stopBus(w)
  }
  if(w.phase==='crossing'){
    const t=clock-w.stop
    w.bus=reduced?274:mix(w.brake,274,1-(1-clamp(t/.29))**2)
    w.cross=reduced?1:easeEcho((t-.31)/1.57)
    w.turn=reduced?1:easeEcho((t-1.88)/.75)
    if(w.turn===1)w.phase='waiting'
  }
  if(w.phase==='driving'){
    w.bus=reduced?1003:Math.min(1003,w.bus+dt*369)
    if(w.bus===1003)w.phase='arrived'
  }
  return !reduced&&['approach','crossing','driving'].includes(w.phase)
}
function walkPose(w,dt){
  const h=hands.values().next().value
  const drag=h?.drag?walkDrag(h):undefined
  const age=at=>at===undefined||reduced?10:clock-at
  const sine=t=>Math.sin(PI*clamp(t))
  let moving=false
  const pose=w.pose??={}
  function slide(key,target,seconds){
    const now=pose[key]??0
    const step=reduced||drag!==undefined?1:dt/seconds
    pose[key]=Math.abs(target-now)<=step?target:now+Math.sign(target-now)*step
    if(pose[key]!==target)moving=true
    return pose[key]
  }
  if(echo.play==='puddle'){
    const t=age(w.splash)
    const walk=w.first===undefined?0:easeEcho((age(w.first)-.86)/1.52)
    Object.assign(pose,{x:w.x,y:w.y,walk,wave:clamp(t/1.39),kick:68*sine(t/.49),bob:sine(t/.9)})
    if(reduced&&w.splash!==undefined)pose.wave=.72
    moving=t<1.4||age(w.first)<2.4
  }else if(echo.play==='hanky'){
    slide('open',drag??w.open,.54)
    slide('tip',w.tip,.48)
    pose.bounce=sine(age(w.hop)/.54)*42
    moving||=age(w.hop)<.55
  }else if(echo.play==='bridge'){
    const height=slide('height',drag??w.height,.92)
    pose.raise=clamp(height*2.1)
    pose.slot=easeEcho((height-.42)/.58)
    slide('lower',w.lower,.54)
    const clear=w.height?height>.85:pose.lower>.74&&height<.3
    slide('through',Number(clear),.92)
    pose.sail=21*sine((age(w.swim)-.4)/1.1)
    moving||=age(w.swim)<1.55
  }else if(echo.play==='traffic'){
    w.moving=street(w,dt)
    return w
  }else{
    slide('grow',drag??w.grow,.85)
    pose.mask=w.mask
  }
  w.moving=moving
  return pose
}
function drawWalk(c,dt){
  const w=echo.walk
  paintWalkFrame(c,w.scene,0,walkPose(w,dt))
}
function paintWalkFrame(c,scene,beat,pose){
  const f=walkFrame()
  c.save()
  c.translate(f.x,f.y);c.scale(f.sx,f.sy)
  c.beginPath();c.roundRect(0,0,1200,720,19);c.clip()
  paint(c,textures,scene,beat,pose)
  c.restore()
}
// Keep the final spread still on reload. The usual parent gate reopens it.
function walkEnding(c,time){
  const w=echo?.walk
  const pose={grow:w?.pose?.grow||0,mask:w?.mask,exit:easeEcho((time-.2)/3.6),book:easeEcho((time-3.75)/1.9)}
  c.fillStyle='#242126'
  c.fillRect(0,0,W,H)
  paintWalkFrame(c,4,pose.exit===1?2:0,pose)
}
// These cards invite a person to respond. Neither changes the toy traffic.
function trafficSign(key){
  const stop=key==='stop'
  return '<span class="pondSymbol trafficSign '+key+'" role="img" aria-label="'+(stop?'停':'走')+'">'+icon(stop?'hand':'next')+'</span>'
}
function trafficCards(){
  return btn('signal-stop',trafficSign('stop')+'停','','','aria-label="停"')+
    btn('signal-go',trafficSign('go')+'走','','','aria-label="走"')
}
