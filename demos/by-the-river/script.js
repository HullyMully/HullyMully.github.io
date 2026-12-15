'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const header = document.querySelector('.header');
const nav = document.querySelector('#primary-nav');
const menuToggle = header.querySelector('.menu-toggle');
const mobileNav = matchMedia('(max-width: 960px)');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
mobileNav.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus({ preventScroll: true });
  }
});
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}})},{threshold:.08}):null;
function revealAll(scope=document){scope.querySelectorAll('.reveal').forEach(el=>{if(reduced.matches||!observer)el.classList.add('visible');else observer.observe(el)})}revealAll();
const menuButtons=[...document.querySelectorAll('[data-menu]')];
const panelAnimations=new WeakMap();
function selectMenu(key){
  menuButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.menu===key)));
  document.querySelectorAll('[data-menu-panel]').forEach(panel=>{
    const active=panel.dataset.menuPanel===key;
    const changed=panel.hidden===active;
    panelAnimations.get(panel)?.cancel();
    panel.hidden=!active;
    if(active&&changed&&!reduced.matches&&panel.animate){
      const animation=panel.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:550,easing:'cubic-bezier(.16,1,.3,1)'});
      panelAnimations.set(panel,animation);
    }
  });
  revealAll();
}
menuButtons.forEach(b=>b.addEventListener('click',()=>selectMenu(b.dataset.menu)));
if(location.hash==='#bar-menu')selectMenu('bar');
const grid=document.querySelector('#gallery-grid'), filters=[...document.querySelectorAll('[data-filter]')];
const allFilter = document.querySelector('[data-filter="all"]');
if (allFilter) allFilter.textContent = 'Все фото';
function showGallery(category){if(!grid)return;grid.replaceChildren();filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));const note=document.querySelector('.art-note');if(note)note.hidden=category!=='art';let index=0;const images=new Set();galleryData.forEach((item,i)=>{if(category==='all'?item.category==='art':item.category!==category)return;if(images.has(item.src))return;images.add(item.src);const btn=document.createElement('button');btn.className='photo-card reveal';btn.style.setProperty('--delay',`${index * 45}ms`);index++;btn.type='button';btn.dataset.photo=i;btn.setAttribute('aria-label','Открыть: '+item.title);const img=new Image();img.sizes='(max-width: 620px) 46vw, (max-width: 1000px) 30vw, 360px';img.srcset=item.preview;img.src=item.src;img.width=item.width;img.height=item.height;img.alt=item.title;img.loading='lazy';img.decoding='async';const label=document.createElement('span');label.textContent=item.title;const plus=document.createElement('b');plus.textContent='+';plus.setAttribute('aria-hidden','true');label.append(plus);btn.append(img,label);grid.append(btn)});revealAll(grid)}
filters.forEach(b=>b.addEventListener('click',()=>showGallery(b.dataset.filter)));if(grid){const hash=location.hash.slice(1);showGallery(filters.some(b=>b.dataset.filter===hash)?hash:'all')}
const dialog=document.querySelector('#lightbox');let sequence=[],position=0,returnFocus=null,touchStart=null;const preview=dialog.querySelector('img'), caption=dialog.querySelector('figcaption');function displayPhoto(){const item=galleryData[sequence[position]];if(!item)return;preview.width=item.width;preview.height=item.height;preview.src=item.src;preview.alt=item.title;caption.textContent=`${item.title} · ${position+1} / ${sequence.length}`;dialog.querySelector('.prev').hidden=sequence.length<2;dialog.querySelector('.next').hidden=sequence.length<2}
function move(n){position=(position+n+sequence.length)%sequence.length;displayPhoto()}
document.addEventListener('click',e=>{const btn=e.target.closest('[data-photo]');if(!btn)return;const container=btn.closest('.photo-grid');sequence=[...container.querySelectorAll('[data-photo]')].map(b=>Number(b.dataset.photo));position=sequence.indexOf(Number(btn.dataset.photo));returnFocus=btn;displayPhoto();dialog.showModal();dialog.querySelector('.close').focus()});dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.querySelector('.prev').addEventListener('click',()=>move(-1));dialog.querySelector('.next').addEventListener('click',()=>move(1));dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>returnFocus?.focus());dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}if(e.key==='ArrowRight'){e.preventDefault();move(1)}});preview.addEventListener('touchstart',e=>{touchStart=e.changedTouches[0].clientX},{passive:true});preview.addEventListener('touchend',e=>{if(touchStart===null)return;const dx=e.changedTouches[0].clientX-touchStart;if(Math.abs(dx)>50)move(dx<0?1:-1);touchStart=null},{passive:true});

