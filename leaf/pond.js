// The pond only holds live play state. The book keeps one small description
// per kind of action, with no judgement about who touched the screen.
function newPond(){
  return {gold:null,hiding:false,playedHide:false,meal:null,scoop:null,grip:null}
}
let pond=newPond()
function lilySpot(){
  return W/H<1.1?[.745,.35]:[.78,H<480?.37:.31]
}
function moveLily(){
  const [x,y]=lilySpot(),el=$('lily')
  el.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+.354*U+'px;height:'+.22*U+'px'
}
function pondTools(){
  const lily=$('lily')
  if(pond.play){
    const ducks=pond.play==='ducks'
    lily.hidden=!ducks||!!preview||reading
    $('surface').hidden=pond.play==='float'
    if(ducks){
      moveLily()
      lily.setAttribute('aria-label',pond.hiddenDuck?'找到荷叶后的小鸭':'荷叶后面躲一躲')
      lily.innerHTML=''
      if(!reading&&!preview)$('tools').innerHTML=waterMenu()
    }
    return
  }
  lily.hidden=!fish||!!preview||reading
  $('surface').hidden=!fish
  if(!fish)return
  moveLily()
  lily.setAttribute('aria-label',pond.hiding?'找小鱼':'躲猫猫')
  lily.innerHTML=pond.playedHide?'':'<span>'+icon('hand')+'躲猫猫</span>'
  if(preview||reading)return
  const bowl=(name,label)=>btn('food-'+name,'<img src="'+assets[name]+'" alt=""><span>'+label+'</span>','','bowl')
  // Keep the first bowl mounted while a partner is holding it.
  if(!$('tools').querySelector('.bowl')){
    $('tools').innerHTML=bowl('grain','拿鱼食')+btn('fish','小鱼再见','fish')
  }
  if(pond.gold&&!$('left').querySelector('[data-do="share"]')){
    $('left').insertAdjacentHTML('beforeend',btn('share','给你看','show','','aria-label="给你看"'))
  }
  if(pond.gold&&!$('tools').querySelector('[data-do="food-flake"]')){
    $('tools').querySelector('.bowl span').textContent='小粒'
    $('tools').querySelector('.bowl').insertAdjacentHTML('afterend',bowl('flake','绿片'))
  }
  updateScoop()
}
function updateScoop(){
  for(const b of $('tools').querySelectorAll('.bowl')){
    const selected=b.dataset.do==='food-'+pond.scoop
    b.setAttribute('aria-pressed',String(selected))
    b.querySelector('span').textContent=selected?'放回去':b.dataset.do==='food-flake'?'绿片':pond.gold?'小粒':'拿鱼食'
  }
  dirty=true;cue()
}
function scoopFood(name){
  pond.scoop=pond.scoop===name?null:name
  updateScoop()
  if(pond.scoop)narrate(descriptions.feed,0)
  else{$('line').textContent=sentence();captionTime=0}
}
// A tap picks up one pinch. A drag drops it directly. Holding the bowl
// lets another fingertip scatter food, including repeated turns.
$('tools').addEventListener('pointerdown',e=>{
  const el=e.target.closest('.bowl')
  if(!el||pond.grip||!fish||preview||e.button!==0)return
  el.setPointerCapture(e.pointerId)
  pond.grip={id:e.pointerId,x:e.clientX,y:e.clientY,prev:pond.scoop,used:false}
  pond.scoop=el.dataset.do.split('-')[1]
  updateScoop()
})
$('tools').addEventListener('pointermove',e=>{
  const g=pond.grip
  if(!g||g.id!==e.pointerId)return
  const d=Math.hypot(e.clientX-g.x,e.clientY-g.y)
  g.drag=d>18?{x:e.clientX/W,y:e.clientY/H}:null
  dirty=true
})
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  $('tools').addEventListener(type,e=>{
    const g=pond.grip
    if(!g||g.id!==e.pointerId)return
    const name=pond.scoop
    pond.grip=null
    pond.scoop=g.used?null:g.prev
    if(type==='pointerup'&&!g.used){
      if(g.drag){
        if(g.drag.y<.76)scatter(g.drag.x,g.drag.y,name)
      }else scoopFood(name)
    }
    updateScoop()
  })
}
function clearScoop(){
  pond.grip=null;pond.scoop=null
  updateScoop()
}
function goldenFish(){
  return {x:-.22*U/W,y:.635,angle:-.14,phase:1.7,size:.565,speed:0,breaths:[]}
}
function glide(f,x,y,angle,duration){
  const {x:x0,y:y0,angle:a}=f
  f.aim=null;f.speed=0
  const turn=Math.atan2(Math.sin(angle-a),Math.cos(angle-a))
  f.path={x0,y0,a,turn,x,y,at:clock,duration}
  if(reduced)followPath(f)
}
function followPath(f){
  const path=f.path
  if(!path)return
  const {x0,y0,a,turn,x,y,at,duration}=path
  const t=reduced?1:clamp((clock-at)/duration),s=t*t*(3-2*t)
  const u=clamp(t*1.6)
  f.angle=a+turn*u*u*(3-2*u)
  // Start and end along the body axis. Short turns make a smaller arc.
  const reach=Math.min(.17*U,Math.hypot((x-x0)*W,(y-y0)*H)*.46)
  const leave=3*t*(1-t)**2*reach,arrive=3*t*t*(1-t)*reach
  f.x=mix(x0,x,s)+(leave*Math.cos(a)-arrive*Math.cos(a+turn))/W
  f.y=mix(y0,y,s)+(leave*Math.sin(a)-arrive*Math.sin(a+turn))/H
  if(t===1)f.path=null
}
function underLily(){
  const [x,y]=lilySpot()
  return [x-.105*U/W,y+.025*U/H,-.21]
}
function hideFish(hide=!pond.hiding){
  if(!fish)return
  const p=items[0]
  clearScoop()
  pond.meal=null;pond.playedHide=true;pond.hiding=hide
  fish.breaths=[];fish.rest=clock+2
  const [x,y]=lilySpot()
  if(hide)glide(fish,...underLily(),1.45)
  else glide(fish,.675,.495,Math.PI-.22,1.26)
  ripple(x,y,.5)
  const type=hide?'hide':'found'
  pondResponse(type,{fish:true,gold:!!pond.gold,from:[p.x,p.y]})
  pondTools()
  if(!preview)narrate(descriptions[type],0)
}
function swimToFood(f,x,y){
  // Use the current side if there is room for the tail.
  const space=Math.min(.48,f.size*U/W)
  const left=x>1-space||x>=space&&x>f.x
  const angle=left?-.22:PI+.22
  const reach=.47*f.size*U
  const cx=x-Math.cos(angle)*reach/W,cy=y-Math.sin(angle)*reach/H
  const distance=Math.hypot((f.x-cx)*W,(f.y-cy)*H)/U
  glide(f,cx,cy,angle,clamp(.68+distance*1.22,.8,2.55))
}
function restTogether(){
  if(!pond.hiding)glide(fish,.678,.496,Math.PI-.18,1.6)
  glide(pond.gold,W/H<1.1?.405:.341,.612,-.19,1.9)
}
function scatter(x,y,food,{chosen,shared=false,target}={}){
  if(!fish||!food)return
  const big=pond.gold
  target=target||chosen||fishAt(x,y)||(big&&x<.48?big:fish)
  const p=items[0]
  const first=!big
  if(chosen){
    x=target.x+Math.cos(target.angle)*target.size*.47*U/W
    y=target.y+Math.sin(target.angle)*target.size*.47*U/H
  }
  x=clamp(x,.09,.91);y=clamp(y,.35,.67)
  if(Math.hypot((x-lilySpot()[0])*W,(y-lilySpot()[1])*H)<.2*U)y=.53
  pond.hiding=false
  if(pond.grip)pond.grip.used=true
  else pond.scoop=null
  if(first){
    pond.gold=goldenFish()
    if(reduced)fish.size=.33
  }
  // Keep a clear view of both mouths while the new visitor swims in.
  restTogether()
  swimToFood(target,x,y)
  const duration=target.path?.duration||0
  pond.meal={x,y,food,at:clock,bite:clock+duration,target,first,bitten:false}
  if(!held.size){
    p.drift={x:x<.42&&y<.53?.5:.34,y:H<500?.448:.40}
    if(reduced)Object.assign(p,p.drift)
  }
  if(reduced)pond.meal.bitten=true
  ripple(x,y,.86)
  tone(330)
  const pickedUp=$('line').textContent===descriptions.feed
  const args={fish:true,from:[p.x,p.y],x,y,food,big:target===big,first,shared}
  pond.meal.args=args
  pondResponse('feed',args)
  pondTools()
  if(!preview){
    const line=first&&reduced?descriptions.arrive:shared?descriptions.join:descriptions.feed
    if(!pickedUp||line!==descriptions.feed)narrate(line,0)
  }
}
function pondMotion(dt){
  if(!fish)return
  const big=pond.gold,m=pond.meal
  if(!pond.hiding&&!big&&!fish.path){swim(dt);return}
  if(big)fish.size=mix(fish.size,.33,reduced?1:1-Math.exp(-dt*2.4))
  for(const f of [fish,big]){
    if(!f)continue
    if(!reduced)f.phase+=dt*(f.path?6.1:2.55)
    followPath(f)
  }
  if(pond.hiding&&!fish.path){
    const [x,y,a]=underLily()
    Object.assign(fish,{x,y,angle:a})
  }
  if(!m||reduced)return
  if(clock>=m.bite&&!m.bitten){
    m.bitten=true
    ripple(m.x,m.y,.56)
    if(!preview&&pondAction?.args===m.args&&!pond.scoop&&!$('line').querySelector('.pondSymbol')){
      narrate(m.first?descriptions.arrive:m.target===big?descriptions.eatBig:descriptions.eatSmall,m.first?4:2.5)
    }
  }
  if(clock>m.bite+1.05){
    pond.meal=null
    restTogether()
  }
}
function drawSurface(){
  const layer=$('surface')
  layer.hidden=pond.play?pond.play==='float':!fish
  if(layer.hidden)return
  const ctx=clearSurface()
  if(pond.play==='rain')return drawRain(ctx)
  if(pond.play==='ducks')return drawDucks(ctx)
  const [px,py]=lilySpot()
  const bob=reduced?0:Math.sin(clock*1.27)*U*.004
  ctx.drawImage(textures.lily,px*W-.207*U,py*H-.136*U+bob,.414*U,.272*U)
  const m=pond.meal
  if(m){
    const t=clock-m.at
    const spread=reduced?1:1-(1-clamp(t/.54))**3
    const left=reduced?.56:1-clamp((clock-m.bite+.07)/.66)
    drawFood(ctx,m.x,m.y,m.food,spread,left)
  }
  if(guide?.e.type==='feed'){
    const food=guide.e.args.food||'grain',d=Math.max(.09*U,54)
    ctx.drawImage(textures[food],guide.from[0]*W-d/2,guide.from[1]*H-d/2,d,d)
    if(guide.food&&!guide.acted)drawFood(ctx,guide.food.x,guide.food.y,food,.42,1)
  }
  const g=pond.grip
  if(g?.drag)drawFood(ctx,g.drag.x,g.drag.y,pond.scoop,.4,1)
}
function drawFood(ctx,x,y,food,spread,left){
  const flakes=food==='flake'
  ctx.save()
  ctx.translate(x*W,y*H)
  for(let i=0;i<8*left;i++){
    const a=2.4*i,r=Math.sqrt(i)*U*.022*spread*left
    const size=Math.max(4,U*(flakes?.014:.009))*(.81+.16*(i%3))
    ctx.save();ctx.translate(r*Math.cos(a),r*Math.sin(a)*.72)
    ctx.rotate(a);ctx.beginPath()
    if(flakes)ctx.roundRect(-size,-size*.68,size*2,size*1.36,size*.34)
    else ctx.arc(0,0,size,0,PI*2)
    ctx.shadowColor='#06291edf';ctx.shadowOffsetY=size*.55;ctx.shadowBlur=size*.62
    ctx.fillStyle=flakes?(i%2?'#97b93e':'#b3ce4f'):(i%2?'#faab48':'#e58229')
    ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle=flakes?'#e4ed9b':'#ffe2a5';ctx.lineWidth=1.2;ctx.stroke()
    ctx.restore()
  }
  ctx.restore()
}
