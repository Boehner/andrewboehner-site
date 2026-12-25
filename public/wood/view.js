'use strict';
const $ = (id) => document.getElementById(id);
const WIDTH=innerWidth<720?480:720, LIMIT=36,MAX=24,state={};
const pieces={"coffee":{"size":{"W":44,"H":17,"D":22},"sizeText":"44\" W × 22\" D × 17\" H","spec":{"kind":"coffee","name":"Coffee table"},"plyColor":"#d8c49a","parts":[{"x":0,"y":16.25,"z":0,"sx":44,"sy":0.75,"sz":22},{"x":1.5,"y":0,"z":1.5,"sx":2.25,"sy":16.25,"sz":2.25},{"x":40.25,"y":0,"z":1.5,"sx":2.25,"sy":16.25,"sz":2.25},{"x":1.5,"y":0,"z":18.25,"sx":2.25,"sy":16.25,"sz":2.25},{"x":40.25,"y":0,"z":18.25,"sx":2.25,"sy":16.25,"sz":2.25},{"x":3.75,"y":13.25,"z":1.5,"sx":36.5,"sy":3,"sz":0.75},{"x":3.75,"y":13.25,"z":19.75,"sx":36.5,"sy":3,"sz":0.75},{"x":1.5,"y":13.25,"z":3.75,"sx":0.75,"sy":3,"sz":14.5},{"x":41.75,"y":13.25,"z":3.75,"sx":0.75,"sy":3,"sz":14.5}]},"bookshelf":{"size":{"W":32,"H":72,"D":11},"sizeText":"32\" W × 11\" D × 72\" H","spec":{"kind":"bookshelf","name":"Bookshelf"},"plyColor":"#d8c49a","parts":[{"x":0,"y":0,"z":0,"sx":0.75,"sy":72,"sz":10.75},{"x":31.25,"y":0,"z":0,"sx":0.75,"sy":72,"sz":10.75},{"x":0.75,"y":71.25,"z":0,"sx":30.5,"sy":0.75,"sz":10.75},{"x":0.75,"y":0,"z":0,"sx":30.5,"sy":0.75,"sz":10.75},{"x":0.75,"y":14.25,"z":0,"sx":30.5,"sy":0.75,"sz":10.75},{"x":0.75,"y":28.5,"z":0,"sx":30.5,"sy":0.75,"sz":10.75},{"x":0.75,"y":42.75,"z":0,"sx":30.5,"sy":0.75,"sz":10.75},{"x":0.75,"y":57,"z":0,"sx":30.5,"sy":0.75,"sz":10.75},{"x":0,"y":0,"z":10.75,"sx":32,"sy":72,"sz":0.25,"sheet":true}]},"wallshelf":{"size":{"W":36,"H":6,"D":8},"sizeText":"36\" W × 8\" D × 6\" H","spec":{"kind":"wallshelf","name":"Wall shelf"},"plyColor":"#d8c49a","parts":[{"x":0,"y":5.25,"z":0,"sx":36,"sy":0.75,"sz":8},{"x":0,"y":0,"z":0,"sx":36,"sy":5.25,"sz":0.75},{"x":0.75,"y":0,"z":0.75,"sx":0.75,"sy":5.25,"sz":6.75},{"x":34.5,"y":0,"z":0.75,"sx":0.75,"sy":5.25,"sz":6.75}]},"bench":{"size":{"W":42,"H":18,"D":14},"sizeText":"42\" W × 14\" D × 18\" H","spec":{"kind":"bench","name":"Bench"},"plyColor":"#d8c49a","parts":[{"x":0,"y":16.75,"z":0,"sx":42,"sy":1.25,"sz":14},{"x":1.25,"y":0,"z":1.25,"sx":2.25,"sy":16.75,"sz":2.25},{"x":38.5,"y":0,"z":1.25,"sx":2.25,"sy":16.75,"sz":2.25},{"x":1.25,"y":0,"z":10.5,"sx":2.25,"sy":16.75,"sz":2.25},{"x":38.5,"y":0,"z":10.5,"sx":2.25,"sy":16.75,"sz":2.25},{"x":3.5,"y":13.25,"z":1.25,"sx":35,"sy":3.5,"sz":0.75},{"x":3.5,"y":13.25,"z":12,"sx":35,"sy":3.5,"sz":0.75},{"x":1.25,"y":13.25,"z":3.5,"sx":0.75,"sy":3.5,"sz":7},{"x":40,"y":13.25,"z":3.5,"sx":0.75,"sy":3.5,"sz":7}]}},woods=[{"id":"walnut","color":"#6e4a33","label":"Walnut"},{"id":"cherry","color":"#b8683f","label":"Cherry"},{"id":"oak","color":"#c8a06a","label":"Red oak"},{"id":"maple","color":"#e3c99c","label":"Maple"},{"id":"pine","color":"#d9b57a","label":"Pine"},{"id":"poplar","color":"#c9b98c","label":"Poplar"}];
const VS = `#version 300 es
void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); gl_Position=vec4(p*2.-1.,0.,1.); }`;

