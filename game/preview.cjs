// Record the same local game that families open. The ring only shows taps in the video.
const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const fs=require('node:fs')
const root=path.resolve(__dirname,'..')
const out=file=>path.join(root,'output',file)
const tmp=path.join(root,'tmp','record')
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const width=1280,height=720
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
  const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-crf','17','-movflags','+faststart',out('heylook-preview.mp4')],{stdio:['pipe','inherit','inherit']})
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
async function preview(p){
 p.on('pageerror',e=>console.error(e))
 await p.goto(pathToFileURL(path.join(root,'index.html')).href)
 await p.screenshot({path:out('heylook.png')})
 await p.evaluate(()=>{
  const mark=document.createElement('div')
  mark.id='tapMark'
  mark.style.cssText='position:fixed;pointer-events:none;z-index:99;translate:-50% -50%;opacity:0;width:64px;height:64px;border-radius:50%;border:5px solid white;box-shadow:0 0 0 4px #eb853c,0 6px 12px #71351585;background:#fff7ce44'
  document.body.append(mark)
  document.addEventListener('pointerdown',e=>{
   mark.style.left=e.clientX+'px';mark.style.top=e.clientY+'px'
   mark.animate([{opacity:.9,scale:.8},{opacity:1,scale:.63,offset:.46},{opacity:0,scale:1.32}],{duration:430})
  })
 })
 async function tap(action,after=670,area=''){
  const item=p.locator(area+'button[data-act="'+action+'"]').first()
  await item.waitFor({timeout:2600})
  const r=await item.boundingBox()
  await p.mouse.move(r.x+r.width*.5,r.y+r.height*.5)
  await p.mouse.down()
  await sleep(125)
  await p.mouse.up()
  await p.mouse.move(1,1)
  await sleep(after)
 }
 const end=await capture(p)
 await sleep(1450)
 await tap('place-house',950,'.mapTalk ')
 await tap('do-letter',760)
 await tap('do-love',740)
 await tap('place-garden',790)
 await tap('do-right',1440)
 await tap('do-dock',700,'.actions ')
 await tap('place-forest',930)
 await tap('do-rabbit',1130)
 await tap('do-show',700,'.actions ')
 await tap('do-keep',750)
 await tap('place-market',750)
 await tap('do-dots',675)
 await tap('do-take',655,'.actions ')
 await tap('do-share',610,'.actions ')
 await tap('place-mill',850)
 await tap('do-long',1320)
 await tap('do-cross',665,'.actions ')
 await tap('place-bay',750)
 await tap('do-push',1370)
 await tap('do-return',1210)
 await tap('do-shell',675)
 await tap('place-station',870)
 await tap('do-plaza',670)
 await tap('do-ride',1340,'.actions ')
 await tap('do-arrive',700,'.actions ')
 await tap('place-plaza',830)
 await tap('stamp-rabbit',450)
 await tap('stamp-bloom',420)
 await tap('stamp-dots',430)
 const pad=await p.locator('.drawpad').boundingBox()
 const scale=Math.min(pad.width/640,pad.height/434)
 async function draw(points){
  for(const [i,[x,y]] of points.entries()){
   await p.mouse.move(pad.x+pad.width*.5+x*scale,pad.y+pad.height*.5+y*scale)
   if(!i)await p.mouse.down()
   await sleep(17)
  }
  await p.mouse.up()
  await sleep(105)
 }
 await tap('color-1',180)
 await draw([[-180,-31],[-180,-10],[-182,15],[-178,41],[-176,58],[-156,33],[-140,30],[-150,44],[-166,47],[-179,54],[-177,64],[-184,76]])
 await draw(Array.from({length:40},(_,i)=>[-303+i*10,85+Math.sin(i/6)*15]))
 await tap('color-2',185)
 await draw(Array.from({length:33},(_,i)=>[61+i*7,144+Math.sin(i/2.7)*10]))
 await draw(Array.from({length:18},(_,i)=>[96+i*8,178+Math.sin(i/2.7)*8]))
 await tap('color-4',185)
 await draw(Array.from({length:26},(_,i)=>[171+46*Math.cos(i/25*2*Math.PI),-108+46*Math.sin(i/25*2*Math.PI)]))
 for(let i=0;i<8;i++){
  const a=i/4*Math.PI
  await draw([61,77].map(r=>[171+r*Math.cos(a),-108+r*Math.sin(a)]))
 }
 await sleep(410)
 await tap('do-exhibit',1670)
 await p.screenshot({path:out('heylook-exhibition.png')})
 await sleep(700)
 await end()
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{await preview(await browser.newPage({viewport:{width,height},deviceScaleFactor:1}))}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
