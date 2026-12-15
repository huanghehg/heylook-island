// Only restore values the game can produce. One bad entry should not hide the other drawings.
const between=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi
const list=a=>Array.isArray(a)?a:[]
const knownStamp=s=>typeof s==='string'&&Object.hasOwn(stampId,s)
function readInk(a){
 const board=list(a.board).slice(0,7).filter(b=>Array.isArray(b)&&b.length===4&&knownStamp(b[0])&&
   between(b[1],-310,310)&&between(b[2],-207,207)&&between(b[3],-180,180))
 const strokes=list(a.strokes).slice(0,80).filter(s=>s&&between(s.i,0,inkColors.length-1)&&list(s.pts).length>0&&
   s.pts.length<=400&&s.pts.every(p=>Array.isArray(p)&&p.length===2&&between(p[0],-310,310)&&between(p[1],-207,207)))
 let stars=list(a.stars).filter(t=>t==='stamp'||t==='stroke')
 if(stars.length!==board.length+strokes.length||stars.filter(t=>t==='stamp').length!==board.length)
  stars=[...board.map(()=>'stamp'),...strokes.map(()=>'stroke')]
 return {board,strokes,stars}
}
function readCard(a){
 if(!a||!knownStamp(a.token))return
 return {...readInk(a),token:a.token,extra:knownStamp(a.extra)?a.extra:undefined,shared:a.shared===true}
}
const firstActions={
 house:['boat','letter'],garden:['right','left'],forest:['rabbit','water','fly'],market:['dots','stripe','boat','redDots','blueStripe'],
 mill:['long','ship','short','assist'],station:['house','plaza']
}
function readRoute(k,r){
 if(!r||!between(r.n,0,2))return
 const t=newTurn(k)
 if(k==='plaza')return {...t,...readInk(r),color:between(r.color,0,4)?r.color:0}
 if(k==='bay')return {...t,n:r.n,round:r.round===true,path:list(r.path).filter(a=>a==='push'||a==='return').slice(0,2)}
 const [first,second]=list(r.path)
 if(r.n===0||!firstActions[k].includes(first))return
 t.path.push(first);t.n=1
 if(r.n===2&&['garden','forest','station'].includes(k)){
  t.path.push(k==='garden'?(second==='guessRight'?'guessRight':'guessLeft'):k==='forest'?'show':'ride')
  t.n=2
 }
 return t
}
function restore(){
 const s=defaults()
 let raw
 try{raw=localStorage.getItem(keys)}catch{storeOK=false;return s}
 if(!raw)return s
 let data
 try{data=JSON.parse(raw)}catch{return s}
 if(!data||typeof data!=='object')return s
 for(const k of order){
  const a=readCard(data.art?.[k])
  if(a&&(k!=='station'||['house','plaza'].includes(a.token)))s.art[k]=a
  const route=readRoute(k,data.routes?.[k])
  if(route)s.routes[k]=route
  if(between(data.stage?.[k],1,5))s.stage[k]=data.stage[k]
  if(between(data.visits?.[k],1,Number.MAX_SAFE_INTEGER))s.visits[k]=data.visits[k]
 }
 s.last=order.includes(data.last)&&s.routes[data.last]?data.last:Object.keys(s.routes).at(-1)||null
 s.gallery=list(data.gallery).map(readCard).filter(a=>a?.token==='plaza')
 if(order.includes(data.prefer))s.prefer=data.prefer
 if(data.minutes===10)s.minutes=10
 for(const flag of ['slow','remember','voice'])s[flag]=data[flag]===true
 if(s.remember)s.book=list(data.book).filter(e=>e&&order.includes(e.place)&&places[e.place].focus===e.skill&&
  between(e.day,0,1000000)&&between(e.stage,1,5)&&Object.hasOwn(D.sources,e.source)&&
  Object.hasOwn(D.kinds,e.kind)&&Object.hasOwn(D.changes,e.change)&&
  ['unknown','child','adult','both','none'].includes(e.operator)&&['unknown','gesture','board','voice','mix'].includes(e.channel))
 return s
}
function storageNotice(){
 $('storageNotice').hidden=storeOK
}
save=restore()
storageNotice()
