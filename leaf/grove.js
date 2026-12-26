// The first leaf stays under the same finger. Only the leaf carrying the
// ladybird sends it across, so the other player can choose when to reply.
let grove=null
function leafRoll(p){
  return (p.id&&grove?grove.turned:flipped)?PI:0
}
function inviteBug(side=0){
  grove.turned=false
  grove.bug={side,at:clock,arriving:true}
  const small=newLeaf(1)
  if(!reduced)Object.assign(small,{x:small.x-.072,y:small.y+.09,turn:-1.2,size:.15})
  items.push(small)
  dirty=true
}
function toggleBug(){
  releaseHands()
  if(grove.bug){
    items.pop()
    grove={flips:2,bug:null}
    recentPlay=null
  }else{
    inviteBug()
    recentPlay={type:'beetle'}
  }
  ui()
}
function bugButton(){
  const on=!!grove.bug
  return btn('bug','<img alt="" src="'+bugIcon+'">'+(on?'收起来':'小瓢虫'),'','','aria-pressed="'+on+'"')
}
function sendBug(id){
  const b=grove.bug
  if(id!==b.side||!reduced&&!b.arriving&&clock-b.at<1.1)return false
  const {x,y}=visitorPose()
  grove.bug={side:1-id,at:clock,from:[x,y]}
  if(reduced)grove.wind=undefined
  record('beetle',{play:'beetle',dual:true,id})
  if(!preview){
    $('line').textContent=id?'给我':'给你'
    captionTime=clock+2.6
  }
  return true
}
function leavesTouch(h){
  const p=items[1-h.p.id]
  return Math.hypot((h.x-p.x)*W,(h.y-p.y)*H)<.235*U
}
function rustle(){
  if(!reduced&&clock-grove.wind<2.8)return
  grove.wind=clock
  dirty=true
  record('breeze',{play:'beetle',dual:true,id:grove.bug.side})
  if(!preview){
    $('line').textContent=descriptions.breeze
    captionTime=clock+2.6
  }
}
// A single, bounded gust, drawn behind both touch targets. No new sound,
// burst of light or timer to beat. Reduced motion shows a still arrangement.
function fallingLeaves(){
  const leaves=[]
  if(grove.wind==null||clock-grove.wind>4.5&&!reduced)return leaves
  for(let i=0;i<9;i++){
    const t=reduced?.28+.44*((i*3)%7)/6:(clock-grove.wind-(i*5%9)*.115)/(2.45+.22*(i%5))
    if(t<=0||t>=1)continue
    const phase=2.4*i+9*t,wave=Math.sin(phase)
    leaves.push({x:.071+.106*i+.069*wave*U/W,y:1.13*t-.076+.036*Math.cos(phase),
      size:.093+.025*(i%4),kind:kinds[(i*2+1)%3],pitch:.48*wave,
      roll:reduced?0:.88*Math.cos(phase*.79),turn:i*.92+1.15*wave,phase,bend:1.3,
      opacity:clamp(t*8)*clamp((1-t)*5)*.94})
  }
  return leaves
}
function visitorPose(){
  const b=grove.bug,p=items[b.side]
  const age=clock-b.at
  const t=reduced?1:clamp(age/(b.arriving?1.52:1.15))
  const u=t*t*(3-2*t),lift=Math.sin(PI*u),walk=reduced?0:Math.sin(clock*1.23)
  const dx=(b.side?.037:-.037)+.021*walk,dy=-.054+.012*walk
  const X=p.x+p.size*U/W*(dx*Math.cos(p.turn)-dy*Math.sin(p.turn))
  const Y=p.y+p.size*U/H*(dx*Math.sin(p.turn)+dy*Math.cos(p.turn))
  const [sx,sy]=b.from||[p.x+.18*U/W,p.y+.22*U/H]
  const angle=b.side?-1:1
  return {x:mix(sx,X,u),y:mix(sy,Y,u)-(b.arriving?.09:.215)*lift*U/H,
    turn:(b.arriving?-.73:angle*(-1.12+2.35*u))+.21*walk,
    spread:Math.min(1,3*lift),lift,opacity:b.arriving?clamp(t*4):1}
}
function drawVisitor(){
  const c=clearSurface()
  const {x,y,turn,spread,lift,opacity}=visitorPose()
  const size=clamp(U*.115,44,130)*(1+.19*lift)
  c.save()
  c.translate(x*W,y*H)
  c.scale(size/120,size/120)
  c.globalAlpha=opacity
  c.rotate(turn)
  drawLadybird(c,spread,reduced?0:clock)
  c.restore()
}

