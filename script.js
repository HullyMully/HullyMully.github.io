(() => {
  const works = document.querySelector('.works');
  const controls = document.querySelector('.modes');
  const buttons = [...controls.querySelectorAll('button')];
  const cards = [...works.querySelectorAll('.work')];
  const wide = matchMedia('(min-width:941px) and (hover:hover) and (pointer:fine)');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  let selected = cards[0];
  let manual = false;
  function show(card) {
    selected.classList.remove('active');
    selected = card;
    selected.classList.add('active');
  }
  function change(mode) {
    works.dataset.layout = mode;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === mode)));
    if (mode === 'index' && wide.matches) {
      cards.forEach(card => { card.querySelector('img').loading = 'eager'; });
    }
  }
  cards.forEach(card => {
    card.addEventListener('focus', () => show(card));
    card.querySelector('.entry').addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && card !== selected) show(card);
    });
  });
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      manual = true;
      change(button.dataset.view);
    });
  });
  function auto() {
    if (!manual) change(wide.matches ? 'index' : 'grid');
  }
  show(selected);
  auto();
  controls.hidden = false;
  if (wide.addEventListener) wide.addEventListener('change', auto);
  const title = document.querySelector('h1');
  const ellipses = [...title.querySelectorAll('ellipse')];
  let frame = 0;
  let amount = 0;
  let target = 0;
  function settle() {
    amount += (target - amount) * .1;
    ellipses.forEach((ellipse,i) => ellipse.setAttribute('ry', (15 + amount * 12 * Math.sin(i / 18 * Math.PI)).toFixed(2)));
    frame = Math.abs(target-amount) > .005 ? requestAnimationFrame(settle) : 0;
  }
  function morph(to) {
    if (still.matches) return;
    target = to;
    if (!frame) frame = requestAnimationFrame(settle);
  }
  title.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') morph(2 * e.clientX / innerWidth - 1);
  });
  title.addEventListener('pointerleave', () => morph(0));
})();

