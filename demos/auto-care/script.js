'use strict';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const nav=document.querySelector('#nav'),menu=document.querySelector('.menu-toggle');
const header = menu.closest('header');
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) closeMenu();
});
matchMedia('(max-width: 760px)').addEventListener('change', closeMenu);
function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню');nav.classList.remove('open')}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');nav.classList.toggle('open',open)});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus()}});
if('IntersectionObserver' in window&&!reduced.matches){const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.07});document.documentElement.classList.add('js');document.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}
// A short scroll gesture starts a time-based, one-shot sequence. No ongoing scroll capture.
const track=document.querySelector('.hero-track'),scene=document.querySelector('.hero-scene'),copy=scene.querySelector('.hero-copy'),services=document.querySelector('#services');
const photos=[...document.querySelectorAll('.photo, .gallery-item, .lens-stage')];
const smokeLayers = [...scene.querySelectorAll('.smoke[data-src]')];
const compactScene = matchMedia('(max-width: 760px)');
function loadSmoke() {
  const source = compactScene.matches ? 'assets/smoke-768w.webp' : smokeLayers[0].dataset.src;
  smokeLayers.forEach(image => {
    if (image.getAttribute('src') !== source) image.src = source;
  });
}
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),phase=(n,a,b)=>clamp((n-a)/(b-a)),smooth=n=>n*n*(3-2*n);
let state='ready',frame=0,ticking=false,gesture=0,touchY=null,lastWheel=0,ignoreUntil=0,launchTimer=0,veil=null,launchTarget=0;
const props=(values)=>{for(const [k,v] of Object.entries(values))scene.style.setProperty(k,v)};
const instant=y=>window.scrollTo({top:y,behavior:'instant'});
const atTop=()=>window.scrollY<28;
function removeVeil(){if(veil){veil.remove();veil=null;}}
function createVeil(){removeVeil();veil=document.createElement('div');veil.className='launch-veil';veil.setAttribute('aria-hidden','true');for(let i=0;i<2;i++){const img=document.createElement('img');img.src=smokeLayers[0].src;img.alt='';img.className='veil-cloud veil-cloud-'+i;veil.append(img)}document.body.append(veil);return veil;}
function clearMotion(){cancelAnimationFrame(frame);clearTimeout(launchTimer);removeVeil();document.documentElement.classList.remove('launch-active');scene.removeAttribute('style');scene.removeAttribute('data-exited');copy.inert=false;gesture=0;}
function resetMotion(){clearMotion();state='ready';}
function stopMotion(complete=false){if(complete&&state==='playing'){instant(launchTarget);services.querySelector('.section-head')?.classList.add('visible');}clearMotion();state='done';ignoreUntil=performance.now()+350;schedule();}
function startLaunch(){if(state!=='ready'||reduced.matches)return;state='playing';gesture=0;loadSmoke();document.documentElement.classList.add('launch-active');instant(0);
 const start=performance.now(),distance=scene.clientWidth+scene.querySelector('.car-track').offsetWidth*.75;
 launchTarget=Math.max(0,services.getBoundingClientRect().top+scrollY+2);
 const duration=1750;
 // The veil exists only during the handoff. It is removed even if a frame is skipped.
 launchTimer=setTimeout(()=>{if(state==='playing')stopMotion(true)},duration+180);
 function step(now){if(state!=='playing')return;const t=clamp((now-start)/duration),roll=phase(t,0,.57),drive=phase(t,.13,.56),accelerate=drive*drive*drive;
  const trailIn=smooth(phase(t,.19,.39)),trailOut=1-smooth(phase(t,.50,.77)),drift=phase(t,.19,.78);
  props({'--car-x':`${accelerate*distance}px`,'--car-blur':`${Math.sin(Math.PI*drive)*.35}px`,'--spin':`${roll*270+drive*drive*1550}deg`,'--wheel-opacity':1,'--smoke-opacity':trailIn*trailOut,'--smoke-x':`${-33+drift*65}%`,'--smoke-scale':.62+drift*1.25,'--smoke-rise':`${-drift*38}%`,'--mark-opacity':1-smooth(phase(t,.40,.69)),'--mark-y':`${-smooth(phase(t,0,.65))*35}px`,'--copy-opacity':1-smooth(phase(t,.10,.29)),'--wash':0});
  if(t>.29){scene.dataset.exited='true';copy.inert=!copy.contains(document.activeElement)}
  if(t>=.48&&t<1){const layer=veil||createVeil(),d=phase(t,.48,1),alpha=smooth(phase(t,.48,.64))*(1-smooth(phase(t,.68,.99)));layer.style.opacity=String(alpha*.78);layer.style.setProperty('--drift',`${-24+d*72}%`);layer.style.setProperty('--rise',`${15-d*66}%`);layer.style.setProperty('--grow',String(1+d*.65));layer.style.setProperty('--drift-back',`${-36+d*50}%`);layer.style.setProperty('--rise-back',`${28-d*80}%`);}
  if(t>=.61){services.querySelector('.section-head')?.classList.add('visible');instant(launchTarget*smooth(phase(t,.61,.88)));}else instant(0);
  if(t<1)frame=requestAnimationFrame(step);else stopMotion(true);
 }frame=requestAnimationFrame(step);
}
// A hidden tab or interrupted page must not retain a transition layer.
addEventListener('pagehide',()=>{if(state==='playing')stopMotion(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')stopMotion(false)});
function wheelInput(e){if(reduced.matches||e.ctrlKey||nav.classList.contains('open')||document.querySelector('dialog[open]')||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;if(state==='playing'){if(e.cancelable)e.preventDefault();return;}if(state!=='ready'||!atTop()||e.deltaY<=0)return;const now=performance.now();if(now-lastWheel>240)gesture=0;lastWheel=now;gesture+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);if(e.cancelable)e.preventDefault();if(gesture>=18)startLaunch();}
addEventListener('wheel',wheelInput,{passive:false});
addEventListener('touchstart',e=>{touchY=e.touches.length===1?e.touches[0].clientY:null},{passive:true});
addEventListener('touchmove',e=>{if(reduced.matches||nav.classList.contains('open')||document.querySelector('dialog[open]')||touchY===null||e.touches.length!==1)return;if(state==='playing'){if(e.cancelable)e.preventDefault();return;}if(state==='ready'&&atTop()&&touchY-e.touches[0].clientY>0){if(e.cancelable)e.preventDefault();if(touchY-e.touches[0].clientY>18)startLaunch();}},{passive:false});
addEventListener('touchend',()=>{touchY=null},{passive:true});addEventListener('touchcancel',()=>{touchY=null},{passive:true});
addEventListener('keydown',e=>{if(e.key==='Escape'&&state==='playing'){stopMotion(true);services.focus({preventScroll:true});return}if(reduced.matches||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('a,button,input,select,textarea,summary,[contenteditable]'))return;if(['ArrowDown','PageDown',' '].includes(e.key)&&(state==='playing'||state==='ready'&&atTop())){e.preventDefault();if(state==='ready')startLaunch();}});
// Explicit navigation always wins over the cinematic sequence.
document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{if(state==='playing')stopMotion();if(a.getAttribute('href')==='#top'){resetMotion();ignoreUntil=performance.now()+400;}else if(state==='ready'){state='done';ignoreUntil=performance.now()+800;}}));
function renderMotion(){ticking=false;if(reduced.matches)return;const vh=innerHeight;for(const photo of photos){const r=photo.getBoundingClientRect();if(r.bottom>0&&r.top<vh){const limit=Math.min(innerWidth>760?34:18,r.height*.065);const shift=clamp((vh*.5-r.top-r.height*.5)*.085,-limit,limit);photo.style.setProperty('--photo-shift',`${shift}px`);photo.style.setProperty('--photo-scale',String(1+2*limit/r.height+.02));}}
 if(state==='done'&&performance.now()>ignoreUntil){if(scrollY<5)resetMotion();else if(scene.dataset.exited==='true'&&scrollY<scene.offsetHeight*.65){scene.removeAttribute('style');scene.removeAttribute('data-exited');copy.inert=false;}}
 // Scrollbar dragging and other explicit deep navigation remain native.
 if(state==='ready'&&scrollY>28)state='done';
}
function schedule(){if(!ticking){ticking=true;requestAnimationFrame(renderMotion)}}
function configureMotion(){resetMotion();document.documentElement.classList.toggle('motion-ready',!reduced.matches);if(reduced.matches)photos.forEach(p=>{p.style.removeProperty('--photo-shift');p.style.removeProperty('--photo-scale')});schedule()}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});reduced.addEventListener?.('change',configureMotion);configureMotion();
// The macro callout is part of the artwork, not a slider.
const categoryButtons=[...document.querySelectorAll('[data-category]')];
const priceTabs=[...document.querySelectorAll('[data-price-tab]')];
const priceGroups=[...document.querySelectorAll('[data-group]')];
let selectedCategory=1;
function chooseCategory(n){selectedCategory=n;categoryButtons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.category)===n)));priceGroups.forEach(g=>g.querySelectorAll('.price-value').forEach(v=>v.hidden=Number(v.dataset.cat)!==n));syncQuote();}
const pageSize=5, pricePagination=document.querySelector('.price-pagination'), pageCount=document.querySelector('#price-page-count'), prevPrice=document.querySelector('#price-prev'), nextPrice=document.querySelector('#price-next');
let activePriceGroup=0, pricePage=0;
function renderPricePage(){
 const group=priceGroups.find(g=>Number(g.dataset.group)===activePriceGroup), rows=[...group.querySelectorAll('.price-entry')], pages=Math.ceil(rows.length/pageSize);
 pricePage=clamp(pricePage,0,pages-1);
 rows.forEach((row,i)=>{row.hidden=i<pricePage*pageSize||i>=(pricePage+1)*pageSize;if(row.hidden)row.querySelectorAll('details[open]').forEach(d=>d.open=false)});
 pricePagination.hidden=false;
 pageCount.textContent=`${pricePage*pageSize+1}–${Math.min((pricePage+1)*pageSize,rows.length)} из ${rows.length} услуг`;
 prevPrice.disabled=pricePage===0;nextPrice.disabled=pricePage>=pages-1;
}
function chooseGroup(n){activePriceGroup=n;pricePage=0;priceTabs.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.priceTab)===n)));priceGroups.forEach(g=>{g.hidden=Number(g.dataset.group)!==n;g.querySelectorAll('details[open]').forEach(d=>d.open=false)});renderPricePage();}
prevPrice.addEventListener('click',()=>{pricePage--;renderPricePage()});nextPrice.addEventListener('click',()=>{pricePage++;renderPricePage()});
// Keep catalogue height independent of selected group, price category or page.
const priceMain=document.querySelector('.price-main'), priceContent=document.querySelector('#price-content');
const priceDetailDialog=document.createElement('dialog');
priceDetailDialog.id='price-detail-dialog';priceDetailDialog.setAttribute('aria-labelledby','price-detail-title');
priceDetailDialog.innerHTML='<div class="dialog-head"><h2 id="price-detail-title"></h2><button type="button">Закрыть</button></div><div class="price-description"></div>';
document.body.append(priceDetailDialog);
const detailTitle=priceDetailDialog.querySelector('h2'),detailBody=priceDetailDialog.querySelector('.price-description'),detailClose=priceDetailDialog.querySelector('button');
let lastDetail=null;
if(typeof priceDetailDialog.showModal==='function'){
 document.querySelectorAll('.price-details').forEach(details=>{
  const trigger=document.createElement('button');trigger.type='button';trigger.className='price-details-trigger';trigger.textContent='Что входит';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','price-detail-dialog');
  details.before(trigger);details.hidden=true;
  trigger.addEventListener('click',()=>{lastDetail=trigger;detailTitle.textContent=details.closest('.price-entry').querySelector('h4').textContent;detailBody.replaceChildren(...[...details.querySelector('.price-description').children].map(n=>n.cloneNode(true)));priceDetailDialog.showModal();detailClose.focus();});
 });
 detailClose.addEventListener('click',()=>priceDetailDialog.close());
 priceDetailDialog.addEventListener('click',e=>{if(e.target===priceDetailDialog)priceDetailDialog.close()});
 priceDetailDialog.addEventListener('close',()=>lastDetail?.focus({preventScroll:true}));
 priceMain.classList.add('price-stable');
 // Measure real text at the current width, including the widest category price.
 const measure=document.createElement('div');measure.className='price-measure';measure.setAttribute('aria-hidden','true');measure.inert=true;
 for(const group of priceGroups){const clone=group.cloneNode(true);clone.hidden=false;clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));clone.querySelectorAll('.price-entry').forEach(row=>{row.hidden=false;const values=[...row.querySelectorAll('.price-value')];const longest=values.reduce((a,b)=>a.textContent.trim().length>=b.textContent.trim().length?a:b);values.forEach(v=>v.hidden=v!==longest);});measure.append(clone);}
 let lastWidth=0;
 function measurePrice(force=false){const width=priceContent.clientWidth;if(!width||!force&&width===lastWidth)return;lastWidth=width;priceContent.append(measure);
  const compact=matchMedia('(max-width:760px)').matches;
  const rows=[...measure.querySelectorAll('.price-entry')];
  let rowSize=compact?76:62,titleSize=0;
  for(const row of rows)rowSize=Math.max(rowSize,Math.ceil(row.getBoundingClientRect().height));
  for(const title of measure.querySelectorAll('h3'))titleSize=Math.max(titleSize,Math.ceil(title.getBoundingClientRect().height));
  measure.remove();
  for (const [name, size] of [['--price-row-size', rowSize], ['--price-title-size', titleSize]]) {
    const value = (size + 1) + 'px';
    if (priceMain.style.getPropertyValue(name) !== value) priceMain.style.setProperty(name, value);
  }
 }
 // Never alter the observed box during WebKit's ResizeObserver delivery.
 let pendingPriceFrame = false;
 function schedulePriceMeasure() {
   if (pendingPriceFrame) return;
   pendingPriceFrame = true;
   requestAnimationFrame(() => {
     pendingPriceFrame = false;
     measurePrice();
   });
 }
 measurePrice(true);
 if ('ResizeObserver' in window) new ResizeObserver(schedulePriceMeasure).observe(priceContent);
 else addEventListener('resize', schedulePriceMeasure);
 document.fonts?.ready.then(() => { lastWidth = 0; schedulePriceMeasure(); });
}
chooseGroup(0);
categoryButtons.forEach(b=>b.addEventListener('click',()=>chooseCategory(Number(b.dataset.category))));
priceTabs.forEach(b=>b.addEventListener('click',()=>chooseGroup(Number(b.dataset.priceTab))));
document.querySelectorAll('[data-price-group]').forEach(a=>a.addEventListener('click',()=>chooseGroup(Number(a.dataset.priceGroup))));
const gallery=[...document.querySelectorAll('[data-gallery]')],dialog=document.querySelector('#gallery-dialog'),dialogImage=document.querySelector('#gallery-image'),counter=document.querySelector('#gallery-count');let current=0,lastGallery=null;
function showImage(index){current=(index+gallery.length)%gallery.length;const img=gallery[current].querySelector('img');dialogImage.src=img.getAttribute('src');dialogImage.alt=img.alt;counter.textContent=`${current+1} / ${gallery.length}`}
gallery.forEach((button,i)=>button.addEventListener('click',()=>{lastGallery=button;showImage(i);if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');document.querySelector('#gallery-close').focus()}));
function closeGallery(){if(dialog.close)dialog.close();else dialog.removeAttribute('open')}
document.querySelector('#gallery-close').addEventListener('click',closeGallery);document.querySelector('#gallery-prev').addEventListener('click',()=>showImage(current-1));document.querySelector('#gallery-next').addEventListener('click',()=>showImage(current+1));dialog.addEventListener('click',e=>{if(e.target===dialog)closeGallery()});dialog.addEventListener('close',()=>lastGallery?.focus());dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')showImage(current-1);if(e.key==='ArrowRight')showImage(current+1)});
// Keep the quote, the visual picker and the request on the same price list.
const form = document.querySelector('#request-form');
const select = document.querySelector('#service');
const result = document.querySelector('#request-result');
const output = document.querySelector('#request-text');
const status = document.querySelector('#copy-status');
const vehicle = document.querySelector('#request-type');
const quote = document.querySelector('#request-quote');
const priceRows = new Map([...document.querySelectorAll('#prices .price-entry')].map(row =>
  [row.querySelector('h4').textContent.trim(), row]));
categoryButtons.forEach(button => vehicle.add(new Option(button.textContent, button.dataset.category)));
vehicle.parentElement.hidden = false;
// A silhouette is always selectable, including at the narrowest phone width.
const bodyProfiles = [
  'M12 30L12 21L18 11Q28 9 42 11L54 21L66 24L68 30 M17 20L21 14H40L48 20Z M31 14V20',
  'M4 30L5 22L17 20L27 12Q37 10 46 12L57 20L74 23L76 30 M22 20L29 14H44L52 20Z M36 14V20',
  'M3 30L4 18L12 9L40 9Q47 9 59 19L73 22L76 30 M10 18L15 12H41L53 18Z M24 12V18 M37 12V18',
  'M3 30V10L6 7H45L54 18L73 20L76 30 M8 17V10H43L49 17Z M22 10V17 M36 10V17 M5 4H43',
  'M3 30L4 10Q4 6 10 6H49Q54 6 67 21L75 24L77 30 M9 18V10H49L58 18Z M23 10V18 M40 10V18 M43 22V30'
];
const pickers = [...document.querySelectorAll('.car-picker')];
const selectedService = document.querySelector('.request-service');
selectedService.hidden = false;
select.hidden = true;
select.value = 'Полировка кузова';
pickers.forEach(picker => {
  const title = document.createElement('span');
  title.className = 'body-title';
  picker.append(title);
  categoryButtons.forEach((button, i) => {
    const item = document.createElement('button');
    const [rear,front] = i ? [18,61] : [24,55];
    item.type = 'button';
    item.dataset.body = button.dataset.category;
    item.setAttribute('aria-label', button.textContent);
    item.innerHTML = '<svg aria-hidden="true" viewBox="0 0 80 38"><path d="' + bodyProfiles[i]
      + ' M' + (i?3:12) + ' 30H' + (rear-5) + ' M' + (rear+5) + ' 30H' + (front-5) + ' M' + (front+5)
      + ' 30H' + (i?76:68) + '"/><circle cx="' + rear + '" cy="30" r="5"/><circle cx="' + front + '" cy="30" r="5"/></svg><span></span>';
    item.querySelector('span').textContent = button.textContent;
    item.addEventListener('click', () => {
      vehicle.value = item.dataset.body;
      vehicle.dispatchEvent(new Event('change'));
    });
    item.addEventListener('keydown', event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const next = picker.querySelectorAll('button')[(i+direction+categoryButtons.length)%categoryButtons.length];
      next.focus({preventScroll:true});
      next.click();
    });
    picker.append(item);
  });
});
function invalidateDraft() {
  result.hidden = true;
  status.textContent = '';
}
function syncQuote() {
  vehicle.value = String(selectedCategory);
  selectedService.querySelector('strong').textContent = select.value;
  pickers.forEach(picker => {
    picker.querySelector('.body-title').textContent = 'Тип автомобиля: ' + vehicle.selectedOptions[0].text.toLowerCase();
    picker.querySelectorAll('[data-body]').forEach(button => {
      button.setAttribute('aria-pressed',String(button.dataset.body === vehicle.value));
    });
  });
  const row = priceRows.get(select.value);
  const amount = row?.querySelector('[data-cat="' + selectedCategory + '"]');
  quote.textContent = amount?.textContent || '';
  quote.hidden = !amount;
  invalidateDraft();
}
syncQuote();
document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {
  select.value = link.dataset.service;
  syncQuote();
}));
vehicle.addEventListener('change', () => {
  chooseCategory(Number(vehicle.value));

});
select.addEventListener('change',syncQuote);
form.addEventListener('input',e => { if (e.target !== output) invalidateDraft(); });
form.addEventListener('submit',e => {
  e.preventDefault();
  const car = form.elements.car;
  car.setCustomValidity(car.value.trim() ? '' : 'Укажите марку и модель');
  if (!form.reportValidity()) return;
  const wish = form.elements.message.value.trim();
  output.value = [
    'Здравствуйте! Хочу записаться в Auto Care.',
    'Услуга: ' + select.value,
    'Автомобиль: ' + car.value.trim() + ' (' + vehicle.selectedOptions[0].text.toLowerCase() + ')',
    quote.textContent && 'Ориентир по прайсу: ' + quote.textContent + '. Подтвердите стоимость, пожалуйста.',
    wish && 'Пожелания: ' + wish,
  ].filter(Boolean).join('\n');
  result.hidden=false;
  status.textContent='';
  output.focus();
});
form.elements.car.addEventListener('input',e => e.target.setCustomValidity(''));
document.querySelector('#copy-request').addEventListener('click',async()=>{try{if(!navigator.clipboard)throw Error('clipboard unavailable');await navigator.clipboard.writeText(output.value);status.textContent='Текст скопирован.'}catch{output.focus();output.select();try{status.textContent=document.execCommand('copy')?'Текст скопирован.':'Выделен текст. Скопируйте его вручную.'}catch{status.textContent='Выделен текст. Скопируйте его вручную.'}}});
document.querySelectorAll('a[href="#top"]').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();closeMenu();window.scrollTo({top:0,behavior:'instant'});document.querySelector('.header .brand').focus({preventScroll:true});if(location.hash){try{history.replaceState(null,'',location.pathname+location.search)}catch{}}}));