// Inches, Y up. One path per pixel per frame, averaged into a float texture.
const TRACE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define MAXB 24
uniform int N; uniform vec3 lo[MAXB]; uniform vec3 hi[MAXB]; uniform float sheet[MAXB];
uniform vec3 wood, ply, eye, aim, lc, lu, lv, ln;
uniform vec2 res; uniform int frame; uniform float floorY, wallZ, front, ls, lens;
uniform sampler2D prev;
out vec4 o;
const float PI=3.14159265;
const vec3 LE=vec3(13.,12.2,11.);
uint seed;
float rnd(){ seed=seed*747796405u+2891336453u; uint w=((seed>>((seed>>28u)+4u))^seed)*277803737u; w=(w>>22u)^w; return float(w>>8u)/16777216.; }
float h3(ivec3 p){ uint n=uint(p.x)*1597334677u^uint(p.y)*3812015801u^uint(p.z)*2798796415u; n=(n^(n>>15u))*2246822519u; n^=n>>13u; n*=3266489917u; n^=n>>16u; return float(n&0xffffffu)/16777215.; }
float noise(vec3 p){
  vec3 f=floor(p); ivec3 i=ivec3(f); f=p-f; f=f*f*(3.-2.*f);
  return mix(mix(mix(h3(i),h3(i+ivec3(1,0,0)),f.x),mix(h3(i+ivec3(0,1,0)),h3(i+ivec3(1,1,0)),f.x),f.y),
             mix(mix(h3(i+ivec3(0,0,1)),h3(i+ivec3(1,0,1)),f.x),mix(h3(i+ivec3(0,1,1)),h3(i+ivec3(1,1,1)),f.x),f.y),f.z);
}
// id: -1 sky, 0.. a board, 100 floor, 101 wall, 102 the light
float trace(vec3 ro, vec3 rd, out vec3 n, out int id){
  float best=1e9; id=-1; n=vec3(0.,1.,0.);
  vec3 sd=mix(vec3(-1.),vec3(1.),greaterThanEqual(rd,vec3(0.)));
  vec3 inv=sd/max(abs(rd),vec3(1e-7));
  for(int i=0;i<N;i++){
    vec3 a=(lo[i]-ro)*inv, b=(hi[i]-ro)*inv, t0=min(a,b), t1=max(a,b);
    float tn=max(t0.x,max(t0.y,t0.z)), tf=min(t1.x,min(t1.y,t1.z));
    if(tn>0. && tn<tf && tn<best){
      best=tn; id=i;
      n = tn==t0.x ? vec3(-sd.x,0.,0.) : tn==t0.y ? vec3(0.,-sd.y,0.) : vec3(0.,0.,-sd.z);
    }
  }
  float t=(floorY-ro.y)*inv.y; if(t>0. && t<best){ best=t; id=100; n=vec3(0.,1.,0.); }
  t=(wallZ-ro.z)*inv.z; if(t>0. && t<best){ best=t; id=101; n=vec3(0.,0.,front); }
  float dn=dot(rd,ln);
  if(dn<0.){ t=dot(lc-ro,ln)/dn; if(t>0. && t<best){ vec3 q=ro+rd*t-lc; if(abs(dot(q,lu))<ls*.5 && abs(dot(q,lv))<ls*.5){ best=t; id=102; n=ln; } } }
  return best;
}
// Growth rings of a virtual log cut lengthwise; wide panels are glued up from boards about 5.5 in wide.
vec3 grain(int i, vec3 p){
  vec3 s=hi[i]-lo[i], q=p-lo[i], g; float w;
  if(s.x>=s.y && s.x>=s.z){ g = s.y>s.z ? q.xyz : q.xzy; w=max(s.y,s.z); }
  else if(s.y>=s.z){ g = s.x>s.z ? q.yxz : q.yzx; w=max(s.x,s.z); }
  else { g = s.x>s.y ? q.zxy : q.zyx; w=max(s.x,s.y); }
  bool isPly=sheet[i]>.5; int board=0; float seam=1.;
  if(!isPly && w>8.){
    float n=ceil(w/5.5), bw=w/n, k=clamp(floor(g.y/bw),0.,n-1.);
    board=int(k); g.y-=k*bw; float e=min(g.y,bw-g.y);
    seam = (k==0. && g.y<bw*.5) || (k==n-1. && g.y>bw*.5) ? 1. : smoothstep(0.,.045,e);
  }
  float a=h3(ivec3(i,board,1)), b=h3(ivec3(i,board,2)), c=h3(ivec3(i,board,3));
  vec2 r2=vec2(g.y-2.7+(a-.5)*3.,g.z+1.5+b*5.);
  g.x+=c*90.;
  float r=length(r2)+noise(vec3(g.x*.06,r2*.25))*1.6+noise(vec3(g.x*.2,r2*.9))*.3;
  float ring=fract(r*2.6), band=smoothstep(0.,.75,ring)*(1.-smoothstep(.85,1.,ring));
  float fib=noise(vec3(g.x*.7,r2*28.));
  vec3 col=(isPly?ply:wood)*(.9+.2*a);
  col*=mix(vec3(1.14),vec3(.8,.7,.6),band*.75);
  return clamp(col*(.86+.28*fib)*mix(.5,1.,seam),0.,.95);
}
vec3 bevel(int i, vec3 p, vec3 n){
  vec3 h=(hi[i]-lo[i])*.5, d=p-(hi[i]+lo[i])*.5; float r=min(.1,min(h.x,min(h.y,h.z))*.5);
  vec3 q=max(abs(d)-(h-r),vec3(0.));
  return length(q)>1e-5 ? normalize(q*sign(d)) : n;
}
vec3 ball(){ float z=rnd()*2.-1., a=rnd()*2.*PI, r=sqrt(max(0.,1.-z*z)); return vec3(r*cos(a),r*sin(a),z); }
vec3 sky(vec3 d){ return mix(vec3(.62,.58,.53),vec3(.72,.82,.98),smoothstep(-.1,.7,d.y))*.55; }
void main(){
  ivec2 px=ivec2(gl_FragCoord.xy);
  seed=uint(px.x)*1973u+uint(px.y)*9277u*4099u+uint(frame)*26699u*65537u+1u; rnd(); rnd();
  vec2 uv=(gl_FragCoord.xy-.5+vec2(rnd(),rnd())-res*.5)/res.y*2.;
  vec3 f=normalize(aim-eye), rt=normalize(cross(f,vec3(0.,1.,0.))), up=cross(rt,f);
  vec3 rd=f+(rt*uv.x+up*uv.y)*.3057;
  float fd=length(aim-eye), la=rnd()*2.*PI, lr=sqrt(rnd())*lens;
  vec3 off=(rt*cos(la)+up*sin(la))*lr, ro=eye+off; rd=normalize(rd*fd-off);
  vec3 thr=vec3(1.), sum=vec3(0.); bool seeLight=true;
  for(int k=0;k<6;k++){
    vec3 ng; int id; float t=trace(ro,rd,ng,id);
    if(id<0){ sum+=thr*sky(rd); break; }
    if(id==102){ if(seeLight) sum+=thr*LE; break; }
    vec3 p=ro+rd*t, n=ng, alb; float f0=0., rough=1.;
    if(id==100){ alb=vec3(.36,.335,.30)*(.94+.12*noise(p*.35)); f0=.03; rough=.35; }
    else if(id==101) alb=vec3(.70,.67,.61);
    else { alb=grain(id,p); n=bevel(id,p,ng); f0=.04; rough=.24; }
    ro=p+ng*.003;
    float c=clamp(dot(-rd,n),0.,1.), F=f0>0. ? f0+(1.-f0)*pow(1.-c,5.)*(1.-rough) : 0.;
    if(rnd()<F){
      rd=normalize(reflect(rd,n)+ball()*rough*rough*rnd()*2.); seeLight=true;
      if(dot(rd,ng)<=0.) break;
      continue;
    }
    thr*=alb;
    vec3 lp=lc+(lu*(rnd()-.5)+lv*(rnd()-.5))*ls, w=lp-ro; float d2=dot(w,w); w/=sqrt(d2);
    float cs=dot(w,n), cl=-dot(w,ln);
    if(cs>0. && cl>0. && dot(w,ng)>0.){
      vec3 tn; int ti; trace(ro,w,tn,ti);
      if(ti==102) sum+=thr/PI*LE*cs*cl*ls*ls/d2;
    }
    rd=n+ball()*.999; rd=normalize(rd); seeLight=false;
    if(dot(rd,ng)<=0.) break;
  }
  if(any(isnan(sum))||any(isinf(sum))) sum=vec3(0.);
  sum=min(sum,vec3(14.));
  vec3 old=texelFetch(prev,px,0).rgb;
  o=vec4(frame==0?sum:mix(old,sum,1./float(frame+1)),1.);
}`;

const SHOW = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D prev; uniform vec2 res; out vec4 o;
void main(){
  vec3 c=texelFetch(prev,ivec2(gl_FragCoord.xy),0).rgb;
  vec2 v=gl_FragCoord.xy/res-.5; c*=1.-.45*dot(v,v);
  c*=.95; c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  o=vec4(pow(c,vec3(1./2.2)),1.);
}`;

