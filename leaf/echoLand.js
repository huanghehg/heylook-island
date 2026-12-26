function peekSpot(){return echo.palm?[.619,.498]:[.316,.515]}
function touchPeek(h,x,y){
  const palm=nearEcho(x,y,.644,.549,.283)||nearEcho(x,y,.713,.75,.164)
  if(!echo.closed&&nearEcho(x,y,.212,.707,.134))return goEcho('slide')
  if(!h.leaf&&!palm)return
  if(echo.palm&&!echo.closed&&h.drag&&x<.455)echo.palm=false
  else if(!echo.palm){
    Object.assign(echo,{palm:true,arrived:clock,fromX:h.drag?x:.316,fromY:h.drag?y:.515})
  }
  else{
    echo.closed=!echo.closed
    if(echo.closed)echo.arrived=Math.min(echo.arrived,clock-.36)
  }
  echo.at=clock
  echoRemember(echo.closed?'peek':'leaf')
  tone(echo.closed?293:370)
}
// Use only the wrist and the knitted sleeve of the open-hand illustration.
// In this scene every digit has its own moving outline, even at half flexion.
function peekFinger(c,i,k,front=false){
  const [x,y,spread,length,r]=[
    [-58,-35,-.268,74,13.8],[-28,-43,-.116,99,15.9],
    [5,-45,.008,112,17.4],[39,-42,.137,97,17.1]
  ][i]
  const u=easeEcho((k-.036*(3-i))/.883)
  // Project the three phalanges onto the page. The middle joint bends first.
  const joint=length*.46*Math.cos(u*1.35)
  const middle=joint+length*.30*Math.cos(u*2.87)
  const tip=middle+length*.24*Math.cos(u*3.39)
  const top=Math.max(joint,middle,tip)
  const curl=easeEcho((u-.46)/.42),cover=easeEcho((u-.36)/.42)
  if(front&&!cover)return
  c.save();c.translate(x,y);c.rotate(mix(spread,(i-1.5)*.042,u))
  const base=-top-r,end=Math.max(14,-tip+r)
  // As the tip passes the middle joint it gradually covers the leaf.
  if(front){
    const edge=mix(base-2,end+5,cover)
    c.beginPath();c.roundRect(-r-2,base-42,2*r+4,edge-base+42,r);c.clip()
  }
  const shape=new Path2D()
  const roundEnd=14*curl
  shape.moveTo(-r-.8,end-roundEnd)
  shape.bezierCurveTo(-r-.3,(end-roundEnd)*.36,-r,base+r*1.33,-r*.88,base+r*.71)
  shape.bezierCurveTo(-r*.71,base-r*.25,r*.67,base-r*.24,r*.88,base+r*.71)
  shape.bezierCurveTo(r+.25,base+r*1.36,r+.9,(end-roundEnd)*.49,r+.5,end-roundEnd)
  shape.bezierCurveTo(r,end+5,-r,end+5,-r-.8,end-roundEnd)
  const skin=shades(c.createLinearGradient(-r,0,r,0),[[0,'#b3684a'],[.13,'#dc8863'],[.38,'#f5a77a'],[.76,'#ffc493'],[1,'#e18c5d']])
  if(front){
    c.shadowColor='rgba(112,47,17,'+(.38*cover)+')';c.shadowBlur=U*ratio*.009;c.shadowOffsetY=U*ratio*.004
  }
  c.fillStyle=skin;c.fill(shape);c.shadowColor='transparent'
  c.clip(shape)
  const round=shades(c.createLinearGradient(0,base,0,end),[[0,'#ffdcaa'],[.22,'#fff4ce18'],[.64,'#c16b4210'],[1,'#9c392c55']])
  c.fillStyle=round;c.fillRect(-22,base,44,end-base+5)
  c.lineCap='round'
  const crease=(at,alpha)=>{
    c.strokeStyle='rgba(145,62,40,'+alpha+')';c.lineWidth=1.08
    c.beginPath();c.moveTo(-r*.6,at);c.quadraticCurveTo(0,at+3,r*.56,at-.8);c.stroke()
  }
  crease(-joint,.43*(1-curl))
  crease(-middle,.36*(1-curl)*clamp(1-2*u))
  if(curl){
    c.globalAlpha=curl
    crease(base+r*1.34,.34)
    crease(base+r*1.55,.16)
    c.fillStyle=shades(c.createLinearGradient(0,-tip-10,0,-tip+15),[[0,'#f7b998'],[.36,'#ffe0bd'],[1,'#f4ac8e']])
    c.beginPath();c.roundRect(-r*.655,-tip-r*.55,r*1.36,r*1.22,[6,6,8,8]);c.fill()
    crease(-tip-r*.78,.23)
  }
  c.restore()
}
function peekThumb(c,k){
  const u=easeEcho((k-.22)/.76)
  // The thumb pivots at the base of the palm. Its pad rests across the
  // index and middle fingers, after those fingers have started to close.
  const a=mix(.69,-1.14,u),length=mix(99,62,u)
  c.save();c.translate(52,24);c.rotate(a)
  const thumb=new Path2D()
  thumb.moveTo(-32,16)
  thumb.bezierCurveTo(-36,-12,-18,-length*.49,-18,-length+9)
  thumb.bezierCurveTo(-18,-length-21,11,-length-28,17,-length+1)
  thumb.bezierCurveTo(21,-length+22,24,-20,26,0)
  thumb.bezierCurveTo(28,26,14,33,-6,37)
  thumb.quadraticCurveTo(-25,38,-32,16)
  c.fillStyle=shades(c.createLinearGradient(-31,0,26,0),[[0,'#ca734e'],[.23,'#f29c73'],[.54,'#ffc091'],[.85,'#ffd09c'],[1,'#e99969']])
  c.shadowColor='rgba(104,46,25,'+(.27*u)+')';c.shadowBlur=U*ratio*.012;c.shadowOffsetX=-U*ratio*.004
  c.fill(thumb);c.shadowColor='transparent';c.clip(thumb)
  c.fillStyle=shades(c.createLinearGradient(0,-length-18,0,38),[[0,'#f6987b'],[.23,'#ffbf8c1c'],[.65,'#ffdda119'],[1,'#af4f364f']])
  c.fillRect(-40,-length-20,80,length+70)
  c.strokeStyle='#ad4d365c';c.lineWidth=1.45
  c.beginPath();c.moveTo(-11,-length+21);c.quadraticCurveTo(0,-length+17,9,-length+21);c.stroke()
  if(u){
    c.globalAlpha=u
    c.fillStyle=shades(c.createLinearGradient(-12,0,11,0),[[0,'#eea680'],[.53,'#ffdabc'],[1,'#fbb98d']])
    c.beginPath();c.roundRect(-12,-length-10,25,23,8);c.fill()
  }
  c.restore()
}
function paintPeek(c,dt){
  const dir=echo.closed?1:-1
  echo.fold=reduced?+echo.closed:clamp(echo.fold+dir*dt/.69)
  const k=echo.fold
  const art=palmArt[1]??=paintPalm(true)
  c.save();c.translate(.65*W,.561*H);c.rotate(-.425);c.scale(.00187*U,.00187*U)
  const palm=new Path2D('M-47 106 Q-44 84 -56 62 Q-77 17 -72 -37 Q-49 -56 12 -54 Q62 -53 58 -32 Q61 0 79 16 Q79 52 59 70 Q49 86 53 110Z')
  c.fillStyle=shades(c.createLinearGradient(-75,0,75,0),[[0,'#b96447'],[.18,'#e99468'],[.49,'#f4af7b'],[.78,'#ffc48c'],[1,'#ed9b66']])
  c.fill(palm)
  c.strokeStyle='#ac513c63';c.lineWidth=1.8
  c.stroke(new Path2D('M-61 -21 Q-18 0 12 -12 M-46 12 Q-26 -13 39 -20 M41 -9 Q9 6 16 51 M-24 74 Q0 82 37 71'))
  c.drawImage(art,0,576,552,944,-115,78,276,472)
  const hold=[...hands.values()].find(h=>h.leaf&&h.drag)
  for(let i=0;i<4;i++)peekFinger(c,i,k)
  if(echo.palm&&(!hold||echo.closed)){
    c.save()
    const fold=easeEcho(k/.73)
    const t=echo.arrived===undefined||reduced?1:easeEcho((clock-echo.arrived)/.56)
    const dx=(echo.fromX-.65)*W/(.00187*U),dy=(echo.fromY-.561)*H/(.00187*U)
    c.translate(mix(dx*Math.cos(.425)-dy*Math.sin(.425),-8,t),mix(dx*Math.sin(.425)+dy*Math.cos(.425),-15-44*fold,t))
    c.scale(1-.645*fold,1-.338*fold)
    c.shadowColor='#64260a91';c.shadowBlur=U*.008*ratio;c.shadowOffsetY=U*.006*ratio
    c.drawImage(textures[kind],-85,-85,170,170)
    c.restore()
  }
  for(let i=0;i<4;i++)peekFinger(c,i,k,true)
  peekThumb(c,k)
  c.restore()
  if(hold&&!echo.closed)echoArt(c,kind,hold.x,hold.y,.33,-.31,1,.02)
  else if(!echo.palm)echoArt(c,kind,.316,.515,.354,-.29,.98,.021)
  if(!echo.closed){
    echoArt(c,'wickerBack',.212,.707,.294,-.13,1,.012)
    echoArt(c,'ruby',.208,.667,.132,.16)
    echoArt(c,'wicker',.212,.707,.294,-.13)
  }
}
function catchHand(){return [...hands.values()].find(h=>h.catch)}
function catchSpot(){return echo.route||catchHand()?[.601,.553]:[.816,.44]}
function setDrop(drop){
  echo.drop=drop;echo.at=clock;dirty=true
}
function touchSlide(h,x,y){
  const blocks=echo.play==='blocks'
  if(h.catch){
    if(echo.drop==='caught')setDrop('fall')
    else if(!h.used)echo.route=h.drag?Number(x<.73):1-echo.route
    echoRemember();return
  }
  if(blocks&&nearEcho(x,y,...blockEnd().center,.178)){
    echo.route=(echo.route+1)%3
    tone(349);echoRemember();return
  }
  if(echo.drop==='pool'&&!blocks&&y>.602&&nearEcho(x,y,.632,.67,.29))return goEcho('echo')
  if(echo.drop==='caught'){
    if(!catchHand())setDrop('fall')
    return
  }
  if(echo.drop==='rolling'||echo.drop==='fall')return
  if(blocks||x>.305&&nearEcho(x,y,.418,.486,.182)){
    echo.distance=echo.route
    setDrop('rolling')
    echoRemember('drop');tone(294)
  }else if(nearEcho(x,y,.203,.399,.171)){
    setDrop('apple');echoRemember('drop');tone(370)
  }
}
function dropDish(c){
  const x=.635*W,y=.673*H,w=Math.min(.411*W,.419*U),h=.112*U
  c.save()
  c.shadowColor='#3e200da6';c.shadowBlur=U*.027*ratio;c.shadowOffsetY=U*.02*ratio
  fruitOval(c,x,y+.036*U,w,h,'#a6724d');c.restore()
  for(const [off,width,height,col] of [[.028,1,1,'#c2a479'],[.014,1,1,'#fff6d7'],[0,1,1,'#f9f4df'],[0,.93,.87,'#447773'],[0,.918,.835,'#e7e9d9']]){
    fruitOval(c,x,y+off*U,w*width,h*height,col)
  }
  c.save()
  c.beginPath();c.ellipse(x,y+.004*U,w*.88,h*.72,0,0,2*PI);c.clip()
  c.drawImage(textures.water,x-w,y-h,w*2,h*2)
  c.fillStyle='#d5f5df45';c.fillRect(x-w,y-h,w*2,h*2)
  if(echo.drop==='pool'){
    const t=reduced?.44:clamp((clock-echo.at)/1.68)
    c.globalAlpha=1-t
    for(const k of [1,.66,.38]){
      c.beginPath();c.ellipse(echo.end*W,y,w*(.058+.71*t)*k,h*(.078+.76*t)*k,0,0,2*PI)
      c.lineWidth=U*.003;c.strokeStyle='#fffeeb';c.stroke()
    }
  }
  c.restore()
}
function blockEnd(){
  const to=echo.route===2?[.691,.617]:[.823,.541]
  const from=[.502,.462]
  const center=echo.route?[(to[0]+from[0])/2,(to[1]+from[1])/2]:[.735,.36]
  return {from,to,center}
}
function paintBlock(c,a,b){
  const dx=(b[0]-a[0])*W,dy=(b[1]-a[1])*H,len=Math.hypot(dx,dy)
  c.save();c.translate(a[0]*W,a[1]*H);c.rotate(Math.atan2(dy,dx))
  c.scale(1,U)
  for(const [y,h,col] of [[-.05,.151,'#723819'],[-.032,.12,'#bb6b31'],[-.06,.13,'#ffdd95'],
    [-.056,.113,'#f2b768'],[-.041,.082,'#965024'],[-.023,.058,'#da8940'],[.007,.032,'#fbd08a']]){
    c.fillStyle=col;c.fillRect(0,y,len,h)
  }
  c.fillStyle='#9e522b'
  for(let i=0;i<19;i++)c.fillRect(len*(i*.126% .74),.073+.014*Math.sin(i*2),len*.22,.0018)
  c.restore()
}
function paintSlide(c){
  const blocks=echo.play==='blocks',t=reduced?4:clock-echo.at
  const {from,to,center}=blockEnd()
  const caught=catchHand()
  dropDish(c)
  if(blocks){
    paintBlock(c,[.164,.36],from)
    if(echo.route)paintBlock(c,from,to)
    else paintBlock(c,[center[0]-.145,center[1]-.02],[center[0]+.145,center[1]+.02])
  }else{
    echoArt(c,'wickerBack',.167,.521,.481,-.13,1,.012)
    echoArt(c,fruitArt(echo.fruit),.204,.391,.303,.23,1,.018)
    echoArt(c,'wicker',.167,.521,.481,-.13)
    const point=catchSpot()
    if(caught?.drag&&!caught.used){point[0]=clamp(caught.x,.56,.83);point[1]=clamp(caught.y,.402,.606)}
    echoArt(c,other(),...point,.279,1.94,.8,.016)
    echoArt(c,kind,.418,.477,.337,1.93+(echo.drop==='rolling'?.18*Math.sin(PI*clamp(t/.75)):0),.85,.017)
  }
  let x=.45,y=.46
  if(echo.drop==='apple'){
    const k=clamp(t/1.05)
    x=mix(.231,.45,k);y=mix(.326,.46,k*k)
    if(k===1)setDrop('ready')
  }else if(echo.drop==='rolling'){
    const k=easeEcho(t/.79)
    x=blocks?mix(.237,.502,k):mix(.45,.563,k)
    y=blocks?mix(.377,.462,k):mix(.46,.53,k)
    if(k===1){
      if(!blocks&&caught){caught.used=true;echo.distance=1;setDrop('caught')}
      else{
        echo.distance=echo.route
        setDrop('fall')
      }
    }
  }
  if(echo.drop==='caught'){x=.589;y=.533}
  if(echo.drop==='fall'){
    const elapsed=reduced?4:clock-echo.at
    const long=blocks?echo.distance:echo.distance||caught?.used
    const u=long?clamp(elapsed/.54):0
    const v=clamp((elapsed-(long?.54:0))/.43)
    const dest=echo.distance===2?[.691,.617]:[.823,.541]
    x=blocks?mix(.502,dest[0],u):mix(.567,.683,u)
    y=mix(blocks?mix(.462,dest[1],u):mix(.53,.573,u),.671,v*v)
    if(v===1){echo.end=x;setDrop('pool');tone(292)}
  }
  if(echo.drop!=='pool'){
    if(blocks&&(echo.drop==='apple'||echo.drop==='ready')){x=.237;y=.377}
    glint(c,x,y,.043*U)
  }
}
