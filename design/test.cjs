const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
fs.mkdirSync('tmp',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const p=await browser.newPage({viewport:{width:1320,height:1050},reducedMotion:'reduce'}),errors=[]
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 const url=pathToFileURL(path.resolve('output/playbook.html')).href
 const snap=async name=>p.screenshot({path:'tmp/'+name+'.png',fullPage:true})
 await p.goto(url);await snap('start')
 await p.locator('[data-choice="1"]').click({timeout:2500});assert.match(await p.locator('#result').textContent(),/只知道/)
 for(let i=0;i<6;i++){await p.locator('.node').nth(i).click();for(let k=0;k<await p.locator('[data-choice]').count();k++){await p.locator('[data-choice]').nth(k).click();assert(await p.locator('#result').textContent())}}
 await p.locator('.node').nth(2).click();await p.locator('[data-choice="4"]').click()
 assert(await p.locator('#after button.hot').isHidden());assert.match(await p.locator('#result').textContent(),/不再安排/)
 await p.locator('[data-choice="0"]').click();assert(await p.locator('#after button.hot').isVisible())
 await p.locator('nav a').nth(1).click();await p.waitForSelector('#sheet',{timeout:3000});await snap('cards');
 const data=JSON.parse(fs.readFileSync('output/playbook.json'))
 const atlas=JSON.parse(fs.readFileSync('output/ability-atlas.json'))
 let ids=[...atlas.core,...atlas.domains.flatMap(d=>d.directions.flatMap(g=>g.skills))];assert.equal(ids.length,78)
 for (let c of ids){assert.deepEqual(data.cards[c.id].stages.map(l=>l.goal),c.targets);assert.deepEqual(data.cards[c.id].core,c.relatedCore||[])}
 const issues=await p.evaluate(()=>{
 const issues=[];for(const id of Object.keys(D.cards)){activeId=id;filterCards(true);let sh=$('sheet').innerText;if(!sh.includes(at(id).title)||!at(id).stages.every(s=>sh.includes(s.action)&&sh.includes(s.goal))||sh.includes('undefined'))issues.push(id)}
 return issues
 });assert.deepEqual(issues,[])
 await p.fill('#search','分享');console.log('search',await p.locator('#count').textContent());await p.selectOption('#mode','P');await p.selectOption('#core','K4');console.log('filter',await p.locator('#count').textContent())
 await p.fill('#search','不存在这条内容');assert.match(await p.locator('#count').textContent(),/^0 /);await p.click('#clear');assert.equal(await p.locator('.item').count(),78)
 await p.locator('nav a').nth(2).click();await p.waitForSelector('#obs0');await snap('family')
 await p.selectOption('#obs1','1');assert.match(await p.locator('#observation').innerText(),/有引导/);await p.selectOption('#obs0','1');assert.match(await p.locator('#observation').textContent(),/没有可观察的机会/);await p.selectOption('#obs0','2');assert(await p.locator('#obs2').isDisabled());assert.match(await p.locator('#observation').textContent(),/先暂停/)
 await p.selectOption('#obs0','0');assert(await p.locator('#obs2').isEnabled())
 await p.locator('nav a').nth(3).click();await p.waitForSelector('#ref01');assert.equal(await p.locator('.ref').count(),10)
 for(let w of [320,390,720,960,1280]){
 await p.setViewportSize({width:w,height:850})
 for(let h of ['story/3','cards/B3.3','family','evidence/06']){
 await p.goto(url+'#'+h);await p.waitForSelector({story:'.node',cards:'#sheet',family:'#obs0',evidence:'#ref06'}[h.split('/')[0]])
 const dims=await p.evaluate(()=>[document.documentElement.scrollWidth,window.innerWidth])
 assert(dims[0]===dims[1],w+' '+h+' '+dims)
 if(w===390)await snap(h.split('/')[0]+'M')
 }
 }
 if(fs.existsSync('design/paper-preview.html')){
 await p.goto(pathToFileURL(path.resolve('design/paper-preview.html')).href)
 await p.emulateMedia({media:'print'});await p.evaluate(()=>document.fonts.ready)
 console.log('paper dimensions',await p.locator('article').evaluateAll(ss=>ss.map(s=>[s.offsetHeight,s.scrollHeight,s.querySelector('footer').offsetTop-s.querySelector('main').offsetHeight-s.querySelector('main').offsetTop])))
 assert(await p.locator('article').evaluateAll(ss=>ss.every(s=>s.offsetHeight===s.scrollHeight&&s.querySelector('footer').offsetTop>s.querySelector('main').offsetHeight+s.querySelector('main').offsetTop)))
 await p.pdf({path:'tmp/river-family.pdf',printBackground:true,preferCSSPageSize:true})
 }
 assert.deepEqual(errors,[]);console.log('PASS')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
