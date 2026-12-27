function geometry(){
 const {PI,cos,sin,hypot,asin}=Math,rad=PI/180;
 const R=13,g=.0625,f=.375,rf=R-f,b=30*rad-asin((g+f)/rf),a=10.25*cos(25*rad),d=10.25*sin(25*rad);
 const points=[];
 function arc(x,y,r,A,B,n){for(let i=0;i<=n;i++){let t=A+(B-A)*i/n;points.push([x+r*cos(t),y+r*sin(t)])}}
 arc(rf*cos(b),-rf*sin(b),f,-120*rad,-b,12);
 arc(0,0,R,-b,b,60);
 arc(rf*cos(b),rf*sin(b),f,b,120*rad,12);
 arc(2*(g+.0625),0,.0625,120*rad,240*rad,20);
 function rotate([x,y],t){return [x*cos(t)-y*sin(t),x*sin(t)+y*cos(t)]}
 function transform([x,y],j,deg){let [u,v]=rotate([x-a,y-d],deg*rad);return rotate([u+a,v+d],j*PI/3)}
 function petal(j,deg){return points.map(q=>transform(q,j,deg))}
 function span(deg){let q=petal(0,deg),min=1e9,max=0;
 for(let i=0;i<q.length;i++){let [x,y]=q[i],[X,Y]=q[(i+1)%q.length],u=X-x,v=Y-y,f=Math.min(1,Math.max(0,-(x*u+y*v)/(u*u+v*v)||0));min=Math.min(min,hypot(x+u*f,y+v*f));max=Math.max(max,hypot(x,y))}
 return [min*2,max*2]}
 return {petal,span,transform,points,a,d,b,rotate,rad}
}

