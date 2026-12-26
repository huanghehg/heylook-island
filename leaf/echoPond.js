// Keep the far ripple separate from the six most recent fingertip waves.
// The outward and return trips share one start time, even during rapid taps.
function startEchoPond(from){
  items=[{...newLeaf(0),x:.36,y:.585,size:.386,pitch:.51,turn:-.36}]
  echo.stage='still'
  if(from==='slide')ripple(.36,.585)
}
function echoStage(stage){
  echo.stage=stage;echo.at=clock;dirty=true
}
function echoRipples(){
  const age=clock-echo.answer
  return age<2?[...rings.slice(-5),[.708,.354,reduced?.65:age,1.27]]:rings
}
function echoShore(c){
  const t=reduced?0:Math.sin(clock*.83)
  echoArt(c,'lily',.96,.174,.46,.37+t*.014,.71,.012)
  echoArt(c,'lily',.812,.137,.28,-.39,.67,.009)
  echoArt(c,'reeds',.019,.831,.43,-.13+t*.019)
}
function glint(c,x,y,r){
  c.save();c.translate(x*W,y*H)
  const g=shades(c.createRadialGradient(0,0,0,0,0,r),[
    [0,'#e2ffff0f'],[.62,'#d1fffa28'],[.82,'#5895a077'],[.954,'#e4ffffe8'],[1,'#225659aa']])
  fruitOval(c,0,0,r,r,g)
  c.lineCap='round';c.beginPath();c.arc(0,0,.71*r,3.63,4.58)
  c.strokeStyle='#fffce6';c.lineWidth=r*.15;c.stroke()
  fruitOval(c,r*.34,r*.59,.23*r,.083*r,'#fffcd4b3')
  c.restore()
}
function paintEchoPond(c){
  if(echo.stage==='out'){
    const f=clamp((clock-echo.at-1.12)/.42)*clamp((2.16-clock+echo.at)/.43)
    if(f>0)glint(c,.708,.354,U*.041*f)
  }
  if(echo.stage==='tail'||echo.stage==='half'){
    const pulse=reduced?0:Math.sin(clock*2.4)
    glint(c,fish.x+.142*U/W,fish.y-(.092+.008*pulse)*U/H,U*.019)
    glint(c,fish.x+.181*U/W,fish.y-.14*U/H,U*.010)
  }
  if(echo.wings){
    const a=items[0],b=items[1]
    const x=(a.x+b.x)*W/2,y=(a.y+b.y)*H/2
    fruitOval(c,x,y+.019*U,U*.009,U*.063,'#764728')
    c.strokeStyle='#66431d';c.lineWidth=.003*U
    for(const i of [-1,1]){
      c.beginPath();c.moveTo(x,y-.023*U)
      c.quadraticCurveTo(x+i*.009*U,y-.093*U,x+i*.039*U,y-.085*U);c.stroke()
    }
  }
}
function hiddenKoi(){
  const p=items[0]
  echoStage('tail')
  fish={x:p.x+.084*U/W,y:p.y-.02*U/H,angle:PI-.14,size:.348,phase:1,breaths:[]}
  ui()
}
function showKoi(){
  echoStage('swim')
  const p=items[0]
  echo.seen=true
  glide(fish,p.x+.172*U/W,p.y+.037*U/H,PI-.09,.72)
  ripple(p.x,p.y,.71)
  echoRemember('fish')
  tone(370)
}
function prepareGift(){
  echoStage('offer')
  const p={...newLeaf(1),x:.61,y:.378,size:.25,pitch:.61,turn:-.94}
  items.push(p)
  glide(fish,p.x+.204*U/W,p.y+.054*U/H,PI+.18,.88)
  ui()
}
function giveEchoLeaf(){
  echoStage('giving')
  ripple(items[1].x,items[1].y)
  echoRemember('pair')
  tone(330)
}
function driftEcho(p,x,y,span=1.2){
  p.drift={at:clock,x:p.x,y:p.y,turn:p.turn,toX:x,toY:y,span}
}
function echoPair(h,x,y){
  const p=h.p,otherLeaf=p&&items[1-p.id]
  if(p&&h.drag){
    p.drift=null
    p.x=clamp(x+h.ox,.135,.865);p.y=clamp(y+h.oy,.29,.68)
    if(nearEcho(p.x,p.y,otherLeaf.x,otherLeaf.y,.203)){
      echo.wings=true
      const u=clamp((p.x+otherLeaf.x)/2,.257,.743),v=clamp((p.y+otherLeaf.y)/2,.367,.596)
      for(const l of items){
        l.drift=null;l.x=u+(l.id?1:-1)*.093*U/W;l.y=v
      }
      echoRemember('wings')
    }else{
      echo.wings=false
      echoRemember('pair')
    }
  }else if(echo.wings){
    echo.wings=false
    for(const l of items)driftEcho(l,l.id?.654:.323,.589,.86)
    echoRemember('pair')
  }else if(p){
    const far=p.y>.49
    const ox=p.id?.656:.323
    driftEcho(p,far?(p.id?.59:.367):ox,far?.354:.6)
    if(!fish.path){
      const dx=p.id?-.186:.186
      glide(fish,p.drift.toX+dx*U/W,p.drift.toY-.067,p.id?0:PI,1.38)
    }
    echoRemember(far?'send':'pair',p.id)
  }else if(h.tail){
    const left=fish.x>.5
    glide(fish,left?.27:.727,.465,left?PI:0,1.76)
    echoRemember('swim')
  }else{
    const [a,b]=items
    if(nearEcho(x,y,(a.x+b.x)/2,(a.y+b.y)/2,.192)){
      for(const l of items)if(!l.drift)l.drift={at:clock,x:l.x,y:l.y,turn:l.turn,toX:l.x,toY:l.y,
        span:1.47,nudge:((a.x+b.x)/2-l.x)*.58}
      echoRemember('pair')
    }else echoRemember('wave')
  }
}
function touchEchoPond(h,x,y){
  const p=items[0],s=echo.stage
  ripple(x,y,.76)
  tone(294)
  if(h.stage!==s)return
  if(s==='still'){
    if(h.p||nearEcho(x,y,p.x,p.y,.336)){
      echoStage('out')
      echoRemember('return')
      ui()
    }else echoRemember('wave')
  }else if(s==='tail'||s==='half'){
    if(h.p||h.tail||nearEcho(x,y,fish.x+.118*U/W,fish.y,.095)){
      if(h.drag&&h.tail&&!h.p){echo.wiggle=clock;return}
      if(s==='half'||h.drag&&Math.hypot((x-h.x0)*W,(y-h.y0)*H)>.151*U)showKoi()
      else{
        echoStage('half')
        glide(fish,p.x+.122*U/W,p.y-.045*U/H,PI-.19,.69)
        echoRemember('tip')
      }
    }else echoRemember('wave')
  }else if(s==='offer'&&(h.tail||h.p?.id===1))giveEchoLeaf()
  else if(s==='offer'&&h.p){
    items.pop();fish=null
    Object.assign(p,{x:.36,y:.585,size:.386})
    hiddenKoi();echoRemember('return')
  }else if(s==='pair')echoPair(h,x,y)
}
function moveEchoPond(dt){
  const p=items[0],s=echo.stage,t=clock-echo.at
  const sway=reduced?0:Math.sin(clock*1.77)
  if(s==='out'){
    const go=easeEcho((t-.14)/1.28),back=easeEcho((t-1.74)/1.59)
    const f=reduced?0:go-back
    p.x=.36+.248*f;p.y=.585-.171*f+.036*Math.sin(PI*back)
    p.turn=-.36+.83*f;p.size=.386-.107*f
    if((t>=1.53||reduced)&&echo.answer===undefined)echo.answer=clock
    if(reduced||t>=3.33){p.y=.585;hiddenKoi()}
    return
  }
  if(fish){
    if(!reduced)fish.phase+=dt*(clock-echo.wiggle<.64?12:fish.path?6:2.7)
    followPath(fish)
    if(!fish.path){
      if(s==='tail')Object.assign(fish,{x:.36+.084*U/W,y:.585-.02*U/H})
      if(s==='half')Object.assign(fish,{x:.36+.122*U/W,y:.585-.045*U/H})
      if(s==='offer')Object.assign(fish,{x:.61+.204*U/W,y:.378+.054*U/H})
    }
  }
  if(s==='tail'||s==='half'){
    const grip=[...hands.values()].find(h=>h.drag&&h.p)
    approach(p,{turn:s==='tail'?-.36+.044*sway:-.81,
      x:grip?clamp(grip.x+grip.ox,.185,.66):s==='half'?.314:.36,
      y:grip?clamp(grip.y+grip.oy,.315,.685):.585},dt,12)
  }
  if(s==='swim'){
    const nudge=reduced?0:clamp((t-.44)/.48)
    p.x=.305+.04*(1-nudge);p.turn=-.42-.26*(1-nudge)
    if(t>.64&&!echo.nudged){ripple(p.x+.09*U/W,p.y+.044*U/H);echo.nudged=true}
    if(t>=1.24||reduced)prepareGift()
  }
  if(s==='offer'){
    items[1].opacity=reduced?1:easeEcho(t/.58)
    if(fish.path&&reduced)followPath(fish)
  }
  if(s==='giving'){
    const b=items[1],q=reduced?1:easeEcho(t/1.58)
    b.opacity=1;b.x=.61+.046*q;b.y=.378+.222*q;b.turn=-.94+1.36*q;b.size=.25+.057*q
    p.size=.386-.073*q
    if(q===1){
      echoStage('pair');ripple(b.x,b.y)
      glide(fish,.505,.35,PI,.91)
    }
  }
  if(s==='pair')for(const l of items){
    const hold=[...hands.values()].find(h=>h.p===l&&h.drag&&h.stage==='pair')
    if(hold){
      l.x=clamp(hold.x+hold.ox,.135,.865);l.y=clamp(hold.y+hold.oy,.29,.68)
      l.drift=null;echo.wings=false
    }else if(l.drift){
      const d=l.drift,f=reduced?1:easeEcho((clock-d.at)/d.span)
      l.x=mix(d.x,d.toX,f)+(d.nudge||0)*Math.sin(PI*f)
      l.y=mix(d.y,d.toY,f);l.turn=d.turn+.58*Math.sin(PI*f)
      if(f===1)l.drift=null
    }else{
      const dir=l.id?1:-1
      approach(l,{turn:dir*(echo.wings?1.16:.42+.046*sway),pitch:echo.wings?.32+.16*sway:.54},dt)
    }
  }
  for(const l of items)l.phase=reduced?.5:clock*.56
}