/* "Сожми сайт": these are the actual projects, not desktop/mobile image swaps. */
(() => {
  const studio = document.querySelector('.studio');
  if (typeof studio.showModal !== 'function') return;
  const samples = [...document.querySelectorAll('.sample')];
  const get = selector => studio.querySelector(selector);
  const picker = get('#demo-picker');
  const stage = get('.stage');
  const model = get('.model');
  const screen = get('.screen');
  const grip = get('.grip');
  const status = get('.load-state');
  const poster = get('.poster');
  const presets = [...studio.querySelectorAll('[data-size]')];
  const narrow = matchMedia('(max-width:760px)');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const phone = 390, desktop = 1440;
  let width, frame, scene, drag, raf, timer, alignFrame, originY;
  const symbol = document.querySelector('.orbit').cloneNode(true);
  symbol.removeAttribute('class');
  grip.append(symbol);

  // The target stays in the same part of the window as the demo reflows.
  function align() {
    cancelAnimationFrame(alignFrame);
    alignFrame = requestAnimationFrame(() => {
      const doc = frame?.contentDocument;
      const view = doc?.defaultView;
      const section = doc?.getElementById(scene);
      if (!section || !view) return;
      const padding = parseFloat(view.getComputedStyle(doc.documentElement).scrollPaddingTop) || 0;
      const margin = parseFloat(view.getComputedStyle(section).scrollMarginTop) || 0;
      view.scrollTo({top:view.scrollY + section.getBoundingClientRect().top - padding - margin,behavior:'instant'});
    });
  }
  function extent() {
    const room = stage.clientWidth - (narrow.matches ? 0 : 76);
    const max = Math.min(desktop,room);
    return {max,min:Math.min(phone,room)};
  }
  function render(value) {
    if (!frame) return;
    width = Math.max(phone,Math.min(desktop,Math.round(value)));
    const {max,min} = extent();
    const t = (width-phone)/(desktop-phone);
    const canvasWidth = narrow.matches ? Math.min(width,max) : min+(max-min)*t;
    const scale = canvasWidth/width;
    const available = stage.clientHeight - (narrow.matches ? 0 : 32);
    const logicalHeight = Math.min(Math.round(available/scale),Math.round(880+t*120));
    const canvasHeight = logicalHeight*scale;
    frame.style.width = width+'px';
    frame.style.height = logicalHeight+'px';
    frame.style.transform = 'scale('+scale+')';
    model.style.width = canvasWidth+'px';
    model.style.height = canvasHeight+'px';
    grip.style.setProperty('--half',canvasHeight/2+'px');
    grip.style.setProperty('--spin',(still.matches?0:t*180)+'deg');
    grip.setAttribute('aria-valuenow',width);
    grip.setAttribute('aria-valuetext',width+' пикселей');
    get('.measure').textContent = width+' px';
    presets.forEach(button => button.setAttribute('aria-pressed',String(+button.dataset.size===width)));
  }
  function resize(value,animate=false) {
    cancelAnimationFrame(raf);
    if (!animate || still.matches || width===value || narrow.matches) {
      render(value);
      align();
      return;
    }
    const start = performance.now(),initial = width;
    function tick(now) {
      const t = Math.min(1,Math.max(0,(now-start)/300));
      render(initial+(value-initial)*(1-(1-t)**3));
      if (t<1) raf=requestAnimationFrame(tick);
      else align();
    }
    raf=requestAnimationFrame(tick);
  }
  function closeFrame() {
    clearTimeout(timer);
    cancelAnimationFrame(alignFrame);
    cancelAnimationFrame(raf);
    frame = null;
    screen.replaceChildren();
    stage.removeAttribute('data-ready');
  }
  function mount(index) {
    closeFrame();
    const sample = samples[index];
    const link = sample.querySelector('.work');
    const name = sample.querySelector('h3').textContent;
    scene = sample.dataset.scene;
    picker.value = index;
    get('.standalone').href = link.href;
    get('.hint').textContent = sample.querySelector('.detail p').textContent;
    poster.src = sample.querySelector('img').src;
    status.textContent = '';
    const iframe = document.createElement('iframe');
    frame = iframe;
    render(width);
    iframe.title = name+' · интерактивное демо';
    iframe.loading = 'lazy';
    const failure = () => {status.textContent = 'Превью недоступно. Нажмите «Открыть сайт».'};
    timer = setTimeout(failure,12000);
    iframe.addEventListener('load', () => {
      if (iframe!==frame) return;
      clearTimeout(timer);
      const doc = iframe.contentDocument;
      if (!doc?.getElementById(scene)) {failure();return;}
      // A native fragment navigation in a scaled iframe also scrolls the
      // host in WebKit. Set the inner URL without navigating either page.
      if (!doc.location.hash && doc.location.protocol !== 'file:') {
        const view = doc.defaultView;
        const oldURL = doc.URL;
        view.history.replaceState(null,'','#'+scene);
        view.dispatchEvent(new view.HashChangeEvent('hashchange',{oldURL,newURL:doc.URL}));
      }
      doc.addEventListener('keydown', e => {
        if (e.key==='Escape' && !e.defaultPrevented && !doc.querySelector('dialog[open]')) dismiss();
      });
      align();
      requestAnimationFrame(() => {
        if (iframe!==frame) return;
        stage.setAttribute('data-ready','');
        status.textContent='';
      });
    });
    iframe.src = link.href;
    screen.append(iframe);
  }
  samples.forEach((sample,index) => {
    picker.add(new Option(sample.querySelector('h3').textContent,index));
    const launch = sample.querySelector('.launch');
    launch.hidden = false;
    launch.addEventListener('click', e => {
      studio.classList.toggle('from-key',!e.detail);
      originY = window.scrollY;
      studio.showModal();
      width = narrow.matches ? phone : desktop;
      mount(index);
    });
  });
  picker.addEventListener('change',()=>mount(+picker.value));
  presets.forEach(button=>button.addEventListener('click',e=>resize(+button.dataset.size,!!e.detail)));
  function dismiss() {
    if (studio.open) studio.close();
    end();
    closeFrame();
    if (window.scrollY !== originY) window.scrollTo({top:originY,behavior:'instant'});
  }
  get('.dismiss').addEventListener('click',dismiss);
  studio.addEventListener('close', () => {
    if (!studio.open && frame) dismiss();
  });
  function end() {
    if (drag && studio.open) align();
    drag=null;
    stage.classList.remove('dragging');
  }
  grip.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button!==0) return;
    cancelAnimationFrame(raf);
    grip.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,width};
    stage.classList.add('dragging');
  });
  grip.addEventListener('pointermove', e => {
    if (!drag || drag.id!==e.pointerId) return;
    const {max,min} = extent();
    const value = drag.width + 2*(e.clientX-drag.x)*(desktop-phone)/(max-min);
    cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>render(value));
  });
  grip.addEventListener('pointerup', e => {
    if (!drag || drag.id!==e.pointerId) return;
    if (Math.abs(e.clientX-drag.x)<3) {
      drag=null;
      resize(width>(phone+desktop)/2?phone:desktop,true);
    }
    end();
  });
  grip.addEventListener('lostpointercapture',end);
  grip.addEventListener('pointercancel',end);
  grip.addEventListener('keydown', e => {
    const keys = {ArrowLeft:-20,ArrowRight:20,ArrowUp:20,ArrowDown:-20,PageUp:100,PageDown:-100,Home:phone-width,End:desktop-width};
    if (!Object.hasOwn(keys,e.key)) return;
    e.preventDefault();
    resize(width+keys[e.key]);
  });
  new ResizeObserver(()=>{
    if (studio.open && frame) resize(width);
  }).observe(stage);
})();
