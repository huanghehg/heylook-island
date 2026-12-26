// Each shortcut holds the same leaf as a separate fingertip. Capturing the
// original coordinates also lets the keyboard and a mouse play together.
const keysForLeaves={KeyA:0,KeyL:1}
const desktop=matchMedia('(any-pointer:fine)')
function showKeys(){
  const active=page===3&&given&&mode==='pair'&&!preview&&!reading
  $('keys').hidden=!active||(!desktop.matches&&!hands.has('KeyA')&&!hands.has('KeyL'))
  for(const [i,key] of [...$('keys').children].entries()){
    key.classList.toggle('pressed',held.has(i))
  }
}
document.addEventListener('keydown',e=>{
  const id=keysForLeaves[e.code]
  if(id===undefined||pauseTime()||e.altKey||e.metaKey||e.ctrlKey||e.repeat||e.isComposing)return
  if(grove?.palms&&!preview){
    e.preventDefault()
    down(e.code,...palmSpot(id))
    return
  }
  if((grove?.bug||pond.play==='float'&&items.length===2)&&!preview&&!reading){
    e.preventDefault()
    const p=items[id]
    down(e.code,p.x,p.y)
    return
  }
  if(page!==3||!given||reading||preview)return
  e.preventDefault()
  if(mode!=='pair'){
    if(hands.size||items.some(p=>p.flight))return
    handle('mode-pair')
  }
  const p=items[id]
  down(e.code,p.x,p.y)
})
document.addEventListener('keyup',e=>{
  const h=hands.get(e.code)
  if(h)up(e.code,h.x0,h.y0)
})
window.addEventListener('blur',()=>{if(hands.size)releaseHands()})

// The sun is an optional discovery on the woodland page. Keep the centre
// reachable below the header on narrow screens.
let backlit=false
function sunSpot(){
  return W/H<1.12?[.755,.39]:[.733,.31]
}
function sunDistance(x,y){
  const [sx,sy]=sunSpot()
  return Math.hypot((x-sx)*W,(y-sy)*H)/U
}
function updateSun(){
  const el=$('sun'),[x,y]=sunSpot()
  el.hidden=page!==1||!!echo||!!orchard||handPlay()||reading||!!preview
  el.style.left=x*100+'%';el.style.top=y*100+'%'
  el.innerHTML=icon('sun')+'<span>'+(backlit?'放下来':'照一照')+'</span>'
  el.setAttribute('aria-pressed',String(backlit))
  document.body.classList.toggle('lit',page===1&&backlit)
}
function lightLeaf(on){
  backlit=on
  if(on){
    record('sun')
    zoom=false
  }
  dirty=true;ui()
  narrate(on?'阳光穿过了叶子。':sentence(),0)
  tone(on?440:330)
}