/* Микроанимации интерфейса. All markup is enhanced progressively. */
const clamp01=value=>Math.max(0,Math.min(1,value));
const finePointer=matchMedia('(hover: hover) and (pointer: fine)');
const desktopProduction=matchMedia('(min-width: 961px)');

// Editorial headings keep their original markup and typography.
const headings=[...document.querySelectorAll('h1, .section-head h2')];
const headingObserver='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    entry.target.classList.add('editorial-visible');
    headingObserver.unobserve(entry.target);
  });
},{threshold:.08}) : null;
headings.forEach(heading=>{
  if(reduced.matches||!headingObserver)return;
  heading.classList.add('editorial-heading');
  headingObserver.observe(heading);
});

// A decorative cursor stays inside each actual navigation link.
let activeWorld=null, cursorFrame=0;
const pointer={x:0,y:0};
function cursorTarget(world){
  const rect=world.card.getBoundingClientRect();
  const half=world.badge.offsetWidth/2;
  const x=Math.min(Math.max(pointer.x-rect.left,half+6),Math.max(half+6,rect.width-half-6));
  const y=Math.min(Math.max(pointer.y-rect.top,half+6),Math.max(half+6,rect.height-half-6));
  return {x:x-half,y:y-half};
}
function renderCursor(){
  cursorFrame=0;
  if(!activeWorld||reduced.matches||!finePointer.matches)return;
  const world=activeWorld, target=cursorTarget(world);
  world.x+=(target.x-world.x)*.17;
  world.y+=(target.y-world.y)*.17;
  world.badge.style.transform=`translate3d(${world.x.toFixed(2)}px,${world.y.toFixed(2)}px,0)`;
  cursorFrame=requestAnimationFrame(renderCursor);
}
function stopCursor(){
  if(activeWorld)activeWorld.card.classList.remove('cursor-active');
  activeWorld=null;
  if(cursorFrame)cancelAnimationFrame(cursorFrame);
  cursorFrame=0;
}
document.querySelectorAll('.worlds .world').forEach(card=>{
  const badge=document.createElement('span');
  badge.className='world-cursor';
  badge.setAttribute('aria-hidden','true');
  badge.textContent=card.classList.contains('bar')?'В бар':'В ресторан';
  card.append(badge);
  const world={card,badge,x:0,y:0};
  card.addEventListener('pointerenter',event=>{
    if(reduced.matches||!finePointer.matches||event.pointerType==='touch')return;
    stopCursor();
    pointer.x=event.clientX;pointer.y=event.clientY;
    const target=cursorTarget(world);
    world.x=target.x;world.y=target.y;
    badge.style.transform=`translate3d(${world.x}px,${world.y}px,0)`;
    activeWorld=world;card.classList.add('cursor-active');
    cursorFrame=requestAnimationFrame(renderCursor);
  });
  card.addEventListener('pointermove',event=>{if(activeWorld===world){pointer.x=event.clientX;pointer.y=event.clientY}},{passive:true});
  card.addEventListener('pointerleave',()=>{if(activeWorld===world)stopCursor()});
  card.addEventListener('pointercancel',()=>{if(activeWorld===world)stopCursor()});
});
window.addEventListener('blur',stopCursor);
finePointer.addEventListener?.('change',stopCursor);

