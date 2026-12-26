// Demonstrations and side trips restore the story clock. The family's time
// belongs to the whole visit and must keep running across those restores.
const visitKey='heylook.leaf.visit.v1'
let visit={minutes:5,seconds:0,end:null},started=false,duskTime=0
try{
  const saved=JSON.parse(localStorage.getItem(visitKey))
  if(saved&&[0,5,10].includes(saved.minutes)&&Number.isFinite(saved.seconds))visit=saved
}catch{canSave=false}
function saveVisit(){
  if(!canSave)return
  try{localStorage.setItem(visitKey,JSON.stringify(visit))}catch{canSave=false}
}
function startCounting(){
  if(started||visit.end||panel.open||document.hidden)return
  started=true;lastTime=0
}
$('stage').addEventListener('pointerdown',startCounting,true)
document.addEventListener('keydown',e=>{
  if(['ArrowRight','ArrowLeft','Enter',' ','a','l'].includes(e.key))startCounting()
})
window.addEventListener('pagehide',()=>{if(started&&!visit.end)saveVisit()})
function eveningLight(){
  const t=visit.minutes?clamp(1-(visit.minutes*60-visit.seconds)/30):0
  const sky=$('evening')
  sky.hidden=!t
  if(!t)return
  sky.style.opacity=reduced?1:clamp(t*6)
  sky.style.setProperty('--set',reduced?1:t)
}
function advanceVisit(seconds){
  if(!started||!visit.minutes)return
  const last=visit.seconds
  visit.seconds+=seconds
  if(visit.seconds>=visit.minutes*60)return finishVisit()
  if(Math.floor(visit.seconds/5)!==Math.floor(last/5))saveVisit()
  if(visit.minutes*60-visit.seconds<=30)eveningLight()
}
function setMinutes(value){
  visit.minutes=value
  // A shorter choice only takes effect on leaving the family panel.
  saveVisit();eveningLight();family()
}
function finishVisit(){
  if(visit.end)return
  readAfterGuide=false
  if(preview)stopDemo()
  selectScene(page)
  visit.end={page,key:actions[page].plays[action].key,kind,
    play:echo?.play||orchard?.play||pond.play||(handPlay()?'hands':grove?.bug?'beetle':null),
    hash:location.hash}
  saveVisit()
  showDusk(false)
}
function showDusk(still){
  started=false
  if(!still)releaseHands()
  stopReading()
  if(panel.open)close()
  soundGate()
  $('stage').inert=true
  $('dusk').hidden=false
  $('lake').setAttribute('aria-label',visit.end.play==='shadow'?'小鸭走出了灯光。两枚脚印留在合起的书旁。':'夕阳落下，小鱼游回荷叶下，树叶的故事合上了。')
  duskTime=still||reduced?9:0
  lastTime=0;dirty=true
  drawDusk(0)
  if(!still)$('dusk').animate([{opacity:0},{opacity:1}],{duration:reduced?700:1450,easing:'ease-in-out'})
}
function afterPlay(){
  focusPage=visit.end.page
  action=Math.max(0,actions[focusPage].plays.findIndex(p=>p.key===visit.end.key))
  skill='';observeStage=0;tab=3;family()
}
function beginVisit(fromStart){
  const end=visit.end
  if(!end)return
  close()
  $('dusk').hidden=true
  $('stage').inert=false
  visit.end=null;visit.seconds=0;lastTime=0;reading=false
  saveVisit();eveningLight()
  if(fromStart)restart()
  else if(location.hash!==end.hash)openChapter()
  else enter(end.page,false,end.play)
  soundGate()
  canvas.focus({preventScroll:true})
}

