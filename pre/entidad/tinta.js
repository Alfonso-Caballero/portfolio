const canvas=document.querySelector('canvas'), gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:false})
async function start(){
 if(!gl) throw Error('Esta prueba necesita WebGL.')
 function program(v,f){
  const p=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s)
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
   gl.attachShader(p,s)
  }
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}
  return {p,u,a:gl.getAttribLocation(p,'pos')}
 }
 const vert='attribute vec2 pos;varying vec2 uv;void main(){uv=pos*.5+.5;gl_Position=vec4(pos,0.,1.);}'
 const header='precision highp float;varying vec2 uv;uniform sampler2D ink;uniform vec2 aspect;uniform float t;'
 const flow=program(vert,header+`
 uniform vec2 tip,prev;uniform float dt,active;
 void main(){
  vec2 p=(uv-.5)*aspect,seg=tip-prev;
  float k=clamp(dot(p-prev,seg)/max(.000001,dot(seg,seg)),0.,1.);
  vec2 off=p-prev-k*seg;
  vec3 old=texture2D(ink,uv).rgb;
  vec2 vel=(old.gb-128./255.)*.86;
  vec2 drift=.033*vec2(sin(14.*p.y+1.4*t+2.*sin(7.*p.x)),cos(12.*p.x-.84*t+2.*p.y));
  vec3 adv=texture2D(ink,clamp(uv-dt*(vel+drift)/aspect,0.,1.)).rgb;
  float brush=exp(-dot(off,off)/.00021)*active;
  float density=adv.r*exp(-dt*.82);
  density+=(1.-density)*(1.-exp(-brush*dt*100.));
  vel=(adv.gb-128./255.)*.86*exp(-dt*1.6)+brush*clamp(seg/max(.001,dt),-.45,.45)*min(1.,dt*19.);
  gl_FragColor=vec4(max(0.,density-.001),clamp(vel/.86+128./255.,0.,1.),1.);
 }`)
 const display=program(vert,header+`
 void main(){vec2 p=(uv-.5)*aspect;
 float d=texture2D(ink,uv).r;
 vec3 bg=mix(vec3(.35,.36,.39),vec3(.85,.85,.84),exp(-dot(p-vec2(.12,.1),p-vec2(.12,.1))*.94));
 gl_FragColor=vec4(mix(bg,vec3(.024,.029,.041),1.-exp(-d*4.2)),1.);
 }`)
 const core=program(`precision highp float;attribute vec3 pos;uniform vec2 aspect,center;uniform float t;varying vec3 norm;
 vec3 body(vec3 n){
 float a=t*.88;float ridge=n.y+.35*sin(2.6*n.x+1.4*n.z-a);
 float r=.128+.030*sin(2.8*n.x+a)*cos(3.*n.y-.6*a)+.026*exp(-13.*ridge*ridge);
 return r*n*vec3(1.15,.88,1.);
 }
 void main(){vec3 n=normalize(pos),x=normalize(cross(n,abs(n.y)<.8?vec3(0,1,0):vec3(1,0,0))),y=cross(n,x);
 vec3 p=body(n);norm=normalize(cross(body(normalize(n+.003*x))-p,body(normalize(n+.003*y))-p));
 gl_Position=vec4((center+p.xy/(1.-.6*p.z))*2./aspect,-p.z,1.);
 }`,`precision mediump float;varying vec3 norm;uniform sampler2D cap;
 void main(){gl_FragColor=vec4(texture2D(cap,normalize(norm).xy*.496+.5).rgb,1.);}`)
 function buffer(data){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return b}
 const quad=buffer([-1,-1,3,-1,-1,3]),verts=[]
 function sphere(i,j){const a=i*Math.PI/48,b=j*Math.PI/48;return [Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)]}
 for(let j=0;j<48;j++)for(let i=0;i<96;i++)verts.push(...sphere(i,j),...sphere(i+1,j),...sphere(i,j+1),...sphere(i+1,j),...sphere(i+1,j+1),...sphere(i,j+1))
 const mesh=buffer(verts)
 function bind(s,b,n){gl.useProgram(s.p);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(s.a);gl.vertexAttribPointer(s.a,n,gl.FLOAT,false,0,0)}
 function texture(){const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);for(const [p,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,p,v);return x}
 const img=new Image();img.src='./ink-studio.webp';await img.decode()
 const cap=texture();gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)
 let w,h,ax,ay,sw,sh,targets=[],read=0
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return
  const ratio=Math.min(devicePixelRatio,2,Math.sqrt(2400000/(w*h)));canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
  ax=w/Math.min(w,h);ay=h/Math.min(w,h)
  const scale=420/Math.max(w,h);sw=Math.max(2,Math.round(w*scale));sh=Math.max(2,Math.round(h*scale))
  targets.forEach(({tex,fb})=>{gl.deleteTexture(tex);gl.deleteFramebuffer(fb)})
  targets=Array.from({length:2},()=>{const tex=texture();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,sw,sh,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
   const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No se pudo preparar la tinta.')
   gl.clearColor(0,128/255,128/255,1);gl.clear(gl.COLOR_BUFFER_BIT);return {tex,fb}})
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
 resize();new ResizeObserver(resize).observe(canvas)
 let hand=false,mx=0,my=0,px=0,py=0,last=0,t=0,wasHand=false
 function move(e){const r=canvas.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5)*ax;my=(.5-(e.clientY-r.top)/r.height)*ay;hand=true}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);move(e)};canvas.onpointermove=move
 for(const name of ['pointerup','pointerleave','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>hand=false)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 function frame(now){
  const dt=Math.min(.04,(now-last)*.001||.016);last=now;t+=dt*(reduce.matches?.23:1)
  const beat=t%5.8,u=Math.min(1,Math.max(0,(beat-.65)/1.2)),a=u*6.28+.28*Math.sin(t*.57)
  const cx=.036*Math.sin(.82*t),cy=.032*Math.cos(.65*t)
  const reach=Math.sin(Math.PI*u),x=hand?mx:cx+reach*(.32*Math.cos(a)+.045*Math.sin(2*a)),y=hand?my:cy+reach*(.24*Math.sin(a)+.042*Math.cos(3*a))
  if(wasHand!==hand){px=x;py=y}wasHand=hand
  bind(flow,quad,2);gl.bindFramebuffer(gl.FRAMEBUFFER,targets[1-read].fb);gl.viewport(0,0,sw,sh);gl.bindTexture(gl.TEXTURE_2D,targets[read].tex)
  gl.uniform2f(flow.u.aspect,ax,ay);gl.uniform2f(flow.u.tip,x,y);gl.uniform2f(flow.u.prev,px,py);gl.uniform1f(flow.u.dt,dt);gl.uniform1f(flow.u.t,t);gl.uniform1f(flow.u.active,hand||u>0&&u<1?1:0);gl.drawArrays(gl.TRIANGLES,0,3)
  read=1-read;px=x;py=y
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);bind(display,quad,2);gl.bindTexture(gl.TEXTURE_2D,targets[read].tex);gl.uniform2f(display.u.aspect,ax,ay);gl.drawArrays(gl.TRIANGLES,0,3)
  bind(core,mesh,3);gl.uniform2f(core.u.aspect,ax,ay);gl.uniform2f(core.u.center,cx,cy);gl.uniform1f(core.u.t,t);gl.bindTexture(gl.TEXTURE_2D,cap);gl.enable(gl.CULL_FACE);gl.drawArrays(gl.TRIANGLES,0,verts.length/3);gl.disable(gl.CULL_FACE)
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
start().catch(e=>{console.error(e);document.querySelector('output').textContent='No se pudo abrir la prueba de tinta.'})
