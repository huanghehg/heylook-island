// Draw the open palm and knitted cuff once per side. The leaf stays on the
// same flexible mesh as in the woods, above the palm and its contact shadow.
const palmArt=[]
function paintPalm(right){
  const art=document.createElement('canvas')
  art.width=552;art.height=1520
  const c=art.getContext('2d')
  c.scale(2,2);c.translate(115,210)
  const fill=(path,color)=>{
    c.fillStyle=color;c.fill(new Path2D(path))
  }
  const stroke=(path,color,width)=>{
    c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(path))
  }
  const wash=(x,y,w,h,color)=>{
    c.save();c.translate(x,y);c.scale(w,h)
    const g=c.createRadialGradient(0,0,.03,0,0,1)
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  c.lineCap=c.lineJoin='round'
  const shape=new Path2D(`M-47 126 Q-44 84 -55 62 C-73 29 -74 -3 -76 -34
    C-79 -55 -91 -91 -90 -108 C-89 -124 -72 -127 -66 -111 L-49 -58 Q-45 -51 -46 -61
    C-50 -92 -57 -130 -54 -150 C-51 -169 -29 -170 -26 -150 L-15 -67 Q-13 -58 -11 -67
    C-10 -100 -14 -150 -9 -172 C-5 -192 20 -193 21 -171 Q23 -134 22 -70 Q23 -58 26 -69
    L37 -145 C41 -167 67 -167 68 -146 C69 -120 59 -80 60 -52 Q61 -35 62 -19
    C63 -8 73 -11 81 -23 C91 -40 96 -56 111 -64 C129 -76 143 -65 135 -49
    Q113 -11 98 23 C90 43 75 56 61 68 Q49 84 53 129 Z`)
  c.save()
  c.clip(shape)
  const skin=shades(c.createLinearGradient(-80,5,100,-16),[
    [0,'#bb6849'],[.14,'#e49368'],[.42,'#f7b886'],[.76,'#ffd49d'],[1,'#e5996b']])
  c.fillStyle=skin;c.fillRect(-110,-200,260,360)
  wash(-10,93,96,52,'#933f2f99')
  wash(4,0,70,70,'#d7664466')
  wash(55,15,44,48,'#ffdfada6')
  wash(-40,-5,28,72,'#ffce948a')
  // Finger pads and flexion creases follow each finger's own axis.
  for(const [x,y,angle,r,len] of [[-79,-112,-.28,12,76],[-41,-152,-.107,15,100],[6,-174,.007,16,119],[53,-148,.124,16,101],[125,-57,.58,18,79]]){
    c.save();c.translate(x,y);c.rotate(angle)
    wash(-r*.86,len*.48,r*.94,len*.91,'#923e32a8')
    wash(r*.67,len*.32,r*.57,len*.85,'#fff4c1bd')
    wash(0,1,r*1.4,33,'#ec7757bb')
    wash(3,0,r*.91,15,'#ffdaa48c')
    for(const u of len<80?[.38,.76]:[.24,.56,.94]){
      c.save();c.translate(0,len*u)
      stroke('M-10 0 Q-4 3 8 -1','#b14b3666',1.35)
      stroke('M-8 3 Q-2 5 4 3','#ac4e382e',.9)
      c.restore()
    }
    c.restore()
  }
  wash(51,37,38,46,'#ffa17884')
  wash(-37,37,37,44,'#f27e6177')
  wash(46,3,26,41,'#ffeabeb0')
  wash(-8,-39,81,23,'#ffdc9eae')
  stroke('M-64 -23 C-35 -17 -23 0 21 -14 M-48 7 Q-9 -18 45 -24 M54 -12 C16 -8 9 20 14 53 M-26 77 Q1 82 36 71','#b4513b66',1.9)
  stroke('M57 -10 C25 -6 13 16 16 46 M-61 -21 Q-34 -9 -20 -9 M-24 80 Q7 85 39 73','#fff2c88c',1.55)
  c.lineWidth=6;c.strokeStyle='#86352430';c.stroke(shape)
  c.restore()
  const wool=right?['#163c3e','#285859','#4d8880','#79ac96','#31615a']:['#904623','#b7652b','#e19b40','#fac56c','#b6662a']
  const knit=shades(c.createLinearGradient(-69,0,70,0),wool.map((color,i)=>[i/4,color]))
  fill('M-62 121 Q-76 135 -70 145 L-92 551 H112 L77 154 Q79 128 58 118 Z',knit)
  for(let x=-61;x<70;x+=11){
    for(let y=145;y<550;y+=13){
      stroke('M'+(x-4)+' '+y+' q1 5 4 9 q4 -5 4 -9','#fff6c533',2.8)
    }
  }
  fill('M-54 86 Q2 94 59 82 Q67 82 68 93 L72 133 Q70 141 60 144 Q-4 157 -62 142 Q-68 141 -67 131 L-65 95 Q-64 85 -54 86Z',knit)
  for(let x=-60;x<=62;x+=8){
    const y=94-x*x*.0015
    stroke('M'+x+' '+y+' l'+(x*.056)+' 50','#1d242e4d',3.7)
    stroke('M'+(x+2.2)+' '+y+' l'+(x*.056)+' 50','#fff6cd50',3)
  }
  stroke('M-60 94 Q-1 105 63 91 M-60 101 Q-1 112 63 98','#ffe3afbd',3.1)
  stroke('M-60 142 Q0 156 67 141','#2118054a',4)
  // Fixed paper grain keeps the soft shading still, even on a moving hand.
  const pixels=c.getImageData(0,0,art.width,art.height)
  let seed=227
  for(let i=0;i<pixels.data.length;i+=4){
    if(!pixels.data[i+3])continue
    seed=seed*16807%2147483647
    const grain=(seed/2147483647-.5)*(i<art.width*4*590?13:33)
    for(let channel=i;channel<i+3;channel++)pixels.data[channel]+=grain
  }
  c.putImageData(pixels,0,0)
  return art
}