// Separate the original diamond from the fixed monogram without editing the SVG asset.
const brandImage=document.querySelector('.header .brand img');
let brandMark=null;
if(brandImage&&brandImage.getAttribute('src')?.endsWith('assets/logo.svg')){
  const mark=document.createElement('span');mark.className='brand-mark';
  brandImage.before(mark);mark.append(brandImage);
  const base='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="1" y="1" width="62" height="62" rx="2" fill="#173d35"/><path d="M23 43V21h19v7M18 43h17" stroke="#f5efe4" stroke-width="2.5" fill="none"/></svg>';
  brandImage.src='data:image/svg+xml,'+encodeURIComponent(base);
  const ns='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('aria-hidden','true');svg.classList.add('brand-diamond');
  const path=document.createElementNS(ns,'path');path.setAttribute('d','M32 6 57 32 32 58 7 32Z');path.setAttribute('fill','none');path.setAttribute('stroke','#dfb77b');path.setAttribute('stroke-width','1.5');svg.append(path);mark.append(svg);
  brandMark=mark;
}

// Doors: direct scroll progress until the first manual interaction.
const door=document.querySelector('[data-door]');
const doorButton=door?.querySelector('.door-trigger');
let doorProgress=0, doorManual=false, doorExpanded=false;
function setDoorProgress(progress){
  if(!door||!doorButton)return;
  doorProgress=clamp01(progress);
  door.style.setProperty('--door-progress',doorProgress.toFixed(4));
  const expanded=doorProgress>=.95;
  door.classList.toggle('open',expanded);
  if(expanded!==doorExpanded){
    doorExpanded=expanded;
    doorButton.textContent=expanded?'Закрыть двери':'Открыть двери';
    doorButton.setAttribute('aria-expanded',String(expanded));
  }
}
if(door&&doorButton){
  door.classList.add(reduced.matches?'door-manual':'door-auto');
  setDoorProgress(0);
  doorButton.addEventListener('click',()=>{
    const target=doorProgress>=.95?0:1;
    doorManual=true;
    door.classList.remove('door-auto');
    door.classList.add('door-manual');
    setDoorProgress(target);
  });
}

const production=document.querySelector('.production');
const productionFigures=production?[...production.querySelectorAll(':scope > figure')]:[];
let scrollFrame=0;
function updateScrollEffects(){
  scrollFrame=0;
  const noMotion=reduced.matches, vh=window.innerHeight;
  if(brandMark)brandMark.style.setProperty('--diamond-angle',`${noMotion?0:Math.min(12,Math.max(0,window.scrollY)*.012)}deg`);
  if(door&&!doorManual){
    door.classList.toggle('door-auto',!noMotion);
    door.classList.toggle('door-manual',noMotion);
    const rect=door.getBoundingClientRect();
    setDoorProgress(noMotion?0:clamp01((vh*.92-rect.top)/(vh*.64)));
  }
  if(production&&productionFigures.length){
    const rect=production.getBoundingClientRect();
    const progress=(!noMotion&&desktopProduction.matches)?clamp01((vh-rect.top)/(vh+rect.height)):0;
    productionFigures.forEach((figure,index)=>figure.style.setProperty('--production-y',`${(index===0?-24:24)*progress}px`));
  }
}
function queueScrollEffects(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScrollEffects)}
window.addEventListener('scroll',queueScrollEffects,{passive:true});
window.addEventListener('resize',queueScrollEffects,{passive:true});
window.addEventListener('pageshow',queueScrollEffects);
window.addEventListener('load',queueScrollEffects,{once:true});
desktopProduction.addEventListener?.('change',queueScrollEffects);
reduced.addEventListener?.('change',()=>{
  stopCursor();
  if(reduced.matches){
    headings.forEach(heading=>{heading.classList.add('editorial-visible');headingObserver?.unobserve(heading)});
    document.querySelectorAll('[data-menu-panel]').forEach(panel=>panelAnimations.get(panel)?.cancel());
    document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('visible');observer?.unobserve(el)});
  }
  queueScrollEffects();
});
queueScrollEffects();

