// Five spreads, three stills each. One shared set of leaves, footprints and toys.
function paint(ctx,images,scene,beat,pose){
  // The printed book uses the same drawings at rest. In the game, pose
  // carries the live positions of the parts that respond to a hand.
  const between=(a,b,t)=>a+(b-a)*t
  let c=ctx
  const pi=Math.PI
  let seed=165
  function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function stop(g,colors){
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  const lin=(x,y,u,v,...colors)=>stop(c.createLinearGradient(x,y,u,v),colors)
  const glow=(x,y,r,...colors)=>stop(c.createRadialGradient(x,y,0,x,y,r),colors)
  function at(x,y,r,fn,w=1,h=w){
    c.save();c.translate(x,y);c.rotate(r);c.scale(w,h);fn();c.restore()
  }
  function fill(color){c.fillStyle=color;c.fill()}
  function box(x,y,w,h,r,color){
    c.beginPath();c.roundRect(x,y,w,h,r);fill(color)
  }
  function oval(x,y,w,h,color){
    c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);fill(color)
  }
  function shape(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
  function line(d,color,size){
    c.lineWidth=size;c.strokeStyle=color;c.stroke(new Path2D(d))
  }
  function img(k,x,y,w,r=0,h=w*images[k].height/images[k].width,shade=0){
    at(x,y,r,()=>{
      if(shade){c.shadowBlur=shade;c.shadowColor='#1b120cc4';c.shadowOffsetY=shade*.65}
      c.drawImage(images[k],-w/2,-h/2,w,h)
    })
  }
  function bg(key){c.drawImage(images[key],0,0,1200,720)}
  function shadow(x,y,w,h){
    at(x,y,0,()=>oval(0,0,1,1,glow(0,0,1,'#2114089f','#3219085b','#25170e00')),w,h)
  }
  function print(x,y,s,r){
    at(x,y,r,()=>{
      const path='M0 25 Q-10 18 -32 -14 Q-37 -26 -27 -20 Q-12 -11 -7 -23 Q-1 -44 4 -25 Q8 -11 25 -21 Q38 -29 32 -15 Q12 13 6 24Z'
      line(path,'#fbe2a58a',5)
      shape(path,lin(-9,-24,4,36,'#47341dc9','#795132be','#422816b5'))
    },s)
  }
  function foot(x,y,s,r){
    at(x,y,r,()=>{
      shape('M-5 -36 L7 -36 L9 -10 Q23 -12 34 -16 Q31 -11 26 -6 Q41 -6 46 -3 L36 2 L39 6 Q10 12 -6 7 Q-10 -1 -5 -10Z',
        lin(0,-27,0,11,'#be5416','#e47b16','#ffb736','#af4418'))
      line('M1 -4 Q8 0 29 -1','#ffcc66',2)
    },s)
  }
  function duck(x,y,s,hat=0,right=true,stride=0){
    shadow(x,y+8,151*s,26*s)
    at(x,y,0,()=>{
      if(scene!==2){
        at(-28+stride*8,-Math.max(0,stride)*8,0,()=>foot(0,0,1,.05+stride*.18),-1,1)
        at(15-stride*8,-2+Math.min(0,stride)*8,0,()=>foot(0,0,1,-.12-stride*.18),-1,1)
      }
      img('duck',0,-97,264,.025,161,4)
      if(typeof hat==='object')img('maple',...hat,6)
      if(hat===1)img('maple',-45,-178,204,.13,98,6)
      if(hat===2)img('maple',42,-112,183,-.28,90,6)
      if(hat===3)img('maple',-32,-183,216,-.10,128,7)
      if(hat===5)img('maple',-45,-171,210,.02,49,4)
      if(hat===4)img('maple',22,-120,332,.22,250,8)
    },right?-s:s,s)
  }
  function bead(x,y,r){
    const g=glow(x-r*.2,y-r*.3,r*1.45,'#fcf9c170','#f5f6d433','#899b9290','#ffffe9d9')
    oval(x,y,r,r*.91,g)
    oval(x-r*.37,y-r*.39,r*.25,r*.15,'#fffef9ed')
  }
  function boot(x,r){
    at(x,715,r,()=>{
      const d='M-80 95 Q-83 37 -92 -87 C-111 -282 111 -282 92 -87 L79 94 Z'
      line(d,'#3c3125',22)
      line(d,'#d59a22',10)
      shape(d,lin(-100,0,95,20,'#a0640c','#ffc939','#fdc032','#f7a821','#9b540a'))
      shape(d,glow(-27,-152,159,'#fff3ac92','#ffeeaa24','#9448088a'))
      line('M-66 -137 Q-57 -188 -14 -194','#fffcd4a1',10)
      line('M-88 -49 Q4 -75 88 -49','#99570c86',10)
      line('M-88 -55 Q4 -81 88 -55','#fdd862',4)
      for(const [u,v,a] of [[26,-112,10],[40,-132,5],[-47,-90,6],[-57,-97,3],[15,-167,4]])bead(u,v,a)
    })
  }
  function ripple(x,y,size){
    for(let i=0;i<4;i++){
      if(size<=28*i)break
      c.beginPath();c.ellipse(x,y,size-28*i,(size-28*i)*.43,0,0,2*pi)
      c.lineWidth=6;c.strokeStyle='#43666873';c.stroke()
      c.beginPath();c.ellipse(x,y-3,size-28*i,(size-28*i)*.43,0,.09,5.86)
      c.strokeStyle='#fffcded6';c.lineWidth=2.6;c.stroke()
    }
  }
  function puddle(){
    bg('path')
    box(0,0,1200,720,0,lin(0,0,935,640,'#59402677','#a17a4cab','#cd9b61fa'))
    for(let i=0;i<2900;i++){
      const x=1200*random(),y=720*random(),r=1+random()**4*8
      oval(x,y,r,r*.61,random()>.5?'#f5cb8a57':'#38240d31')
    }
    const edge=new Path2D('M-42 137 Q54 149 184 68 T524 57 C720 93 704 25 923 77 Q1150 133 1003 221 C865 292 997 375 871 426 C756 472 865 540 645 571 Q479 594 321 578 T-22 521Z')
    c.strokeStyle='#544026a8';c.lineWidth=25;c.stroke(edge)
    c.save();c.clip(edge)
    at(600,341,.25,()=>img('sky',0,0,1480,pi))
    box(0,0,1200,720,0,lin(0,0,450,659,'#15536166','#42869455','#22455bb0'))
    c.globalAlpha=.22;bg('water');c.globalAlpha=1
    if(pose){
      const {wave,x,y}=pose
      if(wave<1){
        c.save();c.globalAlpha=1-wave**3
        ripple(x,y,25+wave**.68*342)
        const lift=Math.sin(Math.min(1,wave*2)*pi)
        if(lift>0)for(let i=0;i<21;i++){
          const a=random()*pi*2,r=(.2+random())*(30+wave*221)
          bead(x+r*Math.cos(a),y+r*.42*Math.sin(a)-lift*(35+random()*114),3+random()*9)
        }
        c.restore()
      }
    }else if(beat)ripple(453,344,beat===1?244:314)
    if(!pose&&beat===1)for(let i=0;i<27;i++){
      const a=random()*2*pi,r=125*random()
      bead(440+r*Math.cos(a),300+r*.61*Math.sin(a)-random()*135,3+random()*9)
    }
    c.restore()
    c.strokeStyle='#ffeac49a';c.lineWidth=3;c.stroke(edge)
    if(pose){
      const {walk,bob}=pose
      if(walk>.52)print(943,419,.92,.42)
      if(walk>.79)print(1001,334,.92,.72)
      const step=Math.sin(walk*3*pi)
      const x=602+459*walk,y=294-92*walk+112*Math.sin(walk*pi)-Math.abs(step)*46-bob*47
      img('maple',x,y,293-58*walk,-.28-.41*walk+.21*step+.18*bob,249-26*walk,13)
    }else if(beat===2){
      print(951,421,.92,.42);print(1017,346,.92,.72)
      img('maple',1061,202,235,-.69,223,13)
    }else{
      img('maple',beat?623:602,beat?242:294,293,beat?.39:-.28,beat?230:249,13)
    }
    for(const [x,y,r,s] of [[128,42,.6,142],[892,634,2.1,102],[1097,568,-.32,203],[66,533,.51,132]]){
      img('ginkgo',x,y,s,r,s*.88,8)
    }
    const footLift=pose?pose.kick:0
    at(0,pose?.x<490?-footLift:0,0,()=>boot(326,-.15))
    at(0,pose?.x>=490?-footLift:0,0,()=>boot(611,.15))
  }
  function peg(x,y,r){
    at(x,y,r,()=>{
      shadow(12,28,42,70)
      box(-21,-73,42,149,7,lin(-21,0,21,0,'#763f1c','#f9c882','#fde2a5','#a86a35'))
      box(-4,-72,8,80,1,'#76411d')
      oval(0,5,14,14,'#653c26');oval(0,4,9,9,'#de9f56')
      box(-23,23,46,13,2,'#777568');box(-23,24,46,4,1,'#f3ead6')
    })
  }
  function linen(path,x,y,w,h){
    c.save();c.clip(path)
    box(x,y,w,h,0,lin(x,y,x+w,y+h,'#f1dfba','#fffbea','#f6e6c6'))
    for(let i=0;i<9;i++){
      const k=x+i*w/9
      box(k,y,w/9+1,h,0,lin(k,y,k+w/9,y-8,'#b2a58000','#fffefc42','#97764822','#b2a58000'))
    }
    c.globalAlpha=.068
    c.drawImage(images.cloth,x,y,w,h);c.globalAlpha=1
    c.lineWidth=22;c.strokeStyle='#d1b4926e';c.stroke(path)
    c.lineWidth=6;c.strokeStyle='#fffceca3';c.stroke(path)
    c.restore()
  }
  function yard(){
    bg('ground')
    box(0,0,1200,720,0,lin(0,0,0,720,'#63502b18','#55411a35','#28413155'))
    img('limb',1055,108,541,.12)
    for(const [x,y,s,r] of [[920,530,94,-.7],[110,585,106,.2],[719,676,112,2.24]]){
      img('ginkgo',x,y,s,r,s*.82,7)
    }
    line('M-10 87 Q584 166 1210 78','#523e1b',12)
    line('M-10 84 Q584 162 1210 75','#edcf99',6)
    const open=pose?pose.open:Number(!!beat)
    const tip=pose?pose.tip:Number(beat===2)
    const x=626+68*open
    // The left peg stays put. The lower edge gathers as the free corner drops.
    const cloth=new Path2D()
    cloth.moveTo(286,105)
    cloth.quadraticCurveTo(610-243*open,144+8*open,935-495*open,100+193*open)
    cloth.quadraticCurveTo(931-410*open,343+92*open,972-561*open,574+60*open)
    cloth.bezierCurveTo(821-516*open,549+21*open,693-472*open,616-150*open,506-305*open,577-185*open)
    cloth.quadraticCurveTo(330-105*open,534-268*open,242+44*open,565-460*open)
    cloth.closePath()
    const fold=Math.sin(tip*pi)
    duck(x,609-(pose?.bounce||0),1.57,[22-54*tip,-120-63*tip-41*fold,332-116*tip,.22-.32*tip+.47*fold,250-122*tip])
    c.save()
    c.shadowBlur=27;c.shadowColor='#281e0d8d';c.shadowOffsetY=19
    c.fillStyle='#f4eddc';c.fill(cloth);c.restore()
    linen(cloth,176,84,832,570)
    if(open<1){
      c.save();c.clip(cloth);c.globalAlpha=.12*(1-open)
      img('maple',662,434,468,.22,335)
      c.restore()
    }
    peg(309,112,.13);peg(923,110,-.086-open*.284)
    if(tip>.9){print(489,633,.57,1.61);print(558,662,.69,1.63)}
  }
  function tabletop(){
    bg('ground')
    c.drawImage(images.oak,0,280,1200,456)
    box(0,280,1200,440,0,lin(0,280,0,720,'#633b1a35','#ffd69936','#442c211f'))
    line('M0 283 H1200','#ffdbab',6)
    for(let i=0;i<5;i++){
      const y=318+89*i
      box(0,y,1200,3,0,'#4535245b');box(0,y+3,1200,2,0,'#ffeabd5e')
    }
  }
  function block(x,y,w,h,base,lit,side,dx=30,dy=22){
    at(x,y,0,()=>{
      shape('M0 2 L'+dx+' '+-dy+' h'+w+' L'+w+' 8Z',lit)
      shape('M'+(w-4)+' 6 L'+(w+dx)+' '+-dy+' v'+h+' l'+-dx+' '+dy+'Z',side)
      box(0,0,w,h,6,base)
      c.save();c.clip()
      c.globalAlpha=.19;c.drawImage(images.oak,0,0,w,h)
      c.restore()
      line('M4 3 H'+(w-3),'#fffcd656',5)
      line('M4 '+(h-3)+' H'+(w-4),'#34210f44',5)
    })
  }
  function town(){
    for(const [x,y,w,h,t] of [[71,203,115,146,'#c57844'],[195,253,153,115,'#c48c57'],[986,190,119,168,'#45907d'],[1101,239,106,137,'#9f513b']]){
      shadow(x+w/2,y+h,w*.87,19)
      block(x,y,w,h,'#f4d596','#ffde90','#976239',16,11)
      shape('M'+(x-9)+' '+(y+2)+' l'+(w/2+9)+' -67 l'+(w/2+9)+' 67Z',t)
      box(x+w*.27,y+25,w*.4,w*.38,17,'#69422c')
    }
  }
  function bridge(){
    tabletop();town()
    // The river runs toward the reader. Both supports stay outside the opening.
    const channel='M477 280 Q576 357 364 499 Q281 571 136 720 H1027 Q1103 613 869 485 Q596 342 749 280 Z'
    line(channel,'#226265',14)
    c.save();c.clip(new Path2D(channel))
    c.drawImage(images.water,50,238,1040,610)
    box(0,264,1200,463,0,lin(0,290,0,696,'#173d3ab8','#22596073','#27827936'))
    for(let i=0;i<159;i++)oval(random()*1200,287+random()*433,random()*34,.5+random()*1.4,'#fdfff669')
    c.restore()
    const raise=pose?pose.raise:Number(beat===2)
    const slot=pose?pose.slot:raise
    const lower=pose?pose.lower:Number(beat===1)
    const through=pose?pose.through:Number(beat>0)
    for(const x of [174,858]){
      shadow(x+75,557,166,42)
      block(x,452,147,102,'#397976','#79ad90','#254d4c',41,34)
      block(x,309,147,143,'#efca86','#ffdfa2','#a26d3c',41,34)
      const home=x===174?28:978
      const by=x===174?-1:1
      block(between(home,x,slot)+by*Math.sin(pi*slot)*83,597-404*slot,157-10*slot,99+17*slot,'#efae38','#ffda73','#94582e',30+11*slot,22+12*slot)
    }
    block(142,238-116*raise,896,78,'#ad4837','#ef8e5f','#763027',41,36)
    const near=pose?through:0
    const x=508+125*through,y=554+12*through+94*near+(pose?.sail||0)
    ripple(x,y-26,161+29*through)
    const clear=near**4
    const folded=lower*(1-clear)
    const high=Math.max(raise,clear)*(1-folded)
    duck(x,y,1.27+.16*near,[-45+87*folded,-171-7*high+59*folded,210-6*high-27*folded,.02+.11*high-.30*folded,49+49*high+41*folded])
    if(raise===1)img('green',118,599,152,.78,97,8)
  }
  function wheel(x,y){
    at(x,y,0,()=>{
      oval(0,0,53,53,glow(-13,-27,78,'#756650','#2a2924','#23201d','#483730'))
      oval(0,0,32,32,'#a05829');oval(-2,-2,29,29,'#ffd598')
      oval(0,0,12,12,'#88512a');oval(-3,-4,5,4,'#e3a560')
    })
  }
  function bus(x,y){
    at(x,y,0,()=>{
      shadow(0,62,258,31)
      box(-228,-187,455,221,48,'#64361c')
      box(-236,-200,456,224,44,lin(-230,-210,-197,28,'#ffe499','#fff2bd','#e99425','#c66b16'))
      box(-236,-78,456,100,[0,0,36,36],lin(0,-78,0,23,'#38816e','#236559','#143936'))
      box(-238,-83,460,15,3,'#ed9049')
      for(let i=0;i<4;i++){
        const x=i*107-217
        box(x,-181,91,84,16,'#a36739')
        box(x+1,-179,89,76,15,lin(x,-170,x+61,-85,'#143f44','#559391','#224f4b'))
        shape('M'+(x+17)+' -172 h27 l-36 53 v-32Z','#e6fff929')
      }
      wheel(-142,15);wheel(131,15)
      oval(212,-32,13,19,'#fde299')
      box(179,-2,56,19,8,'#c49368')
      box(-239,-48,11,27,5,'#ed7742')
    })
  }
  function lamp(red){
    shadow(960,364,143,22)
    box(893,315,126,44,15,'#594332')
    box(931,201,45,132,9,lin(930,251,984,251,'#554332','#d29d5d','#55351c'))
    box(878,41,155,242,40,'#67472e')
    box(869,35,155,242,40,lin(872,30,998,273,'#495653','#263937','#172625'))
    for(const i of [0,1]){
      const y=101+i*110,on=i?!red:red
      oval(946,y,52,52,'#0e1d21')
      oval(946,y,44,44,on?glow(930,y-18,65,...(i?['#f6ffaf','#9ad46a','#4fb44f']:['#ffca98','#fa6241','#d63d1c'])):'#354743')
      oval(932,y-19,17,8,on?'#fff9d988':'#d1e6d922')
    }
  }
  function road(){
    tabletop();town()
    box(0,373,1200,273,3,'#323e40')
    box(0,382,1200,249,2,lin(0,382,0,630,'#59605a','#636b66','#42514f'))
    for(let i=0;i<6;i++)box(604,397+i*39,208,23,4,'#f3e6c5')
    box(532,388,16,240,3,'#f3e6c5')
    for(let i=0;i<5;i++)box(i*126-46,505,80,10,2,'#f3e6c5')
    lamp(pose?pose.red:beat===1)
    bus(pose?pose.bus:[178,264,747][beat],pose?466:518)
    if(pose){
      const {cross,turn}=pose
      const stride=Math.sin(10*pi*cross+6*pi*turn)
      // Leave enough room on the near pavement for the hat below the wheels.
      const near=Math.min(1,turn*2.4)
      duck(673+40*cross-337*turn,370+331*cross-Math.abs(stride)*8,.92+.09*Math.sin(cross*pi)-.27*near,1,turn<.10,stride)
    }else if(beat===1)duck(718,540,1.11,1)
    else if(!beat)duck(673,375,.92,1)
    else duck(354,699,.85,1)
    img('ginkgo',1076,654,138,.6,81,7)
  }
  function theatre(){
    bg('sunset')
    box(0,0,1200,720,0,'#20253a82')
    const cloth=new Path2D('M169 84 Q674 108 1076 63 Q1094 296 1145 525 Q926 506 776 519 T441 528 Q334 503 104 548Z')
    line('M-10 60 Q554 143 1210 44','#372213',13)
    linen(cloth,91,55,1068,508)
    c.save();c.clip(cloth)
    box(0,0,1200,720,0,glow(636,332,525,'#ffeb9f8c','#fab34968','#45262b8f','#130e1fb0'))
    const grow=pose?pose.grow:Number(beat===1)
    const exit=pose?.exit||0
    const size=1.26+1.5*grow
    if(beat<2){
      // Make the silhouette from the actual duck. Safari lacks canvas filters.
      const shade=pose?.mask||document.createElement('canvas')
      const scale=1/2
      if(shade.width!==600){shade.width=600;shade.height=360}
      c=shade.getContext('2d')
      c.setTransform(scale,0,0,scale,0,0)
      c.clearRect(0,0,1200,720)
      c.globalCompositeOperation='source-over'
      duck(627+exit*970,449+152*grow,size,1)
      c.globalCompositeOperation='source-in'
      box(0,0,1200,720,0,lin(0,40,0,540,'#281c17b0','#22191290','#2d231a90'))
      c=ctx
      c.save()
      c.shadowColor='#261b16de'
      c.shadowBlur=(5+7*grow)*c.getTransform().a
      c.drawImage(shade,0,0,1200,720)
      c.restore()
    }
    c.restore()
    peg(220,92,.14);peg(1018,81,-.15)
    c.drawImage(images.oak,0,540,1200,182)
    box(0,539,1200,184,0,lin(0,540,0,720,'#4e282783','#241927da'))
    at(157,598,-.43,()=>{
      box(-196,-41,299,82,19,lin(0,-42,0,42,'#34776a','#265345','#152a2b'))
      box(-53,-55,129,112,25,lin(0,-54,0,55,'#448878','#306451','#1a322d'))
      oval(76,0,29,55,'#a76525');oval(78,0,21,48,'#ffedb1')
    })
    shape('M202 514 L519 117 Q772 72 969 350 L245 601Z',lin(222,534,649,236,'#ffe5a746','#ffe5a708'))
    if(beat<2){
      const stride=Math.sin(pi*exit*12)
      duck(between(763-337*grow,1350,exit),678-10*Math.abs(stride),.83,1,true,stride)
    }
    if(beat===2||exit>.62){
      print(468,615,.73,1.35);print(542,636,.82,1.49)
      if(pose&&!pose.book)return
      at(810,616+(1-(pose?.book??1))*230,-.07,()=>{
        shadow(0,19,235,100)
        box(-182,-92,364,185,14,'#0e3432')
        box(-177,-92,354,173,12,'#d7b686')
        img('maple',155,-27,151,1.21,113,7)
        box(-181,-108,362,176,14,'#24574c')
        box(-165,-97,330,153,11,'#d1ac65')
        box(-161,-94,322,147,9,'#285448')
        oval(0,-19,69,58,'#fce4b5');img('maple',0,-19,98,.3,86)
      })
    }
  }
  c.save();c.lineCap='round';c.lineJoin='round'
  ;[puddle,yard,bridge,road,theatre][scene]()
  box(0,0,1200,720,0,glow(594,336,744,'#ffeca500','#ffeca500','#3b20111c','#160d0a70'))
  c.restore()
}