// A fish is invited explicitly. Its nose follows a ripple, then the leaf.
// Angles and distances are calculated in screen units, not fractions of each axis.
let fish=null,pondAction=null
function pondResponse(type,args){
  if(preview||reading)return
  if(pond.play){
    args={...args,play:pond.play,dual:items.length===2}
    pond.played=true
    cue()
  }
  pondAction={type,args}
  record(type,args)
  // Repeated taps change the line without speaking over the family.
  if(type!=='fish'){
    $('line').textContent=type==='water'?'水波，一圈一圈。':descriptions[type]
    captionTime=0
  }
}
function inviteFish(x=.45,y=.55){
  const leaf=items[0]
  pond=newPond()
  fish={x:.94,y:.38,angle:2.77,size:.4,phase:0,speed:0,aim:null,nudged:false,rest:0,breaths:[]}
  if(reduced)placeFish(leaf.x,leaf.y)
  pondResponse('fish',{x,y,from:[leaf.x,leaf.y]})
  dirty=true;ui()
  narrate('小鱼游过来了。',0)
}
function placeFish(x,y){
  const side=x>.5?-1:1
  fish.x=clamp(x+side*.3*U/W,.15,.85)
  fish.y=clamp(y-.045,.3,.72)
  fish.angle=side===1?PI:0
}
function callFish(x,y){
  if(pond.hiding)hideFish(false)
  if(pond.gold){
    pond.meal=null
    restTogether()
    swimToFood(x>.5?fish:pond.gold,clamp(x,.1,.9),clamp(y,.35,.67))
    return
  }
  fish.path=null
  if(reduced)placeFish(x,y)
  fish.aim={x,y,until:clock+3.3}
  fish.nudged=false;fish.rest=0
  dirty=true
}
function swim(dt){
  const f=fish,p=items[0]
  if(!f||reduced)return
  if(f.aim&&clock>f.aim.until)f.aim=null
  const target=f.aim||p
  const dx=(target.x-f.x)*W/U,dy=(target.y-f.y)*H/U
  const distance=Math.hypot(dx,dy),bearing=Math.atan2(dy,dx)
  const turn=Math.atan2(Math.sin(bearing-f.angle),Math.cos(bearing-f.angle))
  const reach=f.size*.49+(f.aim?.012:.078)
  if(distance>reach+.105)f.nudged=false
  const resting=clock<f.rest
  if(!resting)f.angle+=clamp(turn,-2.1*dt,2.1*dt)
  const aimSpeed=resting?0:clamp((distance-reach)*2.7,-.08,.28)*Math.max(0,Math.cos(turn))
  f.speed=mix(f.speed,aimSpeed,1-Math.exp(-dt*5))
  const kick=clamp(1-(clock-(f.breathed??-1))/.6)
  f.phase+=dt*(2.9+Math.abs(f.speed)*18+kick*8)
  f.x=clamp(f.x+Math.cos(f.angle)*dt*f.speed*U/W,.09,.95)
  f.y=clamp(f.y+Math.sin(f.angle)*dt*f.speed*U/H,.16,.84)
  if(resting||distance>reach+.016||Math.abs(turn)>.3)return
  if(f.aim){
    ripple(target.x,target.y,.44)
    f.aim=null;f.rest=clock+.65
  }else if(!f.nudged&&!held.size){
    f.nudged=true;f.rest=clock+1.55
    ripple(f.x+.19*U/W*Math.cos(f.angle),f.y+.19*U/H*Math.sin(f.angle),.62)
    p.vx=.12*Math.cos(f.angle)*U/W
    p.vy=.12*Math.sin(f.angle)*U/H
  }
}

// Freeze the current drawing for someone beside the player. This canvas
// never leaves the page and is not stored with the event descriptions.
function keepMoment(){
  const photo=document.createElement('canvas')
  photo.setAttribute('role','img')
  photo.setAttribute('aria-label',echoScenes[echo?.play]?.title||fruitTitles[orchard?.play]||shoreTitles[pond.play]|| (handPlay()?'手心里的树叶':grove?.bug?'小瓢虫和两片树叶':pond.gold?'大鱼、小鱼和荷叶':fish?'小鱼和水上的树叶':page===4?'水上的树叶':given?'两片树叶':'阳光里的树叶'))
  const scale=Math.min(1,1280/canvas.width,1024/canvas.height)
  const width=photo.width=Math.round(canvas.width*scale)
  const height=photo.height=Math.round(canvas.height*scale)
  const bg=textures[echo?.bg||sceneBackground(orchard?.play,page)],ctx=photo.getContext('2d')
  const s=Math.max(width/bg.width,height/bg.height)
  ctx.drawImage(bg,(width-bg.width*s)/2,(height-bg.height*s)/2,bg.width*s,bg.height*s)
  if(echo){
    drawEcho(0)
    ctx.drawImage(canvas,0,0,width,height)
    ctx.drawImage($('surface'),0,0,width,height)
    return photo
  }
  if(orchard){
    drawOrchard()
    ctx.drawImage($('surface'),0,0,width,height)
    return photo
  }
  if(backlit){
    const glow=ctx.createRadialGradient(width*.73,height*.31,0,width*.73,height*.31,width*.45)
    glow.addColorStop(0,'#fff7c8');glow.addColorStop(1,'#ffd68c00')
    ctx.fillStyle=glow;ctx.fillRect(0,0,width,height)
  }
  const drawn=items.every(p=>lastLayers.includes(p))?lastLayers:items
  if(openPalm()){
    drawPalms()
    ctx.drawImage($('palms'),0,0,width,height)
  }
  renderScene(drawn,clock,rings,page===4)
  ctx.drawImage(canvas,0,0,width,height)
  if(fish||pond.play||grove?.bug){
    if(grove?.bug)drawVisitor()
    else drawSurface()
    if(!$('surface').hidden)ctx.drawImage($('surface'),0,0,width,height)
  }
  const foam=$('foam')
  if(!foam.hidden)ctx.drawImage(foam,parseFloat(foam.style.left)*width/W,parseFloat(foam.style.top)*height/H,
    parseFloat(foam.style.width)*width/W,parseFloat(foam.style.height)*height/H)
  return photo
}

