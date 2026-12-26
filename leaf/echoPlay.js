// Four short games share their original setting with the main story.
function touchClip(h,x,y){
  if(h.peg){
    if(h.used)return
    if(echo.pinned!==null){
      echo.fall=echo.pinned;echo.pinned=null;echo.at=clock;echo.opened=true
    }else echo.opened=!echo.opened
  }else{
    const id=h.x0<.5?0:1
    const holder=[...hands.values()].find(g=>g.peg)
    if(holder)holder.used=true
    if(echo.pinned===id){
      echo.fall=id;echo.pinned=null;echo.at=clock
    }else{
      if(echo.pinned!==null){echo.fall=echo.pinned;echo.at=clock}
      echo.pinned=id;echo.opened=false
    }
  }
  echoRemember();tone(348)
}
function paintClip(c){
  const t=reduced?1:clamp((clock-echo.at)/1.08)
  c.drawImage(textures.cloth,0,.589*H,W,.411*H)
  c.fillStyle='#78442154';c.fillRect(0,.589*H,W,.018*U)
  for(const [dy,w,color] of [[.004,.018,'#693914'],[0,.016,'#c18d50'],[-.005,.004,'#ffe5a6']]){
    c.beginPath();c.moveTo(0,.249*H+dy*U)
    c.quadraticCurveTo(W/2,.449*H+dy*U,W,.249*H+dy*U)
    c.lineWidth=w*U;c.strokeStyle=color;c.stroke()
  }
  for(const i of [0,1]){
    const dir=i?1:-1
    const a=echo.pinned===i?0:echo.fall===i?t:1
    const grip=[...hands.values()].find(h=>!h.peg&&h.drag&&Number(h.x0>=.5)===i)
    const x=grip?grip.x:.5+a*dir*.209+Math.sin(PI*a*2)*.045
    const y=grip?grip.y:mix(.35+.125*U/H,.657,a**1.41)
    echoArt(c,i?other():kind,x,y,.264,PI+dir*(a*2.51+.37*Math.sin(a*PI*3)),1,.015)
  }
  const opened=echo.opened||[...hands.values()].some(h=>h.peg&&!h.used)
  c.save();c.translate(.5*W,.32*H);c.scale(U/1000,U/1000)
  c.shadowColor='#38220b80';c.shadowBlur=9;c.shadowOffsetY=8
  for(const dir of [1,-1]){
    c.save();c.rotate(dir*(opened?.235:.039))
    c.fillStyle=shades(c.createLinearGradient(-32,0,32,0),[[0,'#985424'],[.14,'#ffe2a9'],[.8,'#eab473'],[1,'#81411e']])
    c.beginPath();c.roundRect(-32,-141,64,218,11);c.fill()
    c.restore()
  }
  c.shadowColor='transparent'
  fruitOval(c,0,-19,20,20,'#78482a')
  fruitOval(c,0,-19,12,12,'#d99751')
  c.fillStyle='#696048';c.fillRect(-36,14,72,15)
  c.fillStyle='#ede4c8';c.fillRect(-36,16,72,5)
  c.restore()
}
function touchBay(x,y){
  ripple(x,y,.8);tone(294)
  if(echo.play==='dock'){
    if(nearEcho(x,y,.774,.467,.213)||nearEcho(x,y,.879,.421,.121))echo.go=!echo.go
  }else{
    // Short pairs keep their rhythm instead of resetting the first beat.
    const dir=x<.5?-1:1
    if(reduced){
      Object.assign(echo.bird,{face:dir,shake:clock,x:.5+dir*.102})
    }else{
      const at=Math.max(clock,(echo.beats.at(-1)?.at??-2)+.294)
      if(at-clock<.93)echo.beats.push({at,dir})
    }
  }
  echoRemember()
}
function paintBay(c,dt){
  if(echo.play==='dance'){
    echo.beats=echo.beats.filter(b=>clock-b.at<.294&&!reduced)
    const b=echo.beats[0],bird=echo.bird
    const beat=b&&b.at<=clock?Math.sin(PI*(clock-b.at)/.294):0
    if(beat)bird.face=b.dir
    if(!reduced){
      bird.x=.5+.058*beat*bird.face
      bird.y=.61-.043*beat
      if(beat>.73)ripple(bird.x,bird.y,.43)
    }
    drawBird(c,bird)
    return
  }
  if(echo.go&&!reduced)echo.phase+=dt*.79
  approach(echo,{flag:+echo.go},dt,6)
  const t=echo.phase,x=.36+.176*Math.sin(t),y=.595+.061*Math.cos(t)
  c.save();c.translate(x*W,y*H);c.rotate(echo.go&&!reduced?-.051*Math.sin(t*4):0)
  c.scale(U/1000,U/1000)
  const paint=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))}
  const bar=(x,y,w,h,col,r=4)=>{
    c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  for(let i=0;i<4;i++){
    const f=(i+(echo.go&&!reduced?t*2%1:.4))/4
    c.beginPath();c.ellipse(0,0,125+f*106,13+f*43,0,0,PI*2)
    c.lineWidth=2;c.strokeStyle='rgba(240,255,242,'+(.86-f*.77)+')';c.stroke()
  }
  fruitOval(c,0,4,124,14,'#183d3780')
  bar(-7,-244,13,194,'#71441e')
  paint('M-5 -242L-5 -207L-69 -225Z','#ca4727')
  paint('M11 -229Q121 -145 144 -88H11Z','#fff3ca')
  paint('M-21 -199Q-92 -153 -132 -88H-21Z','#ffdd94')
  paint('M-169 -72L-122 2H119L168 -72Z','#973815')
  paint('M-160 -70L-134 -26H135L161 -70Z','#e7642b')
  bar(-173,-81,346,16,'#ffce7c')
  for(const u of [-85,0,85]){
    fruitOval(c,u,-44,15,15,'#ffe5a4');fruitOval(c,u,-44,10,10,'#22413f')
  }
  c.restore()
  c.save();c.translate(.763*W,.461*H);c.scale(U/1000,U/1000)
  bar(-99,138,397,45,'#804020');bar(-105,130,397,31,'#dead6a')
  bar(-12,0,24,134,'#683e21');bar(93,-169,14,305,'#8e5429')
  fruitOval(c,100,-166,15,15,'#ffcb6b')
  bar(-75,-141,150,229,'#d39752',29);bar(-69,-135,138,217,'#193533',26)
  for(const i of [0,1]){
    const z=i*98-75
    const on=!!i===echo.go
    fruitOval(c,0,z,49,49,'#081f23')
    fruitOval(c,0,z,42,42,on?i?'#53e589':'#ff5534':'#3e5652')
    if(on)fruitOval(c,-13,z-18,14,8,'#ffffbca8')
  }
  c.translate(107,25-178*echo.flag)
  paint('M0 0L112 17L84 53L112 86L0 69Z','#d44324')
  paint('M0 19L103 35L90 53L0 41Z','#fff0ad')
  c.restore()
}
function turnMemory(){
  echo.open=!echo.open;echo.replay=null
  echoRemember();ui();tone(329)
}
function replayMemory(){
  if(!echo.replay||clock-echo.replay>=2.08)echo.replay=clock
  tone(294);dirty=true
}
function paintMemory(c){
  const {action,kind:k,id,seen}=echo.picture
  const w=Math.min(.875*W,1.25*U),h=w*.481
  const otherK=k==='ginkgo'?'maple':'ginkgo'
  const elapsed=echo.replay===null||echo.replay===undefined?3:clock-echo.replay
  const t=reduced?1:clamp(elapsed/2.08),arc=Math.sin(t*PI)
  c.save();c.translate(.5*W,.512*H);c.rotate(-.046);c.scale(w/1000,h/480)
  const rect=(x,y,w,h,r,color)=>{
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  const sprite=(key,x,y,width,a=0)=>{
    const im=textures[key],height=width*im.height/im.width
    c.save();c.translate(x,y);c.rotate(a);c.drawImage(im,-width/2,-height/2,width,height);c.restore()
  }
  c.shadowColor='#3d2212b3';c.shadowBlur=.027*U*ratio;c.shadowOffsetY=.022*U*ratio
  const left=echo.open?-501:-252
  rect(left,-225,-2*left,482,18,'#133832')
  c.shadowColor='transparent'
  for(const y of [23,17,10,3]){
    rect(left+7,y-228,-2*left-14,449,11,'#b08d5e')
    rect(left+6,y-231,-2*left-12,449,11,'#fff0ce')
  }
  if(!echo.open){
    sprite(k,215,-97,276,1.5)
    rect(-255,-246,510,468,15,'#224f47')
    rect(-240,-232,480,436,12,'#d7b76b')
    rect(-236,-228,472,428,10,'#29645a')
    rect(-223,-212,446,397,10,'#fdf8c916')
    rect(-210,-245,5,463,2,'#10352e77')
    fruitOval(c,0,-12,146,166,'#f4e1b7')
    sprite(k,0,0,258,.34)
    c.restore();return
  }
  const pair=['pair','send','wings','swim'].includes(action)
  const water=!['leaf','peek','drop'].includes(action)
  for(const side of [-1,1]){
    c.save();c.translate(248*side,0)
    c.beginPath();c.roundRect(-210,-198,420,377,9);c.clip()
    const bg=textures[water?'water':action==='drop'?'oak':'path']
    c.drawImage(bg,-262,-201,524,394)
    const wave=action==='wave'
    if(water){
      c.lineWidth=3;c.strokeStyle='#e1fff7bf'
      for(let i=0;i<3;i++){
        const r=72+i*41+(side>0?34*arc:0)
        c.beginPath();c.ellipse(0,27,r,r*.432,0,0,PI*2);c.stroke()
      }
    }
    if(action==='drop')sprite('ruby',-109,-43,198,-.3)
    if(!wave){
      const dx=action==='return'?113*arc:0
      if(side>0&&action==='tip')sprite('koi',24+33*arc,0,236,-.16)
      if(side>0&&seen){
        const swim=action==='swim'||action==='fish'
        const x=swim?109*Math.cos(PI*2*t):37+88*arc
        sprite('koi',x,swim?-32-95*Math.sin(PI*2*t):-22-91*arc,293,swim?PI*2*t:arc*-.45)
      }
      if(side>0&&pair){
        const a=action==='wings'?1.13:.33
        const d=action==='wings'?53+42*arc:102
        for(const j of [0,1]){
          const fly=action==='send'&&j===id?1-easeEcho(t):0
          sprite(j?otherK:k,j?d:-d,44+fly*99-(action==='send'&&j===id?99:0),208,(j?1:-1)*a)
        }
      }else{
        sprite(k,action==='drop'?62:dx-(water?51:0),21-(action==='return'?84*arc:0),267,-.37+.57*arc)
        if(action==='drop'){
          fruitOval(c,69,12-117*arc,22,22,'#9bddf2dc');fruitOval(c,62,3-117*arc,7,5,'#fff')
        }
        if(action==='peek'&&side===1)rect(-210,-56+239*arc,421,350,15,'#275f52')
      }
    }
    c.restore()
  }
  if(seen&&arc<.4){
    c.globalAlpha=1-arc/.4
    c.save()
    c.beginPath();c.rect(-58,-151,78,130);c.clip()
    sprite('koi',-107,-68,228,-.17)
    c.restore();c.globalAlpha=1
  }
  const spine=shades(c.createLinearGradient(-46,0,46,0),[[0,'#9b734000'],[.47,'#7959325e'],[.54,'#6f512e55'],[1,'#edd29200']])
  rect(-46,-231,92,449,1,spine)
  c.restore()
}