/* V4 — progressive micro-interactions. No HTML edits or dependencies. */
(() => {
  const header = document.querySelector('.header');
  // Reuse the existing scroll scheduler below via its own lightweight listener.
  let headerFrame = 0;
  function updateHeader() {
    headerFrame = 0;
    header?.classList.toggle('scrolled', window.scrollY > 60);
  }
  function queueHeader() {
    if (!headerFrame) headerFrame = requestAnimationFrame(updateHeader);
  }
  if (header) {
    window.addEventListener('scroll', queueHeader, { passive: true });
    window.addEventListener('pageshow', queueHeader);
    updateHeader();
  }

  // Wrap only the image, not its caption or the parallax figure itself.
  const curtains = [];
  const curtainObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('curtain-visible');
      curtainObserver.unobserve(entry.target);
    }
  }, { threshold: .12 }) : null;
  document.querySelectorAll('.editorial figure > img, .production figure > img, .menu-layout figure > img').forEach(img => {
    const frame = document.createElement('div');
    frame.className = 'photo-curtain';
    img.before(frame);
    frame.append(img);
    curtains.push(frame);
    if (!reduced.matches && curtainObserver) {
      frame.classList.add('curtain-ready');
      curtainObserver.observe(frame);
    }
  });

  // Preserve original text, including spaces, prefixes and any suffix.
  const stats = [];
  const statObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const stat = stats.find(item => item.row === entry.target);
      if (stat) playStats(stat);
      statObserver.unobserve(entry.target);
    }
  }, { threshold: .2 }) : null;
  function finishStats(stat) {
    if (stat.frame) cancelAnimationFrame(stat.frame);
    stat.frame = 0;
    stat.done = true;
    stat.row.classList.add('stats-visible');
    stat.numbers.forEach(number => { number.el.textContent = number.original; });
  }
  function playStats(stat) {
    if (stat.done || stat.frame) return;
    if (reduced.matches) { finishStats(stat); return; }
    const start = performance.now();
    stat.row.classList.add('stats-visible');
    function step(now) {
      if (reduced.matches) { finishStats(stat); return; }
      const t = clamp01((now - start) / 1100);
      const eased = 1 - Math.pow(1 - t, 3);
      stat.numbers.forEach(number => {
        number.el.textContent = number.prefix + Math.round(number.value * eased) + number.suffix;
      });
      if (t < 1) stat.frame = requestAnimationFrame(step);
      else finishStats(stat);
    }
    stat.frame = requestAnimationFrame(step);
  }
  document.querySelectorAll('.stat-row').forEach(row => {
    const numbers = [...row.querySelectorAll('strong')].flatMap(el => {
      const original = el.textContent;
      const match = original.match(/^(\s*)(\d+)([^\d]*)$/u);
      if (!match) return [];
      return [{ el, original, prefix: match[1], value: Number(match[2]), suffix: match[3] }];
    });
    const stat = { row, numbers, frame: 0, done: false };
    stats.push(stat);
    if (!reduced.matches && statObserver) {
      row.classList.add('stats-ready');
      numbers.forEach(number => { number.el.textContent = number.prefix + '0' + number.suffix; });
      statObserver.observe(row);
    } else finishStats(stat);
  });

  // Magnetic movement stays within 5px and preserves the original hover lift.
  const magnets = [...document.querySelectorAll('.button, .header-call')];
  function resetMagnet(button) {
    button.style.removeProperty('--magnet-x');
    button.style.removeProperty('--magnet-y');
  }
  magnets.forEach(button => {
    button.classList.add('magnetic-ready');
    button.addEventListener('pointermove', event => {
      if (reduced.matches || !finePointer.matches || event.pointerType === 'touch') return;
      const rect = button.getBoundingClientRect();
      const matrix = new DOMMatrixReadOnly(getComputedStyle(button).transform);
      const x = (event.clientX - rect.left + matrix.m41 - rect.width / 2) / Math.max(1, rect.width / 2);
      const y = (event.clientY - rect.top + matrix.m42 - rect.height / 2) / Math.max(1, rect.height / 2);
      const length = Math.max(1, Math.hypot(x, y));
      button.style.setProperty('--magnet-x', `${(5 * x / length).toFixed(2)}px`);
      button.style.setProperty('--magnet-y', `${(5 * y / length).toFixed(2)}px`);
    }, { passive: true });
    ['pointerleave', 'pointercancel', 'blur'].forEach(type => button.addEventListener(type, () => resetMagnet(button)));
  });
  function resetMagnets() { magnets.forEach(resetMagnet); }
  finePointer.addEventListener?.('change', resetMagnets);
  window.addEventListener('blur', resetMagnets);

  // Restart the sheen on entering each distinct menu row.
  const layouts = [...document.querySelectorAll('.menu-layout')];
  layouts.forEach(layout => {
    layout.querySelectorAll('.menu-row').forEach(row => {
      row.addEventListener('pointerenter', event => {
        if (!finePointer.matches || reduced.matches || event.pointerType === 'touch') return;
        layout.classList.remove('menu-sheen');
        void layout.offsetWidth;
        layout.classList.add('menu-sheen');
      });
    });
  });
  reduced.addEventListener?.('change', () => {
    resetMagnets();
    if (!reduced.matches) return;
    curtainObserver?.disconnect();
    curtains.forEach(frame => frame.classList.add('curtain-visible'));
    statObserver?.disconnect();
    stats.forEach(finishStats);
    layouts.forEach(layout => layout.classList.remove('menu-sheen'));
  });
})();

