'use strict';
const $ = (id) => document.getElementById(id);
const WIDTH=innerWidth<720?480:720, LIMIT=36,MAX=48,MAXA=14,state={};

/* catalog:start
   Every piece is a list of plain boards in inches: x across, y up, z front to back, back of the piece at the
   largest z. This block never touches the page, so test/wood.test.cjs runs it by itself. Keep it that way. */
const woods=[{"id":"walnut","color":"#6e4a33","label":"Walnut"},{"id":"cherry","color":"#b8683f","label":"Cherry"},{"id":"oak","color":"#c8a06a","label":"Red oak"},{"id":"maple","color":"#e3c99c","label":"Maple"},{"id":"pine","color":"#d9b57a","label":"Pine"},{"id":"poplar","color":"#c9b98c","label":"Poplar"}];
const PLY='#d8c49a'; // plywood parts are drawn in this colour, whatever the wood
// Each board carries what a cut list needs: its name, and the tenon it has on each end beyond the size drawn.
const P=(name,x,y,z,sx,sy,sz,more)=>({name,x,y,z,sx,sy,sz,...more});
const T={tenon:.75}, S={tenon:.5}, SHEET={sheet:true};
// n equal pieces of one size, evenly spaced inside a run that starts at `from`
const spaced=(n,size,from,room)=>Array.from({length:n},(_,i)=>from+(room-n*size)/(n+1)*(i+1)+size*i);

// A top on four legs joined by aprons. The coffee table and bench are this, unchanged.
function table(v,top){
  const {w,d,h,t,leg,apron,ov}=v, legH=h-t, ay=legH-apron, long=w-2*ov-2*leg, short=d-2*ov-2*leg;
  const parts=[P(top||'Top',0,legH,0,w,t,d)];
  for(const z of [ov,d-ov-leg])for(const x of [ov,w-ov-leg])parts.push(P('Leg',x,0,z,leg,legH,leg));
  parts.push(P('Long apron',ov+leg,ay,ov,long,apron,.75,T),P('Long apron',ov+leg,ay,d-ov-.75,long,apron,.75,T),
    P('Short apron',ov,ay,ov+leg,.75,apron,short,T),P('Short apron',w-ov-.75,ay,ov+leg,.75,apron,short,T));
  return parts;
}
// The same table with a lower shelf resting on two long rails.
function shelfTable(v){
  const parts=table(v), {w,d,leg,ov,shelf}=v, c=ov+(leg-.75)/2, long=w-2*ov-2*leg;
  parts.push(P('Shelf rail',ov+leg,shelf-1.5,c,long,1.5,.75,T),P('Shelf rail',ov+leg,shelf-1.5,d-c-.75,long,1.5,.75,T),
    P('Shelf',ov+leg,shelf,c,long,.75,d-2*c));
  return parts;
}
function bookshelf({w,d,h,t,shelves}){
  const inner=w-2*t, sd=d-.25, gap=(h-2*t-shelves*t)/(shelves+1);
  const parts=[P('Side',0,0,0,t,h,sd),P('Side',w-t,0,0,t,h,sd),P('Top',t,h-t,0,inner,t,sd),P('Bottom',t,0,0,inner,t,sd)];
  for(let i=1;i<=shelves;i++)parts.push(P('Shelf',t,t+i*gap+(i-1)*t,0,inner,t,sd));
  parts.push(P('Back panel',0,0,sd,w,h,.25,SHEET));
  return parts;
}
// Hangs on the wall, so its back is at z = 0.
function wallShelf({w,d,h,t}){
  const drop=h-t;
  return [P('Shelf',0,drop,0,w,t,d),P('Back rail',0,0,0,w,drop,.75),P('Bracket',.75,0,.75,.75,drop,d-1.25),P('Bracket',w-1.5,0,.75,.75,drop,d-1.25)];
}
// The boards of the extended pieces are not in this file. The entitlement server sends them to a browser
// once it has confirmed the payment with Stripe, so reading this file does not reveal them.

