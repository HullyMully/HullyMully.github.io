(() => {
  const works = document.querySelector('.works');
  const controls = document.querySelector('.modes');
  const buttons = [...controls.querySelectorAll('button')];
  const cards = [...works.querySelectorAll('.work')];
  const wide = matchMedia('(min-width:1120px) and (hover:hover) and (pointer:fine)');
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
    const sample = card.closest('.sample');
    sample.addEventListener('focusin', () => { if (card !== selected) show(card); });
    sample.addEventListener('pointerenter', event => {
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
  const strip = [];
  let width, frame, scene, drag, raf, timer, alignFrame, originY, current;
  function selectShot(index, animate) {
    const next = strip[index];
    const previous = strip[current];
    previous?.setAttribute('aria-pressed','false');
    next.setAttribute('aria-pressed','true');
    picker.style.setProperty('--shot', index);
    picker.classList.toggle('sliding', animate && !still.matches);
    if (animate && !still.matches && current !== undefined && screen.animate) {
      // The direction matches the cut on the filmstrip. Only one demo is mounted.
      const offset = index > current ? 22 : -22;
      model.getAnimations().forEach(animation => animation.cancel());
      model.animate([
        {translate:offset+'px 0',opacity:.36},
        {translate:'0px 0',opacity:1}
      ],{duration:300,easing:'cubic-bezier(.16,.76,.22,1)'});
    }
    current = index;
  }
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
  function mount(index, animate=false) {
    closeFrame();
    const sample = samples[index];
    const link = sample.querySelector('.work');
    const name = sample.querySelector('h3').textContent;
    scene = sample.querySelector('.scene-link').hash.slice(1);
    selectShot(index, animate);
    get('.current-title').textContent = name;
    // Keep saved projects keyed by their original IDs, even if the demo opens another section.
    studio.dataset.preview = sample.dataset.scene;
    studio.dispatchEvent(new Event('projectchange'));
    get('.standalone').href = link.href;
    get('.hint').textContent = sample.querySelector('.detail p').dataset.hint;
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
    const shot = document.createElement('button');
    const name = sample.querySelector('h3').textContent;
    shot.type = 'button';
    shot.setAttribute('aria-label', name);
    shot.setAttribute('aria-pressed','false');
    shot.title = name;
    const image = new Image();
    image.alt = '';
    image.loading = 'lazy';
    image.src = sample.querySelector('.frame img').src;
    shot.append(image);
    strip.push(shot);
    picker.append(shot);
    shot.addEventListener('click', event => {
      if (current !== index) mount(index, event.detail > 0);
    });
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
  picker.addEventListener('keydown', e => {
    const n = strip.indexOf(e.target);
    if (n === -1) return;
    const keys = {ArrowLeft:(n+strip.length-1)%strip.length, ArrowRight:(n+1)%strip.length, Home:0, End:strip.length-1};
    if (!Object.hasOwn(keys, e.key)) return;
    e.preventDefault();
    // Arrow keys explore the thumbnails without needlessly loading every intermediate page.
    strip[keys[e.key]].focus();
  });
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

/* Сохраняются только ключи выбранных демонстраций, никаких контактов. */
(() => {
  const effects = {
    services: 'выбор услуг по зонам автомобиля',
    light: 'смена освещения в интерьере',
    xray: 'интерактивная схема с переключением потока воды',
    day: 'выбор столика по фотографии и плану зала',
    motion: 'смена плана и управление движением по монтажной шкале',
    route: 'глобус с маршрутами перелётов'
  };
  const dock = document.querySelector('.picks');
  const toggle = dock.querySelector('.picks-toggle');
  const stack = dock.querySelector('.picks-stack');
  const panel = dock.querySelector('#picks-panel');
  const list = dock.querySelector('.picks-list');
  const send = dock.querySelector('.picks-send');
  const contacts = document.querySelectorAll('[data-discuss]');
  const telegram = contacts[0].href;
  const email = document.querySelector('footer a[href^="mailto:"]');
  const mailto = email.href;
  const studio = document.querySelector('.studio');
  const studioPick = studio.querySelector('.studio-pick');
  const pickSymbol = '<svg aria-hidden="true" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="9.5"/><path d="M6 11h10M11 6v10"/><path d="m6 11 3.5 3.5 6.5-7"/></svg><span>В мой проект</span><span>Выбрано</span>';
  const copy = dock.querySelector('.picks-copy');
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const key = 'portfolio:picks:v1';
  const items = new Map();
  const chosen = new Set();
  let draft, copyTimer;

  function expand(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  function thumbnail(item) {
    const img = new Image();
    img.alt = '';
    img.src = item.src;
    return img;
  }
  function updateStudioPick() {
    const id = studio.dataset.preview;
    const item = items.get(id);
    if (!item) return;
    studioPick.hidden = false;
    studioPick.setAttribute('aria-label', item.button.getAttribute('aria-label'));
    studioPick.setAttribute('aria-pressed', String(chosen.has(id)));
    studioPick.title = (chosen.has(id) ? 'Убрать из проекта: ' : 'В мой проект: ') + item.name;
  }
  function render() {
    updateStudioPick();
    const show = chosen.size > 0;
    dock.hidden = !show;
    document.documentElement.classList.toggle('has-picks', show);
    if (!show) expand(false);
    for (const [id, item] of items) {
      item.button.setAttribute('aria-pressed', String(chosen.has(id)));
    }
    const selected = [...chosen].map(id => items.get(id));
    stack.replaceChildren(...selected.slice(-3).map(thumbnail));
    dock.querySelector('.picks-count').textContent = chosen.size;
    toggle.setAttribute('aria-label', 'Мой проект. Выбрано: ' + chosen.size);
    list.replaceChildren(...selected.map(item => {
      if (!item.row.querySelector('img')) item.row.prepend(thumbnail(item));
      return item.row;
    }));
    const lines = selected.map(item => '• ' + item.name + ': ' + item.effect);
    draft = 'Давид, привет! Хочу обсудить сайт. Вот что мне понравилось в твоих работах:\n\n' + lines.join('\n');
    const message = encodeURIComponent(draft);
    send.href = show ? telegram + '?text=' + message : telegram;
    contacts.forEach(link => { link.href = send.href; });
    email.href = show ? mailto + '?body=' + message : mailto;
    copy.textContent = 'Скопировать текст';
  }
  function change(id, fromList = false) {
    const add = !chosen.has(id);
    const index = [...chosen].indexOf(id);
    const first = !chosen.size;
    if (add) chosen.add(id);
    else chosen.delete(id);
    try { localStorage.setItem(key, JSON.stringify([...chosen])); } catch {}
    render();
    if (fromList) {
      const row = list.children[Math.min(index, chosen.size - 1)];
      (row ? row.querySelector('button') : items.get(id).button).focus();
    }
    if (add && !still.matches && dock.animate) {
      const animated = first ? dock.querySelector('.picks-bar') : stack.lastElementChild;
      animated.animate([
        {transform: first ? 'translateY(12px)' : 'translateY(-9px) rotate(9deg)', opacity: .35},
        {transform: 'none', opacity: 1}
      ], {duration:255, easing:'cubic-bezier(.16,.76,.22,1)'});
    }
  }

  document.querySelectorAll('.sample').forEach(sample => {
    const id = sample.dataset.scene;
    const name = sample.querySelector('h3').textContent;
    const effect = effects[id];
    const src = sample.querySelector('.frame img').src;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pick';
    button.setAttribute('aria-label', 'В мой проект: ' + name + ', ' + effect);
    button.innerHTML = pickSymbol;
    button.addEventListener('click', () => change(id));
    sample.append(button);
    const row = document.createElement('li');
    const text = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = name;
    text.append(title, effect);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Убрать: ' + name);
    remove.textContent = '×';
    remove.addEventListener('click', () => change(id, true));
    row.append(text, remove);
    items.set(id, {name, effect, button, row, src});
  });
  studioPick.innerHTML = pickSymbol;
  studio.addEventListener('projectchange', updateStudioPick);
  studioPick.addEventListener('click', () => change(studio.dataset.preview));
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) saved.forEach(id => { if (items.has(id)) chosen.add(id); });
  } catch {}
  render();
  toggle.addEventListener('click', () => expand(panel.hidden));
  document.addEventListener('pointerdown', e => {
    if (!panel.hidden && !dock.contains(e.target)) expand(false);
  });
  document.addEventListener('focusin', e => {
    if (!panel.hidden && !dock.contains(e.target)) expand(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden && !document.querySelector('dialog[open]')) {
      expand(false);
      toggle.focus();
    }
  });
  copy.addEventListener('click', async () => {
    const text = draft;
    try {
      await navigator.clipboard.writeText(text);
      if (text !== draft) return;
      clearTimeout(copyTimer);
      copy.textContent = 'Скопировано';
      copyTimer = setTimeout(() => { copy.textContent = 'Скопировать текст'; }, 1800);
    } catch { window.prompt('Скопируйте текст', text); }
  });
})();

/* The second shot is an enhancement; keep the first one until it decodes. */
(() => {
  const touch = matchMedia('(hover:none), (pointer:coarse)');
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < .55) continue;
      entry.target.classList.add('seen');
      observer.unobserve(entry.target);
    }
  }, {threshold:.55});
  for (const id of ['light', 'xray']) {
    const frame = document.querySelector('[data-scene="' + id + '"] .frame');
    const layer = document.createElement('span');
    const photo = new Image();
    layer.className = 'second-shot';
    photo.alt = '';
    photo.fetchPriority = 'low';
    photo.decoding = 'async';
    photo.addEventListener('load', () => {
      layer.classList.add('ready');
      if (touch.matches && observer) observer.observe(frame);
    }, {once:true});
    photo.src = frame.querySelector('img').src.replace('.webp','-after.webp');
    layer.append(photo);
    frame.append(layer);
  }
})();

