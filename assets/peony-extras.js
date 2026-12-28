/* Light colour preview, device comparison, saved and recently viewed products. */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  function el(t,c,x){var n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n}

  $$('[data-led]').forEach(function(box){
    function sync(){var i=$('input:checked',box);if(!i)return;$('[data-led-matrix]',box).setAttribute('values',i.dataset.matrix);$('[data-led-name]',box).textContent=i.value}
    box.addEventListener('change',sync);window.addEventListener('pageshow',sync);sync();
  });

  $$('[data-compare]').forEach(function(box){
    var form=$('[data-compare-form]',box),cards=$$('[data-device]',box),picked=[],tray=$('[data-compare-tray]',box),result=$('[data-compare-result]',box),open=$('[data-compare-open]',box),count=$('[data-compare-count]',box);
    if(!cards.length){box.hidden=true;return}
    ['area','format'].forEach(function(k){cards.map(function(c){return c.dataset[k]}).filter(function(v,i,a){return v&&a.indexOf(v)===i}).sort().forEach(function(v){form.elements[k].add(new Option(v,v))})});
    form.hidden=false;
    function filter(){
      var f=form.elements,n=0;
      cards.forEach(function(c){var ok=(!f.area.value||c.dataset.area===f.area.value)&&(!f.format.value||c.dataset.format===f.format.value)&&(!f.price.value||Number(c.dataset.cents)<=Number(f.price.value));c.hidden=!ok;if(ok)n++});
      count.textContent=n+(n===1?' device':' devices');$('[data-compare-empty]',box).hidden=n>0;
    }
    function tableDraw(){
      var t=$('[data-compare-table]',box);t.textContent='';
      var h=t.createTHead().insertRow();h.appendChild(el('td'));
      picked.forEach(function(c){var th=el('th');th.scope='col';var a=el('a','',c.dataset.title);a.href=c.dataset.url;th.appendChild(a);h.appendChild(th)});
      var b=t.createTBody();
      [['Price','price'],['Area','area'],['Format','format'],['Technology','technology'],['Power','power'],['Good to know','detail']].forEach(function(r){
        var row=b.insertRow(),th=el('th','',r[0]);th.scope='row';row.appendChild(th);
        picked.forEach(function(c){row.appendChild(el('td','',c.dataset[r[1]]||'See product page'))});
      });
    }
    function sync(){
      tray.hidden=!picked.length;$('[data-compare-picked]',box).textContent=picked.map(function(c){return c.dataset.title}).join(' · ');
      open.disabled=picked.length<2;open.textContent=picked.length<2?'Pick one more to compare':'Compare '+picked.length+' devices';
      cards.forEach(function(c){var i=$('[data-compare-check]',c);i.checked=picked.indexOf(c)>-1;i.disabled=picked.length>2&&!i.checked});
      if(picked.length<2)result.hidden=true;else tableDraw();
    }
    form.addEventListener('change',filter);form.addEventListener('submit',function(e){e.preventDefault()});
    box.addEventListener('change',function(e){if(!e.target.matches('[data-compare-check]'))return;var c=e.target.closest('[data-device]'),i=picked.indexOf(c);if(e.target.checked){if(i<0&&picked.length<3)picked.push(c)}else if(i>-1)picked.splice(i,1);sync()});
    open.addEventListener('click',function(){result.hidden=false;result.focus({preventScroll:true});result.scrollIntoView({block:'nearest'})});
    $('[data-compare-clear]',box).addEventListener('click',function(){picked=[];sync()});
    form.reset();filter();sync();
  });

  /* Estimated arrival, counted in working days from today in London. Bank holidays: England and Wales. */
  var OFF='2026-12-25 2026-12-28 2027-01-01 2027-03-26 2027-03-29 2027-05-03 2027-05-31 2027-08-30 2027-12-27 2027-12-28 2028-01-03 2028-04-14 2028-04-17 2028-05-01 2028-05-29 2028-08-28 2028-12-25 2028-12-26'.split(' ');
  function arrival(n){
    var p=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()).split('-'),d=new Date(Date.UTC(+p[0],p[1]-1,+p[2]));
    while(n>0){d.setUTCDate(d.getUTCDate()+1);var w=d.getUTCDay();if(w&&w<6&&OFF.indexOf(d.toISOString().slice(0,10))<0)n--}
    return [d.getUTCDate(),new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',month:'long'}).format(d)];
  }
  $$('[data-eta]').forEach(function(e){try{var a=arrival(+e.dataset.min),b=arrival(+e.dataset.max);e.textContent='Order today: estimated '+a[0]+(a[1]===b[1]?'':' '+a[1])+' to '+b[0]+' '+b[1];e.hidden=false}catch(x){}});

  /* Saved and recently viewed */
  var KS='peony-saved',KR='peony-seen',root=(window.Shopify&&Shopify.routes&&Shopify.routes.root)||'/';
  function read(k){try{var v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v.filter(function(h){return /^[\w%\u0080-\uffff-]+$/.test(h)}).slice(0,12):[]}catch(e){return []}}
  function write(k,v){try{localStorage.setItem(k,JSON.stringify(v.slice(0,12)));return true}catch(e){return false}}
  var btn=$('[data-wish]'),here=btn?btn.dataset.handle:null,cache={};
  function get(h){return cache[h]||(cache[h]=fetch(root+'products/'+h+'.js').then(function(r){return r.ok?r.json():null}).catch(function(){return null}))}
  function money(c){return window.PeonyCart?PeonyCart.money(c):'£'+(c/100).toFixed(2)}
  function card(p,saved){
    var a=el('article','product-card'),l=el('a'),m=el('div','card-media'),i=el('img');l.href=root+'products/'+p.handle;
    if(p.featured_image){i.src=p.featured_image+(p.featured_image.indexOf('?')>-1?'&':'?')+'width=500';i.alt='';i.width=500;i.height=500;i.loading='lazy';m.appendChild(i)}
    var c=el('div','card-content');c.appendChild(el('h3','',p.title));c.appendChild(el('span','price',(p.price_varies?'From ':'')+money(p.price_min||p.price)));
    l.appendChild(m);l.appendChild(c);a.appendChild(l);
    var w=el('div','card-buy');
    if(saved){var x=el('button','card-buy__btn card-buy__btn--quiet','Remove');x.type='button';x.setAttribute('aria-label','Remove '+p.title+' from saved');x.addEventListener('click',function(){write(KS,read(KS).filter(function(h){return h!==p.handle}));draw()});w.appendChild(x)}
    else{var v=el('a','card-buy__btn','View product');v.href=l.href;v.setAttribute('aria-label','View '+p.title);w.appendChild(v)}
    a.appendChild(w);return a;
  }
  var turn=0;
  function draw(){
    if(btn){var on=read(KS).indexOf(here)>-1;btn.setAttribute('aria-pressed',String(on));$('span',btn).textContent=on?'Saved':'Save for later'}
    var box=$('[data-recent]');if(!box)return;var my=++turn;
    var saved=read(KS),seen=read(KR).filter(function(h){return h!==here&&saved.indexOf(h)<0}).slice(0,8);
    Promise.all([Promise.all(saved.map(get)),Promise.all(seen.map(get))]).then(function(r){
      if(my!==turn)return;var any=false;
      [['saved',r[0]],['seen',r[1]]].forEach(function(s){var w=$('[data-recent-list="'+s[0]+'"]',box),g=$('[data-items]',w),l=s[1].filter(Boolean);g.textContent='';l.forEach(function(p){g.appendChild(card(p,s[0]==='saved'))});w.hidden=!l.length;if(l.length)any=true});
      box.hidden=!any;
    });
  }
  if(btn){btn.hidden=false;btn.addEventListener('click',function(){var s=read(KS),i=s.indexOf(here);if(i>-1)s.splice(i,1);else s.unshift(here);write(KS,s);draw()})}
  /* Browsing history is kept only when the shopper's cookie choice allows preferences. Saving is their own action. */
  function consent(cb){
    var S=window.Shopify;function ok(){return !!(S.customerPrivacy&&S.customerPrivacy.preferencesProcessingAllowed())}
    if(!S||!S.loadFeatures)return cb(!S);
    S.loadFeatures([{name:'consent-tracking-api',version:'0.1'}],function(e){cb(!e&&ok());document.addEventListener('visitorConsentCollected',function(){cb(ok())})});
  }
  function start(){draw();consent(function(ok){if(ok){if(here)write(KR,[here].concat(read(KR).filter(function(h){return h!==here})))}else{try{localStorage.removeItem(KR)}catch(e){}}draw()})}
  if(document.readyState==='complete')start();else window.addEventListener('load',start);
  window.addEventListener('storage',function(e){if(e.key===KS)draw()});
})();