const cv = $('c');
cv.width = WIDTH; cv.height = Math.round(WIDTH * 3 / 4);
let gl;


let traceP, showP, tex = [], fbo = [], uT = {}, uS = {}, model = null, frame = 0, running = false, ask = 0;
let az = 0.62, pitch = 0.3;

function program(fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error('Shader: ' + gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('Link: ' + gl.getProgramInfoLog(p));
  return p;
}
function targets(internal, type) {
  tex = []; fbo = [];
  for (let i = 0; i < 2; i++) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, cv.width, cv.height, 0, gl.RGBA, type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return false;
    tex.push(t); fbo.push(f);
  }
  return true;
}
function setup() {
  if (!gl) throw Error('This browser cannot draw the photo (it has no WebGL 2).');
  gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float');
  if (!targets(gl.RGBA32F, gl.FLOAT) && !targets(gl.RGBA16F, gl.HALF_FLOAT)) throw Error('This graphics chip cannot store the photo while it builds up.');
  traceP = program(TRACE); showP = program(SHOW);
  for (const n of ['N', 'lo', 'hi', 'sheet', 'wood', 'ply', 'eye', 'aim', 'lc', 'lu', 'lv', 'ln', 'res', 'frame', 'floorY', 'wallZ', 'front', 'ls', 'lens', 'prev']) uT[n] = gl.getUniformLocation(traceP, n);
  for (const n of ['prev', 'res']) uS[n] = gl.getUniformLocation(showP, n);
  gl.bindVertexArray(gl.createVertexArray());
  gl.viewport(0, 0, cv.width, cv.height);
}

