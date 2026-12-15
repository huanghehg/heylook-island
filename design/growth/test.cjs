const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const path=require('node:path')
const D=JSON.parse(fs.readFileSync('output/growth.json','utf8'))
const planner=require('./planner.js')(D)
const url=pathToFileURL(path.resolve('output/growth.html')).href
const island=pathToFileURL(path.resolve('output/island.html')).href

function testRules(){
 const [f,other,third,blank]=D.profiles
 for(const [i,family] of D.profiles.entries()){
  const {place,id}=planner.suggest(family)
  const result=planner.advice(family,id,place,'pair')
  assert.equal(result.code,['repeat','vary','revisit','start'][i])
  assert.equal(result.next?.stage,i===1?4:undefined)
 }
 assert.equal(planner.suggest({...f,day:9}).place,'market')
 const sample=f.events.at(-1)
 const event=(day,kind='self',changes={})=>({...sample,day,kind,...changes})
 const advise=(events,day=8,mood='pair')=>planner.advice({...f,events,day},'B3.3','forest',mood)
 const codes={self:'repeat',free:'repeat',asked:'fade',model:'fade',help:'other',want:'other',
  tap:'screen',unclear:'unclear',access:'access',confused:'support',none:'support',miss:'skip',decline:'rest',tired:'rest'}
 assert.deepEqual(Object.keys(codes).sort(),Object.keys(D.kinds).sort())
 for(const [kind,code] of Object.entries(codes)){
  const observation=event(8,kind,kind==='tap'?{source:'screen'}:{})
  assert.equal(advise([observation]).code,code)
  for(const mood of ['stop','solo','quiet'])assert.equal(advise([observation],8,mood).code,mood)
 }
 assert.equal(advise([event(7),event(8)]).next.stage,4)
 assert.equal(advise([event(8),event(8)]).next,null)
 assert.equal(advise([event(1),event(8)]).next,null)
 assert.equal(advise([event(7),event(8,'asked'),event(8)]).next,null)
 assert.equal(advise([event(7,'free'),event(8,'free')]).next,null)
 for(const fields of [{place:'house'},{skill:'B2.1'},{stage:2},{source:'life'},{change:'place'},{change:'unknown'}]){
  assert.equal(advise([event(7,'self',fields),event(8)]).next,null)
  assert.equal(planner.review([event(2,'self',fields),event(8)]).repeats.length,0)
 }
 assert.equal(advise([event(7),event(8,'self',{channel:'board',operator:'adult'})]).next.stage,4)
 assert.equal(advise([event(7),event(8,'self',{change:'person'})]).code,'change')
 assert.equal(advise([event(5)]).code,'revisit')
 assert.equal(advise([event(5),event(7,'miss')]).code,'skip')
 assert.equal(planner.review(third.events).repeats[0].gap,3)
 assert.equal(planner.review(third.events).transfers.length,1)
 assert.equal(planner.review([event(1,'asked'),event(4)]).repeats.length,0)
 assert.equal(planner.review([event(1,'tap',{source:'screen'}),event(4,'tap',{source:'screen'})]).repeats.length,0)
 assert.equal(planner.review([event(1,'miss',{change:'place'})]).transfers.length,0)
 for(const c of Object.values(D.cards)){
  const place=D.routes[c.id]?.place||'forest'
  for(let stage=1;stage<=5;stage++){
   const family={...blank,starts:{[c.id]:stage},events:[]}
   const a=planner.advice(family,c.id,place,'pair')
   assert.equal(a.code,c.mode==='G'?'professional':'start')
   assert.equal(a.next,null)
  }
 }
 assert.equal(planner.advice(other,'A3.3','garden','quiet').next,null)
 assert.equal(f.starts['B3.3'],3)
 console.log('PASS · scheduling, 14 outcomes, distinct days, contexts, access, pause and review')
}

