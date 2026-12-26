// Drop coordinates are fractions of the leaf width, so a turn of the tablet
// keeps both the water and its touch targets on the same veins.
function rainAgain(still=false){
  const p=items[0]
  p.turn=0;p.pitch=.18
  pond.drops=[{x:-.108,y:-.091,r:.059},{x:.11,y:-.047,r:.047}]
  pond.storm=still||reduced?null:clock
  pond.slide=null
  pond.played=false
  dirty=true
}
function dropPoint(d){
  const p=items[0],s=p.size*U,c=Math.cos(p.turn),a=Math.sin(p.turn)
  return [p.x+s*(d.x*c-d.y*a)/W,p.y+s*(d.x*a+d.y*c)/H]
}
function dropAt(x,y){
  let best,distance=Infinity
  for(const d of pond.drops){
    const [u,v]=dropPoint(d),r=Math.hypot((u-x)*W,(v-y)*H)
    if(r<Math.max(30,d.r*U*.98)&&r<distance){best=d;distance=r}
  }
  return best
}
function dragDrop(d,x,y){
  if(!pond.drops.includes(d)||pond.slide)return
  pond.storm=null
  const p=items[0]
  d.x=(x-p.x)*W/(p.size*U)
  d.y=(y-p.y)*H/(p.size*U)
  const other=pond.drops.find(b=>b!==d)
  if(other&&Math.hypot(other.x-d.x,other.y-d.y)<other.r+d.r){
    rollRain('merge')
  }else if(Math.hypot(d.x/.19,(d.y+.065)/.234)>1){
    d.x=clamp(d.x,-.17,.17);d.y=clamp(d.y,-.22,.16)
    rollRain('drip')
  }
}
function touchRain(h,x,y){
  if(pond.slide)return
  if(h.drag&&h.drop){
    if(pond.drops.includes(h.drop))waterAction('roll',{},false)
    return
  }
  if(!hit(x,y)&&!h.drop){ripple(x,y);dirty=true;return}
  if(h.drag)return rollRain('drip')
  rollRain(pond.drops.length>1?'merge':'drip')
}
function rollRain(type){
  if(pond.slide)return
  if(!pond.drops.length){
    rainAgain();waterAction('dew');return
  }
  pond.storm=null
  pond.slide={type,at:clock,start:pond.drops.map(d=>({...d}))}
  waterAction(type)
}
function rainMotion(){
  const p=items[0],s=pond.slide
  if(pond.storm!==null&&(reduced||clock-pond.storm>1.8))pond.storm=null
  if(!s)return
  const t=reduced?3:clock-s.at
  const merge=s.start.length>1&&s.type!=='roll'
  const a=clamp(t/.65),q=a*a*(3-2*a)
  if(t<.65||s.type==='roll'){
    for(let i=0;i<pond.drops.length;i++){
      const d=pond.drops[i],from=s.start[i]
      d.x=mix(from.x,s.type==='roll'?(i?.046:-.054):0,q)
      d.y=mix(from.y,s.type==='roll'?from.y+.072:.008,q)
    }
    if(a===1)pond.slide=null
    return
  }
  if(merge&&pond.drops.length>1){
    // Approximate a spherical cap. Two droplets conserve their combined volume.
    pond.drops=[{x:0,y:.008,r:Math.cbrt(s.start.reduce((n,d)=>n+d.r**3,0))}]
    tone(380)
  }
  if(s.type!=='drip'){pond.slide=null;return}
  const d=pond.drops[0],v=clamp((t-.65)/1.05)
  // Roll along the right vein, then clear the leaf and land above the controls.
  p.turn=.20*Math.sin(PI*v)
  p.pitch=.18+.32*Math.sin(PI*v)
  d.x=.49*v**1.7
  d.y=.008+.22*v*v
  if(v===1){
    const [x,y]=dropPoint(d)
    ripple(x,y,1.25);tone(290)
    pond.drops=[];pond.slide=null
    pond.played=false
    if(!preview)cue()
  }
}
function drawRain(ctx){
  const storm=pond.storm===null?2:clock-pond.storm
  if(storm<1.8){
    ctx.lineWidth=Math.max(1,U*.002)
    for(let i=0;i<36;i++){
      const t=clamp((storm-(i*.073%1.14))/.56),x=(i*.618%1)*W,y=(.08+.83*t)*H
      ctx.strokeStyle='rgba(228,250,255,'+.39*Math.sin(PI*t)+')'
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.007*U,y-.036*U);ctx.stroke()
    }
  }
  pond.drops.forEach((d,i)=>{
    const at=dropPoint(d),fall=clamp((storm-i*.29)/.56)
    const x=at[0]*W,y=at[1]*H-(1-fall*fall)*H*.45
    const r=Math.max(10,d.r*items[0].size*U)*(fall<1?.59:1)
    ctx.save()
    ctx.translate(x,y)
    ctx.shadowColor='#281405ad';ctx.shadowBlur=r*.39;ctx.shadowOffsetY=r*.24
    ctx.beginPath();ctx.arc(0,0,r,0,2*PI);ctx.fillStyle='#233d346e';ctx.fill()
    ctx.shadowColor='transparent'
    ctx.clip()
    const src=r*ratio*.66
    ctx.drawImage(canvas,x*ratio-src,y*ratio-src,2*src,2*src,-r,-r,r*2,r*2)
    const sheen=ctx.createRadialGradient(0,r*.24,r*.22,0,0,r)
    sheen.addColorStop(0,'#fffae022');sheen.addColorStop(.67,'#1e48454f')
    sheen.addColorStop(.89,'#10242ba9');sheen.addColorStop(1,'#f7ffffbd')
    ctx.fillStyle=sheen;ctx.fill()
    const sky=ctx.createLinearGradient(0,-r,0,r)
    sky.addColorStop(0,'#d5f3ffcd');sky.addColorStop(.4,'#e6f3ff11');sky.addColorStop(1,'#fffde192')
    ctx.fillStyle=sky;ctx.fill()
    ctx.fillStyle='#ffffffec'
    ctx.beginPath();ctx.ellipse(-r*.31,-r*.5,r*.28,r*.125,-.4,0,PI*2);ctx.fill()
    ctx.beginPath();ctx.arc(r*.16,-r*.61,r*.082,0,PI*2);ctx.fill()
    ctx.restore()
  })
}
