// Record the same local game that families open. The ring only shows taps in the video.
const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs')
const root=path.resolve(__dirname,'..')
const out=file=>path.join(root,'output',file)
const tmp=path.join(root,'tmp','leaf-record')
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const width=1280,height=832
const highlights=process.argv.includes('--discoveries')
const pond=process.argv.includes('--pond')
async function capture(p){
 fs.mkdirSync(tmp,{recursive:true})
 const frames=[]
 const client=await p.context().newCDPSession(p)
 // Match Chrome's content area to the viewport, excluding its toolbar.
 const probe=await new Promise(resolve=>{
  client.once('Page.screencastFrame',resolve)
  client.send('Page.startScreencast',{format:'jpeg'})
 })
 await client.send('Page.screencastFrameAck',{sessionId:probe.sessionId})
 await client.send('Page.stopScreencast')
 const {windowId,bounds}=await client.send('Browser.getWindowForTarget')
 await client.send('Browser.setWindowBounds',{windowId,bounds:{
  width:bounds.width+width-probe.metadata.deviceWidth,height:bounds.height+height-probe.metadata.deviceHeight}})
 await sleep(350)
 client.on('Page.screencastFrame',({data,metadata,sessionId})=>{
  client.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
  if(metadata.deviceWidth!==width||metadata.deviceHeight!==height)return
  const file=path.join(tmp,frames.length+'.jpg')
  fs.writeFileSync(file,Buffer.from(data,'base64'))
  frames.push({file,time:metadata.timestamp})
 })
 await client.send('Page.startScreencast',{format:'jpeg',quality:95,maxWidth:width,maxHeight:height,everyNthFrame:1})
 return async()=>{
  const end=Date.now()/1000
  await client.send('Page.stopScreencast')
  if(!frames.length)throw Error('No video frames')
  const fps=30
  const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-crf','21','-movflags','+faststart',out(pond?'leaf-pond.mp4':highlights?'leaf-discoveries.mp4':'leaf-preview.mp4')],{stdio:['pipe','inherit','inherit']})
  encoder.stdin.on('error',()=>{})
  const done=once(encoder,'close')
  let i=0
  const duration=end-frames[0].time
  console.log(frames.length,'frames in',duration.toFixed(1),'seconds')
  for(let f=0;f<fps*duration;f++){
   const t=frames[0].time+f/fps
   while(i+1<frames.length&&frames[i+1].time<=t)i++
   if(!encoder.stdin.write(fs.readFileSync(frames[i].file)))await once(encoder.stdin,'drain')
  }
  encoder.stdin.end()
  const [code]=await done
  if(code!==0)throw Error('Video export failed')
  for(const f of frames)fs.unlinkSync(f.file)
 }
}
// Subtitles are only added to the example video, never to the child's page.
async function waterGuide(p,act,tap){
 await p.addStyleTag({content:`
  body{background:#103833}
  #stage{height:calc(100% - 100px)}
  #panel{bottom:100px}
  #panel::backdrop{bottom:100px}
 `})
 await p.evaluate(()=>window.dispatchEvent(new Event('resize')))
 const touchFish=async ms=>tap(...await p.evaluate(()=>[fish.x,fish.y*H/innerHeight]),ms)
 const label=async (topic,line)=>p.evaluate(([a,b])=>{
   let el=document.getElementById('subtitle')
   if(!el){
     el=document.createElement('div');el.id='subtitle'
     el.style.cssText='position:fixed;z-index:120;left:50%;bottom:0;height:100px;transform:translateX(-50%);display:flex;gap:22px;align-items:center;white-space:nowrap;background:#103833;color:#fff8e8;font:500 28px/1.6 "PingFang SC",sans-serif;pointer-events:none'
     el.innerHTML='<b style="font-size:20px;letter-spacing:.06em;background:#f5e5b9;color:#244639;padding:5px 15px;border-radius:12px"></b><span></span>'
     document.body.append(el)
   }
   el.firstChild.textContent=a;el.lastChild.textContent=b
 },[topic,line])
 await act('fish',70)
 await p.waitForFunction(()=>fish?.nudged)
 const end=await capture(p)
 await label('跟着兴趣','他点鱼，泡泡出来了。你可以轻声说「泡泡」。')
 await sleep(480)
 await touchFish(1000)
 await p.locator('#stage').screenshot({path:out('leaf-pond.png')})
 await sleep(790)
 await touchFish(1800)
 await label('一起发现','你点一下旁边的水。水波散开了，小鱼游过来。')
 await sleep(670)
 await tap(.23,.43,3450)
 await label('观察认知','鱼换了位置，他还会去找鱼点吗？')
 await sleep(1050)
 await touchFish(2350)
 await label('表达示范','你可以先点「我想说」，示范一次「泡泡」。')
 await sleep(950)
 await act('say',70)
 await p.evaluate(()=>{
   const choice=document.querySelector('[data-do="word-bubbles"]')
   choice.animate([{boxShadow:'0 0 0 0 #e5a23d00'},{boxShadow:'0 0 0 5px #d99d48'}],{duration:780,fill:'forwards'})
 })
 await sleep(1980)
 await act('word-bubbles',1450)
 await label('家人回应','如果他指图或带你的手去点鱼，你就接一句「我来点」。')
 await sleep(1880)
 await touchFish(2370)
 await label('等一等','停下自己的手，看看他想自己玩、邀请你，还是换个玩法。')
 await sleep(3850)
 await end()
}
async function preview(p){
 p.on('pageerror',e=>console.error(e))
 await p.goto(pathToFileURL(path.join(root,'leaf.html')).href+(pond?'#pond':''))
 await p.waitForFunction(()=>typeof renderScene==='function')
 await sleep(780)
 if(!highlights&&!pond)await p.screenshot({path:out('leaf.png')})
 await p.evaluate(()=>{
   function show(x,y){
     const el=document.createElement('div')
     el.style.cssText='position:fixed;pointer-events:none;z-index:99;transform:translate(-50%,-50%);width:49px;height:49px;border-radius:50%;border:3px solid #fff8d6;box-shadow:0 1px 10px #52351e73;background:#fff8d659'
     el.style.left=x+'px';el.style.top=y+'px'
     document.body.append(el)
     el.animate([{opacity:.85,scale:.68},{opacity:.9,scale:1,offset:.35},{opacity:0,scale:1.3}],{duration:620}).onfinish=()=>el.remove()
   }
   document.addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS')show(e.clientX,e.clientY)})
 })
 const act=async(name,time=850)=>{await p.locator('[data-do="'+name+'"]:visible').last().click();await sleep(time)}
 const tap=async(x,y,time=980)=>{await p.mouse.click(x*width,y*height);await sleep(time)}
 if(pond){
   await waterGuide(p,act,tap)
   return
 }
 if(highlights){
   await act('next',930)
   const end=await capture(p)
   await sleep(1100)
   await p.mouse.move(.5*width,.51*height);await p.mouse.down()
   await p.mouse.move(.734*width,.31*height,{steps:45});await p.mouse.up()
   await sleep(1950)
   await act('contents',600)
   await act('go-3',1250)
   await tap(.468,.495,860)
   await act('mode-pair',980)
   await p.keyboard.down('a');await sleep(680)
   await p.keyboard.down('l');await sleep(790)
   await p.keyboard.up('a');await sleep(620);await p.keyboard.up('l')
   await sleep(2970)
   await act('next',1250)
   await act('fish',80)
   await p.waitForFunction(()=>fish?.nudged)
   await sleep(320)
   const point=await p.evaluate(()=>[fish.x,fish.y])
   await tap(...point,980)
   await p.screenshot({path:out('leaf-pond.png')})
   await sleep(1150)
   await tap(.25,.47,2400)
   await act('say',750)
   await act('share',2350)
   await act('close',480)
   await act('next',1810)
   await end()
   return
 }
 const end=await capture(p)
 await sleep(1600)
 await tap(.53,.55,1520)
 await tap(.51,.49,1150)
 await act('zoom',1480)
 await act('zoom',570)
 await act('next',1100)
 await tap(.5,.65,3060)
 await act('next',1200)
 await p.mouse.move(.463*width,.49*height);await p.mouse.down()
 await p.mouse.move(.712*width,.55*height,{steps:38});await p.mouse.up()
 await sleep(1100)
 await tap(.298,.62,3520)
 await act('mode-together',540)
 await p.mouse.move(.298*width,.626*height);await p.mouse.down()
 await sleep(1150)
 await p.mouse.up()
 await sleep(2940)
 await act('next',1100)
 await tap(.31,.54,1080)
 await p.mouse.move(.34*width,.67*height);await p.mouse.down()
 await p.mouse.move(.69*width,.43*height,{steps:44});await p.mouse.up()
 await sleep(1560)
 await act('next',1460)
 await p.screenshot({path:out('leaf-album.png')})
 await act('older',1480)
 await act('replay',5350)
 await sleep(1250)
 await end()
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{await preview(await b.newPage({viewport:{width,height},deviceScaleFactor:1}))}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
