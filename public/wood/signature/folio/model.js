'use strict';
// Coordinates are inches, x across the cabinet, y up, z toward the viewer.
function folioWing(side,t){
 const a=Math.max(0,Math.min(100,t))*Math.PI*165/18000,C=Math.cos(a),S=Math.sin(a);
 return (u,y,v)=>[side*(18-u*C+v*S),y,12.125+u*S+v*C];
}
function render(canvas,t,mode=0,yaw=.245){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,{sin,cos,PI,abs}=Math;
 const C=cos(yaw),S=sin(yaw),T=.215,R=cos(T),V=sin(T),scale=Math.min(w/81,h/57);
 const walnut='#925638',chest='#502a1e',warm='#b37648',rich='#683a23',dark='#341d15',petrol='#0d4146',teal='#1b6363',aqua='#2d7873',brass='#d4a55e',glow='#ffe29b';
 const W=17.875,D=3.875,wingTop=48,gold='#edc77f';
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.scale(scale,scale);
 c.lineJoin='round';c.lineCap='round';
 const screen=([x,y,z])=>[C*x-S*(z-9),R*(24-y)+V*(S*x+C*(z-9))];
 const fixed=(a,b,d)=>[a,b,d];
 function grad(x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
 }
 function poly(p,f,b=dark,l=.045){
  c.beginPath();p.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
  if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}
 }
 function circle(x,y,r,f,b,l=.065){
  c.beginPath();c.arc(x,y,r,0,PI*2);if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}
 }
 function stroke(p,b,l){
  c.beginPath();for(const pt of p)c.lineTo(...pt);c.strokeStyle=b;c.lineWidth=l;c.stroke()
 }
 if(mode){
  const s=Math.min(w/81,h/48);
  c.scale(s/scale,s/scale);c.translate(0,-15);
  c.setLineDash([.36,.44]);
  for(let side of [-1,1]){
   const pts=[];
   for(let i=0;i<=100;i++){const [x,,z]=folioWing(side,i)(W,0,D);pts.push([x,z])}
   stroke(pts,'#aa824e',.14);
  }
  c.setLineDash([]);
  poly([[-18,0],[18,0],[18,12],[-18,12]],rich);
  poly([[-17.25,.75],[17.25,.75],[17.25,12],[-17.25,12]],petrol);
  stroke([[-17,11.65],[17,11.65]],brass,.22);
  for(let side of [-1,1]){
   const M=folioWing(side,t);
   const plan=(x,y)=>{const [u,,v]=M(x,0,y);return [u,v]};
   poly([[0,0],[W,0],[W,D],[0,D]].map(p=>plan(...p)),grad(...plan(0,0),...plan(W,D),rich,warm,chest));
   poly([[.625,0],[W-.625,0],[W-.625,3.25],[.625,3.25]].map(p=>plan(...p)),teal);
   stroke([plan(.625,.25),plan(W-.625,.25)],brass,.21);
   circle(...plan(0,0),.59,brass,chest,.12);circle(...plan(0,0),.2,glow);
  }
  return
 }
 // Each local drawing is projected onto the plane of its part.
 function plane(M,x,y,z,axis,draw){
  const o=screen(M(x,y,z)),a=screen(axis===2?M(x,y,z+1):M(x+1,y,z)),b=screen(axis===1?M(x,y,z+1):M(x,y+1,z));
  c.save();c.transform(a[0]-o[0],a[1]-o[1],b[0]-o[0],b[1]-o[1],...o);draw();c.restore()
 }
 function wood(w,h,shadow=false,seed=0){
  c.fillStyle=shadow?grad(0,0,w,0,'#3b2115','#714029','#532b19'):grad(0,0,w,0,'#67351f','#995a36','#7e4427','#a4633c','#7c452a');
  c.fillRect(0,0,w,h);c.beginPath();c.rect(0,0,w,h);c.clip();
  for(let i=-5;i<w*7+6;i++){
   const p=i/7,a=.4*sin(i*.06+seed)+.13*cos(6*i+seed);
   c.strokeStyle=i%3?'#2e150d4a':'#ffdc9c4a';c.lineWidth=.026+.04*(1+cos(133*i))*.5;
   c.beginPath();c.moveTo(p,0);c.bezierCurveTo(p+a*1.8,h*.37,p-a*.8,h*.65,p+.26*sin(i*.22),h);c.stroke()
  }
 }
 function box(M,u,b,z,r,h,g,f=walnut,side=rich,roof=warm,edge=dark){
  const p=(x,y,v)=>screen(M(x,y,v)),facing=M(0,0,0);
  const depth=(q)=>S*(q[0]-facing[0])+C*(q[2]-facing[2]);
  const X=depth(M(1,0,0))>0?r:u,Z=depth(M(0,0,1))>0?g:z;
  poly([p(X,b,z),p(X,b,g),p(X,h,g),p(X,h,z)],side,edge);
  poly([p(u,b,Z),p(r,b,Z),p(r,h,Z),p(u,h,Z)],f,edge);
  poly([p(u,h,z),p(r,h,z),p(r,h,g),p(u,h,g)],roof,edge)
 }
 function portal(x,y,r,bottom,col,l){
  c.beginPath();c.moveTo(x-r,bottom);c.lineTo(x-r,y);c.arc(x,y,r,PI,0,true);c.lineTo(x+r,bottom);
  c.strokeStyle=col;c.lineWidth=l;c.stroke()
 }
 function metal(x,y,r){
  circle(x,y,r,grad(x-r,y-r,x+r,y+r,'#88521d','#e6b265','#fff1b9','#c38b3d','#795019'),'#492b19',.065)
 }
 // Stretcher frame, brass socks and feet.
 for(const z of [1,9]){
  for(const x of [-16.75,14.75]){
   box(fixed,x,0,z,x+2,2,z+2,brass,'#936331',glow);
   box(fixed,x,2,z,x+2,14,z+2,rich,chest)
  }
  box(fixed,-14.75,11.75,z+.25,14.75,14,z+1.75,rich,chest);
 }
 for(const x of [-16.5,15])box(fixed,x,11.75,3,x+1.5,14,9,walnut,chest);
 box(fixed,-18,14,0,18,48,.625,chest,chest);
 plane(fixed,-17.25,14,.625,0,()=>{
  c.fillStyle=grad(0,0,0,34,'#082526',petrol,'#0b4f52','#092f34');c.fillRect(0,0,34.5,34);
  const x=17.25,y=17.5;
  for(let j=0;j<=20;j++){
   const a=j*PI/20;
   stroke([[x+5*cos(a),y+5*sin(a)],[x+12.5*cos(a),y+12.5*sin(a)]],'#be934c',.059)
  }
  for(let r of [4.8,12.5,12.85]){
   c.beginPath();c.arc(x,y,r,0,PI);c.strokeStyle=brass;c.lineWidth=.082;c.stroke()
  }
  c.beginPath();c.arc(x,y,4.2,0,PI);c.fillStyle=grad(x-4,y,x+4,y+4,brass,glow,brass);c.fill()
 });
 const shelf=(x,y,X,d=.75)=>box(fixed,x,y,.635,X,y+d,11.95,walnut,rich,teal);
 const upright=x=>box(fixed,x,20,.65,x+.625,30.75,11.8,brass,petrol,aqua);
 box(fixed,-18,14,0,18,14.75,12);
 shelf(-17.25,14.75,17.25,.15);
 for(const x of [-17.125,.125]){
  box(fixed,x,15,.65,x+17,19.125,11.88,walnut,rich,warm);
  plane(fixed,x,15,11.89,0,()=>{
   c.save();c.translate(17,0);c.rotate(PI/2);wood(4.125,17,false,1);c.restore();metal(8.5,2.06,.65)
  });
 }
 shelf(-17.25,19.25,17.25);
 for(let y of [23.25,27])shelf(-17.25,y,-.3125,.5);
 for(const x of [-.3125,5.54,11.4])upright(x);
 shelf(-17.25,30.75,17.25);
 for(let side of [-1,1]){
  const x=side<0?-18:17.25;
  box(fixed,x,14.75,0,x+.75,47.25,12,rich,chest,walnut);
  if(side*S>0)plane(fixed,side*18,14,0,2,()=>wood(12,34,true,2))
 }
 box(fixed,-18,47.25,0,18,48,12);
 function wing(side){
  const M=folioWing(side,t),v=M(0,0,1),u=M(1,0,0);
  const towards=q=>(q[0]-side*18)*S+(q[2]-12.125)*C;
  const front=towards(v)>0,near=towards(u)>0;
  const end=x=>box(M,x,14,0,x+.625,wingTop,3.25,rich,chest,warm);
  function cover(){
   box(M,0,14,3.25,W,48,D,front?walnut:petrol,rich,warm);
   plane(M,0,14,front?D:3.25,0,()=>{
    if(front){
     wood(W,34,false,1);
     for(let r of [10.6,11.1,13.35,13.85])portal(18,17,r,2.2,gold,r===11.1?.118:.068);
     for(let j=0;j<3;j++)stroke([[2.2+j*.35,2.2],[2.2+j*.35,31.8]],brass,.057);
     stroke([[4.15,2.2],[18,2.2]],brass,.063);
     metal(18,15,3.25);
     circle(18,15,4.35,null,gold,.095);circle(18,15,4.65,null,gold,.05)
    }else{
     c.fillStyle=grad(0,0,W,0,'#092f32','#175758','#144747','#072e31');c.fillRect(0,0,W,34);
     for(let i=1;i<W;i+=.47)stroke([[i,0],[i,34]],'#17707572',.075)
    }
   })
  }
  if(!front)cover();
  end(near?0:W-.625);
  for(let i=0;i<3;i++){
   const y=14+i*11.125;
   box(M,.625,y,0,W-.625,y+.625,3.25,walnut,rich,teal);
   if(!front){
    box(M,.625,y+3.3,.125,W-.625,y+3.625,.45,brass,'#895624',glow);
    for(const x of [.75,W-1.05])box(M,x,y+.625,.125,x+.3,y+3.5,.425,brass,'#8b632c',glow)
   }
  }
  box(M,.625,47.375,0,W-.625,48,3.25,walnut,rich,warm);end(near?W-.625:0);
  if(front)cover();
  for(const y of [15.5,30.125,44.75])box(M,0,y,0,.22,y+1.75,.2,brass,brass,glow,null)
 }
 wing(S>0?-1:1);wing(S>0?1:-1)
}
;
'use strict';
(function(){
const $=s=>document.querySelector(s),canvas=$('canvas'),img=$('img'),play=$('#play'),angle=$('input');
const buttons=[...document.querySelectorAll('nav button')];
const labels=buttons.map(b=>b.dataset.caption);
const stills=[{src:img.src,alt:img.alt},{src:img.dataset.open,alt:img.dataset.alt}];
let view=0,frame=0,goal=100;
function show(p,moving=false){
 const res=moving?900:1440;
 if(canvas.width!==res){canvas.width=res;canvas.height=res*2/3}
 render(canvas,p,view-2);
 angle.value=Math.round(p);
 $('output').textContent=angle.value+'%';
 canvas.setAttribute('aria-label',buttons[view].textContent+' at '+angle.value+' percent open');
 play.textContent=moving?'Pause':goal===100?'Open':'Close'
}
function stop(){cancelAnimationFrame(frame);frame=0}
play.onclick=()=>{
 if(frame){stop();show(+angle.value);return}
 const initial=+angle.value,delta=goal-initial,start=performance.now();
 function tick(now){
  const f=Math.min(1,(now-start)/Math.max(450,Math.abs(delta)*34));
  if(f>=1){const end=goal;goal=100-goal;stop();show(end);return}
  show(initial+delta*(.5-.5*Math.cos(f*Math.PI)),true);frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
};
angle.oninput=()=>{stop();goal=+angle.value<50?100:0;show(+angle.value)};
buttons.forEach((button,i)=>button.onclick=()=>{
 const from=view;stop();view=i;
 buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 img.hidden=i>1;canvas.hidden=$('#controls').hidden=i<2;$('#caption').textContent=labels[i];
 if(i<2){img.src=stills[i].src;img.alt=stills[i].alt;return}
 if(from<2){goal=from?0:100;show(from?100:0);if(i===2&&!matchMedia('(prefers-reduced-motion: reduce)').matches)play.click()}
 else show(+angle.value)
});
$('nav').hidden=false;
})();
