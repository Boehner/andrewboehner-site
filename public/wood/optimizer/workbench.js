'use strict';
(()=>{
// Integer ten-thousandths of an inch. A flush factory end requires no cut.
const ticks=n=>Math.round(n*10000),fmt=n=>String(Number((n/10000).toFixed(4))),inch=n=>fmt(n)+'″';
const currency=cents=>'$'+(cents/100).toFixed(2);
function capacity(rem,len,k){return rem===len||rem>=len+k}
function pack(parts,len,k){
 if(!parts.length||parts.some(p=>!capacity(len,p.l,k)))throw Error('A part needs longer stock or room for a cut.');
 const sorted=[...parts].sort((a,b)=>b.l-a.l);
 // Best-fit decreasing. Search for a tighter fit only when the lower bound is not reached.
 const bins=[];
 for(const p of sorted){
  let best=null;
  for(const b of bins)if(capacity(b.left,p.l,k)&&(!best||b.left<best.left))best=b;
  if(!best){best={left:len,items:[]};bins.push(best)}
  best.items.push(p);best.left-=p.l+(best.left===p.l?0:k);
 }
 let budget=18000;
 const low=Math.ceil(parts.reduce((t,p)=>t+p.l+k,0)/(len+k));
 if(sorted.length<=48)for(let n=low;n<bins.length&&budget>0;n++){
  const trial=Array.from({length:n},()=>({left:len,items:[]}));
  function fit(i){
   if(i===sorted.length)return true;
   if(--budget<0)return false;
   const p=sorted[i],seen=new Set();
   for(const b of trial){
    const r=b.left;
    if(seen.has(r)||!capacity(r,p.l,k))continue;
    seen.add(r);b.items.push(p);b.left=r-p.l-(r===p.l?0:k);
    if(fit(i+1))return true;
    b.items.pop();b.left=r;
    if(r===len||budget<0)break;
   }
   return false;
  }
  if(fit(0))return trial;
 }
 return bins;
}
const palette=['#285446','#b96535','#546c88','#8c4664','#93752c','#3e7678','#78462d'];
const color=id=>palette[(id.charCodeAt(0)-65)%palette.length];
function node(tag,cls='',text=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
}
function svgNode(tag,attrs,text=''){
 const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 e.textContent=text;return e;
}
function mapStock(bin,L,K,W=0){
 const root=node('div','lo-map'),sheet=!!W,lanes=sheet?bin.items:[bin];
 const x=960/L,y=sheet?x:1,H=sheet?W*y:54;
 const svg=svgNode('svg',{viewBox:'0 0 960 '+H,'aria-hidden':'true',width:'100%'});
 svg.append(svgNode('rect',{width:960,height:H,fill:'#e6ddcd'}));
 let across=0;
 const text=[];
 for(const lane of lanes){
  let at=0;
  const seq=[];
  for(const p of lane.items){
   const w=p.l*x,h=sheet?p.w*y:H,left=at*x,top=across*y;
   const rect=svgNode('rect',{x:left,y:top,width:w,height:h,fill:color(p.id),stroke:'#fffdf7','stroke-width':2});
   const caption=p.id+' · '+(sheet?fmt(p.w)+' × ':'')+inch(p.l);
   rect.append(svgNode('title',{},caption));svg.append(rect);
   if(w>=38&&h>=32)svg.append(svgNode('text',{x:left+w/2,y:top+h/2+10,fill:'white','font-size':30,'font-family':'Arial','font-weight':'bold','text-anchor':'middle'},w>185?p.id+'  '+inch(p.l):p.id));
   const last=seq.at(-1);
   if(last&&last.cap===caption)last.n++;else seq.push({cap:caption,n:1});
   at+=p.l+K;
  }
  const order=seq.map(s=>(s.n>1?s.n+' × ':'')+s.cap).join('   /   ');
  text.push((sheet?'Rip '+inch(lane.l)+' wide → ':'')+order+'   ·   '+inch(lane.left)+' left');
  across+=lane.l+K;
 }
 root.append(svg);
 for(const line of text)root.append(node('div','lo-line',line));
 if(sheet)root.append(node('div','lo-line','Uncut strip remaining · '+inch(bin.left)+' wide'));
 return root;
}
function number(el,min,max,what,places=4){
 const v=el.value.trim(),n=Number(v);
 if(!v||!/^\d*\.?\d+$/.test(v)||!Number.isFinite(n)||n<min||n>max||(v.split('.')[1]||'').length>places)
  throw Error(what+' must be '+min+'–'+max+(places?' (up to '+places+' decimal places).':' in whole numbers.'));
 return n;
}
function stats(...items){
 const box=node('div','lo-stats');
 for(const [value,caption] of items){
  const stat=node('div');stat.append(node('strong','',value),node('span','',caption));box.append(stat);
 }
 return box;
}
function sketch(parent,bins,length,k){
 bins.forEach((b,i)=>{
  const row=node('div','lo-stock');row.append(node('b','','Board '+(i+1)),mapStock(b,length,k));parent.append(row);
 });
}
const get=id=>document.getElementById('lo-'+id);
const rates={96:'6.00',120:'7.50',144:'9.00'};
function render(){
 const width=+get('width').value,L=ticks(+get('stock').value),k=ticks(+get('kerf').value/1000);
 get('size').textContent=width+'″';get('width').setAttribute('aria-valuetext',width+' inches');
 const box=get('result');box.replaceChildren();
 const items=[['A',4,width-2],['B',6,19],['C',4,33.75]].flatMap(([id,q,l])=>Array.from({length:q},()=>({id,l:ticks(l)})));
 const bins=pack(items,L,k);
 const total=L*bins.length,rem=bins.reduce((s,b)=>s+b.left,0),used=items.reduce((s,p)=>s+p.l,0);
 let cost='—';
 try{cost=currency(Math.round(number(get('rate'),0,9999,'Board price',2)*100)*bins.length)}
 catch(e){box.append(node('p','lo-error',e.message))}
 const summary=stats([bins.length,'2×4 boards'],[cost,'Lumber estimate'],[inch(rem),'Total offcuts'],[inch(total-used-rem),'Blade loss']);
 summary.setAttribute('role','status');box.append(summary);
 box.append(node('h3','','Buy '+bins.length+' × '+L/ticks(12)+' ft 2×4s'),node('p','','4 long rails at '+(width-2)+'″ · 6 cross rails at 19″ · 4 legs at 33.75″'));
 sketch(box,bins,L,k);
}
get('stock').onchange=()=>{get('rate').value=rates[get('stock').value];render()};
get('rate').oninput=()=>{rates[get('stock').value]=get('rate').value;render()};
get('width').oninput=get('kerf').onchange=render;
render();

})();