// One quiet ending. The koi swims under the pad before the cover turns.
// The last frame stays put, including on reload, until an adult opens a book.
function homeKoi(c,t){
  const u=easeEcho((t-.1)/5.3)
  if(u===1)return
  const x=mix(.73,.145,u),y=.655+.056*Math.sin(2*PI*u)-.048*u
  const w=U*mix(.346,.20,u),im=textures.koi
  c.save()
  c.translate(x*W,y*H)
  c.rotate(.1-.32*Math.cos(2*PI*u))
  const visible=1-easeEcho((u-.78)/.22)
  c.globalAlpha=visible
  const shade=c.createRadialGradient(0,0,0,0,0,w*.57)
  shade.addColorStop(0,'#182e3599');shade.addColorStop(1,'#182e3500')
  c.save();c.translate(0,w*.055);c.scale(1,.32)
  fruitOval(c,0,0,w*.57,w*.57,shade)
  c.restore()
  c.globalAlpha=.80*visible
  // The tail moves further than the head, following the bend of the body.
  const bands=88
  for(let j=0;j<bands;j++){
    const f=j/bands
    const wave=w*(.012+.091*f*f)*Math.sin(t*6.2-f*5)
    c.drawImage(im,im.width*f,0,im.width/bands,im.height,(f-.5)*w,wave-w*.19,w/bands+.6,w*.38)
  }
  c.restore()
  c.save()
  c.translate(x*W,y*H)
  // Reflections cross the fish, while two short wakes follow its path.
  for(let i=0;i<24;i++){
    c.globalAlpha=visible*(.19+.10*Math.sin(i+t*3))
    const dx=(i*.618%1)-.5
    const dy=(i*.397%1)-.5
    fruitOval(c,dx*w,dy*w*.31,w*(.032+.034*Math.cos(t*2+i)**2),.00155*U,'#ffebc0')
  }
  c.rotate(.1-.32*Math.cos(2*PI*u))
  c.lineWidth=U*.0016
  for(const side of [-1,1]){
    c.globalAlpha=.48*visible;c.strokeStyle='#ffe6bc'
    c.beginPath();c.moveTo(-.46*w,side*.04*w)
    c.quadraticCurveTo(-.37*w,side*.155*w,.2*w,side*.184*w)
    c.stroke()
  }
  c.restore()
}
function lakeRing(c,x,y,t){
  if(t<=0||t>=1)return
  c.save()
  c.strokeStyle='#fff3cd';c.lineWidth=U*.0024
  for(let i=0;i<2;i++){
    const r=U*(.067+.145*t+i*.024)
    c.globalAlpha=(1-t)*.65/(1+i)
    c.beginPath();c.ellipse(x*W,y*H,r,.195*r,0,0,2*PI);c.stroke()
  }
  c.restore()
}
function lakeStory(c,t){
  const w=Math.max(W,H*5/3),h=w*.6
  c.drawImage(textures.sunset,(W-w)/2,(H-h)*.426,w,h)
  const light=easeEcho(t/6)
  c.fillStyle='rgba(52,36,69,'+(.04+.30*light)+')';c.fillRect(0,0,W,H)
  const sunY=H*.426-(.168-.124*light)*h
  const halo=c.createRadialGradient(.5*W,sunY,0,.5*W,sunY,.24*U)
  halo.addColorStop(0,'#ffdf87bb');halo.addColorStop(1,'#ffa14900')
  c.fillStyle=halo;c.fillRect(0,0,W,H)
  c.save()
  c.globalAlpha=1-easeEcho((light-.62)/.38)
  fruitOval(c,.5*W,sunY,.055*U,.055*U,'#fff9ce')
  c.restore()
  // Light on the lake settles as the sun drops below the far shore.
  for(let i=0;i<48;i++){
    const v=(i+1)/48,x=.5*W+U*(.025+.092*v)*Math.sin(i*73.31)
    c.globalAlpha=(.26+.18*Math.cos(3*t+i))*(1-light)
    fruitOval(c,x,H*(.43+v*.28),U*(.006+.018*v),U*.0015,'#fff4bc')
  }
  c.globalAlpha=1
  homeKoi(c,t)
  lakeRing(c,.19,.61,(t-4)/2)
  echoArt(c,'lily',.074,.623,.332,.08,.41,.012)
  echoArt(c,'lily',.183,.589,.19,-.23,.48,.008)
  const drift=easeEcho((t-.55)/3.46)
  const x=.717+.085*Math.sin(drift*PI*2.3),y=.093+.535*drift
  lakeRing(c,x,y,(t-3.98)/1.6)
  echoArt(c,visit.end.kind,x,y,.158,.37-.5*drift+.66*Math.sin(PI*drift*3),1-.52*drift,.006)
  echoArt(c,'reeds',.006,1-.183*U/H,.507,-.15)
  echoArt(c,'reeds',.975,1-.15*U/H,.392,.28)
  const vignette=c.createLinearGradient(0,.65*H,0,H)
  vignette.addColorStop(0,'#11263800');vignette.addColorStop(1,'#171d32b5')
  c.fillStyle=vignette;c.fillRect(0,.65*H,W,.35*H)
}
function closePictureBook(c,t){
  const fold=easeEcho((t-5.8)/2.45)
  const appear=easeEcho((t-4.45)/1.35)
  if(!appear)return
  c.save()
  // A wooden landing and a clothbound book share a single perspective.
  c.globalAlpha=appear
  const size=Math.min(W*.42,H*.365)
  const top=.733*H+.31*H*(1-appear)
  for(let i=0;i<4;i++){
    const y=top+i*H*.079
    c.drawImage(textures.oak,0,i*173,1360,170,0,y,W,H*.081)
    c.fillStyle='#401c10aa';c.fillRect(0,y,W,2)
    c.fillStyle='#ffdb9a6b';c.fillRect(0,y+2,W,1)
  }
  const table=c.createLinearGradient(0,top,0,top+.24*H)
  table.addColorStop(0,'#5e322848');table.addColorStop(1,'#170f1ace')
  c.fillStyle=table;c.fillRect(0,top,W,.32*H)
  c.translate(.5*W-size*.50*fold,top+.042*H)
  c.scale(size/380,size/380);c.rotate(-.055)
  function rect(x,y,w,h,r,color){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function illustration(key,x,y,w,a=0){
    const im=textures[key],h=w*im.height/im.width
    c.save();c.translate(x,y);c.rotate(a);c.drawImage(im,-w/2,-h/2,w,h);c.restore()
  }
  function pageStack(){
    rect(-4,-154,388,335,11,'#102e30')
    for(let i=4;i>=0;i--){
      rect(2,-167+5*i,372,320,8,'#bc9167')
      rect(2,-169+5*i,372,320,8,'#ffedca')
    }
  }
  c.shadowColor='#22100eb0';c.shadowBlur=.028*U*ratio;c.shadowOffsetY=.018*U*ratio
  const left=380*Math.max(0,Math.cos(PI*fold))
  rect(-left,-116,380+left,290,27,'#261b1677')
  c.shadowColor='transparent'
  pageStack()
  illustration(visit.end.kind,195,-4,221,.31)
  const a=PI*fold
  c.save()
  c.transform(-Math.cos(a),-.24*Math.sin(a),0,1,0,0)
  if(fold<.5){
    pageStack()
    c.scale(-1,1)
    rect(-345,-139,304,259,8,'#20575b')
    c.drawImage(textures.water,-345,-139,304,259)
    illustration('koi',-190,-20,241,-.19)
  }else{
    const linen=shades(c.createLinearGradient(0,-160,368,138),[[0,'#153731'],[.14,'#427365'],[1,'#163b3c']])
    rect(-5,-179,390,338,11,linen)
    rect(15,-160,349,298,6,'#ddbb76')
    rect(18,-157,343,292,5,linen)
    rect(32,-178,4,335,2,'#102e32a8')
    fruitOval(c,194,-9,108,119,'#dcb66c')
    fruitOval(c,194,-9,103,114,'#f5e4bb')
    illustration(visit.end.kind,196,-8,192,.28)
  }
  c.restore();c.restore()
}
function drawDusk(elapsed){
  if(duskTime>=9&&!dirty)return
  duskTime=Math.min(9,duskTime+elapsed)
  const c=clearSurface($('lake'))
  if(visit.end.play==='shadow')walkEnding(c,duskTime)
  else{
    lakeStory(c,duskTime)
    closePictureBook(c,duskTime)
  }
  dirty=false
}
