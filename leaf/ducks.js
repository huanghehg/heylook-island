// Each bird has a waterline, a heading and its own departure time. The flock
// follows with a short delay and can change direction mid-swim.
function newBird(id){
  return {id,x:1.06,y:.42,face:-1,shake:-2}
}
function startDucks(){
  pond.birds=[newBird(0)]
  pond.flock=false
  pond.hiddenDuck=false
  swimBird(pond.birds[0],.55,.58,0,2.15)
}
function birdWidth(b){
  return Math.min(U*(b.id===3?.302:pond.flock?.178:.26),W*(b.id===3?.235:.196+(pond.flock?-.034:.055)))
}
function swimBird(b,x,y,delay,span){
  const face=x>b.x?1:-1
  b.trip={x,y,start:clock+delay,span,fromX:b.x,fromY:b.y,fromFace:b.face,face}
  if(reduced){Object.assign(b,{x,y,face,trip:null})}
  dirty=true
}
function formation(x,y){
  if(!pond.flock){swimBird(pond.birds[0],clamp(x,.16,.81),clamp(y,.45,.68),0,1.52);return}
  const right=x>.5,sign=right?-1:1
  const gap=Math.min(.191,.222*U/W+.018)
  const limit=Math.min(.5-gap,.85-3*gap)
  const first=right?clamp(x,1-limit,.833):clamp(x,.167,limit)
  const row=clamp(y,.51,.637)
  const [a,b,c,mom]=pond.birds
  for(const [i,bird] of [mom,c,b,a].entries()){
    const px=first+sign*(gap*i+(i?.049:0))
    swimBird(bird,px,row+.017*i,i*.22,1.82)
    // Even when the family rearranges, all bills end up pointing the same way.
    if(bird.trip)bird.trip.face=-sign
    else bird.face=-sign
  }
}
function callMother(save=true){
  if(!pond.flock)pond.birds.push(newBird(1),newBird(2),newBird(3))
  pond.flock=true;pond.hiddenDuck=false
  formation(.18,.57)
  if(save){
    pondTools()
    waterAction('flock')
  }
}
function leadDucks(x,y){
  const wasHidden=pond.hiddenDuck
  pond.hiddenDuck=false
  ripple(x,y,.85);tone(294)
  formation(x,y)
  if(wasHidden)pondTools()
  waterAction('paddle',{x,y,flock:pond.flock},false)
}
function duckHide(hide,save=true){
  const [x,y]=lilySpot()
  const b=pond.birds[0]
  pond.hiddenDuck=hide
  if(hide){
    swimBird(b,x-.111*U/W,y+.073*U/H,0,1.43)
    if(b.trip)b.trip.face=-1
    else b.face=-1
  }else formation(.24,.547)
  if(save){
    ripple(x,y,.66)
    pondTools()
    waterAction(hide?'duckHide':'duckFind',{flock:pond.flock})
  }
}
function shakeDuck(b){
  if(b===pond.birds[0]&&pond.hiddenDuck){duckHide(false);return}
  b.shake=clock
  ripple(b.x,b.y,.81)
  waterAction('shake',{bird:b.id,flock:pond.flock},clock-(pond.lastShake??-4)>2.7)
  pond.lastShake=clock
}
function birdAt(x,y){
  return pond.birds.find(b=>{
    const w=birdWidth(b)
    return Math.hypot((x-b.x)*W/(w*.47+10),((y-b.y)*H+.27*w)/(.31*w+13))<1
  })
}
function touchDucks(h,x,y){
  if(h.bird?.id===3&&!h.drag)callMother()
  else if(h.bird&&!h.drag)shakeDuck(h.bird)
  else leadDucks(x,y)
}
function duckMotion(){
  for(const b of pond.birds){
    const t=b.trip
    if(pond.hiddenDuck&&!b.id){
      const [x,y]=lilySpot()
      Object.assign(t||b,{x:x-.111*U/W,y:y+.073*U/H})
    }
    if(!t)continue
    const u=reduced?1:clamp((clock-t.start)/t.span)
    const q=u*u*(3-2*u)
    b.x=mix(t.fromX,t.x,q)
    b.y=mix(t.fromY,t.y,q)+.034*Math.sin(u*PI)
    b.face=mix(t.fromFace,t.face,clamp(u*2.65))
    if(u===1)b.trip=null
  }
}
function drawBird(ctx,b){
  const w=birdWidth(b),h=w*.61,t=clock-b.shake
  const bob=reduced?0:Math.sin(4*clock+b.id)*.009
  const x=b.x*W,y=b.y*H+h*bob
  const shake=!reduced&&t<.94?Math.sin(t*30)*(1-t/.94):0
  const im=b.id===3?textures.mother:textures.duck
  const waterline=.94*h
  ctx.save()
  ctx.translate(x,y)
  ctx.scale((b.face>0?-1:1)*(.8+.2*Math.abs(b.face)),1)
  // Short, broken reflections and a narrow wake, both anchored to the hull.
  for(let i=0;i<13;i++){
    const k=i/13
    ctx.globalAlpha=.29*(1-k)
    const dx=w*.026*Math.sin(i*3+(reduced?0:clock*3))
    ctx.drawImage(im,0,im.height*(.875-k*.78),im.width,im.height*.064,dx-w/2,i*h*.023,w,h*.024)
  }
  ctx.globalAlpha=1
  ctx.fillStyle='#122f2b66'
  ctx.beginPath();ctx.ellipse(.04*w,0,.39*w,.044*w,0,0,PI*2);ctx.fill()
  ctx.lineWidth=Math.max(1,w*.008)
  for(let i=0;i<3;i++){
    const a=(i+(reduced?.4:clock*.85%1))/3
    ctx.strokeStyle='rgba(245,255,246,'+(.71*(1-a))+')'
    ctx.beginPath();ctx.ellipse(w*(.046+a*(b.trip?.24:.06)),0,(.39+.29*a)*w,(.042+.11*a)*w,0,.32,3.42);ctx.stroke()
  }
  ctx.rotate(.076*shake+1.8*bob)
  ctx.drawImage(im,-w/2,-waterline,w,h)
  if(t<.94){
    const f=reduced?.44:t/.94
    ctx.fillStyle='#faffffd9'
    for(let i=0;i<14;i++){
      const a=(i+.5)*PI/14,r=w*(.24+f*(.43+.09*Math.sin(i*5)))
      ctx.beginPath();ctx.arc(r*Math.cos(a),w*(-.17+.38*f*f)-r*Math.sin(a),w*.019*(1-f),0,PI*2);ctx.fill()
    }
  }
  ctx.restore()
}
function drawDucks(ctx){
  for(const b of pond.birds)drawBird(ctx,b)
  const [x,y]=lilySpot()
  ctx.drawImage(textures.reeds,W-.295*U,y*H-.361*U,.44*U,.454*U)
  ctx.drawImage(textures.lily,x*W-.194*U,y*H-.115*U,.392*U,.256*U)
}
