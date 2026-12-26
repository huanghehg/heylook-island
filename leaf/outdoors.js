// Adults can look ahead without changing the page or the activity chosen
// for the end of the visit. Nothing on the child's canvas writes a note.
function visitChoices(){
  const minutes=[[5,'5 分钟'],[10,'10 分钟'],[0,'手动结束']]
  const buttons=minutes.map(([value,label])=>btn('minutes-'+value,label,'',
    visit.minutes===value?'green':'','aria-pressed="'+(visit.minutes===value)+'"')).join('')
  return `<div class="visitChoice"><strong>${visit.end?'下次共玩':'屏幕时间'}</strong><div class="row">${buttons}</div></div>`
}
function outingGuide(play,keys){
  const [title,how,line,look]=play.outing
  const image=['paddle','flock','shake','dance','hanky','bridge','traffic','shadow'].includes(play.key)?'duck':
    ['water','word','turns','fish','share','echo','tail','feed','food','join','size'].includes(play.key)?'koi':
    ['pickApple','chooseFruit','basket','tapOn','rinse','washPair','splitApple','offer','samePlate','fruitWords'].includes(play.key)?'ruby':visit.end?.kind||kind
  const linked=keys.map(k=>skills[k].title).join(' · ')
  const hint=visit.minutes&&visit.seconds>=visit.minutes*60?'这次已到时间，关掉引导后就会日落。':
    visit.minutes?'第一次操作后开始计时，打开菜单或离开页面时暂停。最后半分钟，天色慢慢变暖。':'随时可以点暂停，选「今天到这里」。'
  return `<div class="outside">
    <div class="outTitle"><img alt="" src="${assets[image]}"><div><small>放下平板 · 不用准备道具</small><h3>${title}</h3></div></div>
    <p>${how}</p><p class="reply">可以接一句「${line}」</p>
    <div class="lookFor"><b>留意一下</b><p>${look}</p></div>
    <p class="outSkills">${linked}</p>
  </div>
  ${visit.end?'':visitChoices()}
  <p class="fine">${visit.end?'可以收起平板了。等她想玩时再试，不用追问，也不用现在记录。':hint}</p>
  <div class="visitFoot">
    ${btn('tab-4',visit.end?'记一笔':'生活手记','book')}
    ${visit.end?btn('close','收好','check','green'):btn('finish','现在收尾','end','green')}
  </div>`
}
function nextVisit(){
  return `<div class="nextVisit"><div class="eveningPhoto" style="background-image:url(${assets.sunset})"></div>
    ${visitChoices()}
    <p>由家长决定何时开始。沿用这本书会保留收藏，从头开始会把有插页的旧书放进「以前的书」。</p>
    <p>${visit.minutes?'先和孩子约好「太阳下山，我们就合上书」。随时都可以提前停。':'这次由家长在暂停菜单里选择「今天到这里」。'}</p>
    <div class="row">${btn('restart','从头开始','rotate')}${btn('newVisit','打开绘本','book','green')}</div></div>`
}
const lifeKey='heylook.leaf.life.v1'
const signals=['边说边做动作','看到实物时说起','把东西递给我','拉我的手','举起来等我','自己换了玩法','表示想停']
const prompts=['不确定','孩子先发起','我提示后','我示范后']
let lifeNotes=[],keepLife=false,lifeError=''
try{
  const saved=JSON.parse(localStorage.getItem(lifeKey))
  if(Array.isArray(saved)){lifeNotes=saved;keepLife=true}
}catch{lifeError='暂时不能读取本机手记。'}
function saveLife(){
  if(!keepLife)return
  try{
    localStorage.setItem(lifeKey,JSON.stringify(lifeNotes))
    lifeError=''
  }catch{lifeError='这次更改未写入本机。刷新后可能只看到先前的记录。'}
}
function rememberLife(value){
  if(value){
    keepLife=true;saveLife()
    if(lifeError)keepLife=false
  }else{
    try{
      localStorage.removeItem(lifeKey)
      keepLife=false;lifeError=''
    }catch{lifeError='未能移除本机副本，请检查浏览器的存储设置。'}
  }
  $('rememberLife').checked=keepLife
  $('lifeStatus').textContent=lifeStatus()
}
function lifeStatus(){
  return lifeError||(keepLife?'只保存在此浏览器，共用设备的人也能看到。关闭保存会移除本机副本，当前页面仍可看。':'默认只在这次打开期间保留，刷新或关闭就会清除。')
}
function noteSwitch(){
  return visit.end?'':`<div class="row noteSwitch">${btn('tab-2','画面里','show',tab===2?'selected':'')}${btn('tab-4','生活中','leaf',tab===4?'selected':'')}</div>`
}
function escapeNote(value){
  const el=document.createElement('span')
  el.textContent=value
  return el.innerHTML
}
function lifeJournal(play){
  const history=lifeNotes.slice().reverse().map(n=>
    `<div class="lifeEntry"><small>${escapeNote(n.when)}　·　${escapeNote(n.title)}</small>
      <p><b>${escapeNote(n.prompt)}</b>　${escapeNote(n.what)}</p>${n.line?`<p>${escapeNote(n.line)}</p>`:''}</div>`).join('')
  return noteSwitch()+`<div class="life">
    <p class="lifeQuestion">${play.outing[3]}</p>
    <fieldset><legend>当时是谁先动的？</legend>
      ${prompts.map((s,i)=>`<label><input type="radio" name="prompt" ${i===0?'checked':''} value="${i}">${s}</label>`).join('')}
    </fieldset>
    <fieldset><legend>离开屏幕后，你看到了什么？</legend>
      ${signals.map((s,i)=>`<label><input type="checkbox" name="signal" value="${i}">${s}</label>`).join('')}
    </fieldset>
    <div class="lifeWrite"><input id="lifeLine" type="text" maxlength="100" placeholder="也可以记下原话或动作（选填）" aria-label="原话或动作">
      ${btn('lifeSave','记一笔','check','green')}</div>
    <label class="remember"><input type="checkbox" id="rememberLife" ${keepLife?'checked':''}>在这台设备保留生活手记</label>
    <p id="lifeStatus" class="fine" role="status">${lifeStatus()}</p>
    ${history?`<div class="lifeHistory"><h3>生活手记</h3>${history}</div>
      <div class="visitFoot">${btn('lifeUndo','撤销最后一笔','rotate')}<details><summary>清空生活手记</summary>${btn('lifeClear','确认全部清空')}</details></div>`:''}
  </div>`
}
function recordLife(){
  const line=$('lifeLine').value.trim()
  const what=[...panel.querySelectorAll('[name="signal"]:checked')].map(el=>signals[el.value]).join('、')
  if(!line&&!what){
    $('lifeStatus').textContent='选一个看到的动作，或写下一句话就可以。'
    return
  }
  const prompt=prompts[panel.querySelector('[name="prompt"]:checked').value]
  const when=new Date().toLocaleString('zh-CN',{dateStyle:'short',timeStyle:'short'})
  lifeNotes.push({when,title:actions[focusPage].plays[action].title,prompt,what,line})
  saveLife();family()
  panel.querySelector('.lifeEntry').scrollIntoView({block:'nearest'})
}
function clearLife(){
  lifeNotes=[];saveLife();family()
}
