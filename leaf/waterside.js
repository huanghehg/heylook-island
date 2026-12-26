// The new activities share the pond page, book and touch surface. All live
// objects belong to pond, so a demonstration can borrow the page and return it.
const shoreTitles={float:'树叶漂给你',rain:'叶子上的水珠',ducks:'小鸭子一家'}
function beginWater(play,dual){
  pond.play=play
  const p=items[0]
  if(play==='float'){
    floatLeaves(dual)
    fish={x:dual?.5:.70,y:.42,angle:PI-.23,size:.38,phase:1,breaths:[]}
  }else if(play==='rain'){
    Object.assign(p,{x:.5,y:.51,size:.63,turn:0,pitch:.18})
    rainAgain()
  }else if(play==='ducks'){
    Object.assign(p,{x:.16,y:.655,size:.17,turn:-.6})
    startDucks()
  }
}
function waterSentence(){
  if(pond.play==='rain')return descriptions.dew
  if(pond.play==='ducks')return descriptions[pond.hiddenDuck?'duckHide':pond.flock?'flock':'duck']
  return items.length===2?'你一片，我一片。':descriptions.passLeaf
}
function waterMenu(){
  const tile=(key,asset,title)=>btn('visit-'+key,'<img alt="" src="'+assets[asset]+'"><span>'+title+'</span>','','waterTile')
  if(!pond.play)return btn('fish','请小鱼来','fish','bright')+tile('float',kind,'漂给你')+btn('echo-echo','回波','waves')+
    btn('visit-rain','接雨滴','drop')+tile('ducks','duck','请小鸭来')
  const exit=btn('visit','回水边','back','shoreBack')
  if(pond.play==='float')return exit+btn('extra',items.length===2?'收起一片':'再来一片','leaf','bright')+
    (items.length===2?btn('both','一起放','family'):'')
  if(pond.play==='rain')return exit+btn('tilt','斜一斜','leaf','bright')+btn('rain','再下雨','drop')
  return exit+btn('flock',pond.flock?'再排队':'请妈妈来','family','bright')+btn('duckSeek',pond.hiddenDuck?'找小鸭':'躲猫猫','show')
}
function shoreCue(c){
  c.hidden=!!(reading||preview||pond.played||hands.size)
  if(c.hidden)return
  let text='点点水面'
  if(pond.play==='float')text=items.length===2?'按住，松手':'点叶子'
  if(pond.play==='rain')text=pond.drops.length?'碰一碰水珠':'点叶子，再下雨'
  c.innerHTML=icon('hand')+'<span>'+text+'</span>'
  c.style.left=(pond.play==='float'?27:50)+'%'
  c.style.top='69%'
}
function waterAction(type,args={},speak=true){
  dirty=true
  if(preview)return
  pondResponse(type,args)
  if(speak)readAloud(descriptions[type])
}
function shoreMotion(dt){
  if(pond.play==='rain')rainMotion()
  if(pond.play==='ducks')duckMotion()
  if(pond.play==='float'){
    if(!reduced)fish.phase+=dt*(fish.path?7:2.3)
    followPath(fish)
  }
}
function shoreDown(id,x,y){
  const p=hit(x,y),h={x0:x,y0:y,at:clock}
  if(pond.play==='float'&&p){
    if(held.has(p.id))return
    Object.assign(h,{p,x:p.x,y:p.y,ox:p.x-x,oy:p.y-y})
    held.set(p.id,h)
    p.drift=null
  }else if(pond.play==='float')h.fish=fishAt(x,y)
  else if(pond.play==='rain')h.drop=dropAt(x,y)
  else h.bird=birdAt(x,y)
  hands.set(id,h)
  dirty=true;cue()
}
function shoreMove(h,x,y){
  if(Math.hypot((x-h.x0)*W,(y-h.y0)*H)>9)h.drag=true
  if(!h.drag)return
  if(h.p){
    const pair=items.length===2
    h.x=clamp(x+h.ox,pair&&h.p.id?.67:.16,pair&&!h.p.id?.33:.84)
    h.y=clamp(y+h.oy,.375,.63)
  }
  if(h.drop)dragDrop(h.drop,x,y)
  dirty=true
}
function shoreUp(h,x,y){
  if(pond.play==='rain')return touchRain(h,x,y)
  if(pond.play==='ducks')return touchDucks(h,x,y)
  if(h.p){
    const p=h.p
    if(items.length===1&&!h.drag&&clock-h.at<.45)return passLeaf()
    const partner=held.get(1-p.id)
    if(partner)partner.firstRelease=clock
    const both=!partner&&h.firstRelease!=null&&clock-h.firstRelease<1.35
    const a={id:p.id,x:h.x,y:h.y}
    dropLeaf(p,a)
    waterAction(both?'floatBoth':'floatDrop',a,false)
  }else if(h.fish&&!h.drag)bubbles()
  else floatWater(x,y)
}
function floatLeaves(pair){
  hands.clear();held.clear()
  items=pair?[newLeaf(0),newLeaf(1)]:[newLeaf(0)]
  for(const p of items)Object.assign(p,{x:p.id?.74:.26,y:.55,turn:p.id?.3:-.41,size:p.id?.31:.34})
  if(fish)glide(fish,pair?.5:.70,.42,PI-.2,.85)
  pond.played=false
  dirty=true
}
function floatWater(x,y){
  ripple(x,y)
  glide(fish,clamp(x,.18,.82),clamp(y,.37,.64),x>fish.x?0:PI,1.35)
  waterAction('water',{x,y},false)
}
function passLeaf(){
  const p=items[0],right=p.x<.5
  ripple(p.x,p.y,.72)
  p.drift={at:clock,x:p.x,y:p.y,to:right?.74:.26,send:true}
  glide(fish,right?.59:.41,.39,right?.12:PI-.12,1.51)
  waterAction('passLeaf',{from:[p.x,p.y]},false)
}
function dropLeaf(p,a){
  p.drift={at:clock,x:p.x,y:p.y,to:a.x,land:clamp(a.y,.44,.59)}
  dirty=true
}
function dropTogether(){
  hands.clear();held.clear()
  for(const p of items)dropLeaf(p,{x:p.id?.74:.26,y:.55})
  waterAction('floatBoth')
}
function shoreLeaf(p,dt){
  const h=held.get(p.id),f=p.drift,base=p.id?.31:.34,turn=p.id?.30:-.41
  if(h){
    approach(p,{x:h.x,y:h.y-(reduced?0:.075),size:base*1.12,pitch:.11,roll:0,turn},dt,24)
  }else if(f){
    const t=reduced?1:clamp((clock-f.at)/(f.send?1.68:1.35))
    const q=t*t*(3-2*t),arc=Math.sin(PI*t)
    p.x=mix(f.x,f.to,q)+(f.send?.014:.049)*Math.sin(2*PI*t)*arc
    p.y=mix(f.y,f.land??.55,q)+(f.send?.044:-.156)*arc
    p.turn=turn+arc*(f.send?.59*Math.sign(f.to-f.x):.62*Math.sin(PI*t*2))
    p.pitch=.63+(f.send?.067:.21)*arc
    p.roll=f.send?.067*arc:PI*2*(t-.045*Math.sin(PI*4*t))
    p.size=base*(1-.08*arc)
    if(t===1){p.drift=null;p.roll=0;ripple(p.x,p.y);tone(294)}
  }else approach(p,{pitch:.63+(reduced?0:.043*Math.sin(clock*1.7)),turn,roll:0,size:base},dt)
}
function waterExample(){
  const play=pond.play
  if(play==='rain')return {type:'merge',args:{play}}
  if(play==='ducks')return {type:pond.hiddenDuck?'duckFind':pond.flock?'shake':'paddle',args:{play,flock:pond.flock,x:.32,y:.53}}
  return {type:items.length===2?'floatBoth':'passLeaf',args:{play,dual:items.length===2}}
}
function waterTarget(e){
  const a=e.args
  if(a.play==='float'){
    if(a.from)[items[0].x,items[0].y]=a.from
    if(e.type==='bubbles')return [fish.x,fish.y]
    const p=items[a.id||0]
    return [a.x??p.x,a.y??p.y]
  }
  if(a.play==='rain')return dropPoint(pond.drops[0])
  if(a.flock)callMother(false)
  if(e.type==='duckFind')duckHide(true,false)
  // Start from the resting pose so the demonstration points at a visible duck.
  for(const b of pond.birds){
    if(b.trip)Object.assign(b,{x:b.trip.x,y:b.trip.y,face:b.trip.face,trip:null})
  }
  if(['duckHide','duckFind'].includes(e.type))return lilySpot()
  if(e.type==='shake'){
    const b=pond.birds[a.bird||0]
    return [b.x,b.y-.27*birdWidth(b)/H]
  }
  return [a.x??.38,a.y??.55]
}
function repeatWater(e){
  const a=e.args
  switch(e.type){
    case 'passLeaf':passLeaf();break
    case 'floatBoth':dropTogether();break
    case 'floatDrop':dropLeaf(items[a.id],a);waterAction('floatDrop',a,false);break
    case 'bubbles':bubbles();break
    case 'water':floatWater(a.x,a.y);break
    case 'dew':rainAgain();waterAction('dew');break
    case 'roll':case 'merge':case 'drip':
      if(!pond.drops.length||e.type==='merge'&&pond.drops.length<2)rainAgain(true)
      rollRain(e.type);break
    case 'flock':callMother();break
    case 'duckHide':case 'duckFind':duckHide(!pond.hiddenDuck);break
    case 'shake':shakeDuck(pond.birds[a.bird||0]);break
    default:leadDucks(a.x??.40,a.y??.56)
  }
}
