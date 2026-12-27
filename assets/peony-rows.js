/* Horizontal rows: arrows on desktop, plain swipe on touch. */
(function(){
  document.querySelectorAll('[data-row]').forEach(function(row){
    var nav=row.parentNode.querySelector('[data-row-nav]');
    if(!nav) return;
    var b=nav.querySelectorAll('button');
    function sync(){
      nav.hidden=row.scrollWidth<=row.clientWidth+2;
      b[0].disabled=row.scrollLeft<=2;
      b[1].disabled=row.scrollLeft>=row.scrollWidth-row.clientWidth-2;
    }
    nav.addEventListener('click',function(e){var t=e.target.closest('button');if(t)row.scrollBy({left:Number(t.dataset.dir)*row.clientWidth*.8,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
    row.addEventListener('scroll',sync,{passive:true});
    window.addEventListener('resize',sync);
    sync();
  });
  document.querySelectorAll('[data-ticker-pause]').forEach(function(p){
    p.addEventListener('click',function(){
      var off=p.parentNode.classList.toggle('is-paused');
      p.setAttribute('aria-label',off?'Play moving text':'Pause moving text');
      p.textContent=off?'\u25B6':'\u275A\u275A';
    });
  });
})();
