'use strict';
const $ = id => document.getElementById(id);
function read(id) {
  const raw = $(id).value.trim();
  const match = /^(?:(\d+)\s+)?(\d+)\/(\d+)$/.exec(raw);
  const x = match ? Number(match[1] || 0) + match[2]/match[3] :
    /^(?:\d+\.?\d*|\.\d+)$/.test(raw) ? Number(raw) : NaN;
  if (!(x >= 0 && x <= 1000000)) throw Error('Enter a number between 0 and 1,000,000. Use 1 1/2 for mixed numbers.');
  return x;
}
const fmt = x => x.toLocaleString('en-US', {maximumFractionDigits:5});
function result() {
  if ($('count')) {
    const count = read('count');
    const volume = read('thick')*read('wide')*read('long')*count/12;
    if (!Number.isInteger(count) || !volume) return 'Use positive dimensions and a whole number of boards.';
    const price = $('price').value.trim() ? read('price') : null;
    if (volume * Math.max(1,price) > 1e12) return 'Try a smaller quantity.';
    return (volume < .000005 ? '<0.00001' : fmt(volume)) + (volume===1?' board foot':' board feet') +
      (price===null?'':' · '+(price*volume).toLocaleString('en-US',{style:'currency',currency:'USD'}));
  }
  const inches = read('measure') / ($('unit').selectedIndex ? 25.4 : 1);
  const ticks = Math.round(inches*64), whole = Math.floor(ticks/64);
  let n = ticks%64, d = 64;
  while(n && !(n%2)){ n/=2; d/=2; }
  const fraction = n ? (whole ? whole+' ' : '')+n+'/'+d : String(whole);
  return fmt(inches)+' in · '+fmt(inches*25.4)+' mm · '+fraction+' in (nearest 1/64)';
}
function update(){
  try { $('answer').textContent = result(); }
  catch(e){ $('answer').textContent = e.message; }
}
document.addEventListener('input', update);
update();
