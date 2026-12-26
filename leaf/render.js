const $=id=>document.getElementById(id)
const canvas=$('scene'), PI=Math.PI, clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x))
const mix=(a,b,t)=>a+(b-a)*t
const textures={}
const ready=Promise.all(Object.entries(assets).map(async([id,src])=>{
  const im=textures[id]=new Image()
  im.src=src
  await im.decode()
}))
let W,H,U,ratio,renderScene
function resize(){
  W=canvas.clientWidth; H=canvas.clientHeight; U=Math.min(H,W*.93)
  ratio=Math.min(devicePixelRatio||1,2,2100/Math.max(W,H))
  canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio)
}
function clearSurface(layer=$('surface')){
  if(layer.width!==canvas.width||layer.height!==canvas.height){
    layer.width=canvas.width;layer.height=canvas.height
  }
  const ctx=layer.getContext('2d')
  ctx.setTransform(ratio,0,0,ratio,0,0)
  ctx.clearRect(0,0,W,H)
  return ctx
}

// Each leaf is a flexible surface in local space. Pitch, roll and perspective
// affect both its profile and the light on its two sides.
const vertex=`
attribute vec2 point;
uniform vec2 viewport,center;
uniform vec3 angles;
uniform float size,bend,phase;
varying vec2 uv;
varying float light;
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  uv=point;
  vec2 p=point-.5;
  float rib=sin(p.y*9.+phase);
  float z=bend*(p.x*p.x*(.51+.18*rib)+.028*sin(8.*p.y+phase)+.12*p.y*p.y);
  vec3 n=normalize(vec3(-bend*p.x*(1.02+.36*rib),-bend*(.22*cos(8.*p.y+phase)+.24*p.y),1.));
  vec3 v=vec3(p,z);
  v.xz=spin(angles.y)*v.xz;
  v.yz=spin(angles.x)*v.yz;
  v.xy=spin(angles.z)*v.xy;
  n.xz=spin(angles.y)*n.xz;
  n.yz=spin(angles.x)*n.yz;
  n.xy=spin(angles.z)*n.xy;
  light=.8+.3*abs(dot(n,vec3(.56,-.51,.65)));
  float depth=1.-v.z*.32;
  vec2 screen=(center+v.xy*size/depth)/viewport;
  gl_Position=vec4((screen*2.-1.)*vec2(1.,-1.)*depth,-v.z,depth);
}`
const fragment=`
precision mediump float;
varying vec2 uv;
varying float light;
uniform sampler2D tex;
uniform float opacity;
uniform bool shadow;
uniform float sunlight;
void main(){
  vec4 c=texture2D(tex,uv);
  if(c.a<.01)discard;
  if(!shadow){
    if(gl_FrontFacing)c.rgb=mix(c.rgb,vec3(.88,.78,.48),.31);
    c.rgb*=light;
    if(sunlight>0.){
      float transmission=.4+.6*exp(-2.4*length(uv-vec2(.71,.24)));
      vec3 through=pow(c.rgb,vec3(.62,.70,.95))*vec3(1.36,1.48,1.04);
      c.rgb=mix(c.rgb,through,sunlight*transmission);
    }
  }
  gl_FragColor=vec4(c.rgb,c.a*opacity);
}`
const waterVert=`
attribute vec2 point;
varying vec2 uv;
void main(){uv=point;gl_Position=vec4((point*2.-1.)*vec2(1.,-1.),0.,1.);}`
const waterFrag=`
precision highp float;
varying vec2 uv;
uniform sampler2D tex;
uniform vec2 viewport;
uniform vec4 waves[6];
uniform vec4 smallFish,bigFish;
uniform sampler2D koi,gold;
uniform float phase,bigPhase;
uniform float t;
vec3 swimColor(vec3 surface,vec4 swimmer,sampler2D skin,float beat,vec2 q,vec2 scale,vec2 delta){
  if(swimmer.w>0.){
    vec2 along=vec2(cos(swimmer.z),sin(swimmer.z));
    vec2 across=vec2(-along.y,along.x);
    vec2 offset=((uv-swimmer.xy)*scale+delta*.32)/swimmer.w;
    vec2 fishUV=vec2(.5-dot(offset,along),.5-2.*dot(offset,across));
    if(any(greaterThan(abs(fishUV-.5),vec2(.58,.77))))return surface;
    float u=clamp(fishUV.x,0.,1.);
    fishUV.y+=sin(beat-5.*u)*(.019+.178*u*u*u);
    fishUV.y+=.15*sin(beat*1.1)*exp(-130.*(u-.34)*(u-.34))*(fishUV.y-.5);
    vec4 pigment=texture2D(skin,fishUV);
    vec2 shade=fishUV+vec2(dot(vec2(-.038,.082),along),dot(vec2(-.07,.14),across));
    float shadow=texture2D(skin,shade).a+texture2D(skin,shade+vec2(.013,.024)).a
                +texture2D(skin,shade+vec2(-.015,.016)).a+texture2D(skin,shade-vec2(.003,.03)).a;
    surface*=1.-shadow*.047;
    vec3 waterColor=mix(pigment.rgb,vec3(.08,.37,.38),.095);
    waterColor*=1.+.026*sin(101.*q.y+t)+.024*cos(73.*q.x+18.*q.y-t);
    surface=mix(surface,waterColor,pigment.a*.9);
  }
  return surface;
}
void main(){
  vec2 scale=viewport/min(viewport.x,viewport.y);
  vec2 q=uv*scale;
  vec2 delta=t<0.?vec2(0.):vec2(.002*sin(q.y*63.+t*.87),.0028*cos(q.x*24.+q.y*83.+t));
  float shine=0.;
  for(int i=0;i<6;i++){
    vec4 w=waves[i];
    vec2 d=(uv-w.xy)*scale*vec2(1.,1.5);
    float r=length(d);
    float x=r-w.z*.205;
    float a=w.w*exp(-abs(x)*30.)*max(0.,1.-w.z*.51);
    float n=a*sin(x*211.);
    delta+=d/(.01+r)*n*.035;
    shine+=n*.39;
  }
  vec2 crop=viewport/vec2(4.,3.);
  vec2 v=.5+(uv-.5)*crop/max(crop.x,crop.y);
  vec3 surface=texture2D(tex,v+delta).rgb;
  surface=swimColor(surface,bigFish,gold,bigPhase,q,scale,delta);
  surface=swimColor(surface,smallFish,koi,phase,q,scale,delta);
  gl_FragColor=vec4(surface+clamp(shine,-.28,.28),1.);
}`
function renderer(){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true})
  if(!gl)return flatRenderer()
  function program(v,f){
    const p=gl.createProgram()
    for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const sh=gl.createShader(type)
      gl.shaderSource(sh,source);gl.compileShader(sh)
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
      gl.attachShader(p,sh)
    }
    gl.bindAttribLocation(p,0,'point')
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
    const u={id:p}
    for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
      const name=gl.getActiveUniform(p,i).name
      u[name.split('[')[0]]=gl.getUniformLocation(p,name)
    }
    return u
  }
  const leaf=program(vertex,fragment),water=program(waterVert,waterFrag),maps={}
  const vertices=[0,0,1,0,0,1,1,0,1,1,0,1],n=32
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<12;k+=2){
    vertices.push((i+vertices[k])/n,(j+vertices[k+1])/n)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
  for(const [name,img] of Object.entries(textures)){
    if(!['koi','gold','water',...kinds,...kinds.map(k=>k+'Shade')].includes(name))continue
    const tex=maps[name]=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE)
  }
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(gl.TEXTURE_2D,maps.gold)
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D,maps.koi)
  gl.activeTexture(gl.TEXTURE0)
  gl.enable(gl.BLEND)
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  return (items,time,ripples,wet)=>{
    gl.viewport(0,0,canvas.width,canvas.height)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    if(wet){
      gl.useProgram(water.id)
      gl.bindTexture(gl.TEXTURE_2D,maps.water)
      gl.uniform2f(water.viewport,W,H)
      gl.uniform1f(water.t,reduced?-1:time%500)
      gl.uniform1i(water.koi,1)
      gl.uniform1i(water.gold,2)
      gl.uniform1f(water.phase,fish?.phase||0)
      gl.uniform1f(water.bigPhase,pond.gold?.phase||0)
      for(const [key,f] of [[water.smallFish,fish],[water.bigFish,pond.gold]]){
        if(f)gl.uniform4f(key,f.x,f.y,f.angle,f.size*U/Math.min(W,H))
        else gl.uniform4f(key,0,0,0,0)
      }
      const list=new Float32Array(24)
      ripples.forEach((r,i)=>list.set(r,i*4))
      gl.uniform4fv(water.waves,list)
      gl.drawArrays(gl.TRIANGLES,0,6)
    }
    gl.useProgram(leaf.id)
    gl.uniform2f(leaf.viewport,W,H)
    for(const p of items){
      gl.clear(gl.DEPTH_BUFFER_BIT)
      if(!p.shadow)gl.enable(gl.DEPTH_TEST)
      gl.uniform3f(leaf.angles,p.pitch,p.roll,p.turn)
      gl.uniform2f(leaf.center,p.x*W,p.y*H)
      gl.uniform1f(leaf.size,p.size*U)
      gl.uniform1f(leaf.phase,p.phase)
      gl.uniform1f(leaf.bend,p.bend)
      gl.uniform1f(leaf.sunlight,p.sun||0)
      gl.uniform1f(leaf.opacity,p.opacity)
      gl.uniform1i(leaf.shadow,p.shadow?1:0)
      gl.bindTexture(gl.TEXTURE_2D,maps[p.kind+(p.shadow?'Shade':'')])
      gl.drawArrays(gl.TRIANGLES,6,n*n*6)
      gl.disable(gl.DEPTH_TEST)
    }
  }
}
function flatRenderer(){
  const ctx=canvas.getContext('2d')
  return (items,time,ripples,wet)=>{
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H)
    if(wet&&fish)for(const f of [pond.gold,fish]){
      if(!f)continue
      const length=f.size*U
      ctx.save();ctx.translate(f.x*W,f.y*H);ctx.rotate(f.angle-PI)
      ctx.globalAlpha=.87
      ctx.drawImage(f===fish?textures.koi:textures.gold,-length/2,-length/4,length,length/2)
      ctx.restore()
    }
    if(wet)for(const [x,y,t,power] of ripples){
      ctx.strokeStyle='rgba(238,254,255,'+power*(1-t/2)*.55+')'
      ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x*W,y*H,t*U*.2,t*U*.14,0,0,PI*2);ctx.stroke()
    }
    for(const p of items){
      ctx.save();ctx.translate(p.x*W,p.y*H);ctx.rotate(p.turn)
      ctx.scale(Math.cos(p.roll),Math.cos(p.pitch))
      ctx.globalAlpha=p.opacity
      if(p.sun)ctx.filter='brightness('+(1+.42*p.sun)+')'
      const d=p.size*U
      ctx.drawImage(textures[p.kind+(p.shadow?'Shade':'')],-d/2,-d/2,d,d)
      ctx.restore()
    }
  }
}
