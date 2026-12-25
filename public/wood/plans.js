'use strict';
(() => {
  if (/^\/wood\/?$/.test(location.pathname)) {
    const legacy = () => {
      const query = new URLSearchParams(location.search);
      if (query.has('piece') || query.has('wood') || /^#(?:%5B|\[)/i.test(location.hash)) {
        location.replace('/wood/preview/' + location.search + location.hash);
      }
    };
    window.addEventListener('hashchange',legacy);
    legacy();
    return;
  }
  document.getElementById('print').onclick=()=>window.print();
  document.getElementById('copy').onclick=async()=>{
    const url=document.querySelector('link[rel="canonical"]').href;
    const status=document.getElementById('message');
    try {await navigator.clipboard.writeText(url);status.textContent='Plan link copied.'}
    catch {status.textContent=url}
  };
})();
