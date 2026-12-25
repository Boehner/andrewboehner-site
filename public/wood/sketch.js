'use strict';
(() => {
const el=id=>document.getElementById(id), canvas=el('drawing'), ctx=canvas.getContext('2d');
const {PI,sin,cos,pow,abs,sqrt,min,max,hypot}=Math, TAU=PI*2;
const woods={walnut:'#834926',oak:'#c08b52',pine:'#e6bc84',poplar:'#bea278',maple:'#e5c397',cherry:'#ad5131'};
const hues={ivory:'#fff1d5',white:'#fafafa',blue:'#285abe',red:'#bc3028',pink:'#ee8b99',rose:'#db627a',orange:'#d36120',teal:'#127f82',green:'#468357',black:'#24202a',gold:'#d1993e',purple:'#855398',yellow:'#eda924',brown:'#814827',gray:'#999594'};
const types={'armchair':'chair','chair':'chair','sofa':'sofa','couch':'sofa','settee':'sofa','bench':'bench','stool':'stool','bunk bed':'bunk bed','bed':'bed','coffee table':'coffee table','side table':'side table','table':'table','desk':'desk','bookshelf':'bookshelf','bookcase':'bookshelf','shelf':'bookshelf'};
const sizes={chair:[27,28,33],sofa:[70,30,33],bench:[48,17,18],stool:[16,16,22],bed:[64,84,42],'bunk bed':[43,80,70],table:[60,34,30],'coffee table':[44,24,17],'side table':[22,22,23],desk:[48,24,30],bookshelf:[32,12,64]};
const fresh=kind=>({kind,wood:'walnut',metal:'',color:'ivory',plumes:false,pad:kind==='sofa',arms:kind==='sofa',round:false,size:sizes[kind].slice()});
let design={...fresh('chair'),metal:'polished',pad:true,arms:true}, example=true, yaw=-.62, tilt=.29;
const minus=(a,b)=>a.map((v,i)=>v-b[i]),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,f)=>a.map(v=>v*f);
const unit=a=>mul(a,1/(hypot(...a)||1)),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const W=canvas.width,H=canvas.height;
let mesh=[],extent,wood,steel,fabric,shape;
function surface(n,m,point,material){
  let last;
  for(let i=0;i<=n;i++){
    const row=[];
    for(let j=0;j<=m;j++){
      const u=i/n,v=j/m,p=point(u,v);
      row.push(p);
      if(i&&j){
        const a=last[j-1],b=last[j],c=row[j-1];
        mesh.push([a,b,c,material,u,v],[c,b,p,material,u,v]);
      }
    }
    last=row;
  }
}
function tube(path,r,mat,steps=20,sides=14){
  let axis;
  surface(steps,sides,(t,v)=>{
    const tangent=unit(minus(path(min(1,t+.001)),path(max(0,t-.001))));
    if(!v)axis=unit(cross(tangent,axis?cross(axis,tangent):abs(tangent[0])>.92?[0,0,1]:[1,0,0]));
    const side=cross(tangent,axis);
    return add(path(t),add(mul(axis,r*cos(v*TAU)),mul(side,r*sin(v*TAU))));
  },mat);
}
const rod=(a,b,r,m)=>tube(t=>add(a,mul(minus(b,a),t)),r,m,1);
const curve=(v,e)=>Math.sign(v)*pow(abs(v),e);
function soft(x,y,z,w,h,d,mat,edge=.22,round=false,lean=0){
  surface(20,40,(u,v)=>{
    const a=(u-.5)*PI,b=v*TAU,k=curve(cos(a),edge),q=curve(sin(a),edge);
    return [x+w/2*k*curve(cos(b),round?1:edge),y+h/2*q,z+d/2*k*curve(sin(b),round?1:edge)-lean*q];
  },mat);
}
function bow(x,y,z,w,h,d,mat,r){
  tube(t=>[x,y+h*sin(PI*t),z+d*cos(PI*t)],r,mat,48);
}
function feather(x,y,z,length,angle,width,tint,phase){
  const pos=(t,v,b=0)=>{
    const s=t*length, f=width*pow(max(0,sin(t*PI)),.68)*(.76+.45*t);
    const a=s*.09*sin(t*3+phase)+v*f;
    return [x+s*sin(angle)+a*cos(angle),y+s*cos(angle)-a*sin(angle),z+length*(.13*t*t-.06*sin(PI*t))-.22*abs(v)*f+b];
  };
  const warm=rgb(tint);
  for(const sign of [-1,1]){
    for(let i=0;i<38;i++){
      const t=.055+.933*i/38, notch=(i+phase*10)%11<1?.68:1;
      const m={c:mul(warm,(sign<0?.84:1)*(.87+.13*sin(i*13+phase))),silk:true};
      surface(1,3,(u,v)=>pos(min(1,t+u*.025+v*.19*(1-t)),sign*v*notch),m);
    }
  }
  tube(t=>pos(t,0,.045),width*.039,{c:mul(warm,.46)},14,6);
}
function build(){
  mesh=[];const {kind,metal,color,pad,arms,round,plumes,size:[w,d,h]}=design;
  wood={c:rgb(woods[design.wood]),wood:true};
  steel=metal?{c:rgb(metal==='black'?'#292934':'#d3d5d8'),metal:true,dark:metal==='black'}:wood;
  fabric={c:rgb(hues[color]),cloth:true};
  const chair=['chair','sofa'].includes(kind),sit=chair||['stool','bench'].includes(kind),bed=kind.includes('bed');
  const r=min(w,d,h)*.025, legR=metal?r:r*1.6;
  let crown=h,back=-d*.41,span=w;
  if(chair){
    const sy=h*.43;
    // Bent plywood saddle and a curved, swept back. The outer loops carry the arm rests.
    const shell=(u,v)=>[w*(u-.5)*.87,sy+.066*h*pow(2*u-1,4)+h*.47*pow(v,5),d*(.46-.92*v)];
    surface(36,40,shell,wood);
    for(const i of [0,1]){
      tube(t=>shell(i,t),r*.77,wood,30);
      tube(t=>shell(t,i),r*.77,wood,26);
    }
    if(pad){
      soft(0,sy+h*.075,d*.09,w*.78,h*.15,d*.66,fabric,.52);
      soft(0,h*.735,-d*.309,w*.76,h*.356,d*.16,fabric,.52,false,d*.065);
    }
    for(const s of [-1,1]){
      const x=s*w*.424;
      if(metal||arms){
        const top=arms?h*.675:sy;
        tube(t=>[x+s*r*sin(t*TAU),r+(top-r)*(.5+.5*curve(sin(t*TAU),.72)),d*.43*curve(cos(t*TAU),.72)],legR,steel,76,18);
        if(arms)soft(x,top+r*.65,0,r*3.2,r*1.8,d*.42,wood,.55);
        rod([x,r*1.88,-d*.23],[x,h*.68,-d*.36],legR*.86,steel);
      }else{
        for(const a of [-1,1])rod([x,r*.1,d*.4*a],[x*.89,sy,d*.32*a],legR,wood);
      }
    }
    for(const z of [-.24,.34])rod([-w*.422,sy-r*1.56,z*d],[w*.422,sy-r*1.56,z*d],legR,steel);
    crown=h*.94;back=-d*.44;
  }else if(bed){
    const levels=kind==='bed'?[.28]:[.14,.67];
    for(const x of [-1,1])for(const z of [-1,1])rod([x*w*.47,0,z*d*.47],[x*w*.47,z<0||levels.length===2?h:h*.41,z*d*.47],r,steel);
    soft(0,h*.66,-d*.47,w,h*.68,d*.035,wood);
    for(const k of levels){
      soft(0,h*k,0,w,h*.1,d,wood);
      soft(0,h*(k+.118),0,w*.9,h*.144,d*.91,fabric,.45);
      soft(0,h*(k+.211),-d*.32,w*.75,h*.08,d*.19,{c:rgb('#fff1de')},.68);
    }
    if(levels.length>1){
      for(const s of [-1,1])rod([s*w*.47,h*.94,-d*.47],[s*w*.47,h*.94,d*.47],r*.63,steel);
      for(const x of [.1,.4])rod([w*x,0,d*.53],[w*x,h*.93,d*.49],r*.55,steel);
      for(let i=1;i<=6;i++)rod([w*.1,h*.135*i,d*(.53-i*.006)],[w*.4,h*.135*i,d*(.53-i*.006)],r*.47,steel);
    }
  }else if(kind==='bookshelf'){
    for(const x of [-1,1])soft(x*(w/2-.5),h/2,0,1,h,d,steel,.08);
    for(let i=0;i<6;i++)soft(0,.5+(h-1)*i/5,0,w-2,1,d,wood,.08);
  }else{
    const top=h*(pad?.83:.95);
    soft(0,top,0,w,h*.1,d,wood,.14,round);
    if(pad)soft(0,h*.94,0,w*.94,h*.13,d*.96,fabric,.52,round);
    if(round&&!metal&&!sit){
      soft(0,h*.46,0,w*.32,h*.92,d*.32,wood,.25,true);
      soft(0,h*.05,0,w*.65,h*.1,d*.65,wood,.2,true);
    }else for(const s of [-1,1]){
      const x=w*(round?.31:.405)*s;
      if(metal)tube(t=>[x,r+(top-r)*pow(sin(PI*t),.55),d*(round?.28:.4)*curve(cos(PI*t),.38)],legR*1.3,steel,54);
      else for(const a of [-1,1])rod([x,0,a*d*.39],[x*.91,top,a*d*(round?.25:.36)],legR,wood);
    }
  }
  if(plumes){
    const n=7, len=min(span,h)*.85;
    for(let i=0;i<n;i++){
      const t=(i-4)/4;
      feather(t*span*.29,crown-len*.115-.04*h*t*t,back+.12*abs(t),len*(1-.13*abs(t)),t*.80,len*.114,hues[color],i*.42);
    }
  }
  extent=[0,0,0];let low=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(const f of mesh)for(let i=0;i<3;i++)for(let j=0;j<3;j++){low[j]=min(low[j],f[i][j]);hi[j]=max(hi[j],f[i][j]);}
  extent=minus(hi,low);shape=mul(add(low,hi),.5);
}

function render(){
  const ca=cos(yaw),sa=sin(yaw),ct=cos(tilt),st=sin(tilt);
  const rot=([x,y,z])=>[ca*x+sa*z,st*(ca*z-sa*x)-ct*y,ct*(ca*z-sa*x)+st*y];
  const projected=new Map();
  let dx=0,dy=0;
  for(const face of mesh)for(let i=0;i<3;i++){
    const p=face[i];if(projected.has(p))continue;
    const q=rot(minus(p,shape)); projected.set(p,q);dx=max(dx,abs(q[0]));dy=max(dy,abs(q[1]));
  }
  const scale=min(W*.413/dx,H*.418/dy), floor=H*.48+dy*scale;
  for(const q of projected.values()){q[0]=W*.5+q[0]*scale;q[1]=H*.48+q[1]*scale;q[2]*=scale;}
  const grad=ctx.createLinearGradient(0,0,W,H);
  grad.addColorStop(0,'#c2ae9d');grad.addColorStop(.52,'#efdfcd');grad.addColorStop(1,'#f9f1e4');
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  const glow=ctx.createLinearGradient(0,H*.48,0,H*.91);
  glow.addColorStop(0,'#f0e6d700');glow.addColorStop(1,'#f4eee3');
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.translate(W*.5,floor-.135*scale*extent[2]);ctx.scale(1,.23);
  const shadow=ctx.createRadialGradient(0,0,0,0,0,dx*scale*1.28);
  shadow.addColorStop(0,'#41201483');shadow.addColorStop(.6,'#42220f40');shadow.addColorStop(1,'#41201400');ctx.fillStyle=shadow;ctx.fillRect(-W,-W,2*W,2*W);ctx.restore();
  const img=ctx.getImageData(0,0,W,H), pixels=img.data, depth=new Float32Array(W*H).fill(-Infinity);
  for(const [a,b,c,m] of mesh){
    const [x,y,z]=projected.get(a),[x1,y1,z1]=projected.get(b),[x2,y2,z2]=projected.get(c);
    const ax=x1-x,ay=y1-y,bx=x2-x,by=y2-y,area=ax*by-ay*bx;
    if(abs(area)<.001)continue;
    const n=unit(cross(minus(b,a),minus(c,a))),rv=rot(n),sign=rv[2]<0?-1:1;
    const up=n[1]*sign, light=max(0,sign*(rv[0]*.66-rv[1]*.73+rv[2]*.18));
    let k=.66+.23*up+.46*light,shine=pow(light,9)*20;
    if(m.metal){
      const f=sign*(rv[0]*1.3+rv[1]*.81+rv[2]*.23);
      k=.54+.32*sin(f*6)+.16*cos(f*12);
      shine=(pow(max(0,cos(f*9)),10)*167+pow(light,5)*82)*(m.dark?.22:1);
    }
    const [red,green,blue]=m.c, x0=min(x,x1,x2)|0,xEnd=max(x,x1,x2)|0,y0=min(y,y1,y2)|0,yEnd=max(y,y1,y2)|0;
    for(let j=y0;j<=yEnd;j++)for(let i=x0;i<=xEnd;i++){
      const u=((i+.5-x)*by-(j+.5-y)*bx)/area,v=(ax*(j+.5-y)-ay*(i+.5-x))/area;
      if(u<0||v<0||u+v>1)continue;
      const at=j*W+i,d=z+u*(z1-z)+v*(z2-z);if(d<=depth[at])continue;
      depth[at]=d;
      let tone=m.silk?k*.61+.55:k;
      if(m.wood){
        const tx=a[0]+u*(b[0]-a[0])+v*(c[0]-a[0]),ty=a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]),tz=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);
        const phase=(abs(up)>.6?tz:ty)*13+sin(tx*.45+tz*.31)*1.8+sin(ty+tx*.71)*.6;
        tone+=.054*sin(phase)+.036*sin(phase*2.4)+.03*sin(phase*.2);
      }
      if(m.cloth)tone+=.026*sin(i*17+j*61);
      const off=at*4;pixels[off]=red*tone+shine;pixels[off+1]=green*tone+shine;pixels[off+2]=blue*tone+shine;
    }
  }
  ctx.putImageData(img,0,0);
}