// Test the moving body in fish coordinates. Leave some room for a fingertip
// around the thin, swaying tail.
function fishAt(x,y){
  return [fish,pond.gold].find(f=>f&&touchesFish(x,y,f))
}
function touchesFish(x,y,f){
  const dx=(x-f.x)*W,dy=(y-f.y)*H
  const c=Math.cos(f.angle),s=Math.sin(f.angle),length=f.size*U
  const along=(dx*c+dy*s)/length
  const u=clamp(.5-along)
  const tail=Math.sin(f.phase-5*u)*(.019+.178*u**3)*length*.5
  return Math.abs(along)<.5+12/length&&Math.abs(dy*c-dx*s-tail)<length*.133+15
}
function bubbles(f=fish){
  const p=items[0]
  if(f===fish&&pond.hiding){hideFish(false);return}
  const partner=f===fish?pond.gold:fish
  if(partner)partner.breaths=[]
  // Keep the first bubbles rising while another tap adds a new trail.
  if(reduced)f.breaths=[]
  if(!f.breaths.length||clock-f.breathed>.18){
    const x=f.x+Math.cos(f.angle)*.43*f.size*U/W
    const y=f.y+Math.sin(f.angle)*.43*f.size*U/H
    f.breaths.push({at:clock,x,y})
    f.breaths=f.breaths.slice(-3)
    f.breathed=clock
  }
  f.rest=clock+.72;f.speed=0;f.aim=null
  if(reduced)rings=[]
  dirty=true;tone(494)
  pondResponse(f===fish?'bubbles':'bigBubbles',{fish:true,gold:!!pond.gold,from:[p.x,p.y]})
}
function rockLeaf(){
  const p=items[0]
  p.rock=clock
  ripple(p.x,p.y,.68)
  if(fish)callFish(p.x,p.y)
  dirty=true;tone(330)
  pondResponse('rock',{fish:!!fish,from:[p.x,p.y]})
}
// A small transparent layer keeps the same highlights in both renderers.
function drawFoam(){
  const el=$('foam')
  const swimmer=pond.gold?.breaths.length?pond.gold:fish
  if(swimmer&&!reduced)swimmer.breaths=swimmer.breaths.filter(b=>clock-b.at<2.1)
  el.hidden=!swimmer?.breaths.length
  if(el.hidden)return
  const b=swimmer.breaths.at(-1),size=.46*U
  const left=b.x*W-size*.5,top=b.y*H-size*.84
  const px=Math.round(size*ratio)
  if(el.width!==px||el.height!==px)el.width=el.height=px
  el.style.cssText='left:'+left+'px;top:'+top+'px;width:'+size+'px;height:'+size+'px'
  const ctx=el.getContext('2d')
  ctx.setTransform(px/size,0,0,px/size,0,0)
  ctx.clearRect(0,0,size,size)
  for(const trail of swimmer.breaths)for(const [delay,dx,rise,r] of [[0,-.026,.235,.037],[.21,.062,.18,.027],[.43,.006,.14,.019]]){
    const t=reduced?.69:(clock-trail.at-delay)/1.62
    if(t<=0||t>=1)continue
    const x=trail.x*W-left+U*(dx*Math.sin(t*1.9)+.009*Math.sin(t*8))
    const y=trail.y*H-top-U*(.008+t*rise)
    const radius=r*U*(.36+.64*clamp(t*5))
    ctx.globalAlpha=clamp((1-t)*3.8)
    const shine=ctx.createRadialGradient(x,y,0,x,y,radius)
    shine.addColorStop(0,'#adf5fe12');shine.addColorStop(.66,'#c7f6ff33')
    shine.addColorStop(.86,'#72b3bd88');shine.addColorStop(.95,'#edfffddd');shine.addColorStop(1,'#3d727c77')
    ctx.beginPath();ctx.arc(x,y,radius,0,PI*2);ctx.fillStyle=shine;ctx.fill()
    ctx.strokeStyle='#f8ffffe8';ctx.lineCap='round';ctx.lineWidth=radius*.145
    ctx.beginPath();ctx.arc(x,y,radius*.72,3.6,4.61);ctx.stroke()
    ctx.strokeStyle='#fffbcebd';ctx.lineWidth=radius*.088
    ctx.beginPath();ctx.arc(x,y,radius*.8,.64,1.65);ctx.stroke()
  }
}