async function testUI(browser){
 const page=await browser.newPage({viewport:{width:1360,height:940}})
 page.setDefaultTimeout(3700)
 fs.mkdirSync('tmp',{recursive:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 const click=s=>page.locator(s).first().click()
 const text=s=>page.locator(s).first().innerText()
 const has=async(s,str)=>{
  try{await page.locator(s).filter({hasText:str}).first().waitFor({state:'visible'})}
  catch(error){console.error(s,str,await text(s));throw error}
 }
 const count=(s,n)=>page.locator(s).count().then(v=>assert.equal(v,n,s))
 const select=(s,v)=>page.selectOption(s,String(v))
 const shot=name=>page.screenshot({path:'tmp/growth-'+name+'.png',fullPage:true})
 const go=async(hash,selector)=>{
  await page.goto(url+'#'+hash)
  await page.waitForSelector(selector)
 }
 const fits=async label=>{
  const dims=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,
   ...[...document.querySelectorAll('dialog[open]')].map(d=>d.scrollWidth-d.clientWidth)])
  assert(dims[0]===dims[1] && !dims[2],label+' '+dims)
  assert(!/undefined|NaN|\[object Object\]/.test(await text('main')),label)
 }
 await page.goto(url)
 await has('h1','叶子后面有双耳朵')
 await shot('today')
 await click('[data-choice="0"]')
 await has('.story','小兔禾禾探出头')
 await click('[data-choice="1"]')
 await has('.story','倒影')
 await click('[data-choice="clear"]')
 await click('[data-log]')
 await click('[data-save]')
 await has('#decision','请选一项')
 await click('[data-kind="self"]')
 await click('dialog summary')
 await select('#channel','board')
 await select('#operator','adult')
 await click('[data-save]')
 await has('dialog','小变化')
 await has('dialog','图卡或沟通设备')
 await has('dialog','家人代操作')
 await shot('feedback')
 await click('[data-undo]')
 await count('[data-preview]',0)
 await click('[data-log]')
 await click('[data-source="screen"]')
 await count('#facts:visible',0)
 await click('[data-save]')
 await has('dialog','只看到点按')
 await has('dialog','屏幕之外')
 await click('[data-undo]')
 for(const [kind,label] of [['help','求助与澄清'],['want','需求与偏好'],['asked','少问一句'],['model','留一点时间'],['decline','今天就到这里'],['tired','今天就到这里']]){
  await click('[data-log]')
  await click('[data-kind="'+kind+'"]')
  await click('[data-save]')
  await has('dialog',label)
  if(['decline','tired'].includes(kind))await count('[data-log]',0)
  await click('[data-undo]')
 }
 await click('[data-mood="solo"]')
 await count('[data-log]',0)
 await click('[data-mood="quiet"]')
 await count('[data-step]',0)
 await click('[data-mood="pair"]')
 await select('#profile',1)
 await click('[data-preview]')
 await click('[data-accept]')
 await has('.coach','只调风向')
 await count('[data-preview]',0)
 await select('#profile',2)
 await has('.coach','回到上次')
 await click('nav [href="#journal"]')
 await has('#page','间隔 3 天')
 await has('#page','只换物品')
 await shot('journal')
 await select('#profile',3)
 await click('nav [href="#today"]')
 await has('.coach','起点留空')
 await click('[data-map]')
 await click('[data-place="forest"]')
 await click('[data-like]')
 await click('[data-auto]')
 await has('h1','叶子后面')
 await click('[data-swap]')
 await click('[data-swap-id="B3.4"]')
 await has('h1',D.cards['B3.4'].game)
 await click('.tag[href="#start/B3.4"]')
 await page.waitForSelector('#menu')
 await count('[data-id]',78)
 await page.fill('#search','主动指给人看')
 await count('[data-id]',1)
 await click('[data-id="B3.3"]')
 await click('[data-stage="3"]')
 await click('[data-clear]')
 await select('#region','used')
 await count('[data-id]',1)
 await click('[data-clear]')
 await shot('start')
 for(const c of Object.values(D.cards)){
  await click('[data-id="'+c.id+'"]')
  await has('#skill',c.title)
  if(c.mode==='G'){
   await count('[data-use]',0)
   await count('[data-stage]',0)
  }else{
   const content=await text('#skill')
   assert(c.stages.every(s=>content.includes(s.goal)&&content.includes(s.action)),c.id)
  }
 }
 await click('[data-id="D3.6"]')
 await click('[data-use]')
 await click('[data-log]')
 await count('[data-source]',1)
 await has('#sources','玩偶演示')
 await click('[data-close]')
 await click('nav [href="#start"]')
 await click('[data-id="D1.4"]')
 await click('[data-use]')
 await click('[data-log]')
 await count('[data-source]',1)
 await has('#sources','生活里')
 await click('[data-close]')
 await click('nav [href="#start"]')
 await click('[data-id="B3.3"]')
 await click('[data-use]')
 await click('[data-log]')
 await click('[data-kind="self"]')
 await click('[data-save]')
 await click('[data-close]')
 await click('[data-calendar]')
 await click('[data-days="3"]')
 await has('.approach','回到上次')
 await click('[data-log]')
 await click('[data-kind="self"]')
 await click('[data-save]')
 await click('[data-journal]')
 await has('#page','间隔 3 天')
 await click('[data-calendar]')
 await click('[data-reset]')
 await click('[data-confirm]')
 await has('#page','留白')
 await select('#profile',1)
 await click('nav [href="#today"]')
 await has('.coach','只调风向')
 for(const [key,p] of Object.entries(D.places)){
  for(const [budget,minutes] of [[1,30],[2,10]]){
   await go('today/'+key+'/'+budget,'[data-map]')
   await page.waitForFunction(title=>document.querySelector('h1').textContent===title,D.cards[p.focus].game)
   const sum=await page.locator('.duration').evaluateAll(ns=>ns.reduce((n,s)=>n+parseInt(s.textContent),0))
   assert.equal(sum,minutes,key)
   await has('.land',p.name)
   await fits(key)
  }
 }
 await page.goto(island+'#day/forest')
 await click('[data-min="2"]')
 const mapLink=await page.locator('#growthLink').getAttribute('href')
 assert.equal(mapLink,'growth.html#today/forest/2')
 await page.goto(new URL(mapLink,island).href)
 await has('.land','秘密森林')
 await has('.steps','2 分钟')
 for(const width of [320,390,640,768,960,1140,1440]){
  await page.setViewportSize({width,height:844})
  for(const [hash,selector] of [['today','[data-log]'],['start','#menu'],['journal','#scope'],['rules','.reference']]){
   await go(hash,selector)
   await fits(hash+' '+width)
   if(width===390)await shot(hash+'-mobile')
   if(hash==='today'){
    for(const action of ['log','map','swap','calendar']){
     await click('[data-'+action+']')
     await fits(action+' '+width)
     await click('[data-close]')
    }
   }
  }
 }
 assert.deepEqual(errors,[])
 console.log('PASS · 4 examples, 8 places, 16 plans, 78 cards, 7 widths, 4 dialogs, no external requests')
}
;(async()=>{
 testRules()
 const browser=await chromium.launch({channel:'chrome'})
 try{await testUI(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
