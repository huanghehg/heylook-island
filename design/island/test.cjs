const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const url=pathToFileURL(path.resolve('output/island.html')).href
const world=JSON.parse(fs.readFileSync('output/island.json'))
const cards=JSON.parse(fs.readFileSync('output/playbook.json')).cards

async function verify(browser){
 const page=await browser.newPage({viewport:{width:1360,height:960},reducedMotion:'reduce'})
 const errors=[]
 page.setDefaultTimeout(4000)
 page.on('pageerror',error=>errors.push(error.message))
 page.on('request',req=>{if(req.url().startsWith('http'))errors.push(req.url())})
 const click=selector=>page.locator(selector).first().click()
 const text=selector=>page.locator(selector).innerText()
 async function open(hash,selector){
  await page.goto(url+'#'+hash)
  await page.waitForSelector(selector)
 }
 const shot=file=>page.screenshot({path:'tmp/island-'+file+'.png',fullPage:true})
 await page.goto(url)
 await page.waitForSelector('#detail h2')
 fs.mkdirSync('tmp',{recursive:true})
 await shot('week1')
 for(const [index,p] of world.places.entries()){
  await click('.pin[data-place="'+p.key+'"]')
  assert.equal(await text('#detail h2'),p.name)
  for(let t=0;t<3;t++){
   await click('[data-age-index="'+t+'"]')
   assert((await text('#detail')).includes(p.visits[t]))
   assert.equal(await page.locator('[data-age="2"]:visible').count()>0,t===2)
  }
  for(let choice=0;choice<2;choice++){
   await click('[data-choice="'+choice+'"]')
   assert((await text('.outcome')).includes(p.result[choice]))
   await click('[data-undo]')
   assert((await text('.outcome')).includes(p.visits[2]))
  }
  if(index===2)await shot('month3')
 }
 await click('.pin[data-place="house"]')
 await click('[data-choice="0"]')
 await click('.outcome a')
 await page.waitForFunction(()=>document.querySelector('#detail h2').textContent==='秘密森林')
 await click('.pin[data-place="house"]')
 assert((await text('.outcome')).includes(world.places[0].result[0]))
 await open('skills/B3.3','#menu')
 assert.equal(await page.locator('#menu button').count(),78)
 for(const [id,c] of Object.entries(cards)){
  await click('[data-skill="'+id+'"]')
  const sheet=await text('#skill')
  assert(sheet.includes(c.title)&&c.stages.every(s=>sheet.includes(s.goal)&&sheet.includes(s.action)),id)
  if(world.routes[id])assert(sheet.includes(world.routes[id].example),id)
 }
 await page.selectOption('#region','forest')
 await page.selectOption('#axis','K4')
 await page.fill('#q','主动指给人看')
 assert.equal(await page.locator('#menu button').count(),1)
 await page.fill('#q','无此目标')
 assert.equal(await page.locator('#menu button').count(),0)
 await click('#clear')
 await open('day/forest','#dayLocation')
 for(const p of world.places){
  await page.selectOption('#dayLocation',p.key)
  for(const [mode,sum] of [[1,30],[2,10]]){
   await click('[data-min="'+mode+'"]')
   assert.equal(await page.locator('.time b').evaluateAll(nodes=>nodes.reduce((s,n)=>s+parseInt(n.textContent),0)),sum)
   const plan=await text('#plan')
   assert([p.off,p.life,p.note].every(v=>plan.includes(v)))
  }
 }
 await open('board/letter','.frame-nav')
 for(const [id,title,,,,,,options] of world.frames){
  await click('[data-goto="'+id+'"]')
  assert.equal(await text('#instructions h2'),title)
  for(const act of ['pause','help','end']){
   await click('[data-act="'+act+'"]')
   assert.equal(await page.locator('.screen-choices').count(),0)
   await click('[data-act="resume"]')
   assert.equal(await text('#instructions h2'),title)
  }
  for(const [,to] of options){
   await click('#demo [data-go="'+to+'"]')
   assert.equal(await text('#instructions h2'),world.frames.find(f=>f[0]===to)[1])
   await click('[data-act="back"]')
   assert.equal(await text('#instructions h2'),title)
  }
 }
 for(const branch of [['boat','water','printWater','privateWater','returnWater'],['leaf','ears','printEars','hangEars','returnEars']]){
  await click('[data-act="start"]')
  for(const to of branch)await click('#demo [data-go="'+to+'"]')
  assert.equal(await text('#instructions h2'),world.frames.find(f=>f[0]===branch.at(-1))[1])
 }
 for(const width of [320,390,640,768,960,1140,1440]){
  await page.setViewportSize({width,height:844})
  for(const [hash,selector] of [['map/forest','#detail'],['story','#storyPage'],['skills/K4','#menu'],['day/bay','#dayLocation'],['board/letter','#demo']]){
   await open(hash,selector)
   if(hash==='map/forest'){
    for(const p of world.places)await click('.pin[data-place="'+p.key+'"]')
    if(width===390)await shot('phone')
   }
   if(hash==='board/letter'){
    await click('[data-act="start"]')
    await click('.spot[data-go="boat"]')
    await click('.spot[data-go="ears"]')
    await click('[data-act="help"]')
    assert(await page.locator('.overlay').evaluate(n=>n.scrollHeight<=n.clientHeight+1),width+' help overflow')
    await click('[data-act="resume"]')
    if(width===1440)await shot('frames')
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+hash)
   assert(!/undefined|\[object Object\]/.test(await text('main')),hash)
  }
 }
 const badLinks=await page.evaluate(()=>Array.from(document.links).map(a=>a.href).filter(u=>u.startsWith('file:')&&!u.includes('#')&&!u.endsWith('.html')&&!u.endsWith('.json')&&!u.endsWith('.pdf')))
 assert.deepEqual(badLinks,[])
 assert.deepEqual(errors,[])
 console.log('PASS · 8 regions, 3 visits, 78 skills, 16 day plans, 13 frames, 26 choices, 7 widths')
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{await verify(browser)}finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
