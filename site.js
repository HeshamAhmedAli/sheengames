const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const lang = $('#lang'), menu = $('#menu'), links = $('#links');
let ar = new URLSearchParams(location.search).get('lang') === 'ar' || location.hash === '#ar';
function localize() {
  document.documentElement.lang = ar ? 'ar' : 'en';
  document.documentElement.dir = ar ? 'rtl' : 'ltr';
  for (const el of $$('[data-ar]')) {
    if (!el.dataset.en) el.dataset.en = el.textContent;
    el.textContent = (ar ? el.dataset.ar : el.dataset.en).replaceAll("Joy Rider","Joy\u00a0Rider");
  }
  lang.querySelector('span').textContent = ar ? 'English' : 'العربية';
  lang.querySelector('span').lang = ar ? 'en' : 'ar';
  for (const el of $$('[data-translate-link]')) {
    const url = new URL(el.href);
    if (ar) url.searchParams.set('lang','ar');
    else url.searchParams.delete('lang');
    el.href = url.href;
  }
  for(const [selector,en,arabic] of [['#menu','Menu','القائمة'],['.close','Close','إغلاق'],['[data-slide="1"],[data-step="1"]','Next city','المدينة التالية'],['[data-slide="-1"],[data-step="-1"]','Previous city','المدينة السابقة']]){
    $$(selector).forEach(button=>button.setAttribute('aria-label',ar?arabic:en));
  }
}
localize();
lang.onclick = () => {
  ar = !ar;
  const url = new URL(location.href);
  if (ar) url.searchParams.set('lang', 'ar');
  else url.searchParams.delete('lang');
  if (['#ar','#en'].includes(url.hash)) url.hash = '';
  history.replaceState(null,'',url);
  localize();
};
if(menu) {
  function toggle(open) {
    links.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.onclick = () => toggle(!links.classList.contains('open'));
  document.addEventListener('click',e=>{ if (!menu.contains(e.target)) toggle(false) });
  document.addEventListener('keydown',e=>{if(e.key==='Escape' && links.classList.contains('open')){toggle(false); menu.focus()}});
  const nav = $$('#links a');
  function activeSection(){
    const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight-2;
    let selected = nav.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.35).pop() || nav[0];
    if(atBottom) selected=location.hash==='#studio' && $('#studio').getBoundingClientRect().top>=0?nav[2]:nav[3];
    for(const a of nav) {
      if(a===selected) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    }
  }
  ['scroll','resize','hashchange'].forEach(evt=>addEventListener(evt,activeSection,{passive:true}));
  activeSection();
}
const player=$('#player'), gallery=$('#gallery');
if(player){
  const film=$('video');
  $('#watch').onclick=()=>{player.showModal();film.play().catch(()=>{film.controls=true})};
  player.addEventListener('close',()=>{film.pause();film.currentTime=0});
  for (const dlg of [gallery,player]) {
    dlg.querySelector('.close').onclick=()=>dlg.close();
    dlg.addEventListener('click',e=>{
      const r=dlg.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dlg.close();
    });
  }
  const descriptions=[
    ['Ditch the police on the Corniche, then jump into the Nile and grab a boat.','اهرب من الشرطة على الكورنيش، وانطّ في النيل عشان تكمل بمركب.'],
    ['Grab a bike by the Seine and slip past the patrols at the Arc de Triomphe.','اركب عجلة على ضفاف السين وعدّي من الدوريات عند قوس النصر.'],
    ['Cross Tower Bridge with the double-deckers, then hit the kart track.','عدّي جسر البرج وسط الأتوبيسات الحمراء وجرّب حلبة الكارتينج.'],
    ['Take the controls of a tiny race car and fly through the giant koi.','اتحكّم في عربية سباق صغيرة وانطلق من جوّه سمكة الكوي العملاقة.']
  ];
  const cards=$$('[data-city]');
  let current=0;
  function show(index){
    current=(index+cards.length)%cards.length;
    const card=cards[current];
    $('.scene').src=card.querySelector('img').src;
    $('#cityName').textContent=card.textContent;
    $('#cityDetail').textContent=descriptions[current][Number(ar)];
    $('.scene').alt=card.textContent+' — Joy Rider';
    if(!gallery.open) gallery.showModal();
  }
  cards.forEach((card,i)=>card.onclick=()=>show(i));
  for (const button of $$('[data-step]')) button.onclick=()=>show(current+Number(button.dataset.step));
  gallery.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight') show(current+1);
    if(e.key==='ArrowLeft') show(current-1);
  });
  const cities=$('#cities');
  for(const button of $$('[data-slide]'))button.onclick=()=>{
    if((Number(button.dataset.slide)>0)!==ar) cities.append(cities.firstElementChild);
    else cities.prepend(cities.lastElementChild);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      cities.animate([{transform:'translateX('+Number(button.dataset.slide)*16+'px)',opacity:.75},{transform:'none',opacity:1}],{duration:210,easing:'ease-out'});
  };
}