// Lengths the way a tape reads them, to the nearest 1/16".
function inch(x){
  const n=Math.round(x*16), whole=Math.floor(n/16); let num=n%16, den=16;
  if(!num)return whole+'"';
  while(num%2===0){num/=2;den/=2}
  return (whole?whole+' ':'')+num+'/'+den+'"';
}

// [id, name, boards, where it stands]. 'wall' hangs on the wall and 'back' stands against it; the rest stand clear.
// A piece with no boards here belongs to the extended view.
const catalog=[
  ['Tables',[
    ['coffee','Coffee table',()=>table({w:44,d:22,h:17,t:.75,leg:2.25,apron:3,ov:1.5})],
    ['sidetable','Side table',()=>shelfTable({w:22,d:22,h:24,t:.75,leg:1.75,apron:3,ov:1.25,shelf:6})],
    ['console','Console table'],['table','Dining table'],['desk','Desk']]],
  ['Seating',[
    ['bench','Bench',()=>table({w:42,d:14,h:18,t:1.25,leg:2.25,apron:3.5,ov:1.25},'Seat')],
    ['slatbench','Slat-back bench'],
    ['stool','Stool',()=>table({w:13,d:13,h:24,t:1,leg:1.75,apron:2.5,ov:.75},'Seat')],
    ['chair','Dining chair'],['armchair','Mission armchair']]],
  ['Shelves and storage',[
    ['bookshelf','Bookshelf',()=>bookshelf({w:32,d:11,h:72,t:.75,shelves:4}),'back'],
    ['wallshelf','Wall shelf',()=>wallShelf({w:36,d:8,h:6,t:.75}),'wall'],
    ['cubby','Cube shelf'],['media','Media console'],['chest','Blanket chest']]],
  ['Bedroom',[['bed','Bed frame'],['nightstand','Nightstand']]],
  ['Workshop',[['workbench','Workbench']]],
  ['Bow collection',[['bowchair','Bow lounge chair'],['bowsettee','Bow settee'],['bowottoman','Bow ottoman'],['bowtable','Bow side table']]],
];
const pieces={}, extended=[];
for(const [group,list] of catalog)for(const [id,name,make,place] of list){
  if(!make){extended.push(id);continue}
  const parts=make(); let W=0,H=0,D=0;
  for(const p of parts){W=Math.max(W,p.x+p.sx);H=Math.max(H,p.y+p.sy);D=Math.max(D,p.z+p.sz)}
  pieces[id]={group,place:place||'floor',size:{W,H,D},sizeText:inch(W)+' W × '+inch(D)+' D × '+inch(H)+' H',spec:{kind:id,name},plyColor:PLY,parts};
}
/* catalog:end */
const VS = `#version 300 es
void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); gl_Position=vec4(p*2.-1.,0.,1.); }`;

