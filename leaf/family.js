const panel=$('panel')
let tab=0,action=0,skill='',focusPage=page,notes=[],observeStage=0
let guideOnTurn=false,readAfterGuide=false
function popup(title,body,large=false,tabs=''){
  releaseHands()
  panel.className=tabs?'large familyGuide':large?'large':''
  panel.innerHTML=`<div class="dialogHead"><h2 id="panelTitle">${title}</h2>${tabs}${round('close','关闭','close')}</div>${body}`
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  soundGate()
}
function close(){
  if(panel.open)panel.close()
  soundGate()
  if(readAfterGuide){
    readAfterGuide=false
    readAloud(sentence())
  }
}
function contents(){
  popup('一片树叶的旅行',`${reading||preview?'':walkLinks()+echoLinks()}<div class="chapters">${titles.map((title,i)=>btn('go-'+i,
    `<span style="background-image:url(${assets[landscapes[i]]})"><img alt="" src="${assets[i===3?'ginkgo':kind]}"></span><b>0${i+1}</b>${title}`,'',page===i?'selected':'')).join('')}</div>
    <div class="row">${reading||preview?'':btn('path-hands','一片给你','family')+orchardLink()}${btn('play','动手玩','hand',reading?'':'green')}${btn('read','安静阅读','book',reading?'green':'')}</div>
    <p>${desktop.matches?'电脑上用鼠标拖动，方向键翻页。第四页递出叶子后，A 和 L 可以各举一片，松开就抛。':'安静阅读时，只用翻页键和目录换页。点句子可以重读。'}</p>`)
  walkThumbnails()
}
function settings(){
  const sliders=Object.entries({wind:'林间风声',touch:'触碰声',music:'轻音乐',voice:'旁白'}).map(([k,v])=>
    `<label>${v}<input type="range" min="0" max="100" aria-label="${v}" data-level="${k}" value="${Math.round(levels[k]*100)}"></label>`).join('')
  const choices=Object.entries({auto:'前两次提示',off:'只看图',on:'一直显示'}).map(([key,name])=>
    `<option value="${key}" ${textMode===key?'selected':''}>${name}</option>`).join('')
  popup('声音与画面',`<div class="textSettings">
    <label>玩的时候显示文字<select id="textMode">${choices}</select></label>
    <p class="fine">每个场景初见和第一次动手时各提示一次，每次最多 5 秒。再玩只留图标。安静阅读和家长引导一直有字。</p>
  </div><div class="row">${btn('toggle',enabled?'全部静音':'开启声音并试听水声',enabled?'sound':'mute','green')}
  ${enabled?btn('sample','试听水声','play'):''}
  ${btn('motion',reduced?'已减少动态':'减少动态',reduced?'check':'leaf',reduced?'green':'')}</div>
  <p class="fine" id="audioStatus" role="status"></p>
  <div class="narrator"><div class="row">
    ${btn('listen',enabled&&levels.voice?'试听这一句':'开启旁白并试听','play','green')}
    ${btn('auto','自动陪读',autoRead?'check':'book',autoRead?'selected':'','aria-pressed="'+autoRead+'"')}
  </div>
  <p class="fine">${autoRead?'翻页和部分动作时会说一句。关掉自动陪读，就只在点句子或图卡时读。':'现在只在点句子或图卡时读。打开自动陪读，翻页和部分动作时也会说一句。'}</p></div>${sliders}`)
  audioStatus()
}
function pause(){
  popup('休息一下',`<div class="rest"><img alt="" src="${assets[kind]}"></div>
    <p>${canSave?'这页已经留在这台设备上。':'当前浏览器无法保存，关闭后可能会丢失这次故事。'}</p>
    <div class="row">${btn('close','接着玩','play','green')}${btn('finish','今天到这里','end')}</div>
    <div class="row restOut">${btn('outdoors','离屏玩法与时长','family')}</div>`)
}
const observations=['还没看清','自己发起','提示后回应','示范后跟做','只看到操作','在生活里也见过']
// Use only the current visit to pick a starting point. A touch is a cue
// for the adult, never a judgement about the child's skill or intention.
function currentPlay(){
  if(reading)return
  const {type,args}=(preview?guide?.e:recentPlay)||{}
  if(echo)return echoGuide()
  if(orchard)return fruitGuide(type)
  if(handPlay())return type==='trade'||type==='palmUp'?type:'handOver'
  if(grove?.bug&&(!type||['flip','word','beetle'].includes(type)))return 'beetle'
  if(page===2&&type==='throw'&&Math.abs(args.dx)>.05)return 'direction'
  if(page===3){
    if(!given||type==='give')return 'give'
    return mode==='follow'?'follow':'together'
  }
  if(page===4){
    if(pond.play&&type==='word')return 'waterWords'
    if(pond.play==='float')return ['water','bubbles'].includes(type)?'water':items.length===2||type==='floatDrop'?'floatBoth':'passLeaf'
    if(pond.play==='rain')return type==='drip'?'drip':'merge'
    if(pond.play==='ducks'){
      if(type==='duckFind'||type==='duckHide')return 'duckHide'
      return type==='flock'||type==='shake'?type:'paddle'
    }
    if(pond.scoop)return pond.gold?'food':'feed'
    if(type==='feed')return args.shared?'join':args.first===false?'food':'feed'
    if(type==='found')return 'hide'
    if(type==='bigBubbles')return 'size'
    if(type==='bubbles')return 'water'
  }
  return type
}
function selectScene(i){
  focusPage=i
  const key=i===page?currentPlay():null
  action=Math.max(0,actions[i].plays.findIndex(p=>p.key===key))
}
function openFamily(onTurn=false){
  selectScene(page)
  tab=0;skill='';observeStage=0
  readAfterGuide=onTurn
  family()
}
function scenePick(scene){
  const options=[...titles,'全程可用'].map((v,i)=>
    `<option value="${i}" ${focusPage===i?'selected':''}>${i<6?'0'+(i+1)+'　':''}${i===1?'捡树叶和逛果园':i===4?'树叶漂流和雨后篇':v}</option>`).join('')
  const plays=scene.plays.map((p,i)=>
    `<option value="${i}" ${action===i?'selected':''}>${p.title}</option>`).join('')
  return `<div class="pick">
    <span><select aria-label="选择一幕" id="focusPage">${options}</select></span>
    <span><select id="action" aria-label="选择玩法">${plays}</select></span></div>`
}
function sceneGuide(scene,play,keys){
  const watching=page===focusPage
  const empty=page===5&&!currentEvent()
  const context=!watching?'关闭引导后，回到「'+titles[page]+'」。':
    reading?'正在安静阅读，想动手时可点「动手玩」。':
    preview?'示范已暂停。示范中的动作不会记入收藏。':
    empty?'收藏册还是空的。点「去找一片」，玩过一次就有画面可以回看。':''
  const row=(symbol,title,body)=>`<div class="guideRow">
    <h3>${icon(symbol)}${title}</h3><div>${body}</div></div>`
  const targets=keys.map(k=>btn('look-'+k,skills[k].title,'next','targetLink reverse')).join('')
  return `<div class="sceneFocus">${scene.focus}</div>
    ${context?`<p class="guideContext">${context}</p>`:''}
    <div class="guideSteps">
      ${row('hand','怎么陪玩',`<p>${play.play}</p><p class="sayExample">可以说「${play.say}」</p>`)}
      ${row('show','观察什么',`<p>${play.watch}</p>`)}
      ${row('leaf','互动的意义',`<p>${play.why}</p><div class="targets">${targets}</div>`)}
    </div>
    ${focusPage===6?`<details><summary>想分几次玩？看看 30 分钟的安排</summary>
      <p>比如一起看绘本 5 分钟，放下平板玩 10 分钟，剩下的时间散步、读纸书或休息。只玩一小会儿也可以。</p></details>`:''}
    <div class="guideFoot">
      <label><input type="checkbox" id="guideOnTurn" ${guideOnTurn?'checked':''}><span>换页时先看引导<span>（仅本次）</span></span></label>
      ${btn('close',preview?'继续示范':reading?'接着读':'接着玩','play','green')}
    </div>`
}
function family(){
  const focused=panel.open&&panel.contains(document.activeElement)?document.activeElement.dataset.do:null
  const scene=actions[focusPage],play=scene.plays[action]
  const keys=play.skills.split(' ')
  if(!keys.includes(skill))skill=keys[0]
  const card=skills[skill],s=card.stages[observeStage]
  const labels=['场景引导','能力目标','观察手记','离屏玩法','生活手记','下次共玩']
  const visible=visit.end?[3,4,5]:[0,1,2,3]
  const tabs=`<div class="guideTabs">${visible.map(i=>{
    const active=i===tab||i===2&&tab===4
    return btn('tab-'+i,labels[i],'',active?'green':'','aria-pressed="'+active+'"')
  }).join('')}</div>`
  const cardPick=`<div class="row">${keys.map(id=>btn('skill-'+id,id+' '+skills[id].title,'',skill===id?'selected':'','aria-pressed="'+(skill===id)+'"')).join('')}</div>`
  let body
  if(tab===3)body=outingGuide(play,keys)
  else if(tab===4)body=lifeJournal(play)
  else if(tab===5)body=nextVisit()
  else if(tab===0){
    body=sceneGuide(scene,play,keys)
  }else if(tab===1){
    body=cardPick+`<p>选择今天想留意的一步，玩法不设通关条件。</p>
      <ol>${card.stages.map((v,i)=>`<li>${btn('step-'+i,(i+1)+'　'+v.label+' · '+v.goal,'',i===observeStage?'selected':'','aria-pressed="'+(i===observeStage)+'"')}</li>`).join('')}</ol>
      <p>观察提示　${card.observe}</p>${btn('tab-2','记一笔','book','green')}`
  }else{
    body=noteSwitch()+cardPick+`<p>${s.label} · ${s.goal}</p><p>这一轮可以留意　${play.watch}</p>
      <div class="row">${observations.map((v,i)=>btn('note-'+i,v)).join('')}</div>
      <p>只记亲眼看到的。手记只在本次打开期间保留，刷新后清除。不会根据点击判断掌握程度。</p>
      ${notes.length?`<div class="notes">${notes.map(n=>'<p>'+n+'</p>').join('')}</div>`+btn('undo','撤销最后一笔','rotate'):''}`
  }
  popup(visit.end?'小树叶，下次见。':'家长引导',(tab===5?'':scenePick(scene))+body+`<p class="fine">${canSave?'故事和收藏仅保存在本机。':'暂时无法保存故事。'}供家庭共玩参考，不能用于诊断或评估干预效果。</p>`,true,tabs)
  if(focused){
    const next=panel.querySelector('[data-do="'+focused+'"]')||panel.querySelector('[data-do="tab-'+tab+'"]')
    next?.focus({preventScroll:true})
  }
}
function selectLeaf(){
  popup('喜欢哪一片？',`<div class="row leaves">${kinds.map(k=>btn('select-'+k,`<img alt="" src="${assets[k]}">${names[k]}`,'',k===kind?'selected':'')).join('')}</div>`)
}
function share(){
  if(echo||orchard||page===4||backlit||given||grove?.bug||handPlay()){
    const photo=keepMoment()
    popup('给你看！','<div class="moment"></div><div class="row">'+
      btn('close','接着玩','play','green')+btn('again','再来','rotate')+'</div>',true)
    panel.querySelector('.moment').append(photo)
    return
  }
  const leaf=page===5?currentEvent()?.kind||kind:kind
  popup('给你看！','<div class="pass"><img alt="'+names[leaf]+'" src="'+assets[leaf]+'"></div>'+
    '<div class="row">'+btn('close','收好','leaf')+btn('invite','一起玩','family','green')+'</div>')
}
const pondWords={waves:'水波',bubbles:'泡泡',fish:'小鱼',big:'大鱼',food:'鱼食',more:'还要',together:'一起玩',
  drop:'水珠',duck:'小鸭',mother:'妈妈',give:'给你',both:'一起放',
  red:'红苹果',greenApple:'青苹果',little:'小苹果',basket:'篮子',water:'水',clean:'洗一洗',
  help:'帮帮我',mine:'给我',washPair:'一起洗',half:'一半',fruit:'苹果'}
