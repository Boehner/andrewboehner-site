'use strict';
// All geometry is in inches. The five axes define the ideal folding surface.
function ariaModel(t){
  const degrees=70-Math.max(0,Math.min(100,t))*.5;
  const a=degrees*Math.PI/180,depth=24*Math.sin(a),span=96*Math.cos(a);
  const hinges=Array.from({length:5},(_,i)=>[(i-2)*span/4,(i%2?-1:1)*depth/2]);
  function arch(inset=0){
    const r=12-inset;
    return [[inset,0],[24-inset,0],...Array.from({length:61},(_,i)=>{
      const q=i*Math.PI/60;return [12+r*Math.cos(q),60+r*Math.sin(q)];
    })];
  }
  const hills=[
    [[0,38],[13,45,25,35,37,39],[50,44,60,50,74,40],[87,31,92,38,96,36]],
    [[0,26],[17,22,26,41,40,35],[49,31,53,22,68,30],[76,34,85,39,96,35]],
    [[0,31],[10,30,19,20,33,21],[47,22,51,34,68,25],[85,17,90,24,96,28]],
    [[0,12],[17,21,24,12,37,14],[55,17,61,8,73,12],[87,17,88,21,96,19]]
  ];
  return {degrees,depth,span,hinges,arch,hills};
}
function render(canvas,t,mode=0,yaw=-.102){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const {sin,cos,PI}=Math, tau=2*PI;
  const {span,depth,degrees,hinges,arch,hills}=ariaModel(t);
  c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  c.lineJoin=c.lineCap='round';
  function stroke(points,color,width){
    c.beginPath();for(const p of points)c.lineTo(...p);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function disk(x,y,r,fill,outline,width=.15){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke()}
  }
  function gradient(x,y,X,Y,...stops){
    const g=c.createLinearGradient(x,y,X,Y);
    stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;
  }
  if(mode){
    const k=Math.min(w/118,h/70);
    c.translate(w/2,h/2);c.scale(k,k);
    const points=hinges.map(([x,y])=>[x,-y]);
    const label=(x,y,text,size=3.1)=>{
      c.fillStyle='#223e36';c.textAlign='center';c.font='600 '+size+'px sans-serif';c.fillText(text,x,y)
    };
    stroke(points,'#41271b',2.4);
    stroke(points,'#b47a4b',1.45);
    stroke(points,'#f3d094',.27);
    for(const [i,[x,y]] of points.entries()){
      disk(x,y,1.34,'#e6b761','#754924',.26);
      if(i===4)break;
      const X=(x+points[i+1][0])/2;
      disk(X,0,2.26,'#fff7e8','#6f482c',.18);label(X,.85,String(i+1),2.35);
    }
    const L=span/2,D=depth/2;
    for(const s of [-1,1]){
      stroke([[s*L,-D-2],[s*L,-20]],'#888975',.18);
      stroke([[s*L-1,-18],[s*L+1,-20]],'#30473d',.26);
      stroke([[L+5,s*D-1],[L+7,s*D+1]],'#30473d',.26);
    }
    stroke([[-L,-19],[L,-19]],'#30473d',.21);
    stroke([[L+6,-D],[L+6,D]],'#30473d',.21);
    label(0,-22,span.toFixed(2)+' in');
    c.save();c.translate(L+10,0);c.rotate(-PI/2);label(0,0,depth.toFixed(2)+' in',2.65);c.restore();
    label(0,23,degrees.toFixed(1).replace(/\.0$/,'')+'° per panel   ·   Plan view',2.72);
    c.restore();return;
  }
  yaw=Math.max(-.225,Math.min(.225,yaw));
  const C=cos(yaw),S=sin(yaw),pitch=.252,k=Math.min(w/110,h/85);
  c.translate(w/2,h/2);c.scale(k,k);
  const project=([x,y],z)=>[C*x-S*y,cos(pitch)*(36-z)-sin(pitch)*(S*x+C*y)];
  stroke(hinges.map(p=>project(p,-.42)),'#39291e1c',1.22);
  stroke(hinges.map(p=>project(p,-.12)),'#39291e38',.54);
  const brass=()=>gradient(0,0,24,10,'#a76525','#ffe1a2','#c58837','#f8d58e','#a76b2f');
  function drawPanel(i){
    const a=project(hinges[i],0),b=project(hinges[i+1],0);
    c.save();c.transform((b[0]-a[0])/24,(b[1]-a[1])/24,0,-cos(pitch),...a);
    function shape(border){
      c.beginPath();for(const p of arch(border))c.lineTo(...p);c.closePath()
    }
    const wood=gradient(0,0,24,2,'#452417','#90512f','#713b20','#a8673c','#542b1a','#a66539','#62301b');
    shape(0);c.fillStyle=wood;c.fill();c.strokeStyle='#392318';c.lineWidth=.12;c.stroke();
    c.save();shape(0);c.clip();
    for(let j=0;j<95;j++){
      const x=j*.255+.03*sin(7.7*j);
      stroke([[x,0],[x+.28*sin(j*.1),37],[x-.05,72]],'#f1d09b26',.05);
    }
    shape(.92);c.lineWidth=.09;c.strokeStyle=brass();c.stroke();
    c.save();
    shape(1.4);c.clip();
    c.clearRect(0,0,24,72);
    c.fillStyle=gradient(0,12,22,68,'#d2b790e6','#ffedcdee','#f7e6c9eb','#fff3dbed');c.fillRect(0,0,24,72);
    for(let x=1.4;x<23;x+=.26)stroke([[x,3],[x,72]],'#88674635',.039);
    for(let j=0;j<190;j++)stroke([[1,j*.37],[23,j*.37]],'#a27e5326',.042);
    c.translate(-24*i,0);
    for(let j=0;j<31;j++){
      const q=PI*(j/30);
      stroke([[36+9.6*cos(q),43+9.6*sin(q)],[36+21.7*cos(q),43+21.7*sin(q)]],'#b884436e',.083);
    }
    disk(36,43,10.2,null,'#99682f',.112);
    disk(36,43,8.65,gradient(36,37,36,52,'#e4712d','#ef9d3d','#ffcd61'),'#a35a1d',.17);
    for(const [j,row] of hills.entries()){
      c.beginPath();c.moveTo(...row[0]);for(const q of row.slice(1))c.bezierCurveTo(...q);
      c.lineTo(96,0);c.lineTo(0,0);c.closePath();
      const hues=[['#bc7538','#e5b469'],['#863e25','#c76440'],['#245553','#499185'],['#0b343c','#165863']][j];
      c.fillStyle=gradient(0,5,22,42,...hues);c.fill();c.strokeStyle='#f4c782';c.lineWidth=.155;c.stroke();
      c.save();c.clip();
      for(let n=0;n<120;n++){
        const y=n*.38+.06*sin(n*927);
        c.beginPath();c.moveTo(0,y);c.bezierCurveTo(21,y+sin(n*.15),65,y-1.2,96,y+.7);
        c.strokeStyle=n%3?'#38180f1f':'#fff4b720';c.lineWidth=.057;c.stroke()
      }
      c.restore();
    }
    c.restore();
    c.fillStyle=wood;c.fillRect(0,0,24,3);
    c.fillStyle=brass();c.fillRect(.28,.68,23.44,.18);c.fillRect(1.35,2.96,21.3,.13);
    shape(1.38);c.strokeStyle='#70471a';c.lineWidth=.085;c.stroke();
    const shadow=i%2===0;
    c.fillStyle=shadow?gradient(0,0,23,0,'#25180f18','#3e1a0804') :gradient(0,0,23,0,'#50261212','#42220931');
    c.fillRect(0,0,24,72);
    c.restore();c.restore()
  }
  for(let i=0;i<4;i++)drawPanel(i);
  for(const pt of hinges.slice(1,-1)){
    for(const z of [10,32,54]){
      const [x,y]=project(pt,z);
      c.fillStyle=gradient(x-.33,0,x+.33,0,'#613716','#ffe59e','#9c5a24');c.fillRect(x-.33,y-1.56,.66,3.12);
      c.fillStyle='#754324';c.fillRect(x-.33,y-.09,.66,.18);
    }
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
