(() => {
  const section = document.querySelector('[data-hero-reel]');
  const cards = [...document.querySelectorAll('#projects .sample')].map(sample => ({
    name:sample.querySelector('h3')?.textContent,
    sector:sample.querySelector('.entry span')?.textContent,
    source:sample.querySelector('.frame img')?.src,
    link:sample.querySelector('.scene-link'),
    launch:sample.querySelector('.launch'),
  }));
  if (!section || cards.length !== 6 || cards.some(c => !c.link || !c.name || !c.source)) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width:720px)');
  const easing = 'cubic-bezier(.16,.76,.22,1)';
  const count = cards.length;
  let active = Math.max(0,cards.findIndex(c=>c.link.hash==='#motion'));
  section.hidden = false;
  section.setAttribute('aria-label','Обложки демо-проектов');
  section.setAttribute('aria-roledescription','Карусель');
  section.innerHTML =
    '<div class="reel-track"><div class="reel-wheel"></div></div>' +
    '<div class="reel-controls">' +
      '<div class="reel-caption" aria-live="polite" aria-atomic="true"><span class="reel-name"></span><span class="reel-sector"></span></div>' +
      '<div class="reel-choice" role="group" aria-label="Выбрать проект"></div>' +
      '<a class="reel-scene" target="_blank" rel="noopener"></a>' +
    '</div>';
  const track = section.querySelector('.reel-track');
  const wheel = section.querySelector('.reel-wheel');
  const choice = section.querySelector('.reel-choice');
  const caption = section.querySelector('.reel-caption');
  const scene = section.querySelector('.reel-scene');
  const shots = [], tabs = [];
  let drag, skipClick = false, reveal;
  const wrap = n => (n+count)%count;
  function show(n, animate = true) {
    active = wrap(n);
    const card = cards[active];
    section.classList.toggle('reel-instant',!animate);
    shots.forEach((shot,i) => {
      const distance = wrap(i-active+count/2)-count/2;
      const depth = Math.abs(distance);
      const side = Math.sign(distance);
      const x = (narrow.matches ? [0,47,63,70] : [0,49,82,91])[depth]*side;
      const y = [0,3.5,8,11][depth];
      const turn = [0,6,12,16][depth]*side;
      shot.style.setProperty('--reel-x',x+'%');
      shot.style.setProperty('--reel-y',y+'%');
      shot.style.setProperty('--reel-turn',turn+'deg');
      shot.style.setProperty('--reel-zoom',[1,.865,.73,.6][depth]);
      shot.dataset.depth = depth;
      shot.tabIndex = depth ? -1 : 0;
      shot.setAttribute('aria-label',(depth?'Показать: ':'Открыть демо: ')+cards[i].name);
      shot.removeAttribute('aria-hidden');
      if (depth===3) shot.setAttribute('aria-hidden','true');
      if (!depth && cards[i].launch && !cards[i].launch.hidden) shot.setAttribute('aria-haspopup','dialog');
      else shot.removeAttribute('aria-haspopup');
      tabs[i].setAttribute('aria-pressed',String(!depth));
      tabs[i].tabIndex = depth ? -1 : 0;
    });
    caption.querySelector('.reel-name').textContent = card.name;
    caption.querySelector('.reel-sector').textContent = card.sector;
    scene.href = card.link.href;
    scene.replaceChildren(...[...card.link.childNodes].map(el=>el.cloneNode(true)));
    scene.setAttribute('aria-label',card.link.getAttribute('aria-label') || card.name);
    reveal?.cancel();
    if (animate && !still.matches && caption.animate) {
      reveal = caption.animate([{transform:'translateY(7px)',opacity:.5},{transform:'none',opacity:1}],{duration:260,easing});
    }
  }
  cards.forEach((card,i) => {
    const shot = document.createElement('button');
    const tab = document.createElement('button');
    shot.type = tab.type = 'button';
    shot.className = 'reel-shot';
    const img = new Image();
    img.width = 1080; img.height = 720;
    img.draggable = false; img.alt = '';
    if (active===i) img.fetchPriority='high';
    img.src = card.source;
    shot.append(img); wheel.append(shot); shots.push(shot);
    tab.setAttribute('aria-label','Показать проект «'+card.name+'»');
    tab.title = card.name;
    choice.append(tab); tabs.push(tab);
    tab.addEventListener('click',e=>show(i,!!e.detail));
    shot.addEventListener('click',e => {
      if (e.detail && skipClick) {skipClick=false;return;}
      if (i!==active) {show(i,!!e.detail);return;}
      if (card.launch && !card.launch.hidden) {
        shot.focus({preventScroll:true});
        card.launch.click();
      } else scene.click();
    });
  });
  section.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const dest = {ArrowLeft:active-1,ArrowRight:active+1,Home:0,End:count-1};
    if (!Object.prototype.hasOwnProperty.call(dest,e.key)) return;
    e.preventDefault();
    show(dest[e.key],false);
    (choice.contains(e.target) ? tabs : shots)[active].focus({preventScroll:true});
  });
  track.addEventListener('pointerdown', e => {
    if (e.button!==0 || !e.isPrimary || drag) return;
    skipClick = false;
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,width:wheel.offsetWidth};
  });
  track.addEventListener('pointermove', e=> {
    if (!drag || drag.id!==e.pointerId) return;
    const x=e.clientX-drag.x, y=e.clientY-drag.y;
    if (!drag.lock) {
      if (Math.max(Math.abs(x),Math.abs(y))<8) return;
      if (Math.abs(y)>=Math.abs(x)) {drag=null;return;}
      drag.lock = true;
      skipClick = true;
      track.setPointerCapture(e.pointerId);
      track.classList.add('is-pulling');
    }
    const offset=Math.max(-.32,Math.min(.32,x/drag.width));
    if (!still.matches) wheel.style.transform='translate3d('+(offset*100)+'%,0,0) rotate('+(offset*5)+'deg)';
  });
  function release(e) {
    if (!drag || e.pointerId!==drag.id) return;
    const {x,width,lock}=drag;
    drag=null;
    track.classList.remove('is-pulling');
    wheel.style.removeProperty('transform');
    const delta=e.clientX-x;
    if (lock && e.type==='pointerup' && Math.abs(delta)>Math.min(54,width*.12)) show(active-Math.sign(delta));
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture']) track.addEventListener(name,release);
  track.addEventListener('pointerleave',()=>{if (!drag?.lock) drag=null;});
  narrow.addEventListener?.('change',()=>show(active,false));
  show(active,false);
  // Deal from a single pile once. No running loop, scroll hijacking or auto-advance.
  if (!still.matches && wheel.animate) {
    shots.forEach(shot => {
      const depth=Number(shot.dataset.depth);
      if (depth===3) return;
      const entrance=shot.animate([
        {transform:'translate3d(0,7%,0) rotate(0deg) scale(.91)',opacity:depth?0:.45},
        {transform:getComputedStyle(shot).transform,opacity:1}
      ],{duration:560+depth*115,delay:depth*50,fill:'backwards',easing});
      section.addEventListener('pointerdown',()=>entrance.cancel(),{once:true});
      section.addEventListener('keydown',()=>entrance.cancel(),{once:true});
    });
  }
})();
