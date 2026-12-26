// Audio is always opt-in, including when a family reopens a saved page.
let audio,master,wind,sampleBus,enabled=false,nextNote=0,noteIndex=0,lastTouch=-1
let speaking=null,autoRead=true
const levels={wind:.34,touch:.42,music:0,voice:0}
function initAudio(){
  if(!audio||audio.state==='closed'){
    const Context=window.AudioContext||window.webkitAudioContext
    audio=new Context()
    audio.onstatechange=audioStatus
    lastTouch=-1
    sampleBus=audio.createGain()
    sampleBus.gain.value=0;sampleBus.connect(audio.destination)
    master=audio.createGain()
    master.gain.value=0;master.connect(audio.destination)
    const b=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate)
    const data=b.getChannelData(0)
    let f=0
    for(let i=0;i<data.length;i++){
      f=f*.975+.025*(Math.random()-.5)
      data[i]=f*Math.min(1,i/400,(data.length-i)/400)
    }
    wind=audio.createGain()
    const source=audio.createBufferSource()
    source.buffer=b;source.loop=true;source.connect(wind);wind.connect(master);source.start()
    wind.gain.value=levels.wind
  }
}
// Start or resume from a real gesture. A system interruption can leave the
// context suspended even though the family's sound preference is still on.
function resumeAudio(){
  if(enabled&&audio&&audio.state!=='running'&&audio.state!=='closed'){
    audio.resume().catch(()=>audioStatus('播放暂停了。请再点一次试听。'))
  }
}
document.addEventListener('pointerup',resumeAudio)
function audioStatus(message){
  const el=$('audioStatus')
  if(!el)return
  el.textContent=typeof message==='string'?message:
    !enabled?'绘本默认静音。选一种试听，声音会随之开启。':
    audio?.state!=='running'?'声音还没启动。请再点一次试听。':
    !levels.touch?'触碰声已调到零。旁白音量可以单独调整。':
    '没有听到声音？请检查设备静音、媒体音量和蓝牙输出。'
}
function trySound(narrator=false){
  try{
    initAudio()
    enabled=true
    resumeAudio()
  }catch{
    enabled=false
    audioStatus('声音无法启动，请在系统浏览器里重新打开。')
    return
  }
  stopReading()
  if(narrator&&!levels.voice){levels.voice=.4;save()}
  settings()
  $('sound').innerHTML=icon('sound')
  if(narrator)readAloud(page===5?sentence():$('line').textContent||sentence(),'sample')
  else tone(370,'touch',true)
}
function soundGate(){
  const active=enabled&&!document.hidden&&!visit.end
  const on=active&&!$('panel').open
  if(audio){
    master.gain.setTargetAtTime(on?.72:0,audio.currentTime,on?.085:.034)
    sampleBus.gain.setTargetAtTime(active&&$('panel').open&&$('audioStatus')&&levels.touch?1:0,audio.currentTime,.018)
    wind.gain.setTargetAtTime(levels.wind,audio.currentTime,.3)
  }
  if(speaking){
    if(!active||!levels.voice||speaking.sample!==$('panel').open||speaking.sample&&!$('audioStatus'))stopReading()
    else speaking.volume.gain.setTargetAtTime(levels.voice,audio.currentTime,.04)
  }
}
function tone(freq=392,channel='touch',sample=false){
  if(!enabled||!audio||!levels[channel]||document.hidden||$('panel').open!==sample)return
  const now=audio.currentTime,touch=channel==='touch'
  if(touch&&now-lastTouch<.11)return
  if(touch)lastTouch=now
  const g=audio.createGain(),s=audio.createOscillator()
  const end=touch?.74:2.8
  s.frequency.setValueAtTime(freq,now)
  if(touch&&(page===4||sample))s.frequency.exponentialRampToValueAtTime(freq*1.42,now+.14)
  g.gain.setValueAtTime(0,now)
  g.gain.linearRampToValueAtTime((touch?.18:.065)*levels[channel]*(sample?.72:1),now+(touch?.06:.36))
  g.gain.exponentialRampToValueAtTime(.00001,now+end)
  s.connect(g);g.connect(sample?sampleBus:master);s.start();s.stop(now+end)
}
function music(){
  if(enabled&&levels.music&&clock>nextNote){
    tone([293.66,369.99,440,493.88,440,369.99,329.63,246.94][noteIndex++%8],'music')
    nextNote=clock+1.9
  }
}
// Each line is a finished recording. Decode only the requested clip, and
// discard a late result if the page, the speaker or the sound setting changed.
function stopReading(){
  if(!speaking)return
  const {volume,source}=speaking
  speaking=null
  if(source){
    volume.gain.setTargetAtTime(0,audio.currentTime,.012)
    source.stop(audio.currentTime+.06)
  }
}
async function readAloud(line,mode='auto'){
  const sample=mode==='sample'
  if(!enabled||!audio||!levels.voice||document.hidden||$('panel').open!==sample)return
  if(mode==='auto'&&(!autoRead||speaking))return
  stopReading()
  const clip=speaking={line,sample,volume:audio.createGain()}
  try{
    const bytes=Uint8Array.from(atob(narration[line]),c=>c.charCodeAt(0))
    const buffer=await audio.decodeAudioData(bytes.buffer)
    if(speaking!==clip)return
    const source=clip.source=audio.createBufferSource()
    source.buffer=buffer
    clip.volume.gain.value=levels.voice
    source.connect(clip.volume);clip.volume.connect(audio.destination)
    source.onended=()=>{
      source.disconnect();clip.volume.disconnect()
      if(speaking===clip)speaking=null
    }
    source.start()
  }catch{
    if(speaking!==clip)return
    speaking=null
    if(sample)audioStatus('这句旁白没有播放成功，请再试一次。')
    else if(mode==='tap')notice('暂时无法播放这句旁白。')
  }
}
