'use strict';
(()=>{
 if(window.self!==window.top){document.body.replaceChildren();return}
 const el=id=>document.getElementById(id),show=(id,visible)=>el(id).hidden=!visible;
 const note=text=>el('msg').textContent=text;
 const api='https://wood-studio-delivery.onrender.com/pro/';
 const key='wood-pro-access-v1';
 let access='',checkout='',busy=false;
 let returned=new URLSearchParams(location.hash.slice(1)).get('paid');
 if(location.hash||location.search)history.replaceState(null,'','/wood/pro/');
 if(!/^cs_live_[a-zA-Z0-9]{16,250}$/.test(returned||''))returned='';
 try{access=sessionStorage.getItem(key)||''}catch{}
 function keep(value){
  access=value;
  try{
   if(value)sessionStorage.setItem(key,value);
   else sessionStorage.removeItem(key);
  }catch{} // The buyer saves a separate code before leaving this tab.
 }
 async function post(route,code,download=false){
  const res=await fetch(api+route,{method:'POST',body:JSON.stringify({access,code}),
   headers:{'Content-Type':'application/json'},credentials:'omit',redirect:'error',cache:'no-store',
   referrerPolicy:'no-referrer',signal:AbortSignal.timeout(90000)});
  if(!res.ok){
   const error=await res.json().catch(()=>({}));
   throw Error(error.error||'Could not check your order. Try again before paying.');
  }
  return download?res.blob():res.json();
 }
 function reset(){
  checkout='';el('saved').checked=false;el('pay').disabled=true;
  for(const id of ['buy','files','save','go','recovery','forget','refresh'])show(id,false);
  el('code').textContent='';el('input').value='';
  show('offer',true);show('restore',true);
  el('eyebrow').textContent='One-time purchase';
  el('heading').replaceChildren('$2 ',Object.assign(document.createElement('span'),{textContent:'USD'}));
 }
 async function run(fn){
  if(busy)return;
  busy=true;
  const timer=setTimeout(()=>note('Opening your library… This can take a minute.'),3500);
  try{await fn()}catch(error){
   show('buy',false);show('go',false);show('refresh',true);
   note(error.name==='Error'?error.message:'We couldn’t reach your library. Check access again before paying.');
  }finally{clearTimeout(timer);busy=false}
 }
 function recover(){
  reset();show('restore',false);show('recovery',true);note('Enter your saved code to check your purchase.');
  el('input').focus();
 }
 function display(r){
  reset();
  if(r.code)keep(r.code);
  const paid=r.status==='paid';
  show('forget',!!access);show('refresh',!!access||!r.enabled);show('restore',!paid);
  if(paid){
   show('files',true);show('save',true);show('offer',false);
   el('heading').textContent='Your downloads';el('eyebrow').textContent='Payment confirmed';
   el('code').textContent=access;note('');return;
  }
  if(r.status==='pending'){note('Stripe is confirming your payment. Check access again in a moment.');return}
  if(!['none','open'].includes(r.status)){note('Contact order support before paying again.');return}
  if(!r.enabled){note('Sales are closed. You can still restore your purchase.');return}
  show('buy',true);
  note(r.status==='open'?'You have an unfinished checkout. If you paid, check access again before starting over.':'');
 }
 async function check(){
  if(returned&&!access){recover();note('Back from Stripe? Enter the private code you saved before payment.');return}
  const result=returned?await post('return',returned):await post('status');
  returned='';display(result);
 }
 el('start').onclick=()=>run(async()=>{
  const r=await post('start');
  if(new URL(r.url).origin!=='https://buy.stripe.com'||!r.code)throw Error('Checkout unavailable.');
  reset();note('');keep(r.code);checkout=r.url;el('code').textContent=access;
  show('save',true);show('go',true);show('forget',true);show('refresh',true);
  el('save').scrollIntoView({block:'center'});
 });
 el('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(access);note('Code copied. Keep it somewhere private.')}
  catch{note('Select the code and copy it manually.')}
 };
 el('saved').onchange=()=>el('pay').disabled=!el('saved').checked;
 el('pay').onclick=()=>{
  if(!busy&&checkout&&el('saved').checked){el('pay').disabled=true;location.assign(checkout)}
 };
 el('restore').onclick=()=>{if(!busy)recover()};
 el('apply').onclick=()=>run(async()=>{
  const code=el('input').value.trim();el('input').value='';
  if(!code){note('Enter your saved code.');return}
  const r=await post('restore',code);
  if(r.status==='none'){note('No matching payment yet. Check your code or contact order support.');return}
  if(r.status==='open')keep(code);
  returned='';display(r);
 });
 el('input').onkeydown=e=>{if(e.key==='Enter')el('apply').click()};
 el('cancel').onclick=()=>run(async()=>{returned='';await check()});
 el('refresh').onclick=()=>run(check);
 el('forget').onclick=()=>{
  if(!busy&&confirm('Clear access from this tab? You’ll need your saved code to restore it.')){
   keep('');location.replace('/wood/pro/');
  }
 };
 for(const button of document.querySelectorAll('[data-file]')){
  button.onclick=()=>run(async()=>{
   const name=button.dataset.file;
   const blob=await post(name,undefined,true);
   const link=document.createElement('a');
   link.href=URL.createObjectURL(blob);link.download=name;document.body.append(link);
   link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
   note('Download requested. Check your downloads for '+name+'.');
  });
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 run(check);
})();