// Inches, Y up. One path per pixel per frame, averaged into a float texture.
const TRACE = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
#define MAXB 48
#define MAXA 14
uniform int N; uniform vec3 lo[MAXB]; uniform vec3 hi[MAXB]; uniform float sheet[MAXB];
uniform int NA; uniform vec4 ac[MAXA]; uniform vec4 ax[MAXA]; uniform float am[MAXA];
uniform vec3 wood, ply, padc, eye, aim, lc, lu, lv, ln, blo, bhi;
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
// A curved part is a slice of a ring lying across the piece: ac = (centre y, centre z, inner radius, outer radius),
// ax = (x from, x to, angle from, angle to). An angle of 0 points to +z and a quarter turn points up.
const float TAU=6.2831853;
float turn(vec2 q, vec4 e){ float a=atan(q.x,q.y); return e.z+mod(a-e.z,TAU); }
// The same angle for a point known to be on the part: measured from the middle, so the two ends cannot swap.
float along(vec2 q, vec4 e){ float m=(e.z+e.w)*.5; return clamp(m+mod(atan(q.x,q.y)-m+TAU*.5,TAU)-TAU*.5,e.z,e.w); }
float curve(int i, vec3 ro, vec3 rd, out vec3 n){
  vec4 c=ac[i], e=ax[i]; float best=1e9; n=vec3(0.,1.,0.);
  vec2 o=ro.yz-c.xy, d=rd.yz; float A=dot(d,d), B=dot(o,d);
  if(A>1e-8) for(int k=0;k<2;k++){ // the outer face from outside, the inner face from the hollow
    float R=k==0?c.w:c.z, h=B*B-A*(dot(o,o)-R*R);
    if(h>0.){
      float t=(k==0?-B-sqrt(h):-B+sqrt(h))/A, x=ro.x+rd.x*t; vec2 q=o+d*t;
      if(t>0. && t<best && x>e.x && x<e.y && turn(q,e)<=e.w){ best=t; n=vec3(0.,q/R)*(k==0?1.:-1.); }
    }
  }
  for(int k=0;k<2;k++){ // the two flat ends
    float a=k==0?e.z:e.w; vec2 u=vec2(sin(a),cos(a)), m=vec2(u.y,-u.x); float dm=dot(d,m);
    if(abs(dm)>1e-8){
      float t=-dot(o,m)/dm, r=dot(o+d*t,u), x=ro.x+rd.x*t;
      if(t>0. && t<best && r>c.z && r<c.w && x>e.x && x<e.y){ best=t; n=vec3(0.,m)*(k==0?-1.:1.); }
    }
  }
  if(abs(rd.x)>1e-8) for(int k=0;k<2;k++){ // the two sides
    float t=((k==0?e.x:e.y)-ro.x)/rd.x; vec2 q=o+d*t; float r=length(q);
    if(t>0. && t<best && r>c.z && r<c.w && turn(q,e)<=e.w){ best=t; n=vec3(k==0?-1.:1.,0.,0.); }
  }
  return best;
}
// id: -1 sky, 0.. a board, 50.. a curved part, 100 floor, 101 wall, 102 the light
float trace(vec3 ro, vec3 rd, out vec3 n, out int id){
  float best=1e9; id=-1; n=vec3(0.,1.,0.);
  vec3 sd=mix(vec3(-1.),vec3(1.),greaterThanEqual(rd,vec3(0.)));
  vec3 inv=sd/max(abs(rd),vec3(1e-7));
  // Most rays miss the furniture altogether, so try the box around the whole piece before trying every board.
  vec3 ba=(blo-ro)*inv, bb=(bhi-ro)*inv, b0=min(ba,bb), b1=max(ba,bb);
  float bf=min(b1.x,min(b1.y,b1.z));
  if(bf>0. && max(b0.x,max(b0.y,b0.z))<bf){ for(int i=0;i<N;i++){
    vec3 a=(lo[i]-ro)*inv, b=(hi[i]-ro)*inv, t0=min(a,b), t1=max(a,b);
    float tn=max(t0.x,max(t0.y,t0.z)), tf=min(t1.x,min(t1.y,t1.z));
    if(tn>0. && tn<tf && tn<best){
      best=tn; id=i;
      n = tn==t0.x ? vec3(-sd.x,0.,0.) : tn==t0.y ? vec3(0.,-sd.y,0.) : vec3(0.,0.,-sd.z);
    }
  }
    for(int i=0;i<NA;i++){ vec3 cn; float ct=curve(i,ro,rd,cn); if(ct<best){ best=ct; id=50+i; n=cn; } }
  }
  float t=(floorY-ro.y)*inv.y; if(t>0. && t<best){ best=t; id=100; n=vec3(0.,1.,0.); }
  t=(wallZ-ro.z)*inv.z; if(t>0. && t<best){ best=t; id=101; n=vec3(0.,0.,front); }
  float dn=dot(rd,ln);
  if(dn<0.){ t=dot(lc-ro,ln)/dn; if(t>0. && t<best){ vec3 q=ro+rd*t-lc; if(abs(dot(q,lu))<ls*.5 && abs(dot(q,lv))<ls*.5){ best=t; id=102; n=ln; } } }
  return best;
}
// Growth rings of a virtual log cut lengthwise; wide panels are glued up from boards about 5.5 in wide.
// g = (along the grain, across the wider face, through the thickness), w = the wider face
vec3 timber(int i, vec3 g, float w, bool isPly){
  int board=0; float seam=1.;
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
vec3 grain(int i, vec3 p){
  vec3 s=hi[i]-lo[i], q=p-lo[i], g; float w;
  if(s.x>=s.y && s.x>=s.z){ g = s.y>s.z ? q.xyz : q.xzy; w=max(s.y,s.z); }
  else if(s.y>=s.z){ g = s.x>s.z ? q.yxz : q.yzx; w=max(s.x,s.z); }
  else { g = s.x>s.y ? q.zxy : q.zyx; w=max(s.x,s.y); }
  return timber(i,g,w,sheet[i]>.5);
}
// The grain of a bent lamination follows the curve.
vec3 curveGrain(int j, vec3 p){
  vec4 c=ac[j], e=ax[j]; vec2 q=p.yz-c.xy;
  return timber(60+j, vec3((along(q,e)-e.z)*(c.z+c.w)*.5, p.x-e.x, length(q)-c.z), e.y-e.x, false);
}
vec3 cloth(vec3 p){ return clamp(padc*(.8+.2*noise(p*7.)+.14*noise(p*38.)),0.,.95); }
// Rounds the edges in the shading only: r is the widest round, and puff swells a pad toward the middle of each face.
vec3 bevel(int i, vec3 p, vec3 n, float rmax, float puff){
  vec3 h=(hi[i]-lo[i])*.5, d=p-(hi[i]+lo[i])*.5; float r=min(rmax,min(h.x,min(h.y,h.z))*.5);
  vec3 q=max(abs(d)-(h-r),vec3(0.));
  vec3 m=length(q)>1e-5 ? normalize(q*sign(d)) : n;
  return puff>0. ? normalize(m+puff*(d/h)*(1.-abs(n))) : m;
}
// The same for a curved part, worked out along its own directions: across, outward, and round the curve.
vec3 curveBevel(int j, vec3 p, vec3 n, float rmax, float puff){
  vec4 c=ac[j], e=ax[j]; vec2 q=p.yz-c.xy; float rr=length(q), mid=(c.z+c.w)*.5;
  vec2 ur=q/rr, ut=vec2(ur.y,-ur.x);
  vec3 h=vec3((e.y-e.x)*.5,(c.w-c.z)*.5,(e.w-e.z)*.5*mid), d=vec3(p.x-(e.x+e.y)*.5, rr-mid, (along(q,e)-(e.z+e.w)*.5)*mid);
  float r=min(rmax,min(h.x,min(h.y,h.z))*.5);
  vec3 k=max(abs(d)-(h-r),vec3(0.)), ln=vec3(n.x,dot(n.yz,ur),dot(n.yz,ut));
  vec3 m=length(k)>1e-5 ? normalize(k*sign(d)) : ln;
  if(puff>0.) m=normalize(m+puff*(d/h)*(1.-abs(ln)));
  return vec3(m.x, ur*m.y+ut*m.z);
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
    else if(id<50){
      if(sheet[id]>1.5){ alb=cloth(p); n=bevel(id,p,ng,.9,.5); }
      else { alb=grain(id,p); n=bevel(id,p,ng,.1,0.); f0=.04; rough=.24; }
    }
    else if(am[id-50]>.5){ alb=cloth(p); n=curveBevel(id-50,p,ng,.9,.5); }
    else { alb=curveGrain(id-50,p); n=curveBevel(id-50,p,ng,.1,0.); f0=.04; rough=.5; } // a curve catches the light at every angle, so it is finished a little flatter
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
  for (const n of ['N', 'lo', 'hi', 'sheet', 'NA', 'ac', 'ax', 'am', 'wood', 'ply', 'padc', 'eye', 'aim', 'lc', 'lu', 'lv', 'ln', 'blo', 'bhi', 'res', 'frame', 'floorY', 'wallZ', 'front', 'ls', 'lens', 'prev']) uT[n] = gl.getUniformLocation(traceP, n);
  for (const n of ['prev', 'res']) uS[n] = gl.getUniformLocation(showP, n);
  gl.bindVertexArray(gl.createVertexArray());
  gl.viewport(0, 0, cv.width, cv.height);
}

const lin = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
const sub = (a, b) => a.map((x, i) => x - b[i]);
const norm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function setScene() {
  const { W, H, D } = model.size, parts = model.parts.slice(0, MAX), arcs = (model.arcs || []).slice(0, MAXA), RAD = Math.PI / 180;
  const hung = model.place === 'wall', front = hung ? 1 : -1; // anything on the floor has its back on +Z
  const gap = hung ? 0.01 : model.place === 'back' ? 1 : 20;
  const lo = [], hi = [];
  for (const p of parts) { lo.push(p.x - W / 2, p.y, p.z - D / 2); hi.push(p.x + p.sx - W / 2, p.y + p.sy, p.z + p.sz - D / 2); }
  const r = Math.hypot(W, H, D) / 2, aim = [0, H / 2, 0], ld = Math.max(50, 3 * r), dist = 3.7 * r;
  const floorY = hung ? -48 : -0.002;
  const eye = [front * Math.sin(az) * Math.cos(pitch) * dist, H / 2 + Math.sin(pitch) * dist, front * Math.cos(az) * Math.cos(pitch) * dist];
  const lc = [-front * 0.6 * ld, H / 2 + 0.6 * ld, front * 0.7 * ld];
  const ln = norm(sub(aim, lc)), lu = norm(cross(ln, [0, 1, 0])), lv = cross(lu, ln);
  gl.useProgram(traceP);
  gl.uniform1i(uT.N, parts.length);
  if (parts.length) { gl.uniform3fv(uT.lo, lo); gl.uniform3fv(uT.hi, hi); gl.uniform1fv(uT.sheet, parts.map((p) => (p.pad ? 2 : p.sheet ? 1 : 0))); }
  gl.uniform1i(uT.NA, arcs.length);
  if (arcs.length) {
    gl.uniform4fv(uT.ac, arcs.flatMap((a) => [a.cy, a.cz - D / 2, a.ri, a.ro]));
    gl.uniform4fv(uT.ax, arcs.flatMap((a) => [a.x - W / 2, a.x + a.sx - W / 2, a.a0 * RAD, a.a1 * RAD]));
    gl.uniform1fv(uT.am, arcs.map((a) => (a.pad ? 1 : 0)));
  }
  gl.uniform3fv(uT.padc, lin(model.pad ? model.pad.color : '#d8cdb8'));
  gl.uniform3f(uT.blo, -W / 2 - 0.01, -0.01, -D / 2 - 0.01); gl.uniform3f(uT.bhi, W / 2 + 0.01, H + 0.01, D / 2 + 0.01);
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

let kind='coffee', wood='walnut', pad='', live=false, initialized=false, noGL=false;
let owned=false, offer=null, cuts={}, pads=[], shot=0, fresh=false;
const piece=$('piece'), still=$('still'), params=new URLSearchParams(location.search), blobs=new Map(), mem={}, names={};
for(const [,list] of catalog)for(const [id,name] of list)names[id]=name;
let wanted=names[params.get('piece')]?params.get('piece'):'';
if(woods.some(w=>w.id===params.get('wood')))wood=params.get('wood');

/* The extended view. This page cannot tell who has paid, and nothing in this file unlocks anything: the boards
   and pictures of the extended pieces live on the entitlement server named in the wood-api tag of the page.
   That server asks Stripe about a checkout, and only then signs a token and sends the catalog. With no server
   named, the page is the free view and never mentions the extended one. */
// What this browser remembers about a purchase. Storage can be switched off, so every read and write may fail.
const keep={
  get(k){try{return localStorage.getItem('wood.'+k)||mem[k]||''}catch{return mem[k]||''}},
  set(k,v){mem[k]=v;try{if(v)localStorage.setItem('wood.'+k,v);else localStorage.removeItem('wood.'+k)}catch{}}
};
const CODE=/cs_(?:test|live)_[A-Za-z0-9]{8,200}/;
// Stripe sends a buyer back with ?paid=<checkout id>. Arriving with one proves nothing; the server checks it.
// It leaves the address bar at once so it cannot end up in a copied or shared link.
if(params.has('paid')){
  const given=params.get('paid'), hit=CODE.exec(given);
  if(hit&&hit[0]===given){keep.set('session',given);keep.set('token','')}
  const back=keep.get('back').split('.'); keep.set('back',''); // what they were looking at when they left to pay
  if(names[back[0]]&&!wanted)wanted=back[0];
  if(woods.some(w=>w.id===back[1]))wood=back[1];
  params.delete('paid');
  const rest=params.toString();
  history.replaceState(null,'',location.pathname+(rest?'?'+rest:''));
}
const api=(()=>{
  try{
    const u=new URL(document.querySelector('meta[name="wood-api"]').content), local=u.hostname==='127.0.0.1'||u.hostname==='localhost';
    return u.protocol==='https:'||(u.protocol==='http:'&&local)?u.origin:'';
  }catch{return ''}
})();
const call=(path,options)=>fetch(api+'/api/wood/'+path,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',...options});
const bearer=()=>({headers:{Authorization:'Bearer '+keep.get('token')}});
const SAY={
  not_paid:'Stripe has not confirmed a payment for that code, so nothing was unlocked.',
  refunded:'That payment was refunded, so the extended view is locked.',
  wrong_product:'That code is for something else, not the Wood extended view.',
  wrong_amount:'That code is for something else, not the Wood extended view.',
  wrong_mode:'That code is for something else, not the Wood extended view.',
  unknown:'That code was not found.',
  bad_code:'That does not look like an unlock code.',
  busy:'Too many tries. Wait a minute and try again.',
  later:'The payment could not be checked right now. Your code is saved on this device. Reload the page to try again.'
};
// Asks the server to check the saved code with Stripe. Only a token signed by the server opens anything.
async function claim(){
  const session=keep.get('session');
  if(!session)return false;
  try{
    const r=await call('claim',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({session})});
    const j=await r.json().catch(()=>({}));
    if(r.ok&&typeof j.token==='string'){keep.set('token',j.token);fresh=true;return true}
    const final=r.status===400||r.status===402||r.status===404; // Stripe's answer will not change, so forget the code
    if(final)keep.set('session','');
    $('paystat').textContent=SAY[r.status===429?'busy':!final?'later':SAY[j.error]?j.error:'not_paid'];
  }catch{$('paystat').textContent=SAY.later}
  return false;
}
async function unlock(){
  if(!api||(!keep.get('token')&&!keep.get('session')))return;
  try{
    if(!keep.get('token')&&!(await claim()))return;
    let r=await call('catalog',bearer());
    if(r.status===401){ // the token ran out or was withdrawn: have the payment checked again
      keep.set('token','');
      if(!(await claim()))return;
      r=await call('catalog',bearer());
    }
    if(!r.ok)throw Error('catalog');
    adopt(await r.json());
  }catch{$('paystat').textContent='The extended view could not be loaded right now. Reload the page to try again.'}
}
// Takes the extended pieces the server sent. Everything is checked before it is drawn or written into the page.
function adopt(j){
  const num=(v)=>typeof v==='number'&&Number.isFinite(v), text=(v)=>typeof v==='string'&&v.length<240, color=(v)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
  for(const id of extended){
    const m=j&&j.pieces&&j.pieces[id];
    if(!m||!m.size||!Array.isArray(m.parts))continue;
    const arcs=Array.isArray(m.arcs)?m.arcs:[];
    if(!text(m.sizeText)||![m.size.W,m.size.H,m.size.D].every(num)||m.parts.length>MAX||arcs.length>MAXA)continue;
    if(!m.parts.every(p=>[p.x,p.y,p.z,p.sx,p.sy,p.sz].every(num))||!arcs.every(a=>[a.x,a.sx,a.cy,a.cz,a.ri,a.ro,a.a0,a.a1].every(num)))continue;
    pieces[id]={place:['back','wall'].includes(m.place)?m.place:'floor',size:m.size,sizeText:m.sizeText,spec:{kind:id,name:names[id]},
      plyColor:color(m.plyColor)?m.plyColor:PLY,parts:m.parts,arcs,padded:arcs.some(a=>a.pad),ships:text(m.ships)?m.ships:'',note:text(m.note)?m.note:''};
  }
  cuts=j&&typeof j.cut==='object'&&j.cut||{};
  pads=Array.isArray(j&&j.pads)?j.pads.filter(p=>p&&/^[a-z]+$/.test(p.id)&&color(p.color)&&text(p.label)):[];
  owned=extended.some(id=>pieces[id]);
  pad=pads.length?pads[0].id:'';
  $('pads').textContent='';
  for(const p of pads){
    const button=document.createElement('button'), dot=document.createElement('i');
    dot.style.background=p.color; button.append(dot,p.label); button.dataset.pad=p.id;
    button.onclick=()=>{
      pad=p.id;
      if(!live&&pad!==pads[0].id){ // the pictures show the first pad color; the others are drawn in 3D
        if(!noGL)$('rotate').click();
        if(!live){pad=pads[0].id;load();$('notice').textContent='Pad colors show in the 3D view, which is unavailable here.';return}
      }
      load();
    };
    $('pads').append(button);
  }
}
// A picture of an extended piece comes from the server, with the token, and is shown from memory.
async function picture(name){
  if(blobs.has(name))return blobs.get(name);
  const r=await call('still/'+name+'.webp',bearer());
  if(!r.ok)throw Error('picture');
  const url=URL.createObjectURL(await r.blob());
  blobs.set(name,url);
  return url;
}
function sheet(){
  const c=owned&&pieces[kind]&&cuts[kind], ok=!!c&&Array.isArray(c.rows);
  $('cut').hidden=!ok;
  if(!ok)return;
  $('cutrows').textContent='';
  for(const row of [...c.rows,...(Array.isArray(c.pads)?c.pads:[])]){
    const tr=document.createElement('tr');
    for(const v of [row[0],row[1],row[2]]){const td=document.createElement('td');td.textContent=String(v).slice(0,200);tr.append(td)}
    $('cutrows').append(tr);
  }
  $('cutname').textContent=names[kind];
  $('cutsum').textContent=Number(c.boardFeet)+' board feet of solid wood'+(Number(c.sheetSqft)?' and '+Number(c.sheetSqft)+' square feet of plywood':'')+'. Lengths include the tenons.';
  $('ships').textContent=[pieces[kind].ships,pieces[kind].note].filter(Boolean).join(' ');
}
function menu(){
  piece.textContent='';
  for(const [group,list] of catalog){
    const set=document.createElement('optgroup'); set.label=group;
    for(const [id,name] of list)if(pieces[id]||offer)set.append(new Option(pieces[id]?name:name+' (extended view)',id));
    if(set.children.length)piece.append(set);
  }
  if(wanted&&(pieces[wanted]||offer))kind=wanted;
  if(!pieces[kind]&&!offer)kind='coffee';
  piece.value=kind;
}
for(const w of woods){
  const button=document.createElement('button'), dot=document.createElement('i');
  dot.className=w.id; button.append(dot,w.label);button.dataset.wood=w.id;
  button.onclick=()=>{wood=w.id;load()};
  $('woods').append(button);
}
function load(){
  const m=pieces[kind], seq=++shot; // no boards: an extended piece this visitor has not unlocked
  for(const btn of $('woods').children){btn.setAttribute('aria-pressed',String(btn.dataset.wood===(m?wood:'walnut')));btn.disabled=!m&&btn.dataset.wood!=='walnut'}
  for(const btn of $('pads').children)btn.setAttribute('aria-pressed',String(btn.dataset.pad===pad));
  $('padtag').hidden=$('pads').hidden=!(m&&m.padded&&pads.length);
  $('rotate').disabled=!m||noGL;
  $('extend').hidden=!offer||owned;
  $('owned').hidden=!owned;
  $('notice').textContent='';
  sheet();
  if(!m){
    model=null;
    if(live)mode(false);
    $('size').textContent='Part of the extended view';
    still.src='/wood/'+kind+'-walnut.webp';
    still.alt='Walnut '+names[kind];
    return;
  }
  model={...m,wood:woods.find(w=>w.id===wood),pad:pads.find(p=>p.id===pad)};
  $('size').textContent=model.sizeText;
  still.alt=model.wood.label+' '+model.spec.name;
  if(!extended.includes(kind)||wood==='walnut')still.src='/wood/'+kind+'-'+wood+'.webp';
  else picture(kind+'-'+wood).then(url=>{if(seq===shot)still.src=url},()=>{if(seq===shot)$('notice').textContent='That picture could not be loaded. The 3D view still works.'});
  if(live)restart();
}
piece.onchange=()=>{kind=piece.value;wanted='';load()};
function mode(on){
  live=on;cv.hidden=!on;still.hidden=on;
  $('left').hidden=$('right').hidden=!on;
  $('rotate').textContent=on?'Exit 3D':'Rotate in 3D';
  $('stat').textContent='';
  if(!on&&pads.length&&pad!==pads[0].id){pad=pads[0].id;for(const btn of $('pads').children)btn.setAttribute('aria-pressed',String(btn.dataset.pad===pad))}
  if(on)restart();
}
function fail(){ noGL=true;mode(false);$('rotate').disabled=true;$('stat').textContent='3D is unavailable here. You can still compare and save all '+Object.keys(pieces).length*woods.length+' previews.'; }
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
$('redeem').onclick=async()=>{
  const hit=CODE.exec($('code').value);
  if(!hit){$('paystat').textContent=SAY.bad_code;return}
  keep.set('session',hit[0]);keep.set('token','');
  $('paystat').textContent='Checking with Stripe…';
  await unlock();
  if(owned){$('paystat').textContent='Payment confirmed. The extended view is open on this device.';$('code').value=''}
  menu();load();
};
$('copycode').onclick=async()=>{
  const code=keep.get('session');
  try{await navigator.clipboard.writeText(code);$('ownstat').textContent='Unlock code copied. Keep it private: it opens the extended view on another device.'}
  catch{$('ownstat').textContent=code}
};
// The offer comes from the server, so the Buy button only exists while the server that unlocks is answering.
async function start(){
  if(!api)return;
  if(keep.get('session')&&!keep.get('token'))$('paystat').textContent='Checking your payment with Stripe…';
  try{
    const r=await call('offer'), j=r.ok?await r.json():{}, u=new URL(j.checkoutUrl);
    const stripe=u.protocol==='https:'&&u.hostname==='buy.stripe.com', standIn=u.origin===api&&u.protocol==='http:'; // the stand-in is local testing only
    if(j.enabled===true&&(stripe||standIn)&&Number.isInteger(j.priceCents)&&j.priceCents>0){
      offer=j;
      $('buy').href=u.href;
      $('buy').textContent='Get the extended view for $'+(j.priceCents%100?(j.priceCents/100).toFixed(2):j.priceCents/100);
      $('buy').hidden=false;
      $('buy').onclick=()=>keep.set('back',kind+'.'+wood);
      $('testmode').hidden=j.test!==true;
      // The page ships saying the extended view is unavailable. The sales words and the unlock box turn on only here.
      $('pitch').textContent='16 more pieces, including the Bow collection: curved wood with thick pads. Every piece in all six woods, a cut list with board feet for all 22 pieces, and four pad colors. One payment, no account.';
      $('codelabel').textContent='Already paid? Paste your unlock code';
      $('payhow').textContent='Stripe takes the payment. When you come back, this page has the payment checked before anything opens.';
      $('code').disabled=$('redeem').disabled=false;
    }
  }catch{}
  await unlock();
  if(owned&&fresh)$('paystat').textContent='Payment confirmed. The extended view is open on this device.';
  menu();load();
}
menu();
load();
start();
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
  if (!live) {const a=document.createElement('a');a.href=still.src;a.download=kind+'-'+(pieces[kind]?wood:'walnut')+'.webp';a.click();return;}
  if (!frame) { $('notice').textContent='Wait for the first frame and tap Save again.';return; }
  show(); // draw again so the picture is still in the canvas when it is copied
  const filename=kind+'-'+wood+'.png';cv.toBlob((b) => {
    if (!b) return;
    const a = document.createElement('a'); a.href = URL.createObjectURL(b);
    a.download=filename;
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, 'image/png');
};