const lin = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const sub = (a, b) => a.map((x, i) => x - b[i]);
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function setScene() {
  const { W, H, D } = model.size, kind = model.spec.kind, parts = model.parts.slice(0, MAX);
  const hung = kind === 'wallshelf', front = hung ? 1 : -1; // a bookshelf has its back panel on +Z
  const gap = hung ? 0.01 : kind === 'bookshelf' ? 1 : 20;
  const lo = [], hi = [];
  for (const p of parts) { lo.push(p.x - W / 2, p.y, p.z - D / 2); hi.push(p.x + p.sx - W / 2, p.y + p.sy, p.z + p.sz - D / 2); }
  const r = Math.hypot(W, H, D) / 2, aim = [0, H / 2, 0], ld = Math.max(50, 3 * r), dist = 3.7 * r;
  const floorY = hung ? -48 : -0.002;
  const eye = [front * Math.sin(az) * Math.cos(pitch) * dist, H / 2 + Math.sin(pitch) * dist, front * Math.cos(az) * Math.cos(pitch) * dist];
  const lc = [-front * 0.6 * ld, H / 2 + 0.6 * ld, front * 0.7 * ld];
  const ln = norm(sub(aim, lc)), lu = norm(cross(ln, [0, 1, 0])), lv = cross(lu, ln);
  gl.useProgram(traceP);
  gl.uniform1i(uT.N, parts.length);
  gl.uniform3fv(uT.lo, lo); gl.uniform3fv(uT.hi, hi); gl.uniform1fv(uT.sheet, parts.map((p) => (p.sheet ? 1 : 0)));
  gl.uniform3fv(uT.wood, lin(model.wood.color)); gl.uniform3fv(uT.ply, lin(model.plyColor));
  gl.uniform3fv(uT.eye, eye); gl.uniform3fv(uT.aim, aim);
  gl.uniform3fv(uT.lc, lc); gl.uniform3fv(uT.lu, lu); gl.uniform3fv(uT.lv, lv); gl.uniform3fv(uT.ln, ln);
  gl.uniform2f(uT.res, cv.width, cv.height);
  gl.uniform1f(uT.floorY, floorY); gl.uniform1f(uT.wallZ, -front * (D / 2 + gap)); gl.uniform1f(uT.front, front);
  gl.uniform1f(uT.ls, 0.6 * ld); gl.uniform1f(uT.lens, r * 0.012);
  gl.uniform1i(uT.prev, 0);
}
function restart() {
  if (!model) return;
  setScene(); frame = 0; state.samples = 0; state.done = false;
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function show() {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(showP);
  gl.bindTexture(gl.TEXTURE_2D, tex[(frame + 1) % 2]);
  gl.uniform1i(uS.prev, 0); gl.uniform2f(uS.res, cv.width, cv.height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function tick() {
  if(!live){running=false;return;}
  gl.useProgram(traceP);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo[frame % 2]);
  gl.bindTexture(gl.TEXTURE_2D, tex[(frame + 1) % 2]);
  gl.uniform1i(uT.frame, frame);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  frame++; state.samples = frame;
  show();
  if (frame >= LIMIT) { running = false; state.done = true; $('stat').textContent = 'Drag or use the arrows to rotate.'; return; }
  if (frame % 10 === 1) $('stat').textContent = 'Rendering ' + Math.floor(frame / LIMIT * 100) + '%';
  requestAnimationFrame(tick);
}

let kind='coffee', wood='walnut', live=false, initialized=false;
const piece=$('piece'), still=$('still'), params=new URLSearchParams(location.search);
for(const [id,m] of Object.entries(pieces)){
  piece.add(new Option(m.spec.name,id));
  if(params.get('piece')===id)kind=id;
}
piece.value=kind;
for(const w of woods){
  if(params.get('wood')===w.id)wood=w.id;
  const button=document.createElement('button'), dot=document.createElement('i');
  dot.className=w.id; button.append(dot,w.label);button.dataset.wood=w.id;
  button.onclick=()=>{wood=w.id;load()};
  $('woods').append(button);
}
function load(){
  model={...pieces[kind],wood:woods.find(w=>w.id===wood)};
  $('size').textContent=model.sizeText;
  still.src='/wood/'+kind+'-'+wood+'.webp';
  still.alt=model.wood.label+' '+model.spec.name;
  for(const btn of $('woods').children)btn.setAttribute('aria-pressed',String(btn.dataset.wood===wood));
  $('notice').textContent='';
  if(live)restart();
}
piece.onchange=()=>{kind=piece.value;load()};
function mode(on){
  live=on;cv.hidden=!on;still.hidden=on;
  $('left').hidden=$('right').hidden=!on;
  $('rotate').textContent=on?'Exit 3D':'Rotate in 3D';
  $('stat').textContent='';
  if(on)restart();
}
function fail(){ mode(false);$('rotate').disabled=true;$('stat').textContent='3D is unavailable here. You can still compare and save all 24 previews.'; }
$('rotate').onclick=()=>{
  try{
    if(!initialized){gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'low-power'});setup();initialized=true;}
    mode(!live);
  }catch{fail()}
};
for(const [id,delta] of [['left',-.22],['right',.22]])$(id).onclick=()=>{az=Math.min(1.25,Math.max(-1.25,az+delta));restart()};
$('copy').onclick=async()=>{
  const url=location.origin+'/wood/?piece='+kind+'&wood='+wood;
  try{await navigator.clipboard.writeText(url);$('notice').textContent='Link copied.'}
  catch{$('notice').textContent=url}
};
load();
let drag = null;
cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); drag = [e.clientX, e.clientY]; });
cv.addEventListener('pointermove', (e) => {
  if (!drag) return;
  az = Math.max(-1.25, Math.min(1.25, az - (e.clientX - drag[0]) * 0.006));
  pitch = Math.max(0.03, Math.min(1.35, pitch + (e.clientY - drag[1]) * 0.006));
  drag = [e.clientX, e.clientY]; restart();
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag = null; });
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail('The graphics card stopped the photo. Reload the page to try again.'); });
$('save').onclick = () => {
  if (!live) {const a=document.createElement('a');a.href=still.src;a.download=kind+'-'+wood+'.webp';a.click();return;}
  if (!frame) { $('notice').textContent='Wait for the first frame and tap Save again.';return; }
  show(); // draw again so the picture is still in the canvas when it is copied
  const filename=kind+'-'+wood+'.png';cv.toBlob((b) => {
    if (!b) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(b);
    a.download=filename;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, 'image/png');
};