'use strict';
const G=geometry();
function render(canvas,deg,mode=0,yaw=-.21){
 const {cos,sin,PI}=Math,tau=PI*2,w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),top=mode!==0;
 const pitch=top?PI/2:.605,k=sin(pitch),m=cos(pitch);
 const scale=h/(mode===2?28:top?40:40),cy=top?0:12.85;
 if(top)yaw=0;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
 c.translate(w/2,h/2+cy*m*scale);c.scale(scale,scale);
 c.lineJoin='round';c.lineCap='round';
 function lin(x1,y1,x2,y2,colors){let grad=c.createLinearGradient(x1,y1,x2,y2);colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad}
 const gold=lin(-12,-7,12,1,['#875426','#edc276','#ffe6a1','#ae7430','#ffde90','#ae7539']);
 function disk(r,z,fill,edge=null,width=.05){
  c.beginPath();c.ellipse(0,-z*m,r,r*k,0,0,tau);
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
 }
 function drum(r,b,t,fill){
  c.beginPath();c.ellipse(0,-b*m,r,r*k,0,0,PI);
  c.ellipse(0,-t*m,r,r*k,0,PI,0,true);c.closePath();c.fillStyle=fill;c.fill()
 }
 const walnut=lin(-10,0,10,0,['#412214','#975735','#744025','#492815','#311e10']);
 if(!top){
  drum(10,0,2.25,walnut);drum(10,.6,.8,gold);
  drum(11.75,2.25,21.125,lin(-11.75,0,11.75,0,['#16332c','#39594d','#244b40','#14382f','#0c211f']));
  for(let i=0;i<60;i++){
   const a=i*PI/60,b=a+PI/60,x=-11.75*cos(a),X=-11.75*cos(b);
   c.save();c.translate(x,11.75*k*sin(a));c.transform(1,11.75*k*(sin(b)-sin(a))/(X-x),0,1,0,0);
   c.fillStyle=lin(0,0,X-x,0,['#031b18c9','#a8bd9d44','#4a71642b','#0e1d1b88','#00100faa']);
   c.fillRect(0,-21.1*m,X-x,18.8*m);c.restore()
  }
  drum(11.75,2.25,2.48,'#153429');drum(11.75,20.74,21.125,'#122e29')
 }
 disk(11.75,21.125,'#1a3830','#102b26',.08);
 disk(9,21.125,null,gold,.12);
 c.save();disk(8.75,21.125,'#815021');c.clip();
 disk(8.75,16.125,lin(-5,-19,6,-8,['#9b5b2d','#d29b48','#e3b964']),'#885720',.08);
 c.restore();
 if(mode===2){gears(c,deg);return}
 const pp=([x,y],z)=>[x*cos(yaw)-y*sin(yaw),-(x*sin(yaw)+y*cos(yaw))*k-z*m];
 const poly=(arr,fill,border,width=.04)=>{
  c.beginPath();for(const q of arr)c.lineTo(...q);c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke()}
 };
 const petals=Array.from({length:6},(_,j)=>{
  let pts=G.petal(j,deg),path=pts.map(p=>pp(p,22)),base=pts.map(p=>pp(p,21.25));
  return {j,path,base,score:pp(G.transform([7.5,0],j,deg),22)[1]}
 }).sort((a,b)=>a.score-b.score);
 for(const {j,path,base} of petals){
  if(!top){
   poly(base,'#462414','#482919');
   for(let i=0;i<path.length;i++){
    let l=(i+1)%path.length,[x,y]=path[i],[X,Y]=path[l];
    if(X>x){
     const q=(Y-y)/Math.hypot(X-x,Y-y),shade='hsl(23,50%,'+(22+q*6)+'%)';
     poly([path[i],path[l],base[l],base[i]],shade,shade,.022)
    }
   }
  }
  const map=p=>pp(G.transform(p,j,deg),22);
  const o=map([0,0]),u=map([1,0]),v=map([0,1]);
  poly(path,lin(...map([0,-6]),...map([11,6]),['#60351e','#905533','#b57244','#824323','#985933']),'#48291a',.04);
  c.save();c.clip();c.transform(u[0]-o[0],u[1]-o[1],v[0]-o[0],v[1]-o[1],o[0],o[1]);
  for(let i=-74;i<75;i++){
   const y=i*.089,v=.075*sin(i*.061+j*2),a=cos(i*.13)*.22;
   c.strokeStyle=i%4?'#4421113b':'#ffe3ab40';c.lineWidth=.034+.021*sin(i*193+j);
   c.beginPath();c.moveTo(0,y*.32);c.bezierCurveTo(5,y*.63+a,8,y*.8+v,13.5,y);c.stroke()
  }
  c.strokeStyle='#f5d38b';c.lineWidth=.082;c.beginPath();c.arc(0,0,8.5,-.56,.56);c.stroke();
  c.fillStyle=lin(G.a-.31,G.d-.24,G.a+.31,G.d+.24,['#98602e','#ffe6a0','#dca651','#855326']);
  c.strokeStyle='#593115';c.lineWidth=.04;c.beginPath();c.arc(G.a,G.d,.3125,0,tau);c.fill();c.stroke();c.restore()
 }
}

function gears(c,deg){
 const TAU=Math.PI*2,theta=deg*Math.PI/180,turn=theta*24/270;
 const circle=(r,color,border,w=.035)=>{
  c.beginPath();c.arc(0,0,r,0,TAU);
  if(color){c.fillStyle=color;c.fill()}
  if(border){c.strokeStyle=border;c.lineWidth=w;c.stroke()}
 };
 function mark(rad,r0,r1,width,col){
  c.save();c.rotate(rad);c.beginPath();c.moveTo(r0,0);c.lineTo(r1,0);c.lineWidth=width;c.strokeStyle=col;c.stroke();c.restore()
 }
 circle(11.7,'#183d34');circle(11.25,null,'#e2b365',.18);
 c.save();c.rotate(-turn);
 for(let i=0;i<36;i++)mark(i*TAU/36,11.34,11.55,.042,'#d6bb89');
 for(let i=0;i<6;i++)mark(i*TAU/6-Math.PI/2,11.2,11.58,.16,'#ffe6a1');
 c.restore();
 for(let j=0;j<6;j++){
  const [x,y]=G.rotate([G.a,G.d],j*TAU/6);
  c.save();c.translate(x,-y);circle(1,'#eed09b','#f1c174',.08);
  mark(-j*TAU/6-25*G.rad-theta,.16,.91,.105,'#774525');circle(.23,'#9a6238');
  c.restore()
 }
 circle(8.75,'#f0e8d9','#c59b52',.095);
 c.textAlign='center';c.fillStyle='#203c34';
 c.font='bold .95px Arial';c.fillText('PETAL TURN',0,-4.25);
 c.font='3px Georgia';c.fillText(Math.round(deg)+'°',0,-1.4);
 mark(0,-5,5,.03,'#ab9062');
 c.font='bold .95px Arial';c.fillText('RING TURN',0,2.2);
 c.font='2.7px Georgia';c.fillText((deg*24/270).toFixed(2)+'°',0,5.05)
}

