'use strict';
for (const piece of document.querySelectorAll('.sig-piece')) {
  const img=piece.querySelector('img'), button=piece.querySelector('button');
  const open={src:img.src,alt:img.alt};
  const closed={src:img.dataset.closed,alt:img.dataset.closedAlt};
  let showingOpen=true;
  button.hidden=false;
  button.addEventListener('click',()=>{
    showingOpen=!showingOpen;
    const next=showingOpen?open:closed;
    img.src=next.src;
    img.alt=next.alt;
    button.textContent=showingOpen?'See closed':'See open';
  });
}
