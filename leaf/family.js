const panel=$('panel')
let tab='',action=0,skill='',focusPage=page,notes=[],observeStage=0
function popup(title,body,large=false){
  releaseHands()
  panel.className=large?'large':''
  panel.innerHTML=`<div class="dialogHead"><h2 id="panelTitle">${title}</h2>${round('close','关闭','close')}</div>${body}`
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  soundGate()
}
function close(){
  if(panel.open)panel.close()
  soundGate()
}
function contents(){
  popup('一片树叶的旅行',`<div class="chapters">${titles.map((title,i)=>btn('go-'+i,
    `<span style="background-image:url(${assets[landscapes[i]]})"><img alt="" src="${assets[i===3?'ginkgo':kind]}"></span><b>0${i+1}</b>${title}`,'',page===i?'selected':'')).join('')}</div>
    <div class="row">${btn('play','动手玩','hand',reading?'':'green')}${btn('read','安静阅读','book',reading?'green':'')}</div>
    <p>${desktop.matches?'电脑上用鼠标拖动，方向键翻页。第四页递出叶子后，A 和 L 可以各举一片，松开就抛。':'安静阅读时，只用翻页键和目录换页。点句子可以重读。'}</p>`)
}
function settings(){
  const sliders=Object.entries({wind:'林间风声',touch:'触碰声',music:'轻音乐',voice:'旁白'}).map(([k,v])=>
    `<label>${v}<input type="range" min="0" max="100" aria-label="${v}" data-level="${k}" value="${Math.round(levels[k]*100)}"></label>`).join('')
  popup('声音与画面',`<div class="row">${btn('toggle',enabled?'全部静音':'开启声音并试听水声',enabled?'sound':'mute','green')}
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
function pause(ending=false){
  popup(ending?'小树叶，下次见。':'休息一下',`<div class="rest"><img alt="" src="${assets[kind]}"></div>
    <p>${canSave?'这页已经留在这台设备上。':'当前浏览器无法保存，关闭后可能会丢失这次故事。'}</p>
    <div class="row">${btn('close',ending?'再看一会儿':'接着玩','play','green')}
    ${ending?btn('restart','从头开始','rotate'):btn('finish','今天到这里','end')}</div>`)
}
const observations=['还没看清','自己发起','提示后回应','示范后跟做','只看到操作','在生活里也见过']
function family(){
  const list=actions[focusPage]
  const [title,ids,tip]=list[action]
  const keys=ids.split(' ')
  if(!keys.includes(skill))skill=keys[0]
  const card=skills[skill],s=card.stages[observeStage]
  const tabs=`<div class="row">${['陪伴提示','能力目标','观察手记'].map((v,i)=>btn('tab-'+i,v,'',i===tab?'green':'')).join('')}</div>`
  const pick=`<div class="pick"><select aria-label="选择一幕" id="focusPage">${[...titles,'全程可用'].map((v,i)=>`<option value="${i}" ${focusPage===i?'selected':''}>${v}</option>`).join('')}</select>
    <select id="action" aria-label="动作">${list.map(([v],i)=>`<option value="${i}" ${action===i?'selected':''}>${v}</option>`).join('')}</select></div>`
  const cardPick=`<div class="row">${keys.map(id=>btn('skill-'+id,id+' '+skills[id].title,'',skill===id?'selected':'')).join('')}</div>`
  let body
  const atPond=tab===0&&focusPage===4&&!!list[action][3]
  if(atPond){
    const recent=page===4&&!preview&&pondAction?describe(pondAction):''
    body=`<div class="pondHelp">
      <p><strong>${recent?'刚才，'+recent:'从孩子喜欢的地方开始。'}</strong>挑一件试试，点下面的提示可以看能力目标。</p>
      ${list.map(([name,ids,tip,area],i)=>area?btn('look-'+i,
        '<b>'+area+'</b><span>'+tip+'</span>'+icon('next'),'','tipRow','aria-label="'+area+' · '+name+'。'+tip+' 查看能力目标"'):'').join('')}
      <p>只看到反复点按，就记「只看到操作」。结合前后发生的事再判断他想表达什么。手势也可以回应，不用等他说了才继续。</p>
      <div class="row">${btn('close','接着玩','play','green')}</div></div>`
  }else if(tab===0){
    body=`<h3>${title}</h3><p>${tip}</p>
      <p>这里可以留意${keys.map(id=>skills[id].title).join('、')}。点「能力目标」看五种起点。</p>
      <h3>今天想玩多久都可以</h3><p>比如找一找 3 分钟，捡起细看 5 分钟，抛一抛 4 分钟，两人玩 6 分钟，休息 5 分钟，拨水 4 分钟，翻书 3 分钟。可以分开玩，随时停。</p>
      <p>没有实物也可以伸手模仿落叶。想换个情境时，在散步或读绘本时等一等，看看孩子有没有新的发现。</p>`
  }else if(tab===1){
    body=cardPick+`<p>沿用看呀岛的能力图谱。选择今天想留意的一步，玩法不设通关条件。</p>
      <ol>${card.stages.map((v,i)=>`<li>${btn('step-'+i,(i+1)+'　'+v.label+' · '+v.goal,'',i===observeStage?'selected':'')}</li>`).join('')}</ol>
      <p>观察提示　${card.observe}</p>${btn('tab-2','记一笔','book','green')}`
  }else{
    body=cardPick+`<p>${s.label} · ${s.goal}</p><p>只记亲眼看到的。读出文字、模仿动作都不能单独说明理解了用途。看看换个情境后会发生什么。</p>
      <div class="row">${observations.map((v,i)=>btn('note-'+i,v)).join('')}</div>
      <p>手记只在本次打开期间保留，刷新后清除。不会根据点击判断掌握程度。</p>
      ${notes.length?`<div class="notes">${notes.map(n=>'<p>'+n+'</p>').join('')}</div>`+btn('undo','撤销最后一笔','rotate'):''}`
  }
  popup(atPond?'水边怎么陪玩':'家长陪伴',tabs+(atPond&&page===4?'':pick)+body+`<p class="fine">${canSave?'故事和收藏仅保存在本机。':'暂时无法保存故事。'}供家庭共玩参考，不能用于诊断或评估干预效果。</p>`,true)
}
function selectLeaf(){
  popup('喜欢哪一片？',`<div class="row leaves">${kinds.map(k=>btn('select-'+k,`<img alt="" src="${assets[k]}">${names[k]}`,'',k===kind?'selected':'')).join('')}</div>`)
}
function share(){
  if(page===4||backlit||given){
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
const pondWords={waves:'水波',bubbles:'泡泡',fish:'小鱼',together:'一起玩'}
function picture(word){
  const drawing=word==='fish'?'<img alt="" src="'+assets.koi+'">':icon(word==='together'?'family':word)
  return '<span class="pondSymbol">'+drawing+'</span>'+pondWords[word]
}
function expression(){
  const choices=page===4?['waves',fish?'bubbles':'fish'].map(word=>btn('word-'+word,picture(word))).join(''):''
  popup('我想说',`<div class="phrases">${choices+btn('again','再来','rotate')+btn('share','给你看','show')+btn('invite','一起玩','family')+btn('pause','不玩了','end')}</div>`)
}
// Leave the picture visible for a partner. Selecting a word never moves the
// fish, records a skill, or blocks the next gesture.
function sayWord(word){
  close()
  captionTime=0
  $('line').innerHTML=picture(word)
  readAloud(pondWords[word],'tap')
}
function againAtPond(){
  const last=pondAction
  if(fish&&last?.type==='bubbles')bubbles()
  else if(last?.type==='rock')rockLeaf()
  else if(last?.type==='fish')inviteFish()
  else{
    const a=last?.args
    pushWater(a?.x??.72,a?.y??.48,a?.dx??0,a?.dy??0)
  }
}
function jump(n){
  close()
  if(preview)stopDemo()
  enter(n)
}
function handle(key){
  const [op,a]=key.split('-'),i=Number(a)
  switch(op){
    case 'close':close();break
    case 'contents':contents();break
    case 'go':jump(i);break
    case 'prev':jump(page-1);break
    case 'next':
      if(!reading&&!page)discover()
      else jump(page+1)
      break
    case 'play':case 'read':
      reading=op==='read';close();enter(page);break
    case 'line':
      readAloud($('line').textContent,'tap')
      if(!enabled||!levels.voice)notice($('line').textContent)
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
      if(page===4){rings=[];if(fish)fish.breaths=[]}
      document.body.classList.toggle('quiet',reduced)
      settings();break
    case 'pause':pause();break
    case 'finish':pause(true);break
    case 'restart':close();if(preview)stopDemo();restart();break
    case 'demo':demo();break
    case 'stopDemo':stopDemo();break
    case 'say':expression();break
    case 'word':sayWord(a);break
    case 'again':
      close()
      if(page===5&&currentEvent())demo(currentEvent())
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
      share();break
    case 'invite':
      if(page===4){sayWord('together');break}
      if(page===5&&currentEvent())kind=currentEvent().kind
      mode='pair';jump(3);notice('我们一起玩。');break
    case 'sun':lightLeaf(!backlit);break
    case 'fish':
      if(!fish)inviteFish()
      else{fish=null;pondAction=null;$('foam').hidden=true;dirty=true;ui();narrate('小鱼，再见。')}
      break
    case 'flip':flip();break
    case 'zoom':magnify();break
    case 'choose':selectLeaf();break
    case 'select':
      close();kind=a;enter(1);record('choose');break
    case 'mode':
      mode=a;after=[];releaseHands();items=[newLeaf(0),newLeaf(1)]
      ui();dirty=true;break
    case 'older':albumIndex--;album();break
    case 'newer':albumIndex++;album();break
    case 'kept':albumIndex=(archive?historyBooks[archive-1]:book).events.findIndex(e=>e.kind===a);album();break
    case 'replay':demo(currentEvent());break
    case 'revisit':{
      const e=currentEvent()
      if(e)kind=e.kind
      jump(e?.page??0)
      break
    }
    case 'books':
      popup('翻翻以前的书','<div class="row">'+[book,...historyBooks].map((b,j)=>btn('archive-'+j,
        (j?'往前第 '+j+' 本':'这一次')+' · '+b.events.length+' 幅','book',archive===j?'green':'')).join('')+'</div>')
      break
    case 'archive':close();archive=i;albumIndex=0;album();break
    case 'family':focusPage=page;tab=0;action=0;skill='';family();break
    case 'look':tab=1;action=i;skill='';observeStage=0;family();break
    case 'tab':tab=i;family();break
    case 'skill':skill=a;family();break
    case 'step':observeStage=i;family();break
    case 'note':
      notes.push([titles[focusPage]||'全程',actions[focusPage][action][0],skills[skill].title,'第 '+(observeStage+1)+' 步',observations[i]].join(' · '))
      family();panel.scrollTop=panel.scrollHeight;break
    case 'undo':notes.pop();family();break
  }
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button[data-do]')
  if(target)handle(target.dataset.do)
})
panel.addEventListener('cancel',e=>{e.preventDefault();close()})
panel.addEventListener('change',e=>{
  if(e.target.id==='focusPage'){focusPage=+e.target.value;action=0;skill='';family()}
  if(e.target.id==='action'){action=+e.target.value;skill='';family()}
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
  if(document.hidden&&!panel.open)pause()
  soundGate()
})
document.addEventListener('keydown',e=>{
  if(panel.open||e.repeat)return
  if(e.key==='Escape')preview?stopDemo():pause()
  if(!preview&&e.key==='ArrowRight'&&page<5)handle('next')
  if(!preview&&e.key==='ArrowLeft'&&page>0)handle('prev')
})