const $=s=>document.querySelector(s),canvas=$('canvas'),img=$('img'),play=$('#play'),angle=$('input');
const buttons=Array.from(document.querySelectorAll('nav button')),pictures=[img.src,'/wood/signature/bloom/open.webp'];
const labels=['Concept rendering · Walnut, satin brass and a fluted evergreen base.','Concept rendering · The six petals reveal the ochre lining. See Top view for the exact geometry.','Move the slider to turn the petals. Drag across the model to rotate your view.','The opening is the largest centered circle that fits between the petals.','Proposed drive under the rim. One internal ring links all six pivots. Circles show the gear sizes, with teeth omitted.'];
let view=0,frame=0,goal=44,yaw=-.21;
function show(deg,moving=false){
 const res=moving?900:1440;
 if(canvas.width!==res){canvas.width=res;canvas.height=res*2/3}
 render(canvas,deg,view-2,yaw);
 angle.value=Math.round(deg);$('output').textContent=angle.value+'°';
 canvas.setAttribute('aria-label',buttons[view].textContent+' at '+angle.value+' degrees');
 play.textContent=moving?'Pause':goal===44?'Open':'Close';
 const [a,b]=G.span(deg);$('#span').textContent=b.toFixed(2)+' in';$('#gap').textContent=a.toFixed(2)+' in'
}
function stop(){cancelAnimationFrame(frame);frame=0}
function animate(){
 if(frame){stop();show(+angle.value);return}
 const initial=+angle.value,delta=goal-initial,start=performance.now();
 function tick(now){
  const progress=Math.min(1,(now-start)/Math.max(450,Math.abs(delta)*65));
  if(progress>=1){const end=goal;goal=44-goal;stop();show(end);return}
  show(initial+delta*(.5-.5*Math.cos(progress*Math.PI)),true);frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
play.onclick=animate;
angle.oninput=()=>{stop();goal=+angle.value<22?44:0;show(+angle.value)};
let drag=null;
canvas.onpointerdown=e=>{if(view===2){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,yaw]}};
canvas.onpointermove=e=>{if(drag&&view===2){yaw=drag[1]+(e.clientX-drag[0])*.009;if(!frame)show(+angle.value)}};
canvas.onlostpointercapture=()=>drag=null;
buttons.forEach((button,i)=>button.onclick=()=>{
 const from=view;stop();view=i;
 buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 img.hidden=i>1;canvas.hidden=$('#controls').hidden=$('#live').hidden=i<2;$('#caption').textContent=labels[i];
 if(i<2){img.src=pictures[i];img.alt=i?'Six open walnut petals surrounding a felt-lined compartment':'Round walnut side table with six tapered leaves and a fluted green drum';return}
 canvas.classList.toggle('turn',i===2);
 if(from<2){goal=from?0:44;show(from?44:0);if(i===2&&!matchMedia('(prefers-reduced-motion: reduce)').matches)animate()}
 else show(+angle.value)
});
document.querySelector("nav").hidden=false;