/* No publication or storage: these edits live only in this preview. */
(() => {
  const panel = document.querySelector('#editor');
  if (!panel) return;
  const live = panel.querySelector('.edit-live');
  const shots = [...panel.querySelectorAll('.edit-shots button')];
  const title = panel.querySelector('#edit-name');
  const rate = panel.querySelector('#edit-rate');
  const name = live.querySelector('.edit-title');
  const output = live.querySelector('output');
  const [less, more] = panel.querySelectorAll('.edit-rate button');
  const reset = panel.querySelector('.edit-end button');
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  const format = new Intl.NumberFormat('ru-RU');
  const brand = live.querySelector('.edit-brand');
  let selected = 0;
  let activeCover;

  // Share each decoded thumbnail with its cover. Keep the old photo underneath until ready.
  const covers = shots.map((button, index) => {
    const cover = button.querySelector('img').cloneNode();
    cover.className = 'edit-shot';
    cover.style.visibility = 'hidden';
    cover.addEventListener('load', () => {
      if (selected === index) show(cover);
    }, {once:true});
    live.prepend(cover);
    return cover;
  });
  function show(cover) {
    if (!cover.naturalWidth || activeCover === cover) return;
    const previous = activeCover;
    activeCover = cover;
    previous?.getAnimations?.().forEach(animation => animation.cancel());
    cover.style.visibility = 'visible';
    live.insertBefore(cover, brand);
    if (motion.matches && cover.animate && previous) {
      cover.animate([{clipPath:'ellipse(0% 0% at 50% 50%)'},{clipPath:'ellipse(86% 76% at 50% 50%)'}],
        {duration:400, easing:'cubic-bezier(.33,.1,.23,1)'});
    }
  }
  function update() {
    name.textContent = title.value.trim() || title.placeholder;
    output.value = rate.value ? format.format(+rate.value) + ' ₽' : 'По запросу';
    less.disabled = +rate.value <= 0;
    more.disabled = +rate.value >= 999999;
    reset.disabled = !selected && title.value === title.defaultValue && rate.value === rate.defaultValue;
  }
  function select(index) {
    selected = index;
    shots.forEach((button, i) => button.setAttribute('aria-pressed',String(i===index)));
    show(covers[index]);
    update();
  }
  function adjust(step) {
    rate.value = Math.max(0, Math.min(999999, +rate.value + step));
    update();
    if (motion.matches && output.animate) {
      output.getAnimations().forEach(animation => animation.cancel());
      output.animate([{transform:'translateY(' + Math.sign(step)*6 + 'px)', opacity:.7}, {transform:'none',opacity:1}],
        {duration:180, easing:'cubic-bezier(.2,.8,.2,1)'});
    }
  }
  less.addEventListener('click', () => adjust(-100));
  more.addEventListener('click', () => adjust(100));
  title.addEventListener('input', update);
  rate.addEventListener('input', () => {
    const value = rate.value.replace(/\D/g,'').replace(/^0+(?=\d)/,'');
    const bounded = value.length > 6 ? '999999' : value;
    if (bounded !== rate.value) rate.value = bounded;
    update();
  });
  shots.forEach((button,i) => button.addEventListener('click', () => select(i)));
  reset.addEventListener('click', () => {
    title.value = title.defaultValue;
    rate.value = rate.defaultValue;
    select(0);
  });
  panel.hidden = false;
  document.querySelector('.offer-admin').hidden = false;
  select(0);
})();
