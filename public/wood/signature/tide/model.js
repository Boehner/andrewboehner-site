'use strict';
function tideModel(t) {
  const {sin,cos,PI}=Math,shift=Math.max(0,Math.min(100,t))*.07;
  function arc(x,y,r,a,n=18) {
    return Array.from({length:n+1},(_,i)=>{
      const q=(a+i/n)*PI/2;
      return [x+r*cos(q),y+r*sin(q)];
    });
  }
  function rounded(w,d,r){
    const x=w/2-r,y=d/2-r;
    return [...arc(x,-y,r,-1),...arc(x,y,r,0),...arc(-x,y,r,1),...arc(-x,-y,r,2)];
  }
  const seam=y=>2.75*sin(PI*y/13);
  const edge=(side,inset=0)=>Array.from({length:121},(_,i)=>{
    const y=26*(i/120-.5);
    return [seam(y)+side*(shift+1/16+inset),y];
  });
  const leaves=[
    {side:-1,outline:[...edge(-1),...arc(-19-shift,8,5,1),...arc(-19-shift,-8,5,2)]},
    {side:1,outline:[...edge(1).reverse(),...arc(19+shift,-8,5,-1),...arc(19+shift,8,5,0)]}
  ];
  return {leaves,rounded,seam,edge,shift};
}

function render(canvas,t,mode=0,yaw=-.37){
  const {width:w,height:h}=canvas,c=canvas.getContext('2d');
  const {sin,cos,PI,hypot}=Math,top=!!mode;
  const {leaves,rounded,edge,shift}=tideModel(t);
  if(top)yaw=0;
  const pitch=top?PI/2:.789, k=sin(pitch),m=top?0:cos(pitch),C=cos(yaw),S=sin(yaw);
  const u=Math.min(w/(top?68:72),h/(top?34:47));
  const p=([x,y],z)=>[C*x-S*y,-k*(S*x+C*y)-z*m];
  const project=(pts,z)=>pts.map(q=>p(q,z));
  function trace(pts,close=true){
    c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);if(close)c.closePath();
  }
  function path(pts,fill,line,weight=.05){
    trace(pts,!!fill);
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=weight;c.stroke()}
  }
  const loop=(pts,col,l)=>path([...pts,pts[0]],null,col,l);
  function linear(x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  c.save();
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  c.translate(w/2,h/2+10.5*u*m);c.scale(u,u);c.lineCap='round';c.lineJoin='round';
  const brass=linear(-22,0,23,-18,'#754729','#c99043','#ffde87','#d7a54c','#ffeaaa','#8b531f','#efc476');
  const oakEdge=linear(-30,0,31,-3,'#81502a','#ce995d','#b57b42','#976234','#cb925b','#86522a');
  const shell=linear(-21,0,22,0,'#061f25','#10535b','#1f7376','#125257','#07353e','#081b26');
  function skirt(poly,z0,z1,color,rib=0){
    if(top)return;
    const upper=project(poly,z1),lower=project(poly,z0);
    if(color!==brass)path(lower,color);
    for(let i=0;i<poly.length;i++){
      const j=(i+1)%poly.length,[x,y]=upper[i],[X,Y]=upper[j];
      if(X<=x+1e-6)continue;
      const face=[upper[i],lower[i],lower[j],upper[j]];
      path(face,color,color,.024);
      const fraction=(Y-y)/hypot(Y-y,X-x);
      path(face,'rgba(38,14,5,'+Math.max(0,.085-.29*fraction)+')');
      if(rib){
        const dx=poly[j][0]-poly[i][0],dy=poly[j][1]-poly[i][1];
        const n=Math.max(1,Math.round(hypot(dx,dy)/rib));
        for(let f=0;f<n;f++){
          const a=x+(X-x)*f/n,b=x+(X-x)*(f+1)/n;
          const v=y+(Y-y)*f/n,V=y+(Y-y)*(f+1)/n,d=(z1-z0)*m;
          path([[a,v],[b,V],[b,V+d],[a,v+d]],linear(a,0,b,0,'#160905c9','#d5a77750','#ffeac230','#150601c4'));
        }
      }
    }
  }
  function layer(poly,z0,z1,side,cap){
    skirt(poly,z0,z1,side);path(project(poly,z1),cap);
  }
  if(!top){
    const foot=rounded(33,17,4.5),base=rounded(34,18,5),body=rounded(44,24,4);
    const walnut=linear(-18,0,17,0,'#271913','#704731','#a3734d','#593622','#28170f');
    layer(foot,0,1.1,walnut,'#2b1812');
    skirt(foot,.55,.74,brass);
    skirt(base,1.1,9.875,walnut,.45);
    layer(body,9.875,14.875,shell,'#154145');
    skirt(body,10.06,10.19,brass);
  }
  const rim=project(rounded(44,24,4),14.875);
  path(rim,linear(-18,-13,17,2,'#154d50','#276466','#134144','#103239'));
  for(const side of [-1,1]){
    const rail=z=>project([[-18,side*11.5],[18,side*11.5]],z);
    path(rail(14.875),null,'#032629',.34);path(rail(14.875),null,brass,.105);
  }
  const inner=rounded(22,22,3),mouth=project(inner,14.875);
  loop(mouth,brass,.14);
  c.save();trace(mouth);c.clip();
  path(mouth,linear(-9,-19,8,-10,'#082024','#12444a','#0a2d35'));
  const floor=project(inner,11.375);
  path(floor,linear(-14,-17,10,0,'#0c393f','#1f777c','#16565f'));
  for(let n=0;n<10;n++){
    loop(project(rounded(21.8-n*.135,21.8-n*.135,3-n*.065),11.375),'rgba(0,15,24,'+(.145-n*.014)+')',.16);
  }
  let seed=91;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  trace(floor);c.clip();
  for(let i=0;i<1200;i++){
    const [x,y]=p([rand()*22-11,rand()*22-11],11.375);
    c.fillStyle=i%2?'#ffffff13':'#11111424';c.fillRect(x,y,.064,.086);
  }
  c.restore();
  for(const leaf of leaves)skirt(leaf.outline,15,16,oakEdge);
  for(const {side,outline} of leaves){
    const shape=project(outline,16);
    path(shape,'#d3a774');
    c.save();trace(shape);c.clip();
    const o=p([side*shift,0],16);
    c.transform(C,-k*S,-S,-k*C,...o);
    c.fillStyle=linear(-13,-13,12,13,'#c48a4d','#e9c388','#dbb076','#e2b779','#f2ce94','#c59455');
    c.fillRect(-25,-14,50,28);
    for(let j=-134;j<=134;j++){
      const y=j*.105+.13*sin(j*71.37),phase=.39*sin(j*.08),b=.24*cos(j*1.845),swirl=.59*sin(j*.049);
      c.beginPath();c.moveTo(-26,y);
      c.bezierCurveTo(-16,y+swirl,-8,y+phase+b,1,y+phase);
      c.bezierCurveTo(10,y+phase-b,16,y-swirl,26,y-.2);
      c.strokeStyle=j%4?'#6a351525':'#fffce035';c.lineWidth=.021+.032*(1+sin(j*9.12));c.stroke();
    }
    c.restore();
    loop(shape,'#663517',.046);
    const pin=project(edge(side,.395),16);
    path(pin,null,'#854a1a',.168);path(pin,null,brass,.116);
    path(project(edge(side,.422),16),null,'#fff1b2',.035);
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
