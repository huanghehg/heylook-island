'use strict'

// Pure decisions shared by the interactive guide and scenario tests.
function createPlanner(data) {
 const {cards,places,settings,kinds,sources}=data
 const {windowDays,differentDays,revisitDays}=settings
 const needsInitiation=new Set(['K3','B3.2','B3.3','B3.4','B3.5','B3.6','C1.6'])
 const changed=e=>['person','object','place'].includes(e.change)
 const seen=e=>['self','free','asked','model'].includes(e.kind) && e.source!=='screen'
 const comparable=(a,b)=>a.skill===b.skill && a.stage===b.stage && a.place===b.place &&
   a.source===b.source && a.kind===b.kind && a.change==='same' && b.change==='same'
 const qualifies=e=>seen(e) && e.change==='same' && (e.kind==='self' ||
   (e.kind==='free' && !needsInitiation.has(e.skill) && !/主动|自发|自己发起/.test(cards[e.skill].stages[e.stage-1].goal)))

 function history(family,id,place) {
  const stage=family.starts[id]||1
  return family.events.filter(e=>e.skill===id && e.place===place && e.stage===stage && e.day<=family.day)
 }
 function revisit(family,id,place) {
  const events=history(family,id,place)
  const ref=events.findLast(qualifies)
  if(!ref || family.day-ref.day<revisitDays) return null
  // Don't chase missing opportunities or ask for another attempt after a pause.
  if(events.slice(events.indexOf(ref)+1).some(e=>!changed(e) || !['self','free'].includes(e.kind)))return null
  return ref
 }
 function suggest(family) {
  for(const key of family.likes) {
   const ref=revisit(family,places[key].focus,key)
   if(ref)return {place:key,id:ref.skill,reason:'revisit'}
  }
  const key=family.likes[0]
  return {place:key,id:places[key].focus,reason:'interest'}
 }
 function review(events) {
  const transfers=events.filter(e=>seen(e)&&changed(e))
  const repeats=[]
  events.forEach((e,index)=>{
   if(!seen(e) || e.change!=='same')return
   const prior=events.slice(0,index).findLast(x=>comparable(e,x)&&x.day<e.day)
   if(prior && e.day-prior.day>=revisitDays)repeats.push({prior,event:e,gap:e.day-prior.day})
  })
  return {transfers,repeats}
 }
 function advice(family,id,place,mood) {
  const c=cards[id], stage=family.starts[id]||1
  const tip=(code,title,why,action,next=null)=>({code,title,why,action,next})
  if(mood==='stop')return tip('stop','今天就到这里','孩子想停，或身体需要照顾。','收起活动，按意愿陪伴或留出空间。无需补做。')
  if(mood==='solo')return tip('solo','留一段自己的时间','孩子想独玩，或现在没有共玩伙伴。','可以自由看画、重复喜欢的动作或离开。成人照常看护，不观察社交目标。')
  if(c.mode==='G')return tip('professional','只供成人讨论',c.professional,data.modes.G[1])
  if(mood==='quiet')return tip('quiet','只留一个熟悉的片段','今天想轻松一些，先不换条件。','只用熟悉的材料，等孩子愿意靠近，随时收尾。')
  const events=history(family,id,place)
  const last=events.at(-1)
  if(!last)return tip('start',family.starts[id]?'先试家人选的情境':'跟着兴趣看一看',family.starts[id]?
   '这项玩法还没有同条件记录。先沿用家人的选择。':'起点留空，暂借第一个例子一起玩。无需先测完所有项目。',c.entry)
  const reason='第 '+last.day+' 天 · '+sources[last.source]+' · '+kinds[last.kind]+'。'
  if(['decline','tired'].includes(last.kind))return tip('rest','重新确认意愿',reason,'上次已经结束。只有孩子重新愿意时才开始，保持原有支持。')
  if(last.kind==='miss')return tip('skip','等自然机会',reason,'不用制造一次机会，也不用补做。换个喜欢的地方或结束都可以。')
  if(last.kind==='access')return tip('access','先让操作方便起来',reason,'调整材料位置、声音或操作方式，按明确意愿代操作。先解决障碍，暂不增加要求。')
  if(last.kind==='confused'||last.kind==='none')return tip('support','把支持加回来',reason,'换成一个看得见的步骤，按需要示范一次。暂时没看到反应，还不能确定原因。')
  if(last.kind==='unclear')return tip('unclear','先确认孩子的意思',reason,'顺着动作看看接下来发生什么。暂时不猜是在分享、请求还是想退出。')
  if(last.kind==='want'||last.kind==='help')return tip('other','先回应眼前的需要',reason,'先回应请求。它和邀请别人一起看有不同的目的，不给另一项能力自动记一笔。')
  if(last.source==='screen')return tip('screen','留意屏幕之外的互动',reason,'点到画面只能说明发生了操作。下次有真实伙伴在场时，另看孩子如何参与。')
  if(last.kind==='asked'||last.kind==='model')return tip('fade',last.kind==='asked'?'下次先少问一句':'下次先留一点时间',reason,
   (last.kind==='asked'?'这回是提醒后回应。':'这回是示范后跟做。')+'保留活动本身的线索，先等一等，需要时马上恢复帮助。')
  const ref=revisit(family,id,place)
  if(ref)return tip('revisit','回到上次的情境','距第 '+ref.day+' 天的「'+sources[ref.source]+' · '+kinds[ref.kind]+'」已有 '+(family.day-ref.day)+' 天。',c.later)
  if(changed(last))return tip('change','换了条件，先单独记',reason+data.changes[last.change]+'。','这一回单独保留。下一次可以回到熟悉的条件，不叠加新变化。')
  if(last.change==='unknown')return tip('unknown','保留这次观察',reason,'条件不确定，先不与上次比较。按原来舒服的方式玩。')
  // Repeated observations on one day count once. A prompt or barrier
  // in the same conditions interrupts the sequence.
  const days=new Set()
  for(const e of events.slice().reverse()){
   if(family.day-e.day>=windowDays)break
   if(e.source==='screen'||e.source!==last.source||changed(e))continue
   if(!qualifies(e)||!comparable(last,e))break
   days.add(e.day)
  }
  if(days.size>=differentDays && family.starts[id] && stage<5 && id!=='D3.6'){
   const candidate=c.stages[stage]
   return tip('vary','可以试一个小变化','第 '+[...days].reverse().join('、')+' 天都在「'+sources[last.source]+'」看到「'+kinds[last.kind]+'」，未加任务提示。','愿意时可试「'+candidate.action+'」。保留原有支持，也可以继续当前玩法。',candidate)
  }
  return tip('repeat','再玩一次熟悉的',reason+(last.kind==='free'?'自然回应和主动发起分别记录。':'') ,'由孩子决定是否继续。保留熟悉的材料和支持，不急着换玩法。')
 }
 return {history,suggest,advice,review}
}
if(typeof module!=='undefined')module.exports=createPlanner