// The map and the full price list share one set of prices and one category.
function initCareMap() {
  const panel = services.querySelector('.care-map');
  const pins = [...panel.querySelectorAll('.care-pin')];
  const shots = panel.querySelectorAll('.care-shots img');
  const zones = [...panel.querySelectorAll('[data-part]')];
  const macro = panel.querySelector('.care-macro');
  const carView = panel.querySelector('.care-car');
  let magnification;
  const book = panel.querySelector('.care-book');
  const rows = [...document.querySelectorAll('#prices .price-entry')];
  const entries = pins.map(pin => rows.find(row =>
    row.querySelector('h4')?.textContent.trim() === pin.dataset.care));
  if (entries.some(row => !row) || shots.length !== pins.length) return;
  let active = pins.findIndex(pin => pin.getAttribute('aria-pressed') === 'true');
  function syncPrice() {

    panel.querySelector('.care-amount').textContent =
      entries[active].querySelector('[data-cat="' + selectedCategory + '"]').textContent;
  }
  // The cut-out, traced panels and loupe all share the same photo coordinates.
  function inspect(index) {
    magnification?.cancel();
    if (reduced.matches || !macro.animate) return;
    const pin = pins[index], size = macro.offsetWidth;
    const x = parseFloat(pin.style.getPropertyValue('--x')) / 100;
    const y = parseFloat(pin.style.getPropertyValue('--y')) / 100;
    const width = carView.clientWidth, height = carView.clientHeight;
    const left = Math.round(x*width - size/2), top = Math.round(y*height - size/2);
    macro.style.transform = 'translate(' + left + 'px,' + top + 'px)';
    const lensImage = macro.querySelector('img');
    lensImage.style.width = width * 1.8 + 'px';
    lensImage.style.transform = 'translate(' + (size/2 - width*x*1.8) + 'px,' + (size/2 - height*y*1.8) + 'px)';
    magnification = macro.animate([{opacity:0,scale:.72},{opacity:1,scale:1,offset:.21},
      {opacity:1,scale:1,offset:.72},{opacity:0,scale:.9}],{duration:1400,easing:'ease-in-out'});
  }
  function show(index, userAction = true) {
    active = index;
    pins.forEach((pin, i) => {
      pin.setAttribute('aria-pressed', String(i === index));
      shots[i].classList.toggle('current', i === index);
      zones[i].classList.toggle('selected', i === index);
    });
    book.dataset.service = pins[index].dataset.care;
    if (userAction) {
      inspect(index);
      select.value = book.dataset.service;
      syncQuote();
    }
    panel.querySelector('h3').textContent = pins[index].dataset.title || book.dataset.service;
    panel.querySelector('p').textContent = entries[index].querySelector('.price-description').textContent;
    syncPrice();
  }
  pins.forEach((pin, i) => {
    pin.addEventListener('click', () => show(i));
    pin.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + pins.length) % pins.length;
      pins[next].focus({preventScroll:true});
      show(next);
    });
  });
  zones.forEach((zone, i) => zone.addEventListener('click', () => show(i)));
  categoryButtons.forEach(button => button.addEventListener('click', syncPrice));
  vehicle.addEventListener('change', syncPrice);
  show(active, false);
  services.querySelector('.section-head h2').textContent = 'Подобрать уход';
  services.querySelector('.section-head p').textContent = 'Выберите зону на машине и тип автомобиля. Цены для примера.';
  services.querySelector('.service-grid').hidden = true;
  panel.hidden = false;
  services.classList.add('with-map');
}
initCareMap();

