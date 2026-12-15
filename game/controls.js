function pauseGame(text='休息一下吧。'){
 popup(text,svg('-157 -118 314 200',use('cloudP',0,54,1.23)+use('bunny',-5,-9,.82,-9)+use('cloudP',-8,69,1.1),'snooze')+
 '<p>不着急，回来再接着玩。</p><div class="bar">'+btn('map',icon('map')+'回地图','cream')+btn('close',icon('play')+'继续玩','yellow')+'</div>','small resting')
}
function album(){
 const saved=[...cardsSaved(),...save.gallery.map((_,i)=>'past'+i).reverse()]
 const rows=saved.map((id,i)=>{
  const {k,a,label}=albumItem(id)
  return btn('card-'+id,svg('-200 -140 400 280',memory(k,0,0,1,i%2?2:-2,a))+'<span>'+label+'</span>','print')
 }).join('')
 popup('我的画夹',rows?'<div class="gallery">'+rows+'</div><div class="bar">'+(save.art.plaza?btn('exhibition','看最新的画','cream'):'')+btn('place-plaza',(save.routes.plaza?'接着画':'去画画')+icon('arrow'),'yellow')+'</div>':
 '<div class="empty">'+svg('-72 -73 144 142',use('albumP',0,0,1,-6))+'<p>第一张画，想画什么呀？</p>'+btn('place-house','去看看小兔的信 '+icon('arrow'),'yellow')+'</div>','albumPage')
}
function albumItem(id){
 const old=id.startsWith('past'),k=old?'plaza':id
 const index=old?Number(id.slice(4)):save.gallery.length
 const label=k==='plaza'?'我的画 · '+(index+1):places[k].name
 return {label,k,a:old?save.gallery[index]:save.art[k]}
}
function viewCard(id){
 const {label,k,a}=albumItem(id)
 popup(label,svg('-210 -144 420 288',memory(k,0,0,1,0,a),'bigcard')+
 '<div class="bar">'+btn('album',icon('back')+'画夹','cream')+btn('export-'+id,icon('download')+'存下画','cream')+btn('place-'+k,icon('replay')+(save.routes[k]?'继续':'再玩'),'yellow')+'</div><p id="savedHint" class="minor"></p>','small')
}
function downloadCard(id){
 const {k,a,label}=albumItem(id)
 const defs=document.querySelector('body>svg defs').outerHTML
 const xml='<svg width="1500" height="1050" viewBox="-200 -140 400 280" xmlns="http://www.w3.org/2000/svg">'+defs+'<rect x="-200" y="-140" width="400" height="280" fill="#79c6b8"/>'+postcard(k,a)+'</svg>'
 const img=new Image()
 const fail=()=>{if($('savedHint'))$('savedHint').textContent='暂时无法保存图片，可以截屏留下这张画。'}
 img.onerror=fail
 img.onload=()=>{
  try{
   const canvas=document.createElement('canvas');canvas.width=1500;canvas.height=1050
   canvas.getContext('2d').drawImage(img,0,0)
   const link=document.createElement('a')
   link.href=canvas.toDataURL('image/png')
   link.download='看呀岛-'+label+'.png'
   link.click()
  }catch{fail()}
 }
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml)
}
function handle(a){
 const [id,v]=a.split('-')
 switch(id){
 case 'map':goHome();break
 case 'place':chime([440,554]);go(v);break
 case 'do':action(v);break
 case 'help':hint=!hint;chime([554]);render();break
 case 'pause':pauseGame();break
 case 'close':sheet.close();break
 case 'sound':
  sound=!sound
  if(!sound)silence()
  else{chime();speak()}
  render();break
 case 'repeat':
  if(sound&&save.voice&&localVoice())speak()
  else chime()
  if(!reduce())document.querySelector('.friend').animate([{transform:'translateY(0)'},{transform:'translateY(-10px) rotate(6deg)'},{transform:'translateY(0)'}],{duration:460})
  break
 case 'exhibition':exhibition();break
 case 'again':
  if(save.routes[key]){go(key);break}
  turn=newTurn(key)
  screen='scene';sheet.close();hint=false;remember();render();break
 case 'heart':sheet.close();decorate('stamp','love');action(v);break
 case 'stamp':case 'color':case 'undo':decorate(id,v);break
 case 'parent':familyGate();break
 case 'album':album();break
 case 'card':viewCard(v);break
 case 'export':downloadCard(v);break
 default:familyClick(id,v)
 }
}
let drag
document.addEventListener('pointerdown',e=>{
 const button=e.target.closest('.object')
 if(!button||!e.isPrimary||e.button!==0)return
 const move=['do-push','do-return','do-short','do-long','do-ship'].includes(button.dataset.act)
 if(!move)return
 drag={button,x:e.clientX,y:e.clientY}
 button.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
 if(!drag||!e.isPrimary)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.button.style.transform='translate('+dx+'px,'+dy+'px)'
 drag.button.style.zIndex=4
 drag.button.style.animation='none'
})
function release(){
 if(!drag)return
 drag.button.style.animation=''
 drag.button.style.transform=''
 drag.button.style.zIndex=''
 drag=null
}
document.addEventListener('pointercancel',release)
document.addEventListener('pointerup',e=>{if(e.isPrimary)release()})
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(!b)return
 if(sheet.open&&!sheet.contains(b))return
 const keyboard=e.detail===0
 const action=b.dataset.act
 handle(action)
 if(keyboard&&!sheet.open&&!b.isConnected){
  const replacement=[...document.querySelectorAll('#game button')].find(n=>n.dataset.act===action)||
   document.querySelector('.stage button,.pin')
  replacement?.focus({preventScroll:true})
 }
})
sheet.addEventListener('change',familyChange)
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!sheet.open){e.preventDefault();pauseGame()}
})
window.addEventListener('resize',render)
audioMotion.addEventListener('change',render)
render()
