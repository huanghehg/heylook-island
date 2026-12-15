'use strict'
const $=id=>document.getElementById(id)
const D=JSON.parse($('data').textContent), places=D.places
const order=['house','garden','forest','market','mill','bay','station','plaza']
const faces={rabbit:'bunny',otter:'captain',squirrel:'chippy',gull:'skipper'}
const use=(id,x=0,y=0,s=1,rot=0,color='')=>'<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+rot+') scale('+s+')"'+(color?' color="'+color+'"':'')+'/>'
const svg=(box,parts,cls='')=>'<svg class="'+cls+'" viewBox="'+box+'" aria-hidden="true">'+parts+'</svg>'
const paths={
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',x:'M6 6l12 12M6 18 18 6',
 sound:'M10 4 5 9H2v6h3l5 5ZM14 8q4 4 0 8M18 4q8 8 0 16',
 mute:'M10 4 5 9H2v6h3l5 5ZM15 9l6 6m-6 0 6-6',pause:'M8 5v14M16 5v14',
 heart:'M12 21S2 15 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 7-10 13-10 13Z',
 parent:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1ZM12 14v3',
 replay:'M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6',list:'M5 5h14v15H5zM9 9h6m-6 4h6m-6 4h3',
 check:'M4 12l5 5L20 6',play:'M7 4l12 8-12 8Z',map:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15M15 6v15',
 help:'M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17h.01',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',erase:'M3 15 14 4l7 7-9 9H8ZM8 10l7 7M9 20h12',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'
}
const icon=id=>svg('0 0 24 24','<path d="'+paths[id]+'" stroke="currentColor" stroke-width="'+(id==='pause'?4:2.4)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','star'].includes(id)?'currentColor':'none')+'"/>','icon')
const btn=(a,t,k='',attrs='')=>'<button data-act="'+a+'" class="'+k+'" '+attrs+'>'+t+'</button>'
const round=(a,label,i)=>btn(a,icon(i),'round','aria-label="'+label+'" title="'+label+'"')
const keys='heylook.island.season1'
const defaults=()=>({art:{},gallery:[],visits:{},stage:{},prefer:'house',slow:false,minutes:30,book:[],remember:false,voice:false,routes:{},last:null})
let save,storeOK=true,sound=false,screen='map',key='house',turn={},hint=false
const tablet=()=>innerWidth/innerHeight<1.06
const audioMotion=matchMedia('(prefers-reduced-motion: reduce)')
const reduce=()=>audioMotion.matches||save.slow
const touchDay=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
const visitCount=k=>save.visits[k]||0
const stage=k=>save.stage[k]||1
function persist(){
 try{
  localStorage.setItem(keys,JSON.stringify({...save,book:save.remember?save.book:[]}))
  storeOK=true
 }catch{storeOK=false}
 storageNotice()
}
const sheet=$('sheet')
let voiceLine='',soundCtx,activeNotes=[],playing=false
function silence(){
 if(playing)window.speechSynthesis?.cancel()
 playing=false
 for(const osc of activeNotes){try{osc.stop()}catch{}}
 activeNotes=[]
}
function chime(notes=[523,659,784]){
 if(!sound||!window.AudioContext)return
 try{
  soundCtx ||= new AudioContext()
  soundCtx.resume().catch(()=>{})
  notes.forEach((n,i)=>{
   const o=soundCtx.createOscillator(),amp=soundCtx.createGain(),t=soundCtx.currentTime+i*.115
   o.frequency.value=n
   amp.gain.setValueAtTime(.0001,t)
   amp.gain.exponentialRampToValueAtTime(.056,t+.035)
   amp.gain.exponentialRampToValueAtTime(.0001,t+.55)
   o.connect(amp).connect(soundCtx.destination)
   o.start(t);o.stop(t+.58)
   activeNotes.push(o)
   o.onended=()=>{activeNotes=activeNotes.filter(a=>a!==o)}
  })
 }catch{}
}
function localVoice(){
 return window.speechSynthesis?.getVoices().find(v=>v.localService&&/^zh[-_]CN/i.test(v.lang))
}
function speak(){
 if(!sound||!save.voice||!voiceLine||!localVoice()||document.hidden||sheet.open)return
 if(playing)speechSynthesis.cancel()
 const u=new SpeechSynthesisUtterance(voiceLine)
 u.voice=localVoice();u.lang='zh-CN';u.rate=.88;u.volume=.7
 playing=true
 speechSynthesis.speak(u)
}
function header(name=''){
 return '<div class="top">'+(screen==='map'?'<h1 class="logo" aria-label="看呀岛"><span>看</span><span>呀</span><span>岛</span>'+svg('-45 -40 90 55',use('sprout'))+'</h1>':btn('map',icon('map')+'<span>地图</span>','back')+'<b class="placeName">'+name+'</b>')+
 '<div class="tools">'+round('sound',sound?'关闭声音':'打开声音',sound?'sound':'mute')+round('pause','休息一下','pause')+btn('parent',icon('parent')+'<span>家长</span>','parent','aria-label="家长"')+'</div></div>'
}
function speech(pet,line,actions='',k=''){
 const name=D.cast[pet][0]
 return '<section class="talk '+k+'">'+btn('repeat',svg('-82 -122 172 237',use(faces[pet],0,0,1,-4)),'friend','aria-label="'+(sound&&save.voice?'再听一次':'和'+name+'打招呼')+'"')+'<div class="bubble"><b class="who">'+name+'</b><div id="words">'+line+'</div>'+actions+'</div></section>'
}
function showHud(markup,text){
 $('hud').innerHTML=markup
 if(text!==voiceLine){
  voiceLine=text
  $('live').textContent=text
  speak()
 }
}
function popup(title,body,cls=''){
 silence()
 sheet.className=cls
 sheet.innerHTML='<div class="dialogHead"><h2 id="dialogTitle">'+title+'</h2>'+round('close','关闭','x')+'</div>'+body
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
function cardsSaved(){return order.filter(k=>save.art[k])}
function nextPlace(from){
 const index=order.indexOf(from)
 const after=order.slice(index+1).concat(order.slice(0,index))
 return after.find(k=>!save.art[k])||order[(index+1)%order.length]
}
function render(){
 document.body.classList.toggle('still',reduce())
 $('game').className=screen+(tablet()?' tall':'')+(hint?' hint':'')
 if(screen==='map')drawMap()
 else drawScene()
}
function goHome(){
 sheet.close()
 screen='map';hint=false
 render()
}
function go(k){
 if(!order.includes(k))return
 sheet.close()
 screen='scene';key=k;hint=false
 turn=save.routes[k]?structuredClone(save.routes[k]):newTurn(k)
 if(save.routes[k])save.last=k
 render()
}
function newTurn(k){return {key:k,n:0,path:[],stars:[],board:[],strokes:[],color:0}}
function exhibition(){
 if(!save.art.plaza){go('plaza');return}
 sheet.close()
 key='plaza';screen='scene';hint=false
 turn={...newTurn(key),done:true,shared:save.art.plaza.shared}
 render()
}
function remember(){
 save.routes[key]=structuredClone(turn)
 save.last=key
 persist()
}