// A draggable sun on a quadratic arc. Native radios keep touch, focus and arrow keys.
const dayDial = document.querySelector('.day-dial');
if (dayDial) {
  const section = dayDial.closest('.river-day');
  const shots = [...section.querySelectorAll('.day-shot')];
  const options = [...dayDial.querySelectorAll('input')];
  const orb = dayDial.querySelector('.day-orb');
  const plan = section.querySelector('.day-plan');
  const link = plan.querySelector('a');
  const title = plan.querySelector('.home-tag');
  let active = 0;
  let flight = null;
  let pointer = null;
  const point = x => 'translate(' + 100*x + '%, ' + (1 + 90*(2*x-1)**2) + '%)';

  function choose(i, instant = false) {
    if (i === active) return;
    const input = options[i];
    const info = input.parentElement.dataset;
    const x = (i + .5)/options.length;
    const still = instant || reduced.matches || !orb.animate;
    section.classList.toggle('no-tween', still);
    if (!still) {
      const current = orb.getBoundingClientRect();
      const bounds = dayDial.getBoundingClientRect();
      const start = (current.left - bounds.left) / bounds.width;
      const path = Array.from({length: 21}, (_,step) => ({transform:point(start + (x-start)*step/20)}));
      flight?.cancel();
      flight = orb.animate(path, {duration:550, easing:'cubic-bezier(.16,1,.3,1)'});
      title.getAnimations?.().forEach(a => a.cancel());
      title.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
    } else flight?.cancel();
    orb.style.transform = point(x);
    orb.classList.toggle('night', input.value === 'night');
    shots[active].classList.remove('is-current');
    shots[i].classList.add('is-current');
    if (!input.checked) input.checked = true;
    title.textContent = info.title;
    link.textContent = info.cta;
    link.href = info.link;
    active = i;
  }

  options.forEach((radio,i) => {
    radio.addEventListener('change', () => choose(i, radio.matches(':focus-visible')));
  });
  dayDial.hidden = false;
  choose(Math.max(0,options.findIndex(input => input.checked)), true);
  dayDial.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = {id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};
  });
  dayDial.addEventListener('pointermove', e => {
    if (!pointer || e.pointerId !== pointer.id) return;
    if (!pointer.drag) {
      const dx = Math.abs(e.clientX - pointer.x);
      if (dx < 8 || dx < Math.abs(e.clientY - pointer.y)) return;
      pointer.drag = true;
      dayDial.setPointerCapture(e.pointerId);
    }
    const bounds = dayDial.getBoundingClientRect();
    const i = Math.floor(clamp01((e.clientX - bounds.left)/bounds.width)*options.length);
    choose(Math.min(options.length-1, i));
  });
  function release(e) {
    if (e.pointerId === pointer?.id) pointer = null;
  }
  window.addEventListener('pointercancel', release);
  window.addEventListener('pointerup', release);
}