// Top view. Two hard wing covers open over transparent flight wings.
// Each leg has a moving knee and foot, with opposite tripods alternating.
function drawLadybird(c,open,time){
  function oval(x,y,w,h,fill){
    c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2)
    c.fillStyle=fill;c.fill()
  }
  function line(color,width,...pts){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath()
    c.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    c.stroke()
  }
  const ink='#170f0f',ivory='#fff7d9'
  c.lineCap=c.lineJoin='round'
  const shadow=shades(c.createRadialGradient(0,7,15,0,7,57),[[0,'#230b06bc'],[.56,'#1c0b0690'],[1,'#2d160500']])
  oval(0,7,57,57,shadow)
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    for(let j=0;j<3;j++){
      const stride=Math.sin(time*5+j*PI)*side*4
      const knee=[38,44,38][j],y=[-27,2,32][j]+stride
      const foot=knee+[4,9,6][j],end=y+[-11,0,11][j]+stride*.37
      line(ink,3.6,22,18*j-18,knee,y,foot,end)
      line('#47302a',2,foot,end,foot+2,end+j*3-3)
    }
    const sway=Math.sin(time*3)*3
    line(ink,1.8,7,-41,15,-51,23+sway,-54)
    oval(23+sway,-54,2.1,1.7,ink)
    c.restore()
  }
  const black=shades(c.createRadialGradient(-10,-31,1,1,-27,39),[[0,'#586369'],[.45,'#201f22'],[1,'#0a0808']])
  oval(0,6,33,40,ink)
  oval(0,-38,15,12,black)
  oval(0,-25,26,18,black)
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    oval(19,-28,6,9,ivory)
    oval(15,-33,6,4,ivory)
    oval(7,-43,3.1,2.3,ivory)
    if(open){
      c.save();c.translate(7,-16)
      c.rotate(-open*(1.05+.32*Math.sin(time*23)))
      const len=80*open
      oval(0,len*.5,16*open,len*.5,'#fff2d7a8')
      line('#fff6e2cc',1.3,0,0,7,len*.51,1,len*.98)
      line('#84685388',1,0,0,-8,len*.67,0,len*.93)
      c.restore()
    }
    c.translate(1,-21);c.rotate(-open*.79);c.translate(-1,21)
    c.beginPath()
    c.moveTo(0,-23);c.bezierCurveTo(22,-29,38,-19,37,9)
    c.bezierCurveTo(36,33,21,49,0,48);c.closePath()
    c.fillStyle=shades(c.createRadialGradient(-side*12,-9,2,0,8,43),
      [[0,'#ff9f51'],[.34,'#ff4a18'],[.66,'#df2108'],[.92,'#a20f03'],[1,'#5a1005']])
    c.fill();c.strokeStyle='#49140d';c.lineWidth=1.65;c.stroke()
    c.clip()
    for(const [x,y,r] of [[0,-20,7.5],[23,-9,6.4],[14,10,8.5],[25,26,5.8]])oval(x,y,r,r*.97,ink)
    const gloss=shades(c.createRadialGradient(0,4,13,0,2,38),[[0,'#ffebca00'],[.79,'#fff6cd00'],[1,'#ffdc8185']])
    oval(0,9,39,44,gloss)
    c.rotate(.28*side)
    oval(12,-13,10,5,side===-1?'#fffbe6a1':'#fff6d635')
    oval(17,-12,3,2,'#ffffee99')
    c.restore()
  }
}
const bugIcon=(()=>{
  const img=document.createElement('canvas')
  img.width=img.height=128
  const c=img.getContext('2d')
  c.translate(64,64);c.rotate(.43);drawLadybird(c,0,0)
  return img.toDataURL()
})()
