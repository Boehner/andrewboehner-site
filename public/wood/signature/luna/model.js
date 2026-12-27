'use strict';
// Across, up, and forward from the back edge, in inches.
function lunaLeaf(t){
 const a=Math.PI*102*Math.max(0,Math.min(t,100))/18000,s=Math.sin(a),c=Math.cos(a);
 return (x,r,g=0)=>[x,30+r*s-g*c,2+r*c+g*s]
}
function render(canvas,t,mode=0,yaw=.32){
 const w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),{cos,sin,PI}=Math;
 const lid=lunaLeaf(t),a=PI*102*Math.max(0,Math.min(t,100))/18000;
 const dark='#69462f',oak='#d9aa77',honey='#ecce9f',silk='#f7e4bf',deep='#936039',brass='#bd8949',gold='#f9da8f',velvet='#9e5264',rose='#d8959a',burg='#663444',cream='#fff7dd';
 const C=cos(yaw),S=sin(yaw),U=sin(.41),V=cos(.41);
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.lineJoin='round';c.lineCap='round';
 const grad=(x,y,u,v,...cl)=>{const g=c.createLinearGradient(x,y,u,v);cl.forEach((k,i)=>g.addColorStop(i/(cl.length-1),k));return g};
 const line=(pts,b=dark,l=.065)=>{c.beginPath();pts.forEach(p=>c.lineTo(...p));c.strokeStyle=b;c.lineWidth=l;c.stroke()};
 const poly=(pts,f,b=dark,l=.055)=>{c.beginPath();pts.forEach(p=>c.lineTo(...p));c.closePath();if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}};
 const rect=(x,y,u,v,f)=>{c.fillStyle=f;c.fillRect(x,y,u,v)};
 function circle(x,y,r,f,b,l=.045){
  c.beginPath();c.arc(x,y,r,0,PI*2);if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}
 }
 const metal=(x,y,r)=>grad(x-r,y-r,x+r,y+r,'#926023','#f3c97f','#fff3b8','#bf853c','#895525');
 if(mode){
  const k=Math.min(w/43,h/28);c.scale(k,k);c.translate(-10,8);
  const p=(r,g=0)=>{const [,y,z]=lid(0,r,g);return [z,30-y]};
  const track=Array.from({length:103},(_,i)=>[2+18*cos(i*PI/180),-18*sin(i*PI/180)]);
  c.setLineDash([.32,.34]);line(track,brass,.108);line([[2,0],[2,-18]],'#b5b1a3',.09);c.setLineDash([]);
  poly([[0,0],[1.75,0],[1.75,2.75],[20.25,2.75],[20.25,0],[22,0],[22,5.5],[0,5.5]],oak);
  rect(1.75,2.55,18.5,.2,velvet);
  for(let z of [2,11,20])rect(z-.09,1.25,.18,1.35,velvet);
  poly([p(0),p(18),p(18,.75),p(0,.75)],honey,dark,.089);
  line([p(1,.75),p(17,.75)],'#668491',.145);
  circle(...p(0),.36,brass,dark,.075);circle(...p(0),.13,cream);
  return
 }
 const rise=sin(Math.min(PI/2,a)),k=Math.min(w/62,h/(47+15*rise));
 c.scale(k,k);
 const screen=([x,y,z])=>[C*x-S*(z-11),V*(15+7.8*rise-y)+U*(S*x+C*(z-11))];
 const p=(x,y,z)=>screen([x,y,z]);
 const plane=(q,draw)=>{
  const o=q(0,0),x=q(1,0),y=q(0,1);
  c.save();c.transform(x[0]-o[0],x[1]-o[1],y[0]-o[0],y[1]-o[1],...o);draw();c.restore()
 };
 function wood(x,y,b,d,seed){
  rect(x,y,b,d,grad(x,y,x+b*.33,y+d,'#bf8d5e','#dfb47f','#eed0a2','#d0a070','#ecc797','#d4a879'));
  c.save();c.beginPath();c.rect(x,y,b,d);c.clip();
  for(let j=-4;j<d*6+4;j++){
   const a=y+j/6,r=.32*cos(j*.101+seed)+.1*sin(j*113.8);
   c.strokeStyle=j%3?'#7e4d272b':'#fff2cf6b';c.lineWidth=.025+.04*(1+sin(j*13.2))/2;
   c.beginPath();c.moveTo(x,a);c.bezierCurveTo(x+b*.42,a+r,x+b*.73,a-r,x+b,a+r*.35);c.stroke()
  }
  c.restore()
 }
 function leg(x,z){
  const L=(y,d,side,depth)=>p(x+side*d,y,z+depth*d);
  for(const [b,h,u,v] of [[0,2,.41,.45],[2,24.5,.45,1.08]]){
   const a=L(b,u,-1,1),B=L(b,u,1,1),C=L(h,v,1,1),D=L(h,v,-1,1),j=yaw>0?1:-1;
   poly([L(b,u,j,-1),L(b,u,j,1),L(h,v,j,1),L(h,v,j,-1)],b?deep:'#93612e');
   poly([a,B,C,D],b?grad(...a,...C,'#9f6d45','#c1935f','#e4b981','#a87147'):grad(...a,...B,'#936028',gold,cream,brass))
  }
 }
 for(const z of [2.25,19.75])for(const x of [-21.5,21.5])leg(x,z);
 const end=yaw>0?24:-24;
 poly([p(end,24.5,0),p(end,24.5,22),p(end,30,22),p(end,30,0)],'#b78254');
 poly([p(-24,24.5,22),p(24,24.5,22),p(24,30,22),p(-24,30,22)],oak);
 plane((x,y)=>p(x,y,22),()=>{
  wood(-24,24.5,48,5.5,0);
  line([[-24,29.25],[24,29.25]],dark,.08);
  line([[-24,24.8],[24,24.8]],brass,.12);
  for(const side of [-1,1]){
   const left=side<0?-23.8:12.45;
   rect(left,24.95,11.35,4.14,dark);
   for(let j=0;j<25;j++){
    const x=left+.07+j*.449;
    rect(x,25.03,.448,3.98,grad(x,0,x+.448,0,'#865735','#dbab75','#efd19a','#be8854','#915c36'))
   }
   circle(side*18,27.05,.67,metal(side*18,27.05,.67),dark,.07);
  }
  line([[-1.6,29.02],[1.6,29.02]],'#6c412c',.22);
 });
 const surface=(x,z)=>p(x,30,z),outside=[surface(-24,0),surface(24,0),surface(24,22),surface(-24,22)];
 poly(outside,oak);
 plane(surface,()=>{wood(-24,0,48,22,2)});
 poly(outside,null,dark,.081);
 const tray=(x,z)=>p(x,27.25,z);
 c.save();poly([surface(-12.25,1.75),surface(12.25,1.75),surface(12.25,20.25),surface(-12.25,20.25)],burg);c.clip();
 plane(tray,()=>{
  rect(-12.25,1.75,24.5,18.5,velvet);
  for(const x of [-12,-5.25,5.5]){
   const b=x===-5.25?10.5:6.5,sections=x===-5.25?2:3;
   for(let j=0;j<sections;j++){
    const y=2+18*j/sections,d=18/sections-.25;
    rect(x,y,b,d,grad(x,y,x+b*.35,y+d,burg,velvet,'#cd8792','#c47b85','#a15b6c'));
    if(x===-5.25&&j===0)for(let t=0;t<7;t++){
     const v=y+.22+t*1.18;
     rect(x+.18,v,b-.36,1.16,grad(x,v,x,v+1.16,burg,rose,'#dfa0a5',velvet,burg))
    }
    line([[x,y],[x+b,y],[x+b,y+d],[x,y+d],[x,y]],'#fbd0aa',.078)
   }
  }
 });
 c.restore();
 const L=(x,r,g=0)=>screen(lid(x,r,g));
 const outline=g=>[L(-12,0,g),L(12,0,g),L(12,18,g),L(-12,18,g)];
 const under=sin(a)*C*V-cos(a)*U>0;
 poly(outline(under?0:.75),deep);
 for(const x of [-12,12])poly([L(x,0),L(x,18),L(x,18,.75),L(x,0,.75)],x===end/2?'#a97547':deep);
 poly([L(-12,18),L(12,18),L(12,18,.75),L(-12,18,.75)],honey);
 const G=under?.75:0;
 poly(outline(G),oak);
 plane((x,r)=>L(x,r,G),()=>{
  wood(-12,0,24,18,3.5);
  if(under){
   circle(0,9,8,metal(0,9,8),dark,.07);
   circle(0,9,7.5,grad(-6,3,6,15,'#9daeb0','#d1dedc','#faf4df','#d4e1de','#9eb3b6'),dark,.074);
   c.save();c.clip();
   for(const [x,b] of [[-8,2.15],[-5.2,.52],[1.3,.86]])poly([[x,0],[x+b,0],[x+b+8.3,18],[x+8.3,18]],'#fffdf866',null);
   c.restore();
   for(const x of [-10,10])rect(x-.925,0,1.85,.41,brass)
  }else{
   c.beginPath();c.arc(0,9,3.5,-1.16,1.16,true);c.arc(1.76,9,3.226,1.685,4.598);c.closePath();c.fillStyle=metal(0,9,3.5);c.fill();
   for(const [x,r,s] of [[2.6,8,.67],[4.4,10,.34]]){
    poly([[x-s,r],[x-.17*s,r-.2*s],[x,r-1.5*s],[x+.17*s,r-.2*s],[x+s,r],[x+.17*s,r+.2*s],[x,r+1.5*s],[x-.17*s,r+.2*s]],gold,brass,.035)
   }
   c.strokeStyle='#aa7139';c.lineWidth=.07;c.strokeRect(-11.5,.5,23,17)
  }
 });
 poly(outline(G),null,dark,.075)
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
