'use strict';
function prismPose(t) {
  return [0,1,2].map(i=>{
    const u=Math.max(0,Math.min(1,(t-i*20)/60));
    return {z:36-16*i,angle:(i===1?-1:1)*Math.PI*(1-u*u*(3-2*u)),
      tone:['#c06046','#d99d39','#719881'][i]};
  });
}
function render(canvas,t,mode=0,yaw=.29){
 const w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),{sin,cos,PI}=Math;
 const tiers=prismPose(t),pitch=.215,k=sin(pitch),m=cos(pitch),scale=Math.min(h/61,w/32);
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.save();
 c.translate(w/2,h/2);c.lineCap='round';c.lineJoin='round';
 function poly(pts,fill,edge,l=.05){
  c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke()}
 }
 function grad(a,b,pal){
  const g=c.createLinearGradient(...a,...b);pal.forEach((v,i)=>g.addColorStop(i/(pal.length-1),v));return g;
 }
 function text(s,x,y,size){
  c.font='600 '+size+'px Arial,sans-serif';c.textAlign='center';c.fillStyle='#30473c';c.fillText(s,x,y);
 }
 if(mode){
   c.scale(w/100,w/100);
   text('PLAN   /   THREE LEVELS',0,-24,2.4);
   tiers.forEach(({angle,tone},i)=>{
     c.save();c.translate(32*(i-1),0);c.strokeStyle='#ad9270';c.lineWidth=.23;
     c.beginPath();c.setLineDash([.65,.65]);c.arc(0,0,Math.hypot(9,9),0,2*PI);c.stroke();c.setLineDash([]);
     c.save();c.rotate(-angle);c.fillStyle='#67402b';c.fillRect(-9,-9,18,18);
     c.fillStyle=tone;c.fillRect(-8.25,-8.25,16.5,17.25);
     c.fillStyle='#fff5e1';c.beginPath();c.arc(0,0,.65,0,2*PI);c.fill();
     c.strokeStyle='#fff5e1';c.lineWidth=.35;c.beginPath();c.moveTo(0,0);c.lineTo(0,9);c.stroke();
     poly([[-1,8],[0,10.5],[1,8]],'#30473c');
     c.restore();text(['Top','Middle','Bottom'][i],0,18,2.25);text(Math.round(180-Math.abs(angle)*180/PI)+'°',0,22,2.75);
     c.restore();
   });
   text('FRONT',0,29,1.9);c.restore();return;
 }
 c.scale(scale,scale);c.translate(0,25.5*m);
 const dark='#381f16';
 function drum(r,base,height,colors){
   c.fillStyle=grad([-r,0],[r,0],colors);
   c.beginPath();c.ellipse(0,-base*m,r,r*k,0,0,PI);
   c.ellipse(0,-(base+height)*m,r,r*k,0,PI,0,true);c.closePath();c.fill();
   c.beginPath();c.ellipse(0,-(base+height)*m,r,r*k,0,0,2*PI);c.fill();
 }
 const black=['#1c1613','#49342a','#31211b','#160e0a'];
 const gold=['#75471d','#e2ab56','#ffebaf','#a46927','#e6b76a','#804e24'];
 c.save();c.scale(1,k);
 const sh=c.createRadialGradient(1,0,1,1,0,13);sh.addColorStop(0,'#24150dab');sh.addColorStop(1,'#321d1000');
 c.fillStyle=sh;c.fillRect(-13,-13,27,26);c.restore();
 drum(8,0,3,black);
 for(const {z,angle,tone} of tiers.slice().reverse()){
   drum(5,z-1,1,black);drum(5,z-.7,.4,gold);
   const a=yaw+angle,ca=cos(a),sa=sin(a);
   const p=(x,y,b)=>[x*ca+y*sa,(x*sa-y*ca)*k-(z+b)*m];
   function wood(path,pal,top=false){
    const [o,X,,Y]=path;
    const u=top?Y:X,v=top?X:Y;
    poly(path,grad(o,u,pal),dark);
    c.save();c.clip();c.transform((u[0]-o[0])/18,(u[1]-o[1])/18,(v[0]-o[0])/18,(v[1]-o[1])/18,...o);
    for(let i=0;i<106;i++){
     const q=i*.172,ph=i*.2+z;
     c.strokeStyle=i%3?'#32140949':'#f4bb815a';c.lineWidth=.035+.02*sin(i*1.18);
     c.beginPath();c.moveTo(q,0);c.bezierCurveTo(q+.22*sin(ph),5,q+.28*cos(ph),12,q+.06*sin(2*ph),18);c.stroke()
    }
    c.restore();
   }
   const rect=(x1,x2,y,b,B)=>[p(x1,y,b),p(x2,y,b),p(x2,y,B),p(x1,y,B)];
   const deck=(r,b)=>[p(-r,-r,b),p(r,-r,b),p(r,r,b),p(-r,r,b)];
   const side=sa>0?9:-9;
   wood([p(side,-9,0),p(side,9,0),p(side,9,15),p(side,-9,15)],['#452417','#683b26','#512d1e','#3d2116']);
   const face=ca>0?-9:9;
   wood(rect(-9,9,face,0,15),['#542e1c','#76402a','#613420','#834b30','#59341f']);
   if(ca>.00001){
     c.save();const r=8.25,b=.75,B=14.25;
     const opening=rect(-r,r,-9,b,B);poly(opening,tone);c.clip();
     function inside(path,colors){poly(path,tone);poly(path,grad(path[0],path[1],colors))}
     inside(rect(-r,r,r,b,B),['#230f0940','#180b0124','#230f095c']);
     const x=sa>0?-r:r;
     inside([p(x,-9,b),p(x,r,b),p(x,r,B),p(x,-9,B)],['#21110421','#1a0c0377']);
     inside([p(-r,-9,b),p(-r,r,b),p(r,r,b),p(r,-9,b)],['#fff8c53d','#2a150941']);
     poly(opening,grad(opening[3],opening[0],['#2314077d','#20100711','#20100700','#20100700']),dark,.09);
     c.restore()
   }
   wood(deck(9,15),['#975838','#814628','#a76842','#794127'],true);
 }
 c.restore();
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