function picture(word){
  const art={fish:'koi',big:'gold',food:'grain',duck:'duck',mother:'mother',give:orchard?'':grove?.palms?items[grove.palms.right].kind:kind,
    red:'ruby',greenApple:'granny',little:'ruby',half:fruitArt(orchard?.fruit,true),fruit:fruitArt(orchard?.fruit),basket:'wicker'}[word]
  const drawing=art?'<img class="'+art+(word==='little'?' little':'')+'" alt="" src="'+assets[art]+'">':icon({together:'family',both:'family',more:'hand',water:'waves',clean:'drop',mine:'heart',give:'hand',washPair:'family',help:'hand'}[word]||word)
  return '<span class="pondSymbol">'+drawing+'</span>'+pondWords[word]
}
function expression(){
  const words=echo?echoWords():grove?.bug||handPlay()?['give','mine','more']:orchard?.play==='orchard'?['red','greenApple','little','basket','help']:
    orchard?.play==='wash'?['fruit','water','clean','washPair','help']:
    orchard?.play==='picnic'?['half','give','mine','more','help']:
    pond.play==='float'?['give','both','more','fish']:
    pond.play==='rain'?['drop','more']:pond.play==='ducks'?['duck','mother','waves','more']:
    fish?['waves','bubbles','food','more',...(pond.gold?['fish','big']:[])]:['waves','fish']
  const signs=echo?.play==='traffic'?trafficCards():''
  const choices=echo||grove?.bug||handPlay()||orchard||page===4?words.map(word=>btn('word-'+word,picture(word))).join(''):''
  popup('我想说',`<div class="phrases ${echo||orchard||page===4&&(fish||pond.play)?'pondCards':''}">${signs+choices+btn('again','再来','rotate')+btn('share','给你看','show')+btn('invite','一起玩','family')+btn('pause','不玩了','end')}</div>`)
}
// Leave the picture visible for a partner. Selecting a word never moves the
// fish, records a skill, or blocks the next gesture.
function sayWord(word){
  close()
  captionTime=0
  $('line').innerHTML=picture(word)
  recentPlay={type:'word'}
  readAloud(pondWords[word],'tap')
}
function againAtPond(){
  const last=pondAction
  if(pond.play)return repeatWater(last||waterExample())
  if(fish&&last?.type==='feed'){
    const a=last.args
    scatter(a.x,a.y,a.food,{target:a.big?pond.gold:fish})
  }
  else if(fish&&['hide','found'].includes(last?.type))hideFish()
  else if(pond.gold&&last?.type==='bigBubbles')bubbles(pond.gold)
  else if(fish&&last?.type==='bubbles')bubbles()
  else if(last?.type==='rock')rockLeaf()
  else if(last?.type==='fish')inviteFish()
  else{
    const a=last?.args
    pushWater(a?.x??.72,a?.y??.48,a?.dx??0,a?.dy??0)
  }
}
function jump(n,play,dual,carry){
  close()
  if(preview)stopDemo()
  enter(n,true,play,dual,carry)
}
function handle(key){
  const [op,a]=key.split('-'),i=Number(a)
  switch(op){
    case 'close':close();break
    case 'contents':contents();break
    case 'go':jump(i);break
    case 'echo':goEcho(a);break
    case 'prev':if(echo)echoBack();else jump(page-1);break
    case 'next':
      if(echo)echoNext()
      else if(!reading&&!page)discover()
      else jump(page+1)
      break
    case 'play':case 'read':
      reading=op==='read';close();enter(page);break
    case 'signal':
      close()
      $('line').innerHTML=trafficSign(a)
      captionTime=clock+4
      break
    case 'line':
      if($('line').querySelector('.trafficSign'))break
      readAloud($('line').textContent,'tap')
      if((!enabled||!levels.voice)&&!document.body.classList.contains('pictures'))notice($('line').textContent)
      break
    case 'sound':settings();break
    case 'toggle':
      if(enabled){enabled=false;settings();$('sound').innerHTML=icon('mute')}
      else trySound()
      break
    case 'sample':trySound();break
    case 'listen':trySound(true);break
    case 'auto':autoRead=!autoRead;save();settings();break
    case 'motion':
      reduced=!reduced;dirty=true;save()
      if(page===4){
        rings=[]
        if(fish)fish.breaths=[]
        if(pond.gold)pond.gold.breaths=[]
      }
      document.body.classList.toggle('quiet',reduced)
      settings();break
    case 'pause':pause();break
    case 'finish':finishVisit();break
    case 'afterPlay':afterPlay();break
    case 'outdoors':selectScene(page);tab=3;family();break
    case 'minutes':setMinutes(i);break
    case 'newVisit':case 'restart':beginVisit(op==='restart');break
    case 'lifeSave':recordLife();break
    case 'lifeUndo':lifeNotes.pop();saveLife();family();break
    case 'lifeClear':clearLife();break
    case 'demo':demo();break
    case 'stopDemo':stopDemo();break
    case 'say':expression();break
    case 'word':sayWord(a);break
    case 'again':
      close()
      if(echo)repeatEcho()
      else if(orchard)repeatFruit()
      else if(handPlay()){
        if(!grove.palms)passToPalm(0)
        else if(recentPlay?.type==='trade')throwPalm(recentPlay.args.id,true)
        else if(recentPlay?.type==='palmUp')throwPalm(recentPlay.args.id)
        else returnToWood(true)
      }
      else if(grove?.bug)recentPlay?.type==='breeze'?rustle():flip(grove.bug.side)
      else if(page===5&&currentEvent())demo(currentEvent())
      else if(page===4)againAtPond()
      else if(backlit){enter(1);lightLeaf(true)}
      else if(page===2||page===3&&given){
        const last=book.events.slice().reverse().find(e=>e.page===page&&e.kind===kind&&e.args.power)
        const a=last?.args
        enter(page)
        if(page===3){given=true;items[1]=newLeaf(1);ui()}
        const p=items[a?.id||0]
        if(a){p.x=a.x;p.y=a.y}
        toss(p,a?.dx||0,a?.power??.74)
      }
      else enter(page)
      break
    case 'share':
      if(page===0||page===5)recentPlay={type:'show'}
      if(page===4&&pond.gold)recentPlay={type:'share'}
      share();break
    case 'invite':
      if(echo||page===4||orchard||grove?.bug||handPlay()){sayWord('together');break}
      if(page===5&&currentEvent())kind=currentEvent().kind
      mode='pair';jump(3);notice('我们一起玩。');break
    case 'path':
      jump(1,a==='wood'?undefined:a,false,orchard?fruitState():undefined)
      break
    case 'crop':freshBranch(!orchard.many);break
    case 'repick':freshBranch(orchard.many);break
    case 'tap':fruitAction({op:'tap',on:!orchard.open});break
    case 'swapApple':fruitAction({op:'swap'});break
    case 'resplit':
      orchard.split=false;orchard.sides=[-1,-1];orchard.moves=[];orchard.last=null
      recentPlay=null;releaseHands();ui();break
    case 'sun':lightLeaf(!backlit);break
    case 'food':
      if(fish)scoopFood(a)
      break
    case 'visit':jump(4,a);break
    case 'extra':
      floatLeaves(items.length!==2)
      pondAction=null;recentPlay=null;ui()
      break
    case 'both':dropTogether();break
    case 'tilt':rollRain('drip');break
    case 'rain':rainAgain();waterAction('dew');break
    case 'flock':callMother();break
    case 'duckSeek':case 'lily':
      if(pond.play==='ducks')duckHide(!pond.hiddenDuck)
      else hideFish()
      break
    case 'fish':
      if(!fish)inviteFish()
      else{
        releaseHands();fish=null;pond=newPond();pondAction=null;recentPlay=null
        $('foam').hidden=true;dirty=true;ui();narrate('小鱼，再见。')
      }
      break
    case 'flip':flip();break
    case 'bug':toggleBug();break
    case 'wood':returnToWood();break
    case 'offer':returnToWood(true);break
    case 'zoom':magnify();break
    case 'choose':selectLeaf();break
    case 'select':
      close();kind=a;enter(1);record('choose',{},true);break
    case 'mode':
      recentPlay={type:a}
      mode=a;after=[];releaseHands();items=[newLeaf(0),newLeaf(1)]
      ui();dirty=true;break
    case 'older':albumIndex--;album();break
    case 'newer':albumIndex++;album();break
    case 'kept':albumIndex=(archive?historyBooks[archive-1]:book).events.findIndex(e=>e.kind===a);album();break
    case 'replay':demo(currentEvent());break
    case 'revisit':{
      const e=currentEvent()
      if(e)kind=e.kind
      jump(e?.page??0,e?.args.play,e?.args.dual,e?.args.before)
      break
    }
    case 'books':
      popup('翻翻以前的书','<div class="row">'+[book,...historyBooks].map((b,j)=>btn('archive-'+j,
        (j?'往前第 '+j+' 本':'这一次')+' · '+b.events.length+' 幅','book',archive===j?'green':'')).join('')+'</div>')
      break
    case 'archive':close();archive=i;albumIndex=0;album();break
    case 'family':openFamily();break
    case 'look':tab=1;skill=a;observeStage=0;family();break
    case 'tab':tab=i;family();break
    case 'skill':skill=a;observeStage=0;family();break
    case 'step':observeStage=i;family();break
    case 'note':
      notes.push([focusPage===1?'捡树叶和逛果园':titles[focusPage]||'全程',actions[focusPage].plays[action].title,skills[skill].title,'第 '+(observeStage+1)+' 步',observations[i]].join(' · '))
      family();panel.scrollTop=panel.scrollHeight;break
    case 'undo':notes.pop();family();break
  }
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button[data-do]')
  if(target&&(!target.classList.contains('bowl')||e.detail===0))handle(target.dataset.do)
})
panel.addEventListener('cancel',e=>{e.preventDefault();close()})
panel.addEventListener('change',e=>{
  if(e.target.id==='rememberLife')rememberLife(e.target.checked)
  if(e.target.id==='textMode'){
    textMode=e.target.value
    if(textMode==='auto')seenText={}
    if(preview)preview.textUntil=0
    showText(true);save()
  }
  if(e.target.id==='guideOnTurn')guideOnTurn=e.target.checked
  if(e.target.id==='focusPage'||e.target.id==='action'){
    if(e.target.id==='focusPage')selectScene(+e.target.value)
    else action=+e.target.value
    skill='';observeStage=0;family()
    $(e.target.id).focus({preventScroll:true})
  }
})
panel.addEventListener('input',e=>{
  const k=e.target.dataset.level
  if(k){
    levels[k]=Number(e.target.value)/100
    if(k==='voice')panel.querySelector('[data-do="listen"]').lastChild.textContent=enabled&&levels.voice?'试听这一句':'开启旁白并试听'
    save();soundGate();audioStatus()
  }
})
document.addEventListener('visibilitychange',()=>{
  lastTime=0
  if(document.hidden&&!visit.end){
    saveVisit()
    if(!panel.open)pause()
  }
  soundGate()
})
document.addEventListener('keydown',e=>{
  if(panel.open||visit.end||e.repeat)return
  if(e.key==='Escape'){
    e.preventDefault()
    preview?stopDemo():pause()
  }
  if(!preview&&e.key==='ArrowRight'&&page<5)handle('next')
  if(!preview&&e.key==='ArrowLeft'&&page>0)handle('prev')
})