// Work in photo coordinates rather than page coordinates: the magnified
// image stays registered with the base image as it moves beneath the lens.
function initOptics() {
  const stage = document.querySelector('#details .lens-stage');
  const controls = document.querySelector('.optic-controls');
  if (!stage || !controls || !CSS.supports('clip-path','circle(10px at 50% 50%)')) return;
  const glass = stage.querySelector('.optic-glass');
  const ring = stage.querySelector('.optic-ring');
  const photo = stage.querySelector('img').cloneNode();
  photo.alt = '';
  glass.querySelector('.optic-zoom').append(photo);
  let x = .35, y = .32, frame = 0;
  let point = null;
  function update() {
    frame = 0;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    if (point) {
      x = (point.x - rect.left) / rect.width;
      y = (point.y - rect.top) / rect.height;
      point = null;
    }
    const r = Math.min(140,rect.width * .225,rect.height * .29);
    const edge = r + 7;
    x = clamp(x,edge / rect.width,1 - edge / rect.width);
    y = clamp(y,edge / rect.height,1 - edge / rect.height);
    stage.style.setProperty('--lens-r',r+'px');
    stage.style.setProperty('--lens-x',x*rect.width+'px');
    stage.style.setProperty('--lens-y',y*rect.height+'px');
  }
  function queue() { if (!frame) frame = requestAnimationFrame(update); }
  function trackPointer(event) {
    if (!event.isPrimary || !stage.classList.contains('is-optical')) return;
    point = {x:event.clientX,y:event.clientY};
    stage.classList.add('inspected');
    queue();
  }
  function magnify(zoom) {
    controls.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed',String(+button.dataset.zoom === zoom)));
    stage.style.setProperty('--lens-zoom',zoom);
    stage.classList.toggle('is-optical',zoom > 1);
    stage.tabIndex = zoom > 1 ? 0 : -1;
    ring.hidden = glass.hidden = stage.querySelector('.optic-tip').hidden = zoom === 1;
    stage.setAttribute('aria-label',zoom > 1 ? 'Лупа, увеличение '+zoom+'×. Двигайте стрелками.' : 'Автомобиль без увеличения');
    queue();
  }
  controls.addEventListener('click',event => {
    const button = event.target.closest('button');
    if (button) magnify(+button.dataset.zoom);
  });
  stage.setAttribute('role','group');
  stage.addEventListener('pointermove',trackPointer,{passive:true});
  stage.addEventListener('pointerdown',trackPointer,{passive:true});
  stage.addEventListener('keydown',event => {
    if (event.altKey || event.ctrlKey || event.metaKey || !stage.classList.contains('is-optical')) return;
    const direction = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[event.key];
    if (!direction) return;
    event.preventDefault();
    point = null;
    x += direction[0]*.05;
    y += direction[1]*.05;
    stage.classList.add('inspected');
    queue();
  });
  if ('ResizeObserver' in window) new ResizeObserver(queue).observe(stage);
  else addEventListener('resize',queue);
  controls.hidden = false;
  magnify(2);
}
initOptics();
