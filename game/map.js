const maps=[
 {
  w:1440,h:840,
  pins:{house:[213,477],garden:[388,276],forest:[692,234],market:[513,504],mill:[1057,264],bay:[875,692],station:[1181,488],plaza:[860,470]},
  shore:'M127 373Q44 315 157 281Q199 273 231 184Q224 121 320 113Q383 83 498 111Q645 57 793 92Q879 40 969 102Q1101 62 1161 170Q1322 173 1268 303Q1394 325 1316 419Q1402 534 1276 543Q1250 613 1112 594Q1039 666 946 693Q800 765 692 674Q613 699 533 634Q371 676 295 578Q181 595 98 513Q45 436 127 373Z',
  river:'M813 106Q795 174 837 210C891 298 622 314 673 423S638 531 665 697',
  roads:'M215 460Q100 267 397 265Q536 306 703 210M403 263Q499 329 480 433Q359 488 213 456M464 445Q486 567 584 595M488 441Q583 410 686 433L865 435Q1073 532 1172 449M879 643Q995 544 865 438Q859 317 1050 222Q1140 237 1177 420',
  sand:'M747 580Q932 515 1045 612Q962 706 812 704Q619 704 747 580',
  rails:'M1153 236Q1305 238 1220 343Q1370 494 1183 527Q1048 555 1038 454',
  trees:[[178,317,.8],[275,251,1,1],[506,210,.85],[572,155,1],[778,167,.94],[874,174,1.2],[931,192,.76],[1165,227,.97],[1236,276,.72],[109,467,.62],[341,409,1.15],[390,392,.72],[598,359,1,1],[324,561,.96,1],[410,595,.9],[584,552,.78],[983,363,.79,1],[1025,427,.7],[1123,559,.86,1],[1286,462,.66],[740,536,.78,1]],
  flowers:[[327,326],[555,291],[646,294],[166,528],[402,502],[270,501],[541,581],[732,581],[981,511],[1107,315],[1210,298],[849,265],[966,307],[582,410],[110,383],[1020,580]],
  bridge:[680,425],sail:[1311,653],high:[725,108]
 },
 {
  w:760,h:1210,
  pins:{garden:[178,325],forest:[539,319],house:[159,548],mill:[580,570],market:[196,783],station:[578,805],bay:[248,980],plaza:[535,1005]},
  shore:'M126 166Q224 74 355 150Q429 78 589 154Q688 140 666 324Q746 417 663 566Q735 682 663 747Q739 935 610 997Q454 1058 365 1026Q148 1054 135 937Q44 902 102 789Q4 703 107 563Q6 459 86 330Q35 263 126 166Z',
  river:'M380 141Q321 245 394 330T384 516Q337 623 401 717T380 886Q319 956 372 1050',
  roads:'M149 534Q300 508 171 277Q361 361 535 267Q668 425 552 535M155 509Q35 630 201 741Q297 809 244 935M164 495Q270 495 388 524L565 538Q463 666 558 752Q651 862 545 960M582 763L198 750',
  sand:'M160 845Q323 797 352 964Q335 1026 213 984Q81 957 160 845',
  rails:'M602 526Q694 649 627 713Q689 807 553 848Q445 845 466 752',
  trees:[[110,229,.75],[277,231,.76],[410,241,.8],[634,267,.7],[285,453,.84,1],[109,418,.74],[448,431,.83],[634,441,.85,1],[305,687,.94],[113,677,.89,1],[465,756,.78],[231,863,.63,1],[118,876,.68],[637,872,.66]],
  flowers:[[188,394],[281,550],[88,615],[310,798],[441,616],[534,369],[616,614],[446,346],[137,842],[592,869]],
  bridge:[388,517],sail:[59,1000],high:[385,134]
 }
]
function terrain(m){
 const tall=m===maps[1], [hx,hy]=m.high
 const coast=(col,w,y,fill=col)=>'<path d="'+m.shore+'" transform="translate(0 '+y+')" fill="'+fill+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linejoin="round"/>'
 const line=(d,col,w,extra='')=>'<path d="'+d+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" fill="none" '+extra+'/>'
 let art=coast('#38aeb6',81,32)+coast('#8fead7',78,26)+coast('#defff1',58,23)+coast('#d79154',48,22)+coast('#f4b764',47,15)+coast('#ffe19c',42,3)+coast('#fff2bc',22,3)+coast('#7ac465',10,2,'url(#grass)')+
 '<path fill="url(#meadow)" d="'+m.shore+'"/><path d="'+m.sand+'" fill="#ffdfa0"/>'+
 line(m.roads,'#eac579',39)+line(m.roads,'#ffebad',34)+line(m.roads,'#e7b865',4,'stroke-dasharray="3 14"')+
 line(m.river,'#ffdf98',85)+line(m.river,'#ffefbf',74)+line(m.river,'#40c1b4',66)+line(m.river,'#66d8d1',54)+
 line(m.river,'#d9fff0',5,'stroke-dasharray="27 88 6 203" transform="translate(13 -2)"')+
 line(m.river,'#e1fffd',4,'stroke-dasharray="42 29 8 125" transform="translate(-15 1)"')+
 line(m.rails,'#a96740',34,'stroke-dasharray="5 12"')+line(m.rails,'#827465',21)+line(m.rails,'#fece79',10)+
 '<g transform="translate('+hx+' '+hy+') scale('+(tall?.7:1)+')"><path d="M-258 2Q-189-114-133-47Q-54-158-3-40Q60-142 109-38Q181-92 240 19Z" fill="#459979"/><path d="M-224 7Q-160-128-85 0Q-24-97 39-6Q151-146 249 22Z" fill="#77c669"/><path d="M-111-74q40-65 84-2l-31-10-16 17-17-12ZM21-66Q60-131 91-64L69-76 51-61 45-77Z" fill="#fff8d0"/></g>'+
 use('bridge',...m.bridge,1.14,12)+use('sail',...m.sail,1.14,-8)
 for(const [x,y,s,b] of m.trees) {
  art+=use(b?'ballTree':'treeP',x,y,s)
  if(!b)art+=use('treeP',x+33*s,y+9*s,s*.71)+use('treeP',x-26*s,y+17*s,s*.51)
 }
 for(const [i,[x,y]] of m.flowers.entries()){
  art+=use('plant',x,y,.55,-14,i%2?'#ff8154':'#ffffec')+use('plant',x+18,y+6,.34,17,'#fffbea')
 }
 if(save.art.mill)art+=use('flag',m.bridge[0]+43,m.bridge[1]-16,1,5,'#f37142')
 if(save.art.forest)art+=use('pennants',m.pins.forest[0]-8,m.pins.forest[1]-129,1.25)
 return art
}
function drawMap(){
 const t=tablet(),m=maps[+t]
 const scale=Math.min(innerWidth/m.w,innerHeight/m.h)
 const w=m.w*scale,h=m.h*scale
 const pins=order.map(k=>{
  const [x,y]=m.pins[k]
  const mark=save.art[k]?'<i>'+icon('star')+'</i>':''
  const attrs='style="left:'+x/m.w*100+'%;top:'+y/m.h*100+'%" aria-label="'+places[k].name+'"'
  return btn('place-'+k,svg('-150 -219 300 245',use(k+'P'),'building')+'<span>'+places[k].name+mark+'</span>','pin',attrs)
 }).join('')
 $('backdrop').innerHTML='<svg class="ocean" aria-hidden="true"><rect width="100%" height="100%" fill="url(#waterline)"/></svg>'+svg('0 0 1440 840',
   use('cloudP',15,217,1.06)+use('cloudP',1430,206,1.3)+use('cloudP',1398,760,.78)+use('cloudP',113,691,.76)+
   [[150,145],[49,580],[1279,105],[1332,544],[1110,714],[532,712],[76,305]].map(([x,y])=>use('glint',x,y,.87)).join('')+
   '<path stroke="#fffee9" stroke-linecap="round" stroke-width="6" fill="none" d="M187 107q18-4 27 12 10-18 30-18M249 77q11-3 18 7 8-11 21-10M1265 176q20-4 26 9 11-18 26-13"/>','drift')
 $('world').innerHTML='<div class="isle" style="width:'+w+'px;height:'+h+'px">'+svg('0 0 '+m.w+' '+m.h,terrain(m),'coast')+pins+'</div>'
 const n=cardsSaved().length
 const resume=save.last
 const first=resume||(n<8&&!save.art[save.prefer]?save.prefer:order.find(k=>!save.art[k])||'plaza')
 const line=resume?'接着去'+places[first].name+'吧！':n===8?(save.art.plaza.shared?'一起去看我们的画展吧！':'一起去看画吧！'):n?'下一站，想去哪儿？':'收集小画，办画展吧！'
 showHud(header()+speech('rabbit',line,btn(!resume&&n===8?'exhibition':'place-'+first,(resume?'继续':n===8?'看画':'出发')+icon('arrow'),'yellow'),'mapTalk')+
 btn('album',svg('-70 -73 140 144',use('albumP',0,0,1.07,8))+'<span>我的画夹</span>','album'),line)
}
