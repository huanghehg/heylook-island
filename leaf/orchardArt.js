// Full-size orchard illustrations sit on the existing transparent touch surface.
function fruitOval(c,x,y,w,h,paint){
  c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2)
  c.fillStyle=paint;c.fill()
}
function shades(g,colors){
  for(const [at,color] of colors)g.addColorStop(at,color)
  return g
}
function layApple(c,id,spot,angle=0,cut=false,shadow=false){
  const [x,y,size]=spot,w=size*U
  c.save()
  c.translate(x*W,y*H);c.rotate(angle)
  if(shadow){
    c.shadowColor='#26140588';c.shadowOffsetY=w*.065*ratio;c.shadowBlur=w*.096*ratio
  }
  c.drawImage(textures[fruitArt(id,cut)],-w/2,-w/2,w,w)
  c.restore()
}
function fruitTable(c,top){
  c.drawImage(textures.oak,0,top*H,W,(1-top)*H)
  const light=shades(c.createLinearGradient(0,0,W,0),[[0,'#38230965'],[.53,'#ffd59a11'],[1,'#30180b40']])
  c.fillStyle=light;c.fillRect(0,top*H,W,(1-top)*H)
}
function drawHarvest(c){
  const o=orchard,t=reduced?0:clock
  const [x,y,s]=basketSpot(),w=U*s
  const left=x*W-w/2,top=y*H-w*.151
  fruitTable(c,y+.066)
  // Each stem meets the underside of the fruiting bough.
  const angle=Math.sin(t*1.38)*.009
  const span=.76*W,height=Math.min(.43*H,.47*W)
  for(let id=0;id<fruitCount();id++){
    const [x,y,w]=treeSpot(id)
    const u=x*W+.055*w*U,v=y*H-.471*w*U
    // Anchor each fruit at the corresponding bend in the painted branch.
    const joint=H*.268+height*(x<.50?.004:x<.72?-.071:-.283)+angle*(u-W)
    c.beginPath();c.moveTo(u-9,joint)
    c.quadraticCurveTo(u-13,mix(joint,v,.54),u,v)
    c.lineWidth=U*.009;c.strokeStyle='#604122';c.stroke()
  }
  c.save();c.translate(W,.268*H);c.rotate(angle)
  c.drawImage(textures.limb,-.705*W-300/1340*span,-535/570*height,1640/1340*span,970/570*height)
  c.restore()
  const shade=c.createRadialGradient(x*W,top+w*.49,w*.04,x*W,top+w*.49,w*.49)
  shade.addColorStop(0,'#281600b3');shade.addColorStop(1,'#30140000')
  c.save();c.translate(0,(top+w*.49)*.79);c.scale(1,.21)
  fruitOval(c,x*W,top+w*.49,w*.49,w*.49,shade);c.restore()
  const basket=name=>c.drawImage(textures[name],left,top,w,w*.5463)
  basket('wickerBack')
  const above=[]
  for(let id=0;id<fruitCount();id++){
    const grip=partnerHand('fruit',id)
    const [u,v,d]=treeSpot(id)
    const flight=o.falls.find(a=>a.id===id)
    if(flight){
      const k=reduced?1:clamp((clock-flight.at)/(flight.drag?.46:.91))
      const [tx,ty,size]=fruitInBasket(id),[sx,sy]=flight.from
      const travel=1-(1-k)**2
      const arc=(flight.drag?.035:.112)*U/H*Math.sin(k*PI)
      const pos=[mix(sx,tx,travel),mix(sy,ty,k*k)-arc,mix(d,size,k)]
      const paint=()=>layApple(c,id,pos,-.33*Math.sin(PI*k)+.09*id)
      if(k<.76)above.push(paint)
      else paint()
      if(k===1){o.falls.splice(o.falls.indexOf(flight),1);tone(292);cue()}
    }else if(o.bag.includes(id)){
      layApple(c,id,fruitInBasket(id),id*.12-.085)
    }else if(grip?.drag){
      above.push(()=>layApple(c,id,[grip.x,grip.y,d],.11,false,true))
    }else{
      const sway=.017*Math.sin(t*1.66+id)
      layApple(c,id,[u+sway*d*U/W,v,d],2*sway)
    }
  }
  basket('wicker')
  for(const paint of above)paint()
}
function faucet(c,active){
  const spout=W*.5,level=.19*H,d=U*.061
  const metal=shades(c.createLinearGradient(0,level-d/2,0,level+d/2),
    [[0,'#69401b'],[.08,'#b6854f'],[.26,'#fff0b0'],[.45,'#c7924b'],[.79,'#6b451c'],[.94,'#916431'],[1,'#492d14']])
  c.beginPath();c.moveTo(W+20,level);c.lineTo(spout+d*.76,level)
  c.quadraticCurveTo(spout,level,spout,level+d*.84)
  c.lineWidth=d;c.strokeStyle=metal;c.stroke()
  const ring=(x,y,w,h)=>{
    c.fillStyle=shades(c.createLinearGradient(x-w/2,y,x+w/2,y),
      [[0,'#523118'],[.15,'#c5945a'],[.36,'#fff0bb'],[.68,'#926127'],[.88,'#734624'],[1,'#b38b50']])
    c.beginPath();c.roundRect(x-w/2,y,w,h,d*.073);c.fill()
  }
  const handle=W*.666
  ring(spout,level+.62*d,d*1.12,d*.39)
  fruitOval(c,spout,level+d,d*.495,d*.074,'#372b1e')
  ring(handle,level-.91*d,d*.47,d*.52)
  ring(handle,level-.64*d,1.25*d,d*1.28)
  c.save()
  c.translate(handle,level-.98*d)
  c.scale(active?.35:1,1)
  c.fillStyle=shades(c.createLinearGradient(0,-.21*d,0,.21*d),[[0,'#feaa6e'],[.41,'#be4726'],[1,'#6c2111']])
  c.beginPath();c.roundRect(-1.27*d,-.19*d,2.54*d,.4*d,d*.18);c.fill();c.restore()
  return level+d
}
function drawWash(c){
  const o=orchard,t=reduced?0:clock,h=partnerHand('wash')
  const elapsed=clock-o.washedAt
  const flow=o.open||partnerHand('tap')||h||!reduced&&elapsed<1.34
  const cx=.5*W,cy=.577*H,r=.341*U
  fruitTable(c,.57)
  const spout=faucet(c,flow)
  fruitOval(c,cx,cy+.38*r,r*.936,r*.104,'#2c1b0a87')
  const enamel=shades(c.createLinearGradient(cx-r,0,cx+r,0),
    [[0,'#627b73'],[.15,'#c9d8c6'],[.34,'#fffcec'],[.73,'#dfddc6'],[.96,'#94a097'],[1,'#52635a']])
  c.beginPath();c.moveTo(cx-r,cy)
  c.bezierCurveTo(cx-r*.94,cy+r*.44,cx-r*.63,cy+r*.461,cx,cy+r*.465)
  c.bezierCurveTo(cx+r*.66,cy+r*.464,cx+r*.94,cy+r*.44,cx+r,cy)
  c.fillStyle=enamel;c.fill()
  fruitOval(c,cx,cy,r*1.019,r*.243,'#224c57')
  fruitOval(c,cx,cy,r*.992,r*.221,'#d3e4da')
  fruitOval(c,cx,cy+r*.018,r*.95,r*.184,shades(c.createLinearGradient(0,cy-.18*r,0,cy+.19*r),
    [[0,'#487878'],[.57,'#80aca5'],[1,'#d2e7d7']]))
  if(flow){
    const stream=shades(c.createLinearGradient(cx-r*.063,0,cx+r*.063,0),
      [[0,'#cff4fe99'],[.19,'#f3ffffce'],[.5,'#b2e5f69a'],[.82,'#8ddfefbd'],[1,'#ffffffaf']])
    c.fillStyle=stream
    c.fillRect(cx-r*.063,spout,r*.126,cy-spout)
    for(let i=0;i<21;i++){
      const a=(i*.618+t*1.8)%1
      fruitOval(c,cx+r*.045*Math.sin(73*i),mix(spout,cy,a),r*.005,r*.027,'#ffffffad')
    }
  }
  const age=reduced?(o.splash ? .36 : 2):clock-o.burst
  if(flow||age<1){
    const x=o.splash&&age<1?o.splash[0]*W:cx
    for(let i=0;i<3;i++){
      const k=(i/3+(reduced?.53:clock*1.18))%1
      c.strokeStyle='rgba(240,255,255,'+.78*(1-k)+')';c.lineWidth=r*.008
      c.beginPath();c.ellipse(x,cy+.02*r,Math.min(.9*r,r-Math.abs(x-cx))*k,.16*r*k,0,0,PI*2);c.stroke()
    }
  }
  const spot=appleSpot()
  const turn=h?clamp((h.x-h.x0)*4,-.57,.57):reduced?0:.1*Math.sin(t*4)*clamp(1-elapsed/1.5)
  layApple(c,o.fruit,spot,turn,false,true)
  const size=spot[2]*U
  if(flow){
    for(let i=0;i<9;i++){
      const f=(t*1.2+i/9)%1
      const x=cx+size*(i%2?1:-1)*(.02+.046*(i%3)+.23*f)
      const y=spot[1]*H+size*(-.33+.075*(i%3)+.50*f*f)
      fruitOval(c,x,y,size*.012,size*.024,'#ecffffcc')
    }
  }
  if(o.washed.includes(o.fruit)||h){
    for(let i=0;i<21;i++){
      const a=2.4*i,l=size*Math.sqrt(i/21)*.389
      const x=cx+l*Math.cos(a+turn),y=H*spot[1]+size*.04+l*Math.sin(a+turn)
      const k=size*(.009+.01*(i%3))
      fruitOval(c,x,y,k,k,'#360e1370')
      fruitOval(c,x,y-k*.23,k*.87,k*.92,'#dff8ff74')
      fruitOval(c,x-.31*k,y-.61*k,.32*k,.23*k,'#fffee9')
    }
  }
  if(flow||age<1.13){
    for(let i=0;i<38;i++){
      const a=(i*.619+t*1.14)%1
      const side=i%2?1:-1
      const splash=o.splash&&age<1.12
      const x=(splash?o.splash[0]*W:cx)+side*r*((splash?0:.31)+a*(.18+.56*(i%5)/5))
      const y=(splash?o.splash[1]*H:cy-r*.38)-r*.32*Math.sin(PI*a)+(splash?0:r*.37*a*a)
      fruitOval(c,x,y,r*.014*(1-a),r*.021*(1-a),'#edffffd4')
    }
  }
}
function drawPlate(c,side){
  const [x,y,size]=plateSpot(side),r=U*size*.5,ink=side?'#bc5f34':'#16717d'
  c.save()
  c.translate(x*W,y*H)
  c.shadowBlur=.14*r*ratio;c.shadowColor='#1d100b85';c.shadowOffsetY=.078*r*ratio
  const shade=shades(c.createRadialGradient(-r*.066,-r*.05,0,0,0,r),
    [[0,'#fffdf2'],[.60,'#faf6e5'],[.7,'#d8d6ca'],[.83,'#fcfcee'],[.939,'#fffbef'],[1,'#cbc6b5']])
  fruitOval(c,0,0,r,r,shade)
  c.shadowColor='transparent'
  c.strokeStyle=ink;c.lineWidth=.018*r
  c.beginPath();c.arc(0,0,r*.936,0,PI*2);c.stroke()
  for(let i=0;i<32;i++){
    c.rotate(PI/16)
    fruitOval(c,0,r*.866,r*.014,r*.014,ink)
  }
  c.restore()
}
function drawPicnic(c){
  const o=orchard
  drawPlate(c,0);drawPlate(c,1)
  if(!o.split)return layApple(c,o.fruit,appleSpot(),-.094,false,true)
  for(const id of [0,1]){
    const grip=partnerHand('half',id),m=o.moves[id]
    const target=halfSpot(id)
    const k=reduced?1:clamp(m?(clock-m.at)/.54:(clock-o.splitAt)/.78)
    const q=k*k*(3-2*k)
    const start=m?.from||appleSpot()
    const spot=target.map((v,i)=>mix(start[i]??v,v,q))
    if(grip?.drag){spot[0]=grip.x;spot[1]=grip.y}
    else spot[1]-=.048*U/H*Math.sin(PI*k)
    layApple(c,o.fruit,spot,(id?1:-1)*.114*q,true,true)
  }
}
function drawOrchard(){
  const c=clearSurface()
  if(orchard.play==='orchard')drawHarvest(c)
  else if(orchard.play==='wash')drawWash(c)
  else drawPicnic(c)
}
