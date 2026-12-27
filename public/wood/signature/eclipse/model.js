'use strict';
function pose(deg){
 const a=deg*Math.PI/180,C=Math.cos(a),S=Math.sin(a);
 const panel=(x,r,inset)=>[x,r*C+inset*S,5.5+r*S-inset*C];
 const [,y,z]=panel(0,12,1.25),dy=y-12,dz=z-2.75;
 const length=Math.hypot(10.75,14.75)/2;
 const k=Math.sqrt(Math.max(0,length**2/(dy*dy+dz*dz)-.25));
 return {panel,arms:x=>[[x,12,2.75],[x,12+dy/2-dz*k,2.75+dz/2+dy*k],[x,y,z]],length};
}
function render(canvas,deg,side){
 const W=canvas.width,H=canvas.height,c=canvas.getContext('2d'),{panel,arms}=pose(deg);
 const cx=W*.5,cy=H*.5,s=H/52;
 const {PI,cos,sin}=Math;
 const brass='#ce9842',dark='#492820',green='#203c34';
 c.clearRect(0,0,W,H)
 if(side){
  c.fillStyle='#eeeadd';c.fillRect(0,0,W,H);
  const at=(y,z)=>[cx+(z-12)*s,cy-y*s];
  function line(x,y,col,w=1){
   c.beginPath();c.moveTo(...x);c.lineTo(...y);c.strokeStyle=col;c.lineWidth=s*w;c.stroke();
  }
  function note(label,y,z){
   c.font='bold '+s*2.08+'px Arial';c.textAlign='center';c.fillStyle=green;c.fillText(label,...at(y,z))
  }
  function pin(p,r,col){c.beginPath();c.arc(...p,r*s,0,2*PI);c.fillStyle=col;c.fill()}
  function board(y,z,Y,Z,col){
   c.fillStyle=col;c.fillRect(...at(y,z),s*(Z-z),s*(y-Y))
  }
  board(24,-2,-24,0,'#dbd3c4');board(21,0,-21,.75,dark);board(21,.75,20.25,4.625,dark);
  board(0,.75,-21,5.5,'#805036');board(4.5,.75,4,4,dark);board(5.5,3.65,4.5,4,dark);board(11,1,4.5,2,'#baa887');
  c.setLineDash([.4*s,.4*s]);c.lineWidth=.09*s;c.strokeStyle='#8f8069';
  c.beginPath();c.arc(...at(0,5.5),21*s,-PI/2,0);c.stroke();c.setLineDash([]);
  const project=([x,y,z])=>at(y,z);
  c.fillStyle='#9e613c';c.beginPath();
  for(const [r,j] of [[0,0],[21,0],[21,.75],[0,.75]])c.lineTo(...project(panel(0,r,j)));
  c.closePath();c.fill();
  const [base,mid,tip]=arms(0).map(project);
  line(at(12,0),base,green,.55);line(tip,project(panel(0,12,.75)),dark,.42);
  for(const [p,q] of [[base,mid],[mid,tip]]){line(p,q,dark,.48);line(p,q,brass,.28)}
  for(const p of [base,mid,tip,at(0,5.5)]){pin(p,.55,dark);pin(p,.35,'#f3cc7d')}
  line(at(0,6),at(0,29),'#837763',.05);
  note('Wall',-23,-8);note('Pivot',-3.2,11);note('21 in swing',12,33);
  note('Stays',14,-10);line(at(13.5,-6),base,green,.06);
  note('Ledge',6,-10);line(at(5.6,-6),at(4.25,3),green,.06);
  note('Side section',-22,29);
  return
 }
 const yaw=.50,pitch=.38,ca=cos(yaw),sa=sin(yaw),cp=cos(pitch),sp=sin(pitch);
 function project([x,y,z]){
  const v=sa*x+ca*(z-5);
  return [cx+s*(ca*x-sa*(z-5)),cy+s*(-cp*y+sp*v),cp*v+sp*y]
 }
 const bytes=c.createImageData(W,H),rgb=bytes.data,depth=new Float32Array(W*H).fill(-1000);
 const grain=new Float32Array(4096);
 for(let i=0;i<4096;i++)grain[i]=sin(i*.182)*3+sin(i*.053)*6+sin(i*.015)*5+sin(i*.511)*2;
 const walnut=[133,79,47],inside=[106,61,36],edge=[94,53,31],gold=[223,170,78],cream=[242,226,195],teal=[39,78,70];
 function triangle(a,b,C,col,tex=0,shade=1){
  const x1=b[0]-a[0],y1=b[1]-a[1],x2=C[0]-a[0],y2=C[1]-a[1],det=x1*y2-x2*y1;
  if(Math.abs(det)<1e-6)return;
  const start=Math.max(0,Math.ceil(Math.min(a[1],b[1],C[1]))),end=Math.min(H-1,Math.floor(Math.max(a[1],b[1],C[1])));
  const pairs=[[a,b],[b,C],[C,a]];
  for(let j=start;j<=end;j++){
   let low=W,high=-1;
   for(const [m,n] of pairs){
    if(j<Math.min(m[1],n[1])||j>Math.max(m[1],n[1])||m[1]===n[1])continue;
    let x=m[0]+(j-m[1])*(n[0]-m[0])/(n[1]-m[1]);low=Math.min(low,x);high=Math.max(high,x)
   }
   for(let i=Math.max(0,Math.ceil(low-1e-6));i<=Math.min(W-1,high+1e-6);i++){
    const u=((i-a[0])*y2-(j-a[1])*x2)/det,v=(x1*(j-a[1])-y1*(i-a[0]))/det;
    let z=a[2]+u*(b[2]-a[2])+v*(C[2]-a[2]),id=j*W+i;
    if(z<depth[id])continue;depth[id]=z;
    let tone=col,light=shade,t=0;
    if(tex){
     const x=a[3]+u*(b[3]-a[3])+v*(C[3]-a[3]),y=a[4]+u*(b[4]-a[4])+v*(C[4]-a[4]);
     const r=x*x+y*y;
     t=grain[Math.floor(83*Math.abs(x)+.093*y*y+42*x/(Math.abs(y)+18))&4095]+2.3*(Math.sin(i*41+j*131));
     light*=1.03-x*.006+y*.004;
     if(tex===1&&(Math.abs(r-17.75**2)<3.6||((x+7)**2+(y-9)**2<9))){
      tone=gold;t=(x+7)*2;light=1.03+.09*Math.cos((i+j)*.028)
     }
     if(tex===3)light*=.97-.3*Math.max(0,(r-260)/165)
    }
    rgb[id*4]=tone[0]*light+t;rgb[id*4+1]=tone[1]*light+t*.83;rgb[id*4+2]=tone[2]*light+t*.55;rgb[id*4+3]=255;
   }
  }
 }
 function face(pts,col,shade=1,texture=0){
  const [o,...rest]=pts.map(p=>project(p).concat(p.slice(3)));
  for(let i=1;i<rest.length;i++)triangle(o,rest[i-1],rest[i],col,texture,shade)
 }
 function block(x,y,z,X,Y,Z,col){
  face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],col);
  face([[X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z]],col,.75);
  face([[x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z]],col,1.21)
 }
 const count=112;
 for(let i=0;i<count*2;i++){
  const a=i*PI/count,b=(i+1)*PI/count;
  const ring=(f,r,z)=>[r*cos(f),r*sin(f),z,r*cos(f),r*sin(f)];
  face([[0,0,.75,0,0],ring(a,21,.75),ring(b,21,.75)],inside,1,3);
  face([ring(a,21,0),ring(b,21,0),ring(b,21,4.625),ring(a,21,4.625)],edge,.95+.24*sin(a));
  face([ring(a,20.25,.75),ring(b,20.25,.75),ring(b,20.25,4.625),ring(a,20.25,4.625)],walnut,.73-.26*sin(a));
  face([ring(a,21,4.625),ring(b,21,4.625),ring(b,20.25,4.625),ring(a,20.25,4.625)],walnut);
  const move=(x,y,d)=>(i<count?panel(x,y,d):[x,y,5.5-d]).concat(x,y);
  const tip=(f,d)=>move(21*cos(f),20.94*sin(f)+(i<count ? .06 : -.06),d);
  face([move(0,i<count ? .06 : -.06,0),tip(a,0),tip(b,0)],walnut,1,1);
  face([tip(a,0),tip(b,0),tip(b,.75),tip(a,.75)],edge,1.05+.23*sin(a));
  if(i<count)face([move(0,.06,.75),tip(a,.75),tip(b,.75)],walnut,1.24,2)
 }
 face([panel(-21,.06,0),panel(21,.06,0),panel(21,.06,.75),panel(-21,.06,.75)],edge,.6);
 block(-21,-.19,4.625,21,-.06,5.5,edge);
 block(-11,4,.75,11,4.5,4,walnut);block(-11,4.5,3.65,11,5.5,4,walnut);
 block(-8,4.5,1,-3,11.5,1.55,cream);block(-4,4.5,1.6,.5,10,2.1,teal);
 block(5,4.5,1,7,7,3,cream);block(5.35,7,1.4,5.6,10.5,1.7,gold);
 block(6.3,7,2,6.53,11.5,2.25,walnut);
 function rod(a,b,r,col){
  const dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dy,dz);
  const pt=(p,f)=>[p[0]+r*cos(f),p[1]-r*dz/l*sin(f),p[2]+r*dy/l*sin(f)];
  for(let i=0;i<12;i++){
   let u=i*PI/6,v=(i+1)*PI/6;
   face([pt(a,u),pt(b,u),pt(b,v),pt(a,v)],col,.89+.33*sin(u+.7))
  }
 }
 for(let x of [-14.25,14.25]){
  let [a,b,d]=arms(x);
  block(x-.55,11.45,.75,x+.55,12.55,2.75,edge);
  const offset=.22*Math.sign(x),shift=(p,dx)=>[x+dx,p[1],p[2]];
  rod(shift(a,offset),shift(b,offset),.16,gold);
  rod(shift(b,-offset),shift(d,-offset),.16,gold);
  rod(shift(d,-offset),panel(x-offset,12,.75),.23,gold);
  for(let p of [a,b,d])block(x-.42,p[1]-.205,p[2]-.205,x+.42,p[1]+.205,p[2]+.205,gold)
 }
 c.putImageData(bytes,0,0)
}

