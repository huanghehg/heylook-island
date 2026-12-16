// Pointer coordinates and saved motions are fractions of the page, so that
// traces recorded in landscape also work after rotation.
function approach(p,target,dt,rate=10){
  const t=reduced?1:1-Math.exp(-rate*dt)
  for(const [k,v] of Object.entries(target))p[k]=mix(p[k],v,t)
}
function updateLeaf(p,dt){
  const h=held.get(p.id)
  if(page===1){
    const glow=h?clamp(1.45-sunDistance(h.x,h.y)*4):Number(backlit)
    p.sun=mix(p.sun||0,glow,reduced?1:1-Math.exp(-5*dt))
  }
  if(h){
    const elevated=page===2||page===3
    approach(p,{x:h.x,y:h.y,size:position(p.id)[2]*(elevated?1.09:1),
      pitch:.05,bend:h.rub?2.45+.5*Math.sin(clock*10):1,turn:h.turn??p.turn,roll:flipped?PI:0},dt,22)
    return
  }
  if(p.flight){
    const f=p.flight
    const t=clamp((clock-f.at)/f.duration)
    if(reduced){
      p.y=f.y-.03
    }else{
      // A quick ascent and a drag-limited descent with flutter around the midrib.
      const u=clamp(t/.295),v=clamp((t-.295)/.705)
      const lift=(1-(1-u)**2)*(1-v**1.26)
      const sway=Math.sin(v*PI*3.2)*Math.sin(v*PI)
      p.x=clamp(f.x+f.dx*(1-(1-t)**2)+sway*.075*f.dir,.13,.87)
      p.y=f.y-f.height*lift+v*(f.land-f.y)+sway*.026
      p.turn=f.turn+f.dir*(lift*1.05+Math.sin(v*PI*2.6)*.73*(1-v))
      p.pitch=.13+.82*Math.sin(PI*t*3.8)*Math.sin(PI*t)
      p.roll=PI*2*(t-.055*Math.sin(PI*4*t))
      p.phase=t*9;p.bend=1+.85*Math.sin(t*PI*3)
      p.size=f.size*(1-lift*.35)
    }
    if(t>=1){
      p.flight=null;p.roll=0;p.turn=(p.turn+PI*3)%(2*PI)-PI
      cue();dirty=true
    }
    return
  }
  if(page===4){
    if(!reduced&&!reading){
      p.x+=dt*(p.vx+.018*Math.cos(clock*.77))
      p.y+=dt*(p.vy+.013*Math.sin(clock*.62))
      p.vx*=Math.exp(-1.45*dt);p.vy*=Math.exp(-1.45*dt)
      if(p.x<.15||p.x>.85)p.vx=(.5-p.x)*.25
      if(p.y<.32||p.y>.75)p.vy=(.54-p.y)*.25
      p.x=clamp(p.x,.127,.873);p.y=clamp(p.y,.29,.78)
      p.turn+=dt*(p.vx*1.8+.055*Math.sin(clock*.72))
      const t=clamp((clock-(p.rock??-2))/1.15)
      p.pitch=.73+.05*Math.sin(clock*1.6)+.52*Math.sin(t*PI*3)*(1-t)
    }else if(reduced){
      p.pitch=.73
    }
    return
  }
  const target=home(p)
  if(page===3&&given&&p.id&&mode==='together'&&held.has(0)){
    target.y=held.get(0).y
    target.pitch=0
  }
  if(!reduced){
    target.turn+=.028*Math.sin(clock*1.17+p.id)
    target.pitch+=.045*Math.sin(clock*1.47)
    p.phase=clock*.58
    if(page===1)target.y+=.008*Math.sin(clock*.94)
  }
  if(page===1&&!reduced){
    p.roll=mix(p.roll,target.roll,1-Math.exp(-3.35*dt))
    delete target.roll
  }
  approach(p,target,dt,clock-entered<.8?4.9:7.5)
}
function throwOne(p,dx=0,power=.79){
  const dir=dx===0?(p.id?-1:1):Math.sign(dx)
  const floor=position(p.id)
  p.flight={at:clock,x:p.x,y:p.y,land:floor[1],turn:p.turn,size:p.size,dir,power,
    height:Math.max(0,Math.min(.155+.415*power,p.y-.189)),dx:dx||dir*.075,
    duration:reduced?.55:1.9+.93*power}
  tone(p.id?494:392)
  cue()
}
function toss(p,dx,power){
  if(p.flight)return
  const paired=page===3&&given&&!p.id&&mode!=='pair'&&!held.has(1)&&!items[1].flight
  throwOne(p,dx,power)
  if(paired){
    const partner=items[1]
    if(mode==='together')throwOne(partner,-dx,power)
    else schedule(reduced?.2:.56,()=>{
      if(mode==='follow'&&!held.has(1)&&!partner.flight)throwOne(partner,-dx,power)
    })
  }
  const args={dx,power,id:p.id,x:p.x,y:p.y}
  if(page===3&&given&&!paired){
    const first=items[1-p.id].flight
    if(first){
      args.first={id:1-p.id,delay:clock-first.at,x:first.x,y:first.y,dx:first.dx,power:first.power}
    }
    record(first?'pair':'solo',args)
  }else record(paired?mode:'throw',args)
}
function give(){
  given=true;tone(330);record('give')
  ui()
  narrate(sentence(),0)
  dirty=true
}
function flip(){
  flipped=!flipped
  record('flip');tone(392);dirty=true
  narrate(flipped?'翻过来，看看背面。':'又翻回来了。')
}
function magnify(){
  backlit=false;zoom=!zoom;dirty=true
  if(zoom)record('zoom')
  tone(440);ui()
  if(zoom)narrate('细细的叶脉，像小路。')
}
function discover(){
  record('find')
  tone(370)
  enter(1)
  record('lift')
}
function ripple(x,y,power=1){
  if(reduced){
    rings=[[x,y,.43,power]]
    if(fish)fish.breaths=[]
    return
  }
  // Repeated taps should never stack into a flash at the same spot.
  rings=rings.filter(r=>r[2]>.16||Math.hypot((x-r[0])*W,(y-r[1])*H)>35)
  rings.push([x,y,0,power]);rings=rings.slice(-6)
}
function pushWater(x,y,dx,dy){
  const p=items[0]
  ripple(x,y)
  if(!reduced){
    p.vx=clamp(dx||(.52-x)*.49,-.59,.59)
    p.vy=clamp(dy||(.5-y)*.45,-.46,.46)
  }
  if(fish)callFish(x,y)
  pondResponse('water',{x,y,dx:p.vx,dy:p.vy,from:[p.x,p.y],fish:!!fish})
  dirty=true;tone(294)
}
function hit(x,y){
  const d=p=>Math.hypot((x-p.x)*W,(y-p.y)*H)
  return [...items].filter(p=>d(p)<Math.max(55,p.size*U*.48)).sort((a,b)=>d(a)-d(b))[0]
}
function down(id,x,y){
  if(reading||preview||page===5||pauseTime())return
  let p=hit(x,y)
  if(page===3&&!given&&Math.hypot(x-.71,y-.56)<.137)p=items[1]
  if(!p&&page!==4){
    if(page===3&&given)p=items[x<.5?0:1]
    else if(page===2)p=items[0]
    else return
  }
  if(p&&(held.has(p.id)||p.flight&&!hit(x,y)))return
  const h={id,p,x0:x,y0:y,at:clock,px:x,py:y,when:clock,x:p?.x??x,y:p?.y??y,dx:0,dy:0,drag:false,caught:!!p?.flight}
  if(p){
    p.flight=null
    h.ox=p.x-x;h.oy=p.y-y
    if(page===2||page===3)h.y=Math.min(.467,p.y)
    held.set(p.id,h)
  }else if(touchesFish(x,y))h.fish=fish
  else ripple(x,y,.7)
  hands.set(id,h)
  cue();dirty=true
}
function move(id,x,y){
  const h=hands.get(id)
  if(!h)return
  if(Math.hypot((x-h.x0)*W,(y-h.y0)*H)>10)h.drag=true
  if(!h.drag)return
  if(clock>h.when){
    h.dx=clamp((x-h.px)/(clock-h.when),-2.8,2.8)
    h.dy=clamp((y-h.py)/(clock-h.when),-3.8,3.8)
  }
  if(page===4&&clock-h.when>.035)ripple(x,y,.62)
  if(clock>h.when){h.px=x;h.py=y;h.when=clock}
  h.x=clamp(x+(h.ox||0),.115,.885)
  h.y=clamp(y+(h.oy||0),.21,.757)
  if(page===1){
    h.turn=(h.x-.5)*1.65
    if(!h.last)h.last=h.x0
    if(Math.abs(x-h.last)>.022){
      const dir=Math.sign(x-h.last)
      if(h.dir&&dir!==h.dir)h.turns=(h.turns||0)+1
      h.dir=dir;h.last=x
      if(h.turns>=2&&!h.rub){
        h.rub=true;tone(330);narrate('揉一揉，叶子弯了。')
      }
    }
  }
}
function up(id,x,y,cancel=false){
  const h=hands.get(id)
  if(!h)return
  const p=h.p
  move(id,x,y)
  hands.delete(id)
  if(p)held.delete(p.id)
  dirty=true;cue()
  if(cancel||preview||reading||pauseTime())return
  if(page===0)discover()
  else if(page===1){
    if(!h.drag)flip()
    else if(sunDistance(h.x,h.y)<.174||sunDistance(x,y)<.15)lightLeaf(true)
    else if(backlit)lightLeaf(false)
    else record(h.rub?'rub':'lift')
  }else if(page===4){
    if(!h.drag&&h.fish&&h.fish===fish)bubbles()
    else if(!h.drag&&p)rockLeaf()
    else{
      if(p){p.x=h.x;p.y=h.y}
      pushWater(x,y,h.drag?h.dx*.36:0,h.drag?h.dy*.36:0)
    }
  }else if(page===3&&p.id&&!given)give()
  else if(h.caught&&!h.drag){
    record('catch');narrate('接住啦！');tone(330)
  }else{
    const power=h.drag?clamp(.19+Math.max(0,-h.dy)*.24+(h.y0-y)*.64,.17,1):.74
    if(!h.drag&&clock-h.at<.1)Object.assign(p,home(p))
    toss(p,h.drag?clamp((x-h.x0)*.43+h.dx*.068,-.33,.33):0,power)
  }
}
function releaseHands(){
  hands.clear();held.clear();dirty=true;cue()
}
canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId)
  down(e.pointerId,e.clientX/W,e.clientY/H)
})
canvas.addEventListener('pointermove',e=>move(e.pointerId,e.clientX/W,e.clientY/H))
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  canvas.addEventListener(type,e=>up(e.pointerId,e.clientX/W,e.clientY/H,type!=='pointerup'))
}
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('keydown',e=>{
  if(!['Enter',' '].includes(e.key)||e.repeat||page===5)return
  e.preventDefault()
  const p=items[Number(page===3&&!given)]
  down(-1,p.x,p.y);up(-1,p.x,p.y)
})
// Demonstrations run on temporary objects and cannot write to the family book.
function demo(event){
  const e=event||{page,kind,type:['find',backlit?'sun':'flip','throw',given?mode:'give',fish?'bubbles':'water'][page],args:{}}
  preview={page,kind,mode,albumIndex,archive,replay:!!event,given,zoom,flipped,items,fish,backlit,pondAction}
  kind=e.kind
  enter(e.page,false)
  if(page===3&&e.type!=='give'&&e.type!=='throw'){
    given=true;mode=e.type==='solo'?'pair':modes[e.type]?e.type:'follow'
    items[1]=newLeaf(1)
  }
  if(page===4&&e.args.from)[items[0].x,items[0].y]=e.args.from
  if(page===4&&(e.args.fish||e.type==='bubbles'))inviteFish()
  if(e.type==='bubbles'){
    placeFish(items[0].x,items[0].y)
    fish.rest=clock+1.5
  }
  const p=items[e.args.id||Number(e.type==='give')]
  const dest={
    bubbles:[fish?.x,fish?.y],rock:[p.x,p.y],sun:sunSpot(),fish:[.68,.48],find:[.5,.4],lift:[.51,.38],give:[.707,.59],water:[e.args.x??.71,e.args.y??.49],
    choose:[.49,.43],zoom:[.49,.43],flip:[.5,.5]
  }[e.type]||[e.args.x??p.x,.39]
  guide={p,e,start:clock,from:[p.x,p.y],dest,acted:false}
  $('guide').innerHTML=icon('hand');$('guide').hidden=false
  ui()
  narrate(event?describe(e):sentence(),0)
  readAloud($('line').textContent)
  schedule(reduced?2.65:page===2||page===3||e.type==='fish'||fish?5.1:3.65,stopDemo)
}
function demonstrate(){
  const g=guide,t=clock-g.start,v=reduced?Number(t>.94):clamp((t-.48)/.72)
  const x=mix(g.from[0],g.dest[0],v),y=mix(g.from[1],g.dest[1],v)
  $('guide').style.left=x*100+'%';$('guide').style.top=y*100+'%'
  $('guide').hidden=t>1.58
  if(t>.46&&t<1.2&&!['zoom','flip','water','fish','rock','bubbles'].includes(g.e.type))held.set(g.p.id,{x,y})
  if(t<1.2||g.acted)return
  g.acted=true;held.clear()
  const a=g.e.args
  switch(g.e.type){
    case 'find':case 'choose':case 'lift':Object.assign(g.p,{size:.625,y:.42});break
    case 'rub':held.set(0,{x:.5,y:.45,rub:true});schedule(.98,()=>held.clear());break
    case 'flip':flip();break
    case 'zoom':magnify();break
    case 'give':give();break
    case 'sun':lightLeaf(true);break
    case 'fish':inviteFish();break
    case 'bubbles':bubbles();break
    case 'rock':rockLeaf();break
    case 'water':pushWater(x,y,a.dx??.47,a.dy??-.09);break
    case 'catch':throwOne(g.p,0,.56);schedule(.87,()=>{g.p.flight=null});break
    default:
      g.p.x=a.x??g.from[0];g.p.y=a.y??g.from[1]
      const launch=()=>toss(g.p,a.dx||0,a.power??.74)
      if(a.first){
        const q=items[a.first.id]
        q.x=a.first.x;q.y=a.first.y
        throwOne(q,a.first.dx,a.first.power)
        schedule(Math.min(1,a.first.delay),launch)
      }else{
        launch()
        if(!preview.replay&&g.e.type==='pair')throwOne(items[1])
      }
  }
}
function stopDemo(){
  if(!preview)return
  const prev=preview;preview=null;kind=prev.kind;mode=prev.mode
  enter(prev.page,false)
  fish=prev.fish;backlit=prev.backlit;pondAction=prev.pondAction
  given=prev.given;zoom=prev.zoom;flipped=prev.flipped;albumIndex=prev.albumIndex;archive=prev.archive
  items=prev.items.map(p=>p.flight?newLeaf(p.id):p)
  ui()
}
