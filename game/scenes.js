// The artwork and the independent tap targets share a 1200 × 720 playfield.
const flowers=['#fffbed','#ff8c68','#ffd04b','#fffbe8','#ffad97']
function scenery(k){
 const room=k==='house',shore=k==='bay',trees=k==='forest',stream=['garden','mill','forest','bay'].includes(k)
 const y=shore?280:trees?330:315
 let a='<rect x="-1800" y="-1600" width="4800" height="2140" fill="url(#sunset)"/>'+
 use('sunP',843,103,.92)+use('cloudP',242,164,1.5)+use('cloudP',946,168,1)+use('cloudP',532,85,.69)+
 '<path d="M-2000 346Q-485 0 215 272Q438 65 670 270Q871 82 1240 270Q1702-20 3200 330V444H-2000Z" fill="#91ce99"/>'+
 '<path d="M-2000 353Q-75-49 338 276Q493 208 756 277Q1062 135 1446 254L3200 290V440H-2000" fill="#6ebb86"/>'
 for(let i=-1;i<11;i++){
  if(shore)break
  a+=use(i%3?'treeP':'ballTree',i*130,302+Math.sin(i)*14,.85+Math.cos(i)*.3)
 }
 if(!shore)a+=use('woods',1035,315,1.9)+use('woods',145,299,1.65)
 if(k==='market')a+=use('booth',912,326,1.55,0,'#e6833d')+use('booth',255,326,1.77,0,'#2d9799')
 if(stream){
  a+='<rect x="-1800" y="'+y+'" width="4800" height="2000" fill="url(#lagoon)"/><rect x="-1800" y="'+y+'" width="4800" height="2000" fill="url(#waterline)"/>'
  if(!shore){
   const gap=k==='mill'?167:242
   for(const flip of [0,1]){
    a+='<g '+(flip?'transform="translate(1200 0) scale(-1 1)"':'')+'><path d="M-2000 286Q250 251 '+(600-gap)+' 310Q'+(650-gap)+' 359 '+(607-gap)+' 470Q'+(565-gap)+' 503 '+(670-gap)+' 573Q545 686 410 859T340 2100H-2000" fill="#ffe09c"/><path d="M-2000 267Q250 228 '+(585-gap)+' 291Q'+(629-gap)+' 360 '+(580-gap)+' 445Q'+(538-gap)+' 516 '+(636-gap)+' 569Q506 691 375 861T303 2100H-2000" fill="url(#grass)"/>'+use('rockP',205,514,.93)+use('leafy',122,510,3.52,0,'#4c9c5a')+use('leafy',191,533,2.45,9,'#80bc50')+use('plant',264,524,1.07,11,'#fffdea')+'</g>'
   }
  }
  if(shore)a+=use('sail',193,287,1.2,9)+'<path d="M-2000 475Q116 432 357 519Q525 544 860 519Q1148 500 3200 430V2000H-2000" fill="#fff9d9"/><path d="M-2000 510Q141 457 355 541Q558 590 955 525Q1127 538 3200 480V2000H-2000" fill="#ffda8c"/>'+use('shellPink',1044,609,.73,14)+use('starfishP',239,622,.62,-10)
 }else{
  a+='<path d="M-1800 300Q600 245 3000 310V2200H-1800" fill="url(#grass)"/><path d="M-1800 300Q600 245 3000 310V1800H-1800" fill="url(#meadow)"/>'
 }
 if(trees){
  a+='<path d="M-140 -900H209V0Q162 215 265 369Q153 402-60 367Z" fill="url(#bark)"/><path d="M44 41Q49 203 146 351M123 87Q103 206 170 313" stroke="#eda660" stroke-width="30" fill="none" stroke-linecap="round"/>'+'<path fill="#378d55" d="M-320-490H192Q211-190 247-143Q399 103 197 113Q110 233-38 132Q-93 190-320 142ZM1375-267Q931-277 960-81Q779 110 1039 140Q1154 218 1250 70L1375 122Z"/><path fill="#67b954" d="M-307-491H211Q222-276 316-150Q430 69 196 78Q109 151-56 77Q-196 157-307 57ZM1375-395Q952-394 979-206Q766 68 1021 89Q1140 138 1221 73L1375 90Z"/>'+use('bigLeaf',254,56,1.1,-28)+use('bigLeaf',981,88,.91,21)
 }
 if(room){
  a='<rect x="-1800" y="-1500" width="4700" height="3500" fill="#ffdf9f"/>'+
   '<rect x="230" y="49" width="740" height="376" rx="86" fill="url(#sunset)" stroke="#bf7441" stroke-width="29"/>'+
   use('sunP',803,169,1.13)+use('cloudP',449,166,1.18)+use('woods',394,372,2)+use('treeP',859,365,1.9)+
   '<path d="M246 324Q486 210 632 325Q876 209 950 314V445H246Z" fill="#98d56b"/>'+
   '<path d="M604 42V387M238 212H969" stroke="#fffcdb" stroke-width="16"/>'+
   '<rect x="230" y="49" width="740" height="376" rx="76" fill="none" stroke="#ffedb5" stroke-width="13"/>'
  for(const reverse of [0,1])a+='<g '+(reverse?'transform="translate(1200 0) scale(-1 1)"':'')+'><path d="M-170-600H440V-90Q417 105 270 194Q387 313 321 400H-170Z" fill="#39a59f"/><path d="M-15-68H386Q263 99 212 182Q150 285 285 381" stroke="#6ccab4" stroke-width="34" fill="none"/><path d="M148 185L292 208" stroke="#ffc353" stroke-width="29" fill="none" stroke-linecap="round"/></g>'
  a+='<rect x="-1800" y="352" width="4800" height="2000" fill="#efb36a"/><path d="M-900 365H2100M-900 476H2100M-900 613H2100" stroke="#d48e4c" stroke-width="8"/><path d="M-800 370H2000M-800 481H2000M-800 619H2000" stroke="#ffe6a1" stroke-width="8"/>'+use('brushesP',121,400,1.17,-8)+use('plant',1070,380,1.98,4,'#ff8e6c')+'<rect x="1017" y="346" width="119" height="82" rx="22" fill="#e37644"/>'
 }else{
  for(const [i,x] of [0,61,123,1080,1144,1200].entries()){
   if(shore&&i>2)continue
   a+=use('leafy',x,685-i%2*45,3.4+(i%2),i<3?21:-21,i%2?'#438858':'#73b953')+use('plant',x,649-i%2*30,1.25,i*11-24,flowers[i%5])
  }
 }
 return a
}
const fabrics={stripe:'swatchA',dots:'swatchB',redDots:'swatchC',blueStripe:'swatchD'}
const stampId={redDots:'shipP',blueStripe:'shipP',sun:'sunP',bloom:'daisyP',love:'heartP',leaf:'cloverP',shell:'shellPink',star:'starfishP',water:'blossomP',rabbit:'bunny',fly:'butterflyP',train:'train',house:'houseP',plaza:'plazaP',boat:'boatP',bridge:'bridge',dots:'shipP',stripe:'shipP'}
const stampName={redDots:'橙色圆点帆',blueStripe:'蓝色条纹帆',sun:'太阳',bloom:'小花',love:'爱心',leaf:'叶子',shell:'贝壳',star:'海星',water:'睡莲',rabbit:'小兔',fly:'蝴蝶',train:'小火车',house:'小屋',plaza:'彩虹',boat:'纸船',bridge:'木桥',dots:'圆点帆',stripe:'条纹帆'}
function ship(fabric){
 if(!fabrics[fabric])return use('boatP')
 return use('shipP')+'<path d="M9-171Q69-138 88-54H9Z" stroke="#8f5828" stroke-width="4" stroke-linejoin="round" fill="url(#'+fabrics[fabric]+')"/>'
}
function stamp(id,x,y,size=1,rot=0){
 const small={rabbit:[.51,4],water:[.66,15],boat:[.66,30],house:[.48,39],plaza:[.44,35],dots:[.55,49],stripe:[.55,49],train:[1,24]}
 const [s,dy]=fabrics[id]?small.dots:small[id]||[1,0]
 return '<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+size+') translate(0 '+dy+') scale('+s+')">'+
 (fabrics[id]?ship(id):use(stampId[id]||'heartP'))+'</g>'
}
const paperColors=['#fffcf1','#ecf9cc','#e7f6ef','#ffefd0','#fff5e4','#d6f8f9','#f9eedc','#fff8df']
function postcard(k,a=save.art[k]){
 if(!a)return ''
 const ink=a.strokes?.length||a.board?.length
 return '<rect x="-186" y="-127" width="372" height="254" rx="16" fill="#fffcf4" stroke="#da9e56" stroke-width="5"/><rect x="-171" y="-112" width="342" height="224" rx="11" fill="'+(ink?'#fffdf1':paperColors[order.indexOf(k)])+'"/>'+
 (ink?'<g transform="scale(.54)">'+inkArt(a)+'</g>':use('cloudP',-98,-50,.43)+use('cloudP',96,-68,.48)+
 '<path d="M-171 67Q-78-11 11 50Q98-22 171 58V104H-171" fill="#a7da81"/>'+
 stamp(a.token,0,1,1.48,-6)+use('glint',96,8,.9)+use('glint',-100,-31,.85)+
 (a.extra?stamp(a.extra,106,58,.65,11):use('petal',-107,62,.92,0,'#fffff3')))
}
function memory(k,x,y,s=1,rot=0,a=save.art[k]){
 return '<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+s+')">'+postcard(k,a)+'</g>'
}
const inkColors=['#eb6842','#219c83','#3e8ad5','#915ab9','#f6b220']
function inkArt(a){
 let s=0,b=0
 return a.stars.map(type=>{
  if(type==='stamp'){
   const [id,x,y,r]=a.board[b++]
   return stamp(id,x,y,.94,r)
  }
  const stroke=a.strokes[s++]
  return '<polyline points="'+stroke.pts.map(p=>p.join(',')).join(' ')+'" stroke="'+inkColors[stroke.i]+'" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
 }).join('')
}
function playParts(){
 let art='',objects='',tools='',words='',help='',pet=places[key].pet
 const n=turn.n, path=turn.path, a=path[0], v=stage(key)
 const cloth=save.art.market?.token
 const target=(id,x,y,w,h,line,graphic,cls='')=>{
  objects+=btn('do-'+id,svg([-w/2,-h/2,w,h].join(' '),graphic),'object '+cls,'aria-label="'+line+'" style="left:'+x/12+'%;top:'+y/7.2+'%;width:'+w/12+'%;height:'+h/7.2+'%"')
 }
 const stampChoice=(ids,y=396)=>ids.forEach((id,i)=>{
  const x=600+(i-(ids.length-1)/2)*(ids.length===2?360:258)
  target(id,x,y,210,212,stampName[id],'<circle r="96" cy="8" fill="#c88042"/><circle r="96" stroke="#fffeee" stroke-width="8" fill="#fff3c1"/>'+stamp(id,0,0,1.25))
 })
 const action=(id,t,c='yellow')=>btn('do-'+id,t,c)
 const replay=()=>btn('again',icon('replay')+(turn.done&&save.routes[key]?'接着画':'再玩'),'cream')
 const later=visitCount(key)>0
 if(turn.done){
  const card=save.art[key]
  const next=key==='station'?card.token:key==='plaza'?'house':nextPlace(key)
  const ending=key==='plaza'
  const shared=turn.shared
  if(ending){
   art+=use('arch',600,330,3.18)+use('cloudP',330,335,1.25)+use('cloudP',880,335,1.1)
   if(shared){
    art+=use('captain',176,480,.96,-8)+use('skipper',1026,465,.98,8)+use('chippy',920,491,.78,6)+use('bunny',280,452,.93,-8)
    const framed=cardsSaved().filter(k=>k!=='plaza'&&save.art[k].shared)
    for(const side of [-1,1]){
     const x=600+side*406
     art+=use('pennants',x,117,2.64)
     const picture=side===-1?framed.at(-1):framed.at(-2)
     if(picture)art+=memory(picture,x,271,.61,side*7)
     else art+=use('ballTree',x,375,1.18)+use('plant',x+59,368,1.67,8,'#fff8df')
    }
   }
  }
  art+='<path d="M405 565L598 121L797 565M601 137L597 551" stroke="#a86433" stroke-linecap="round" stroke-linejoin="round" stroke-width="26" fill="none"/>'
  const frame=memory(key,0,0,1.45,0,card)
  target('share',600,330,544,375,shared?'收起画':'给你看',frame,'memory')
  art+=use('glint',288,253,1.4)+use('glint',934,368,1.7)+use('glint',859,117,1.3)
  words=ending?(shared?'河湾小画展开幕啦！':'这幅画，留给自己。'):shared?'看见啦！是你的'+stampName[card.token]+'！':'小画放进画夹啦！'
  help='点一下画，就可以一起看。'
  tools=replay()+action('share',shared?'收起来':'给你看','cream')+
    (ending?btn('album','看画夹 '+icon('arrow'),'yellow'):btn('place-'+next,places[next].name+icon('arrow'),'yellow'))
  return {words,pet,art,objects,tools,help}
 }
 switch(key){
 case 'house':
  if(n===0){
   words=later?'今天，想带什么出发？':'咦，小兔寄来了什么？'
   help='点信封，也可以点纸船。'
   target('letter',391,359,318,240,'打开信封',use('letterP',0,0,1.47,-10))
   target('boat',808,368,310,220,'拿起纸船',use('boatP',0,72,1.84,5))
  }else{
   words=a==='letter'?'禾禾请我们去办画展！':'纸船里有一张邀请函！'
   help='选个喜欢的印章。'
   art+='<g transform="translate(600 230) rotate(-4)"><path d="M-122-47 0-142 122-47V67H-122Z" fill="#f1a958" stroke="#b97736" stroke-width="5"/><rect x="-102" y="-100" width="204" height="158" rx="10" fill="#fff8db" stroke="#d79643" stroke-width="4"/>'+use('arch',0,-18,.65)+'<path d="M-122-47 0 16 122-47V70H-122Z" fill="#fff2ba" stroke="#bf773d" stroke-width="5"/>'+use('heartP',0,27,.54)+'</g>'
   stampChoice(v>=3?['bloom','leaf','love']:['bloom','love'],436)
   words+='盖个章吧。'
   if(v>=4)tools=action('back','重新选','cream')
  }
  break
 case 'garden':{
  const right=a==='right',landing=right?749:453
  art+=use('plant',269,332,1.87,8,'#fff9e4')+use('plant',935,326,1.81,-7,'#ffa393')+use('butterflyP',831,173,.58,14)
  if(!n){
   words=v>=3?'选一把扇子，猜猜船去哪儿。':'扇一扇，让小船动起来！'
   help='点一把扇子，看看小船往哪儿漂。'
   art+=use('ripples',600,414,1.14)+use('boatP',600,401,1.37)
   target('right',323,428,238,223,'从左边扇风',use('fanP',0,5,1.02,28))
   target('left',876,428,238,223,'从右边扇风',use('fanP',0,5,1.02,-28))
  }else if(n===1&&v>=3){
   words='猜猜，会靠近哪一朵？'
   help='点一朵花，再看看风把船送到了哪里。'
   art+=use('boatP',600,413,1.37)+use('fanP',right?448:746,477,.69,right?24:-24)
   target('guessLeft',269,267,194,211,'左边的白花',use('petal',0,-9,2,0,'#fffdf3'))
   target('guessRight',935,258,194,211,'右边的粉花',use('petal',0,-9,2,0,'#ffa493'))
  }else{
   const guess=path[1]==='guessLeft'?'白花':'粉花'
   const landed=right?'粉花':'白花'
   words=path[1]?'你选了'+guess+'，船到了'+landed+'旁。':'小船漂到'+landed+'旁边啦！'
   if(path[1])art+=use('heartP',guess==='白花'?269:935,148,.68,-9)
   help='点船，把这阵风画下来。'
   art+=use('ripples',landing,425,1.24)+use('fanP',right?325:867,433,.91,right?25:-25)
   target('dock',landing,373,272,203,'小船靠岸',use('boatP',0,35,1.48),right?'sailRight':'sailLeft')
   tools=action('resetWind',v>=4?'换个方向':'再扇一次','cream')+action('dock','画下来')
  }
  break
 }
 case 'forest':
  art+=use('treeP',1020,305,1.5)+use('rockP',279,468,1.14)
  if(!n){
   words=later?'上次的朋友，又躲起来啦。':'嘘，叶子后面动了一下。'
   help='点大叶子，或点水里的小波纹。'
   art+=use('bunny',390,320,1.16,-7)+use('ripples',762,430,1.29)
   target('rabbit',372,335,355,308,'拨开叶子',use('bigLeaf',50,85,1.73,-11)+use('bigLeaf',14,17,2.11,-9)+use('bigLeaf',54,60,1.82,14))
   target('water',765,414,272,190,'碰一碰水纹',use('ripples',0,3,1.06)+use('glint',-20,-18,1.62))
   if(v>=4)target('fly',837,210,172,142,'看蝴蝶',use('butterflyP',0,0,.95,-16))
   if(later)art+=use('sprout',976,363,1.27,12)
  }else{
   const bunny=a==='rabbit'
   words=n===2?'我也看到了，真有趣！':bunny?'你好呀，我是禾禾！':a==='fly'?'一只小蝴蝶！':'水里开出睡莲啦！'
   help='想分享可以点「给你看」，也能自己收好。'
   if(n===2)art+=use('heartP',bunny?649:414,220,.8,8)+use('glint',bunny?557:516,256,1.33)
   if(bunny){
    target('show',384,310,279,367,'看看禾禾',use('bunny',0,0,1.62,3),'reveal')
    art+=use('ripples',762,430,1.29)+use('boatP',785,409,1.03,4)
   }else{
    art+=use('bigLeaf',354,381,1.61,-12)+use('ripples',662,446,1.52)
    target('show',662,373,320,260,'看发现',stamp(a,0,0,2.25),'reveal')
   }
   tools=(n===1?action('show',icon('heart')+'给你看','cream'):'')+action('keep','收进画夹')
  }
  break
 case 'market':
  art+='<rect x="-1200" y="-736" width="3600" height="900" fill="url(#canopy)"/>'+
   '<rect x="-1100" y="462" width="3400" height="1700" fill="url(#bark)"/><rect x="-800" y="441" width="2800" height="71" fill="#ffe194" stroke="#af6037" stroke-width="6"/>'
  if(!n){
   words='小船想要一面什么样的帆？'
   help='选一块布，也可以保留纸船。'
   for(const [i,id] of ['stripe','dots'].entries()){
    target(id,i?807:399,354,299,241,stampName[id],'<g transform="rotate('+(i?6:-5)+')"><path d="M-112-81H119V88L78 105L38 88L0 105L-37 88L-75 105L-112 88Z" stroke="#774732" stroke-width="5" fill="url(#'+(i?'swatchB':'swatchA')+')"/><rect x="-125" y="-104" width="250" height="54" rx="27" fill="url(#'+(i?'swatchB':'swatchA')+')" stroke="#754338" stroke-width="5"/><ellipse cx="103" cy="-77" rx="21" ry="26" fill="#ffe5aa" stroke="#9e5636" stroke-width="4"/></g>')
   }
   tools=action('boat','都不要','cream')
  }else{
   words=a==='boat'?'好，就让它做一艘纸船。':'新船帆，撑起来啦！'
   help='点小船就能带走。也可以重新选。'
   target('take',600,352,301,300,'带上小船','<g transform="translate(0 125) scale(1.3)">'+ship(a)+'</g>')
   tools=action('back','换一个','cream')+(v>=4&&a!=='boat'?action('dye','换颜色','cream'):'')+action('take','带上它')
  }
  break
 case 'mill':
  art+=use('captain',279,235,1.15,-4)+((!n||a==='short')?use('letterP',293,317,.56,-11):'')+use('flag',856,338,1.8,1,'#f26d44')
  if(!n||a==='short'){
   words=a==='short'?'还差一点点。换个办法？':'帮团团把画送到河对岸吧。'
   help='长木板可以搭桥，小船也能送画。'
   art+='<rect x="406" y="327" width="391" height="77" rx="18" fill="#ffffff33" stroke="#fffece" stroke-width="5" stroke-dasharray="12 12"/>'
   if(a==='short')art+=use('plankP',513,367,.62)
   if(!n&&v>=2)target('short',327,466,223,125,'试一试短木板',use('plankP',0,0,.56,-8))
   target('long',!n&&v>=2?606:446,504,354,134,'搭一座长桥',use('plankP',0,0,.89,3))
   target('ship',884,429,218,210,'用小船送画',use('boatP',0,52,1.24,-3))
   tools=action('assist','一起搭桥','cream')
  }else{
   words=a==='ship'?'画坐上小船，过河啦！':a==='assist'?'我们一起把桥搭好了！':'桥搭好啦，画也到了！'
   help='点送到的画，把它收好。'
   art+=a==='ship'?use('boatP',760,408,1.35):use('bridge',600,352,3.25)
   target('cross',858,314,275,219,'收好画',use('letterP',0,0,1.09,10),'crossing')
   tools=(v>=4?action('other','换个办法','cream'):'')+action('cross','收好啦')
  }
  break
 case 'bay':
  art+=use('rockP',972,365,1.35)+use('skipper',973,206,1.03,-5)
  if(n<2){
   const sent=n===1
   words=sent?'我接住啦！要推回来吗？':turn.round?'又到你啦！':'把小船推到小鸥那边吧。'
   help='点一下小船，或朝另一边轻轻一推。'
   const x=sent?813:357
   art+=use('ripples',x,462,1.52)
   target(sent?'return':'push',x,370,293,250,sent?'推回来':'推过去',
     '<g transform="translate(0 82) scale(1.24)">'+ship(cloth)+'</g>',sent?'passBoat':turn.round?'sendBack':'')
   tools=(v>=4&&!sent?action('swap','小鸥先推','cream'):'')+action('collect','去捡贝壳','cream')
  }else{
   if(turn.path.at(-1)==='return'){
    art+=use('ripples',334,399,1.17)+'<g transform="translate(334 377) scale(.91)"><g class="landBoat">'+ship(cloth)+'</g></g>'
   }
   words=v>=3?'再来一回，还是捡贝壳？':'沙滩上，还藏着什么？'
   help='点一件想带走的小东西。'
   target('shell',401,505,237,194,'捡贝壳',stamp('shell',0,0,1.78,-13))
   target('star',785,500,226,189,'看海星',stamp('star',0,0,1.44,7))
   tools=action('another','再推一次','cream')
  }
  break
 case 'station':
  art+=use('railP',600,503)+use('stationP',377,311,1.24)
  if(n===0){
   words='下一站，你想去哪儿？'
   help='点一张车票，去彩虹广场，或回温暖小屋。'
   for(const [i,id] of ['house','plaza'].entries())
    target(id,i?795:403,405,301,209,places[id].name+'车票','<g transform="rotate('+(i?7:-6)+')"><rect x="-144" y="-93" width="288" height="186" rx="22" fill="'+(i?'#ffe89b':'#b2f0dc')+'" stroke="#fffde2" stroke-width="9"/><path d="M-103-84V84M103-84V84" stroke="#b88243" stroke-width="4" stroke-dasharray="10 10"/>'+stamp(id,0,0,1.46)+'</g>')
   tools=action('wait','再待一会','cream')
  }else{
   words=n===1?'准备好去'+places[a].name+'了吗？':'到啦，欢迎下车！'
   help='点火车出发，也可以换一张车票。'
   art+=use(a+'P',849,300,1.19)
   target(n===1?'ride':'arrive',n===1?428:805,395,368,262,n===1?'开火车':'下车',use('train',0,75,3.25),n===2?'trainRide':'')
   tools=n===1?(v>=3?action('wait','等一等','cream'):'')+action('back','换一站','cream')+action('ride','出发'):action('arrive','下车')
  }
  break
 case 'plaza':{
  art+=use('arch',602,358,2.79)+use('cloudP',318,330,1.19)+use('cloudP',886,314,1.12)
  const found=cardsSaved().filter(k=>k!=='plaza').map(k=>save.art[k].token)
  const stamps=[...new Set([...found,'bloom','love','rabbit','boat','leaf'])]
  words=turn.strokes.length>=80?'画笔用完啦，还可以撤销。':turn.board.length>=7?'印章盖满啦，还可以画。':turn.stars.length?'这幅画，想给谁看？':v>=3&&found.length?'还记得路上的小发现吗？':'挑个图案，或自己画一笔。'
  help='点下面的小图案盖章，也可以在纸上用手指画。'
  objects+='<div class="canvas">'+svg('-320 -217 640 434','<g id="ink">'+inkArt(turn)+'</g>','drawpad')+'</div>'+
   '<div class="pencils">'+inkColors.map((color,i)=>btn('color-'+i,'','pencil','aria-label="'+['橙色','绿色','蓝色','紫色','黄色'][i]+'" aria-pressed="'+(i===turn.color)+'" style="--ink:'+color+'"')).join('')+round('undo','撤销一笔','erase')+'</div>'+
   '<div class="stamps">'+stamps.slice(0,6).map(id=>btn('stamp-'+id,svg('-72 -72 144 144',stamp(id,0,0)), 'decal','aria-label="盖章 · '+stampName[id]+'"')).join('')+'</div>'
  tools=action('private','自己收好','cream')+action('exhibit','办画展')
  break
 }
 }
 return {words,help,art,objects,tools,pet}
}
function drawScene(){
 const t=tablet()
 const w=Math.min(innerWidth*(t?1.23:1),innerHeight*(t?1.13:1.65))
 const {words,art,help,objects,tools,pet}=playParts()
 $('backdrop').innerHTML=''
 $('world').innerHTML='<div class="stage" style="width:'+w+'px">'+svg('0 0 1200 720',scenery(key)+art,'field')+objects+'</div>'
 const line=hint?help:words
 const extra=turn.done?'':btn('help',icon('help')+'<span>'+(hint?'知道了':'帮帮我')+'</span>','cream help','aria-label="'+(hint?'知道了':'帮帮我')+'"')
 showHud(header(places[key].name)+speech(pet,line,'','playTalk')+'<div class="actions">'+extra+tools+'</div>',line)
 if($('ink'))enableInk()
}
function finish(token,extra,shared=false){
 const k=turn.key
 turn.done=true
 turn.shared=shared
 if(k==='plaza'&&save.art.plaza)save.gallery.push(save.art.plaza)
 save.art[k]={token,extra,shared,board:turn.board,strokes:turn.strokes,stars:turn.stars}
 save.visits[k]=visitCount(k)+1
 delete save.routes[k]
 save.last=Object.keys(save.routes).at(-1)||null
 persist()
 chime([392,523,659,784])
}
function action(id){
 if(turn.done){
  if(id==='share'){
   turn.shared=!turn.shared
   save.art[key].shared=turn.shared
   persist()
   chime()
  }
  hint=false
  drawScene()
  return
 }
 const v=stage(key), n=turn.n, a=turn.path[0]
 const step=()=>{turn.path.push(id);turn.n++}
 hint=false
 switch(key){
 case 'house':
  if(!n)step()
  else if(id==='back')turn=newTurn(key)
  else finish(a==='boat'?'boat':'rabbit',id)
  break
 case 'garden':
  if(id==='resetWind'){
   turn=newTurn(key)
   if(v>=4){turn.path=[a==='right'?'left':'right'];turn.n=1}
  }
  else if(id==='dock')finish('bloom',a==='right'?'sun':'leaf')
  else step()
  break
 case 'forest':
  if(id==='keep')finish(a,undefined,n===2)
  else step()
  break
 case 'market':
  if(!n)step()
  else if(id==='back')turn=newTurn(key)
  else if(id==='dye')turn.path[0]=({dots:'redDots',stripe:'blueStripe',blueStripe:'stripe',redDots:'dots'})[a]
  else finish(a,'sun')
  break
 case 'mill':
  if(id==='cross')finish(a==='ship'?'boat':'bridge','love')
  else {turn.path=[id==='other'?(a==='ship'?'long':'ship'):id];turn.n=1}
  break
 case 'bay':
  if(id==='another'||id==='swap'){turn.n=0;turn.path=[];turn.round=id==='swap'}
  else if(id==='collect')turn.n=2
  else if(n===2)finish(id,'boat')
  else step()
  break
 case 'station':
  if(id==='wait'){pauseGame();return}
  if(id==='back')turn=newTurn(key)
  else if(id==='arrive')finish(a,'train')
  else step()
  break
 case 'plaza':
  if(!turn.stars.length){
   popup('画纸还是空的','<p>盖一颗爱心，或回去画一笔。</p><div class="bar">'+btn('close','回去画','cream')+btn('heart-'+id,'盖爱心','yellow')+'</div>','small')
   return
  }
  finish('plaza',undefined,id==='exhibit')
 }
 if(!turn.done){
  remember()
  chime(id==='short'?[392,440]:[440,659])
 }
 render()
}
function enableInk(){
 const surface=$('ink').closest('svg')
 let pen=null
 function point(e){
  const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(surface.getScreenCTM().inverse())
  return [Math.round(Math.max(-310,Math.min(310,pos.x))),Math.round(Math.max(-207,Math.min(207,pos.y)))]
 }
 surface.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||turn.strokes.length>=80)return
  surface.setPointerCapture(e.pointerId)
  pen={i:turn.color,pts:[point(e),point(e)]}
  turn.strokes.push(pen)
  turn.stars.push('stroke')
  $('ink').innerHTML=inkArt(turn)
 }
 surface.onpointermove=e=>{
  if(!pen||!e.isPrimary||pen.pts.length>=400)return
  const p=point(e),prev=pen.pts.at(-1)
  if(Math.hypot(p[0]-prev[0],p[1]-prev[1])<3)return
  pen.pts.push(p)
  $('ink').lastElementChild.setAttribute('points',pen.pts.map(x=>x.join(',')).join(' '))
 }
 surface.onlostpointercapture=()=>{
  if(!pen||!surface.isConnected)return
  pen=null;remember()
  const line=turn.strokes.length===80?'画笔用完啦，还可以撤销。':'这幅画，想给谁看？'
  if(!hint&&voiceLine!==line){voiceLine=line;$('words').textContent=line;$('live').textContent=line;speak()}
 }
}
function decorate(id,val){
 if(id==='color')turn.color=Number(val)
 if(id==='undo'){
  const type=turn.stars.pop()
  if(type==='stamp')turn.board.pop()
  if(type==='stroke')turn.strokes.pop()
 }
 if(id==='stamp'){
  const slots=[[0,0],[-185,-84],[185,86],[183,-91],[-186,89],[0,135],[0,-135]]
  const i=turn.board.length
  if(i===slots.length)return
  turn.board.push([val,...slots[turn.board.length],i%2?12:-9])
  turn.stars.push('stamp')
  chime()
 }
 remember()
 drawScene()
}