const $=s=>document.querySelector(s),canvas=$('canvas'),img=$('img'),play=$('#play'),angle=$('input');
const buttons=Array.from(document.querySelectorAll('nav button')),pictures=[img.src,'/wood/signature/eclipse/open.webp'];
const labels=['Concept rendering · Bookmatched walnut with a fine brass inlay.','Concept rendering · The semicircle becomes a writing surface. See the model for ledge size.','Drag the slider to see the upper half rotate on its horizontal edge.','The brass arms fold down beside the shelf. The dashed arc traces the outer face.'];
let view=0,frame=0,goal=90;
function show(deg,moving=false){
 const res=moving?660:1260;
 if(canvas.width!==res){canvas.width=res;canvas.height=res*2/3}
 render(canvas,deg,view===3);
 angle.value=Math.round(deg);$('output').textContent=angle.value+'°';
 canvas.setAttribute('aria-label',(view===3?'Side section':'Desk model')+' at '+angle.value+' degrees');
 play.textContent=moving?'Pause':goal===90?'Open desk':'Close desk';
}
function stop(){cancelAnimationFrame(frame);frame=0}
function animate(){
 if(frame){stop();show(+angle.value);return}
 const initial=+angle.value,delta=goal-initial,start=performance.now();
 function tick(now){
  const progress=Math.min(1,(now-start)/Math.max(450,Math.abs(delta)*29));
  if(progress>=1){const end=goal;goal=90-goal;stop();show(end);return}
  show(initial+delta*(.5-.5*Math.cos(progress*Math.PI)),true);frame=requestAnimationFrame(tick)
 }
 frame=requestAnimationFrame(tick)
}
play.onclick=animate;
angle.oninput=()=>{stop();goal=+angle.value<45?90:0;show(+angle.value)};
buttons.forEach((button,i)=>button.onclick=()=>{
 const from=view;stop();view=i;
 buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
 img.hidden=i>1;canvas.hidden=$('#controls').hidden=i<2;$('#caption').textContent=labels[i];
 if(i<2){img.src=pictures[i];img.alt=i?'Open semicircular writing surface with a notebook and two brass stays':'Closed walnut circle with a brass orbit and an inset sun';return}
 if(from<2){goal=90;show(0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)animate()}
 else show(+angle.value)
});
document.querySelector("nav").hidden=false;
