'use strict';
function covePose(t){
 const smooth=n=>{n=Math.min(1,Math.max(0,n));return n*n*(3-2*n)};
 const y=-22*smooth(t/60),x=13+12*smooth((t-60)/40);
 return [{x:0,y:0,w:64,d:20,h:32,r:8},{x:-x,y,w:24,d:16,h:22,r:6},{x,y,w:24,d:16,h:22,r:6}];
}
function render(canvas,t,mode=0,yaw=.235){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,parts=covePose(t);
 const {PI,cos,sin,max,min,abs}=Math,k=sin(.345),m=cos(.345),ca=cos(yaw),sa=sin(yaw);
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.save();c.lineJoin='round';c.lineCap='round';
 c.translate(w/2,h/2);
 function grad(a,b,colors){
  const g=c.createLinearGradient(...a,...b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function shape(pts,fill,edge,sw=.045,closed=true){
  c.beginPath();for(const xy of pts)c.lineTo(...xy);
  if(closed)c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=sw;c.stroke()}
 }
 if(mode){
  const sc=min(w/95,h/62);c.scale(sc,sc);
  function label(s,x,y,size,color='#2c423a'){c.font='600 '+size+'px Arial,sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(s,x,y)}
  function box(o,f){
   const a=o.x-o.w/2,b=-o.y-o.d/2-10;
   if(f){c.fillStyle=f;c.fillRect(a,b,o.w,o.d)}
   c.strokeStyle=f?'#493427':'#95714d';c.lineWidth=.22;c.strokeRect(a,b,o.w,o.d)
  }
  label('PLAN   /   FRONT AT BOTTOM',0,-25,2.45);
  box(parts[0],'#dddace');
  for(const x of [-32,30]){c.fillStyle='#262524';c.fillRect(x,-20,2,20)}
  c.setLineDash([.62,.58]);
  for(const end of [0,100])for(const o of covePose(end).slice(1))box(o,null);
  c.setLineDash([]);
  for(const side of [-1,1]){
   const x=13*side;
   shape([[x,-10],[x,12],[25*side,12]],null,'#41594d',.38,false);
   shape([[x-1,1],[x+1,1],[x,3]],'#41594d');
   shape([[23*side,11],[23*side,13],[25*side,12]],'#41594d');
  }
  for(const o of parts.slice(1)){
   box(o,'#b8763e');const X=o.x,Y=-o.y-10;
   c.strokeStyle='#f9cf82';c.lineWidth=.4;c.strokeRect(X-11.5,Y-7.5,23,15);
   label(o.x<0?'L':'R',X,Y+1,3.1,'#fff9e8')
  }
  label('1    Forward 22 in                 2    Outward 12 in each',0,26,2.4);c.restore();return
 }
 const kScale=min(w/90,h/58);
 c.scale(kScale,kScale);c.translate(11*sa,16*m-10*k*ca);
 function point(x,y,z){return [x*ca+y*sa,(x*sa-y*ca)*k-z*m]}
 function shade(o){
  const O=point(o.x,o.y,0);
  c.save();c.transform(ca,sa*k,sa,-ca*k,...O);
  for(const side of [-1,1]){
   c.save();c.translate((o.w/2-1)*side,0);c.scale(.34,1);
   const g=c.createRadialGradient(0,0,1,0,0,o.d*.85);g.addColorStop(0,'#2d180e70');g.addColorStop(1,'#2d180e00');
   c.fillStyle=g;c.fillRect(-o.d,-o.d,2*o.d,2*o.d);c.restore()
  }
  c.restore()
 }
 for(const o of parts)shade(o);
 function arch(o,id){
  const {x,y,w,d,h,r}=o,W=w/2,dx=W-r,z=h-r,side=id>0;
  const p=(x0,b,dep=0)=>point(x+x0,y-d/2+dep,b);
  function rim(inset){
   const a=r-inset,out=[[-W+inset,0]];
   for(const sign of [-1,1])for(let i=0;i<=24;i++){
    const angle=(sign===-1?24-i:i)*PI/48;
    out.push([sign*(dx+a*sin(angle)),z+a*cos(angle)])
   }
   out.push([W-inset,0]);return out;
  }
  function tone(z){return side?'hsl(28,52%,'+z+'%)':'hsl(21,11%,'+z+'%)'}
  const edge=side?'#613414':'#14100d';
  const gold=grad(p(-W,0),p(W,h),['#b27a34','#ffdc8c','#ad6d2c','#ffe5a0','#b68135']);
  function stroke(points,col,l){shape(points,null,col,l,false)}
  function surf(a,b,fill,grain){
   const A=p(...a),B=p(...b),C=p(...b,d),D=p(...a,d);
   shape([A,B,C,D],fill,typeof fill==='string'?fill:null,.09);
   if(!grain)return;
   c.save();c.clip();
   c.transform((B[0]-A[0])/grain,(B[1]-A[1])/grain,(D[0]-A[0])/d,(D[1]-A[1])/d,...A);
   for(let i=0;i<72;i++){
    const j=(i+.5)*d/72,u=sin(i*1.5+id)*.35;
    c.beginPath();c.moveTo(0,j);c.bezierCurveTo(grain*.32,j+u,grain*.6,j-u,grain,j+.06);
    c.lineWidth=.067+.032*cos(i);c.strokeStyle=i%3?'#28140732':'#ffddb126';c.stroke()
   }
   if(side)for(let i=0;i<17;i++){
    const a0=(sin(i*13.13+id*3)+1)*grain/2,b0=(cos(i*1.435+id)+1)*d/2;
    for(let j=0;j<7;j++){
     const r0=.21+j*.26,pts=[];
     for(let l=0;l<30;l++){
      const a=l*PI/15,f=(1+.17*sin(3*a+i)+.14*sin(5*a+j*.14))*r0;
      pts.push([a0+cos(a)*f*1.24,b0+sin(a)*f*.73])
     }
     shape(pts,j===0?'#632f1750':null,j%3?'#5c2c1539':'#ffda993a',.085)
    }
   }
   c.restore()
  }
  const outer=rim(0),inner=rim(2);
  for(const [a,flip] of [[inner,true],[outer,false]])for(let i=1;i<a.length;i++){
   const A=a[i-1],B=a[i],u=B[0]-A[0],v=B[1]-A[1],len=Math.hypot(u,v);
   if((k*u-m*sa*v>0)===flip)continue;
   const lum=side?(flip?27:34+17*u/len):(flip?11:13+11*u/len);
   surf(A,B,len>5?grad(p(...A),p(...A,d),[tone(lum+5),tone(lum+1),tone(lum-4),tone(lum+2)]):tone(lum),len>5?len:0)
  }
  const front=outer.map(a=>p(...a)).concat(inner.slice().reverse().map(a=>p(...a)));
  shape(front,grad(p(-W,0),p(W,h),side?['#8a4a23','#d09552','#a35e2f','#c18647','#8c4924']:['#1b1715','#392d27','#241d19','#453732','#191613']),edge,.09);
  stroke(rim(1).map(a=>p(...a)),gold,.16);
  for(const sign of [-1,1]){
   const x0=(W-1)*sign;
   shape([p(x0-1,.58),p(x0+1,.58),p(x0+1,.94),p(x0-1,.94)],gold);
   const q=sign===1?W:2-W;
   if(sa>0)shape([p(q,.58),p(q,.58,d),p(q,.94,d),p(q,.94)],gold)
  }
 }
 for(const [i,o] of parts.entries())arch(o,i);
 c.restore()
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