function handPlay(){return !!(grove?.offer||grove?.palms)}
function openPalm(){
  return grove&&!zoom&&!backlit&&(handPlay()||!preview&&(grove.flips||grove.bug||held.size))
}
function palmSpot(right){
  if(!handPlay())return [W/H<1.13?.899:.864,.66,.00093]
  const rise=grove.palms?.rise[Number(right)]||0
  return [right?.742:.258,.608-.119*rise,.00153]
}
function atPalm(x,y,right=true){
  const [px,py,scale]=palmSpot(right)
  const dx=(x-px)*W/U*(right?1:-1),dy=(y-py)*H/U
  return Math.hypot(dx+scale*38,dy+scale*34)<Math.max(.108,scale*134)
}
let lastPalmView=''
function drawPalms(){
  const layer=$('palms')
  layer.hidden=!openPalm()
  if(layer.hidden)return
  const start=grove.palms?.at??(grove.palmAt??=clock)
  const coming=reduced||grove.offer?0:(1-clamp((clock-start)/.54))**2
  const reach=!grove.palms&&[...hands.values()].some(h=>h.receive||h.drag&&atPalm(h.x,h.y))
  const view=[W,H,ratio,handPlay(),reach,coming,...(grove.palms?.rise||[]).map(v=>v.toFixed(3))].join(',')
  if(view===lastPalmView)return
  lastPalmView=view
  const c=clearSurface(layer)
  for(const i of grove.palms?[0,1]:[1]){
    const target=palmSpot(i)
    const from=i&&grove.palms?.from
    const [x,y,scale]=from?target.map((v,j)=>mix(v,from[j],coming)):target
    const art=palmArt[i]??=paintPalm(i)
    c.save()
    const slide=handPlay()?0:coming
    c.translate(x*W+U*slide*.32,y*H+U*((i?.12*slide:.42*coming)-(reach?.028:0)))
    c.scale((i?1:-1)*scale*U,scale*U)
    c.rotate(handPlay()?-.84-(from?.19*coming:0):-1.03)
    c.drawImage(art,-115,-210,276,760)
    c.restore()
  }
}
function palmPosition(id){
  if(!grove.palms)return [.327,.505,.42,.15,-.25]
  const right=id===grove.palms.right
  const [x,y]=palmSpot(right)
  return [x+(right?-.044:.044)*U/W,y-.059*U/H,.283,.27,right?-.51:.51]
}
function handTools(){
  return (grove.palms?btn('offer','再递一次','rotate'):'')+btn('echo-peek','藏叶子','hand')+btn('wood','回林间','leaf')
}
function returnToWood(offer=false){
  releaseHands()
  grove={flips:0,bug:null,offer}
  recentPlay=null
  flipped=false
  items=[newLeaf(0)]
  ui()
}
function notePalm(type,args){
  if(preview)return
  record(type,{play:'hands',dual:true,...args})
  $('line').textContent=descriptions[type]
  captionTime=clock+2.6
}
function passToPalm(id){
  releaseHands()
  const from=handPlay()?null:palmSpot(true)
  grove={palms:{right:id,rise:[0,0],at:clock,from}}
  flipped=false
  if(!items[1]){
    const p=newLeaf(1)
    if(!reduced)p.y=1.14
    items.push(p)
  }
  for(const p of items){
    p.roll=0
    if(reduced)Object.assign(p,home(p))
  }
  ui()
  notePalm('handOver',{id})
  tone(330)
}
// Each player lifts independently. A second launch before the first landing
// sends both leaves to the other palm. A drag can make the same trip at rest.
function throwPalm(id,across=false){
  const palms=grove.palms,right=palms.right,p=items[id],other=items[1-id]
  const exchange=!held.has(other.id)&&(across||other.flight?.single)
  if(exchange)palms.right=1-right
  for(const leaf of exchange?items:[p]){
    const side=leaf.id===palms.right
    leaf.flight={at:clock,single:!exchange,x:leaf.x,y:leaf.y,turn:leaf.turn,roll:leaf.roll,phase:leaf.phase,
      size:leaf.size,pitch:leaf.pitch,height:side&&exchange?.158:.344,duration:reduced?.55:exchange?2.28:2.43}
  }
  notePalm(exchange?'trade':'palmUp',{id,right,across})
  tone(id?494:392);cue();dirty=true
}
function palmMotion(p){
  const f=p.flight
  const [x,y,size,pitch,turn]=palmPosition(p.id)
  const t=clamp((clock-f.at)/f.duration)
  const u=t*t*(3-2*t),dir=x>.5?1:-1
  if(reduced){
    Object.assign(p,{x,y:y-(t<1?.075:0),turn,roll:0,pitch,size})
  }else{
    const air=Math.sin(PI*(1-(1-t)**1.46))
    const swing=Math.sin(t*PI*3.5)*air
    p.x=mix(f.x,x,u)+dir*U/W*(.043*swing-(f.single?.074:0)*air)
    p.y=mix(f.y,y,u)-Math.max(0,Math.min(f.height,f.y-.175))*air+.019*swing
    p.pitch=mix(f.pitch,pitch,u)+.73*swing;p.turn=mix(f.turn,turn,u)+dir*(.9*air+.46*swing)
    p.roll=mix(f.roll,PI*2,u);p.phase=f.phase+9*t;p.bend=1+.6*air;p.size=mix(f.size,size,u)*(1-.23*air)
  }
  if(t>=1){p.flight=null;p.roll=0;cue();dirty=true}
}
function liftPalms(dt){
  const palms=grove.palms
  const up=id=>Number(held.has(id)&&!held.get(id).drag)
  approach(palms.rise,[up(1-palms.right),up(palms.right)],dt,12)
}
function palmExample(){
  if(!grove.palms)return {page,kind,type:'handOver',args:{play:'hands',id:0}}
  const right=grove.palms.right
  return {page,kind,type:'trade',args:{play:'hands',id:right,right}}
}