// Two available viewpoints on each interior. Positions refer to the uncut 3:2 photo.
const seatViews = {
  window:  [[.27,.79,'У ближнего окна'], [.61,.65,'В глубине зала']],
  counter: [[.33,.63,'Под лампой'], [.70,.71,'В центре стойки']],
  hall:    [[.47,.72,'С краю стола'], [.68,.58,'В дальнем конце']],
  terrace: [[.47,.78,'У цветов'], [.63,.37,'У перил']]
};
(() => {
  const seat = document.getElementById('tables');
  if (!seat) return;
  const inputs = [...seat.querySelectorAll('.seat-map input')];
  const photos = seat.querySelectorAll('.seat-arch img');
  const label = seat.querySelector('.seat-caption p');
  const destination = seat.querySelector('.seat-caption a');
  const request = seat.querySelector('.seat-request');
  const arch = seat.querySelector('.seat-arch');
  const marker = seat.querySelector('.seat-marker');
  const zones = seat.querySelectorAll('.seat-zones rect');
  const pins = [...seat.querySelectorAll('.seat-pin')];
  const wide = seat.querySelector('.seat-wide');
  const links = [['menu.html','Меню ресторана'],['menu.html#bar-menu','Меню бара'],['banquets.html','Банкеты'],['menu.html','Меню ресторана']];
  let index, visit, selected;
  const clamp = (n,low,high) => Math.max(low,Math.min(n,high));
  function compose() {
    // Match object-fit: cover at every aspect ratio, including the short-phone crop.
    const ratio = arch.clientWidth / arch.clientHeight;
    if (!ratio) return;
    const points = seatViews[visit].map(([x,y]) => [
      .5 + (x-.5)*Math.max(1,1.5/ratio), .5 + (y-.5)*Math.max(1,ratio/1.5)
    ]);
    pins.forEach((pin,i) => {
      pin.style.left = (100*clamp(points[i][0],.17,.83)) + '%';
      pin.style.top = (100*clamp(points[i][1],.32,.81)) + '%';
    });
    const scale = 1.75;
    const move = pos => clamp((.5-pos)*scale,-(scale-1)/2,(scale-1)/2)*100 + '%';
    photos[index].style.transform = selected === null ? '' :
      'translate3d(' + points[selected].map(move).join(',') + ',0) scale(' + scale + ')';
  }
  function focusSpot(i) {
    selected = i;
    const viewing = i !== null;
    pins.forEach((pin,j) => {
      pin.hidden = viewing;
      pin.querySelector('span').textContent = seatViews[visit][j][2];
    });
    wide.hidden = !viewing;
    label.textContent = viewing ? seatViews[visit][i][2] : inputs[index].value;
    request.href = 'contacts.html?visit=' + visit + (viewing ? '&spot=' + i : '') + '#demo-contacts';
    compose();
    if (!reduced.matches && label.animate) {
      label.getAnimations().forEach(animation => animation.cancel());
      label.animate([{transform:'translateY(6px)',opacity:0},{transform:'none',opacity:1}], {duration:320,easing:'cubic-bezier(.16,1,.3,1)'});
    }
  }
  function showTable() {
    index = inputs.findIndex(input => input.checked);
    visit = Object.keys(seatViews)[index];
    photos.forEach((photo,i) => {
      photo.style.transform = '';
      photo.classList.toggle('seat-active', index === i);
      photo.setAttribute('aria-hidden', String(index !== i));
      zones[i].classList.toggle('is-lit',index === i);
    });
    const [x,y] = [[111,44],[299,59],[485,45],[299,211]][index];
    marker.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    request.textContent = index === 1 ? 'Запросить место в баре' : 'Запросить столик';
    [destination.href,destination.textContent] = links[index];
    focusSpot(null);
  }
  pins.forEach((pin,i) => pin.addEventListener('click', () => {
    focusSpot(i);
    wide.focus({preventScroll:true});
  }));
  wide.addEventListener('click', () => {
    const previous = selected;
    focusSpot(null);
    pins[previous].focus({preventScroll:true});
  });
  arch.addEventListener('keydown', e => {
    if (e.key === 'Escape' && selected !== null) wide.click();
  });
  seat.hidden = false;
  showTable();
  seat.addEventListener('change', showTable);
  if ('ResizeObserver' in window) new ResizeObserver(compose).observe(arch);
  else window.addEventListener('resize',compose);
})();