function show(){
  build();render();
  const d=design,seat=['sofa','chair'].includes(d.kind);
  el('title').textContent=d.wood[0].toUpperCase()+d.wood.slice(1)+' '+d.kind;
  el('caption').textContent=example?'Example  /  Drag to rotate':'Your sketch  /  Drag to rotate';
  el('desc').textContent=[d.metal?d.metal+' steel frame':'wood frame',d.round&&'round top',d.arms&&'armrests',d.pad&&d.color+' cushions',d.kind.includes('bed')&&d.color+' bedding',d.plumes&&d.color+' feathers'].filter(Boolean).join(' · ')+'. Base proportions '+d.size.join(' × ')+' in.';
  el('edits').replaceChildren();el('saved').textContent='';
  for(const text of [d.plumes?'Remove feathers':'Add feathers',d.metal==='polished'?'Black steel':'Polished steel',d.metal?'Wood only':null,seat?(d.pad?'Remove cushions':'Add cushions'):null,d.wood==='oak'?'Walnut':'Oak']){
    if(!text)continue;
    const button=document.createElement('button');button.textContent=text;button.onclick=()=>run(text,true);el('edits').append(button);
  }
}
function run(input,edit=false){
  const raw=input.toLowerCase().trim().replace(/\bbunk[ -]?beds?\b/g,'bunk bed').replace(/\bgrey\b/g,'gray').replace(/\bbookshelves\b/g,'bookshelf');
  const key=Object.keys(types).find(k=>new RegExp('\\b'+k+'s?\\b').test(raw));
  const d=key&&!edit?fresh(types[key]):{...design};
  const wood=Object.keys(woods).find(w=>new RegExp('\\b'+w+'\\b').test(raw));
  const steel=/\b(steel|metal|chrome|stainless|iron)\b/.test(raw),black=/black(?:ened)?(?: matte)? (?:steel|metal|iron|frame|legs)/.test(raw);
  const shade=Object.keys(hues).find(c=>new RegExp('\\b'+c+'\\b').test(black?raw.replace('black',''):raw));
  const dims=raw.match(/(\d+(?:\.\d+)?)\s*["”]?\s*(?:x|×|by)\s*(\d+(?:\.\d+)?)\s*["”]?\s*(?:x|×|by)\s*(\d+(?:\.\d+)?)/);
  const error=t=>{el('feedback').textContent=t+' The preview is unchanged.'};
  if(!key&&!edit&&(!wood&&!steel&&!shade&&!dims&&!/feather|plume|cushion|padded|armrest|wood only|wooden|round|square|upholster/.test(raw)||/\b(car|lamp|house|cabinet|dresser|door|boat|bike|wardrobe|art|dragon)\b/.test(raw)))return error('Try a chair, sofa, table, desk, bench, stool, bed or bookshelf.');
  if(dims){
    const values=dims.slice(1).map(Number);
    if(values.some((v,i)=>v<.45*sizes[d.kind][i]||v>2.25*sizes[d.kind][i])||/\b(mm|cm|ft|feet|meters?)\b/.test(raw))return error('Use inches and stay close to the original proportions of '+sizes[d.kind].join(' × ')+'.');
    d.size=values;
  }
  if(wood)d.wood=wood;
  if(steel||black)d.metal=black?'black':'polished';
  if(/wood only|all[- ]wood|wooden (?:legs|frame)|(?:no|remove|without) (?:the )?(?:steel|metal)/.test(raw))d.metal='';
  if(shade)d.color=shade;
  const enabled=pattern=>!new RegExp('(?:no|without|remove|delete|take off) (?:the |any |all )?(?:\\w+ )?(?:'+pattern+')').test(raw);
  if(/feather|plume/.test(raw))d.plumes=enabled('feather|plume');
  const seat=['chair','sofa','stool','bench'].includes(d.kind);
  if(seat&&(/pad|cushion|upholster/.test(raw)||shade&&!d.plumes))d.pad=enabled('pad|cushion|upholster');
  if(['chair','sofa'].includes(d.kind)&&/armchair|armrest|\barms\b/.test(raw))d.arms=enabled('arm');
  if(/table|desk|stool/.test(d.kind)&&/round|circle|circular|oval|square|rectangular/.test(raw)){
    d.round=/round|circle|circular|oval/.test(raw);
    if(!dims&&(d.round&&!/oval/.test(raw)||/square/.test(raw)))d.size=[d.size[0],d.size[0],d.size[2]];
  }
  const unused=raw.replace(/\b(?:a|an|i|would|like|want|build|design|show|me|please|create|make|it|on|to|and|of|give|the|with|in|is|this|its|my|add|put|remove|without|no|only|all|change|use|turn|into|chair|sofa|couch|settee|armchair|bench|stool|bed|bunk|coffee|side|dining|table|desk|bookshelf|bookcase|shelf|steel|metal|matte|polished|chrome|stainless|iron|legs|frame|framework|framing|wood|wooden|feathers?|plumes?|walnut|oak|maple|pine|poplar|cherry|x|by|inches|inch)\b/g,' ').replace(dims?/[\d.×"”]/g:/^$/g,'').replace(/[.,!?-]/g,' ').trim().split(/\s+/).filter(w=>w&&!(Object.hasOwn(hues,w)&&(d.pad||d.plumes||d.kind.includes('bed')||black&&w==='black'))&&!(seat&&/^(padded|cushions?|upholstered|pads?)$/.test(w))&&!(d.arms&&/^(arms|armrests?)$/.test(w))&&!(d.round&&/^(round|oval|circle|circular|top)$/.test(w)));
  if(!key&&unused.length&&!edit)return error('I couldn’t apply that edit. Try “add feathers” or “black steel”.');
  el('feedback').textContent=unused.length?'Only the details in the summary are modeled. Check these words: '+unused.slice(0,8).join(' '):'';
  design=d;example=false;show();
  el('ask').value='';el('ask').placeholder='Try “add feathers” or a new piece';
  if(location.hash)history.replaceState(null,'',location.pathname);
}
el('idea').onsubmit=e=>{e.preventDefault();run(el('ask').value)};
for(const b of el('ideas').children)b.onclick=()=>run(b.textContent);
el('download').onclick=()=>canvas.toBlob(blob=>{
  if(!blob){el('saved').textContent='Save failed. Try a screenshot.';return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=design.wood+'-'+design.kind+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
});
el('share').onclick=async()=>{
  const link=location.origin+'/wood/#'+encodeURIComponent(JSON.stringify([design,+yaw.toFixed(4),+tilt.toFixed(4)]));
  try{await navigator.clipboard.writeText(link);el('saved').textContent='Design link copied.'}catch{el('saved').textContent=link}
};
let start,frame;
function rotate(a,b){yaw=a;tilt=max(-.28,min(1.28,b));if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()})}
canvas.onpointerdown=e=>{start=[e.clientX,e.clientY,yaw,tilt];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(start)rotate(start[2]+(e.clientX-start[0])*.012,start[3]+(e.clientY-start[1])*.008)};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{start=null};
el('ccw').onclick=()=>rotate(yaw-.43,tilt);el('cw').onclick=()=>rotate(yaw+.43,tilt);
function restoreLink(){
  el('feedback').textContent='';
  if(!location.hash){
    design={...fresh('chair'),metal:'polished',pad:true,arms:true};
    yaw=-.62;tilt=.29;example=true;show();return;
  }
  if(location.hash.length<1100)try{
  const [d,a,b]=JSON.parse(decodeURIComponent(location.hash.slice(1)));
  const known=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
  if(known(sizes,d.kind)&&known(woods,d.wood)&&known(hues,d.color)&&['','black','polished'].includes(d.metal)&&
     ['arms','pad','plumes','round'].every(k=>typeof d[k]==='boolean')&&Array.isArray(d.size)&&d.size.length===3&&
     d.size.every((v,i)=>Number.isFinite(v)&&v>=.45*sizes[d.kind][i]&&v<=2.25*sizes[d.kind][i])&&Number.isFinite(a)&&Number.isFinite(b)&&b>=-.28&&b<=1.28){
    design=Object.fromEntries(Object.keys(fresh('chair')).map(k=>[k,d[k]]));yaw=a;tilt=b;example=false;show();return;
  }
  }catch{}
  el('feedback').textContent='That design link could not be read. Try a new description.';
  show();
}
window.addEventListener('hashchange',restoreLink);
restoreLink();
if(new URLSearchParams(location.search).has('piece')){
  el('classic').open=true;el('classic').scrollIntoView();
}
})();
