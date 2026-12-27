/* Horizontal rows: pager under the row, plain swipe on touch. */
(function(){
  document.querySelectorAll('[data-row]').forEach(function(row){
    var nav=row.parentNode.querySelector('[data-row-nav]');
    if(!nav) return;
    var b=nav.querySelectorAll('button'),count=nav.querySelector('[data-row-count]');
    function step(){return row.children.length>1?row.children[1].offsetLeft-row.children[0].offsetLeft:row.clientWidth}
    function sync(){
      var max=row.scrollWidth-row.clientWidth;
      nav.hidden=max<=2;
      var pages=Math.ceil((max-2)/step())+1;
      count.textContent=(row.scrollLeft>=max-2?pages:Math.min(pages,Math.round(row.scrollLeft/step())+1))+'/'+pages;
      b[0].disabled=row.scrollLeft<=2;
      b[1].disabled=row.scrollLeft>=row.scrollWidth-row.clientWidth-2;
    }
    nav.addEventListener('click',function(e){var t=e.target.closest('button');if(t)row.scrollBy({left:Number(t.dataset.dir)*step(),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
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