// Draft a visit request locally. It is not a reservation or live availability.
(() => {
  const form = document.querySelector('.visit');
  if (!form) return;
  const $ = id => form.querySelector('#' + id);
  const kind = $('visit-kind');
  const arrival = $('arrival');
  const nights = $('nights');
  const hour = $('hour');
  const guests = $('guests');
  const text = $('visit-text');
  const status = form.querySelector('[role=status]');
  const hint = status.textContent;
  const visit = new URLSearchParams(location.search).get('visit');
  if ([...kind.options].some(o => o.value === visit)) kind.value = visit;
  const spot = new URLSearchParams(location.search).get('spot');
  const fine = /^[01]$/.test(spot) && visit === kind.value && seatViews[visit]
    ? seatViews[visit][Number(spot)][2] : '';
  const pick = document.createElement('fieldset');
  pick.className = 'both visit-picks';
  pick.innerHTML = '<legend>Выберите место</legend>';
  const labels = ['У окна','За стойкой','В зале','На террасе','Банкет','Номер'];
  const images = ['photo-02-640','photo-01-640','photo-35-640','photo-32-640','photo-35-640','art-room'];
  const photo = document.querySelector('#demo-contacts .contact-photo img');
  let previous = -1;
  const choices = [...kind.options].map((option,i) => {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    const title = document.createElement('span');
    radio.type = 'radio';
    radio.name = 'zone';
    radio.value = option.value;
    title.textContent = labels[i];
    radio.checked = option.selected;
    label.append(radio,title);
    pick.append(label);
    return radio;
  });
  kind.parentElement.after(pick);
  kind.parentElement.hidden = true;
  const detail = document.createElement('label');
  detail.className = 'both visit-spot';
  const keep = document.createElement('input');
  keep.type = 'checkbox';
  keep.checked = Boolean(fine);
  detail.append(keep,document.createTextNode(fine));
  pick.after(detail);
  const now = new Date();
  const localDate = date => [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  arrival.min = localDate(now);
  now.setDate(now.getDate()+1);
  arrival.value = localDate(now);
  const options = {
    window:'столик у окна',counter:'места за барной стойкой',hall:'столик в зале',
    terrace:'столик на террасе',event:'зал для банкета',room:'номер в гостинице'
  };
  function render() {
    const next = choices.findIndex(item => item.checked);
    if (next !== previous) {
      previous = next;
      kind.selectedIndex = next;
      photo.removeAttribute('srcset');
      photo.src = 'assets/images/' + images[next] + '.webp';
      photo.alt = kind.selectedOptions[0].textContent;
      if (!reduced.matches && photo.animate) {
        photo.getAnimations().forEach(a => a.cancel());
        photo.animate([{opacity:.42,transform:'scale(1.05)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
      }
    }
    detail.hidden = !fine || kind.value !== visit;
    const stay = kind.value === 'room';
    $('nights-field').hidden = nights.disabled = !stay;
    $('hour-field').hidden = hour.disabled = stay;
    $('date-label').textContent = stay ? 'Дата заезда' : 'Дата';
    status.textContent = hint;
    hour.setCustomValidity(!stay && new Date(arrival.value + 'T' + hour.value) <= new Date() ? 'Выберите время в будущем.' : '');
    if ([arrival,hour,nights,guests].some(field => !field.validity.valid && !field.disabled)) {
      text.textContent = 'Уточните дату и параметры визита.';
      return;
    }
    const date = new Date(arrival.value + 'T12:00').toLocaleDateString('ru-RU',{day:'numeric', month:'long',year:'numeric'});
    const when = stay ? 'Заезд: ' + date + ' Ночей: ' + nights.value : 'На ' + date + ' в ' + hour.value;
    text.textContent = 'Здравствуйте! Можно забронировать ' + options[kind.value] + (!detail.hidden && keep.checked ? ' (' + fine.toLowerCase() + ')' : '') + '? ' + when + '. Гостей: ' + guests.value + '.';
  }
  form.addEventListener('input',render);
  form.addEventListener('change',render);
  form.addEventListener('submit',async e => {
    e.preventDefault();
    render();
    if (!form.reportValidity()) return;
    try {
      await navigator.clipboard.writeText(text.textContent);
      status.textContent = 'Скопировано. Бронь не оформлена.';
    } catch {
      text.focus();
      const range = document.createRange();
      range.selectNodeContents(text);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Скопируйте выделенный запрос вручную.';
    }
  });
  form.hidden = false;
  render();
})();
