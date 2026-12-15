(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) document.documentElement.classList.add('js');
  const header = document.querySelector('#site-header');
  const nav = document.querySelector('#main-nav');
  const toggle = document.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 850px)');
  const setMenu = open => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    nav.classList.toggle('is-open', open);
    nav.inert = mobile.matches && !open;
    document.body.classList.toggle('menu-open', open);
  };
  setMenu(false);
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') === 'false'));
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  mobile.addEventListener('change', () => setMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus({ preventScroll: true });
    }
  });
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(entries => entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target);}}),{threshold:.08, rootMargin:'0px 0px -7% 0px'});
    document.querySelectorAll('[data-reveal]').forEach(el=>io.observe(el));
  } else document.querySelectorAll('[data-reveal]').forEach(el=>el.classList.add('is-visible'));

  const scene = document.querySelector('.aperture');
  const frame = document.querySelector('#aperture-frame');
  const heroMedia = document.querySelector('.hero-media');
  let ticking=false;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const render=()=>{
    if(header)header.classList.toggle('is-scrolled',window.scrollY>30);
    if(!reduced){
      if(heroMedia){const r=heroMedia.parentElement.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){const movement=clamp((innerHeight/2-(r.top+r.height/2))*.09,-65,65);heroMedia.style.transform=`translate3d(0,${movement.toFixed(1)}px,0)`;}}
      if(scene&&frame){const r=scene.getBoundingClientRect(), distance=Math.max(1,r.height-innerHeight);const p=clamp(-r.top/distance,0,1);const eased=p*p*(3-2*p);const mobile=innerWidth<768;const finished=clamp((p-.02)/.87,0,1);const ease=finished*finished*(3-2*finished);const insetX=(mobile?20:34)*(1-ease);const insetY=(mobile?19:19)*(1-ease);scene.style.setProperty('--aperture-clip',`inset(${insetY.toFixed(3)}% ${insetX.toFixed(3)}% round ${(3*(1-ease)).toFixed(1)}px)`);scene.style.setProperty('--aperture-progress',`${(p*100).toFixed(2)}%`);const im=frame.querySelector('img');if(im)im.style.transform=`scale(${(1.10-.10*ease).toFixed(3)})`;}
    }
    ticking=false;
  };
  const requestRender=()=>{if(!ticking){ticking=true;requestAnimationFrame(render)}};
  window.addEventListener('scroll',requestRender,{passive:true});window.addEventListener('resize',requestRender,{passive:true});render();

  if(!reduced && window.matchMedia('(pointer: fine)').matches){const halo=document.querySelector('.cursor-halo');if(halo){window.addEventListener('pointermove',e=>{halo.style.opacity='1';halo.style.left=e.clientX+'px';halo.style.top=e.clientY+'px'},{passive:true})}}

  // Desktop-only interactive image reveal. The same rows remain buttons with an inline image on touch.
  const reveal = document.querySelector('#reveal-float');
  const revealRows = [...document.querySelectorAll('.reveal-row')];
  const hoverEnabled = window.matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)');
  if (reveal && revealRows.length) {
    const photos = [...reveal.querySelectorAll('.reveal-float-photo')];
    const label = reveal.querySelector('#reveal-float-label');
    let activePhoto = 0;
    let lastSource = photos[activePhoto].getAttribute('src');
    let pendingImageId = 0;
    let shown = false, frameId = 0;
    let mouseX = innerWidth*.5, mouseY = innerHeight*.5;
    let posX = innerWidth*.5, posY = innerHeight*.5;
    const limit = (v,min,max) => Math.min(max,Math.max(min,v));
    const moveFloat = () => {
      if (!shown) { frameId = 0; return; }
      const w = reveal.offsetWidth, h = reveal.offsetHeight;
      const x = mouseX+w+32 < innerWidth-22 ? mouseX+26 : mouseX-w-26;
      const y = limit(mouseY-h*.46,90,Math.max(90,innerHeight-h-24));
      posX += (limit(x,12,Math.max(12,innerWidth-w-12))-posX)*.16;
      posY += (y-posY)*.16;
      reveal.style.transform = `translate3d(${posX.toFixed(1)}px,${posY.toFixed(1)}px,0)`;
      frameId = requestAnimationFrame(moveFloat);
    };
    const hide = () => { shown=false; reveal.classList.remove('is-visible'); };
    const displaySource = (source) => {
      if (!source || source === lastSource) return;
      const nextIndex = 1-activePhoto;
      const next = photos[nextIndex];
      const ownRequest = ++pendingImageId;
      const revealNew = () => {
        if (pendingImageId !== ownRequest) return;
        photos[activePhoto].classList.remove('is-active');
        next.classList.add('is-active');
        activePhoto = nextIndex;
        lastSource = source;
      };
      next.onload = revealNew;
      next.onerror = () => {};
      next.src = source;
      if (next.complete && next.naturalWidth > 0) revealNew();
    };
    const show = (button, e) => {
      if (!hoverEnabled.matches) return;
      if (e && Number.isFinite(e.clientX) && e.clientX !== 0) {
        mouseX=e.clientX; mouseY=e.clientY;
      } else {
        const r=button.getBoundingClientRect();mouseX=r.left+r.width*.45;mouseY=r.top+r.height*.5;
      }
      label.textContent = button.dataset.previewTitle || '';
      displaySource(button.dataset.preview);
      reveal.classList.add('is-visible');
      if (!shown) {
        shown=true;
        const w=reveal.offsetWidth, h=reveal.offsetHeight;
        posX=limit(mouseX+w+32 < innerWidth-22 ? mouseX+26 : mouseX-w-26,12,Math.max(12,innerWidth-w-12));
        posY=limit(mouseY-h*.46,90,Math.max(90,innerHeight-h-24));
        reveal.style.transform=`translate3d(${posX}px,${posY}px,0)`;
        if (!frameId) frameId=requestAnimationFrame(moveFloat);
      }
    };
    revealRows.forEach(button => {
      button.addEventListener('pointerenter', e=>show(button,e));
      button.addEventListener('pointermove',e=>{if(!hoverEnabled.matches)return; mouseX=e.clientX;mouseY=e.clientY;});
      button.addEventListener('pointerleave',hide);
      button.addEventListener('focus',()=>show(button));
      button.addEventListener('blur',hide);
      button.addEventListener('click',hide);
    });
    document.querySelector('.works')?.addEventListener('mouseleave',hide);
    window.addEventListener('scroll',hide,{passive:true});
    window.addEventListener('resize',hide,{passive:true});
    hoverEnabled.addEventListener('change',hide);
  }

  const form = document.querySelector('#brief-form');
  const status = form.querySelector('.form-state');
  const output = form.querySelector('.form-output');
  const samples = new Map();
  function clearDraft() {
    output.hidden = true;
    status.textContent = '';
  }
  form.addEventListener('input', clearDraft);
  const serviceField = form.elements.service;
  const serviceNames = ['Консультация', 'Архитектура', 'Интерьер', 'Комплектация', 'Сопровождение'];
  const servicePicks = Array.from(serviceField.options, (option,index) => {
    const pick = document.createElement('button');
    pick.type = 'button';
    pick.textContent = serviceNames[index];
    pick.setAttribute('aria-label',option.textContent);
    pick.addEventListener('click', () => setService(option.value));
    serviceField.parentElement.append(pick);
    return pick;
  });
  function setService(value) {
    serviceField.value = value;
    servicePicks.forEach((pick,i) => pick.setAttribute('aria-pressed',String(i===serviceField.selectedIndex)));
    clearDraft();
  }
  serviceField.hidden = true;
  setService(serviceField.value);
  document.querySelectorAll('.service').forEach(item => {
    const button = item.querySelector('.service-trigger');
    const body = item.querySelector('.service-body');
    body.inert = !item.classList.contains('is-open');
    button.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      document.querySelectorAll('.service').forEach(el => {
        const expanded = open && item === el;
        el.classList.toggle('is-open', expanded);
        el.querySelector('.service-trigger').setAttribute('aria-expanded', String(expanded));
        el.querySelector('.service-body').inert = !expanded;
      });
    });
    item.querySelector('.service-add').addEventListener('click', () => {
      clearDraft();
      setService(button.querySelector('span').textContent.trim());
    });
  });
  // Store each reference separately. Changing a swatch must never overwrite
  // a visitor’s own words or re-add a reference they explicitly removed.
  document.querySelectorAll('[data-sample]').forEach(row => {
    const key = row.dataset.sample;
    const label = row.querySelector('span');
    const image = row.querySelector('img');
    const remove = row.querySelector('button');
    const initial = {title:label.textContent, src:image.getAttribute('src')};
    function render(sample) {
      clearDraft();
      if (sample) samples.set(key, sample.line);
      else samples.delete(key);
      label.textContent = (sample || initial).title;
      image.src = (sample || initial).src;
      image.dataset.mode = sample?.mode || '';
      remove.hidden = !sample;
      row.classList.toggle('selected', !!sample);
    }
    remove.addEventListener('click', () => {
      render(null);
      row.querySelector('a').focus({preventScroll:true});
    });
    form.addEventListener('brief:' + key, event => render(event.detail));
  });

  // One accessible viewer for every photo. Whole images are buttons on touch.
  const dialog=document.querySelector('#work-dialog');
  const galleryButtons=[...document.querySelectorAll('.sample-shot-button')];
  const viewButtons=[...document.querySelectorAll('.work-open')];
  const galleryGroup=galleryButtons.length?galleryButtons:viewButtons;
  let currentView=0;
  const applyViewer=(btn)=>{
    if(!dialog||!btn) return;
    dialog.querySelector('#dialog-title').textContent=btn.dataset.modalTitle||'Фотография';
    dialog.querySelector('#dialog-desc').textContent=btn.dataset.modalDesc||'';
    const img=dialog.querySelector('#dialog-img');
    img.src=btn.dataset.modalImg||'';
    img.alt=btn.dataset.modalTitle||'Фотография из портфолио';
    dialog.querySelector('.dialog-disclaimer').textContent=btn.dataset.modalCredit||'Фотографии из материалов сайта';
  };
  viewButtons.forEach(btn=>btn.addEventListener('click',()=>{
    if(!dialog||typeof dialog.showModal!=='function') return;
    const target=btn.dataset.modalImg;
    currentView=Math.max(0,galleryGroup.findIndex(b=>b.dataset.modalImg===target));
    const selected=galleryGroup.find(b=>b.dataset.modalImg===target)||btn;
    applyViewer(selected);
    if(!dialog.open)dialog.showModal();
  }));
  const moveViewer=(direction)=>{
    if(!dialog?.open||!galleryGroup.length)return;
    currentView=(currentView+direction+galleryGroup.length)%galleryGroup.length;
    applyViewer(galleryGroup[currentView]);
  };
  dialog?.querySelectorAll('[data-dialog-direction]').forEach(b=>b.addEventListener('click',()=>moveViewer(b.dataset.dialogDirection==='next'?1:-1)));
  dialog?.querySelector('.dialog-close')?.addEventListener('click',()=>dialog.close());
  dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  document.addEventListener('keydown',e=>{if(!dialog?.open)return;if(e.key==='ArrowRight')moveViewer(1);if(e.key==='ArrowLeft')moveViewer(-1)});


  // Let the visitor compare one room, preserving their own brief on each change.
  const lighting = document.querySelector('#light');
  if (lighting) {
    const range = lighting.querySelector('#light-range');
    const choices = [...lighting.querySelectorAll('[data-light]')];
    const sunset = lighting.querySelector('.light-sunset');
    const night = lighting.querySelector('.light-night');
    const bounce = lighting.querySelector('.light-bounce');
    const paragraph = lighting.querySelector('.lighting-copy');
    const brief = lighting.querySelector('[data-light-brief]');
    const notes = [
      ['Днём свет из сада проявляет рисунок ореха и фактуру известняка.', 'дневной свет из панорамного окна'],
      ['На закате тени от оконных рам ложатся на диван. Светлее всего у кресла.', 'тёплый свет на закате'],
      ['Вечером торшер освещает кресло и край дивана. Остальная комната остаётся в полутени.', 'вечерний свет с торшером у кресла']
    ];
    // A detail shot is independent from the dimmer: compare the same point
    // under different light without the room moving on every slider tick.
    const controls = lighting.querySelector('.room-controls');
    const wide = controls.querySelector('.room-home');
    const pins = [...controls.querySelectorAll('.room-pin')];
    const scene = lighting.querySelector('.lighting-scene');
    const views = ['стеллаж из ореха', 'диван и журнальный стол', 'торшер у кресла'];
    let current = -1, point = -1;
    const describe = () => {
      paragraph.textContent = point < 0 ? notes[current][0] :
        [ ['Свет из окна подчёркивает рисунок ореха на полках.', 'К вечеру тёмное дерево становится теплее, глубина полок заметнее.', 'Вечером стеллаж уходит в тень, на корешках книг остаётся отблеск торшера.'],
          ['На светлой обивке хорошо видно плетение ткани.', 'На закате длинные тени пересекают диван и стол.', 'Свет торшера ложится на край дивана, центр комнаты остаётся в полутени.'],
          ['Днём у кресла достаточно света из окна.', 'Бронзовый абажур отражает тёплый свет из сада.', 'Торшер освещает кресло и столик рядом. Абажур скрывает лампу от глаз.']
        ][point][current];
    };
    function frame(index) {
      // Reuse the same buttons as both pins and a shot strip: focus stays
      // put, even if a visitor quickly changes shots with the arrow keys.
      const old = pins.map(pin => pin.getBoundingClientRect());
      point = index;
      controls.classList.toggle('is-closer',index >= 0);
      scene.dataset.view = pins[index]?.dataset.view || 'wide';
      wide.hidden = index < 0;
      wide.setAttribute('aria-pressed',String(index < 0));
      pins.forEach((pin,i) => {
        pin.setAttribute('aria-pressed',String(i===index));
        pin.getAnimations?.().forEach(motion => motion.cancel());
      });
      const next = pins.map(pin => pin.getBoundingClientRect());
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        pins.forEach((pin,i) => {
          const dx=old[i].left-next[i].left, dy=old[i].top-next[i].top;
          if (!(dx || dy) || !pin.animate) return;
          pin.animate([{translate:dx+'px '+dy+'px'},{translate:'0px 0px'}],
            {duration:640,easing:'cubic-bezier(.22,1,.36,1)'});
        });
      }
      if (point >= 0) {
        range.value = String(point*50);
        setLight(false);
      }
      describe();
    }
    function overview() {
      const previous = pins[point];
      frame(-1);
      previous?.focus({preventScroll:true});
    }
    wide.addEventListener('click',overview);
    pins.forEach((button,index) => button.addEventListener('click',() => {
      if (index === point) overview();
      else frame(index);
    }));
    controls.addEventListener('keydown',e => {
      if (e.key === 'Escape' && point >= 0) {
        e.preventDefault();
        overview();
      } else if (['ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault();
        const step = e.key === 'ArrowLeft' ? -1 : 1;
        const next = (pins.indexOf(e.target)+step+pins.length)%pins.length;
        frame(next);
        pins[next].focus({preventScroll:true});
      }
    });
    controls.hidden = false;
    const setLight = (direct) => {
      const t = range.valueAsNumber / 100;
      const mode = Math.round(t * 2);
      lighting.classList.toggle('is-direct',direct);
      range.style.setProperty('--level',range.value + '%');
      sunset.style.opacity = String(1 - Math.abs(2*t - 1));
      night.style.opacity = String(Math.max(0, 2*t - 1));
      bounce.style.opacity = String(Math.max(0, (t-.6)/.4));
      range.setAttribute('aria-valuetext',choices[mode].textContent + ', ' + range.value + '% шкалы');
      if (mode === current) return;
      current = mode;
      choices.forEach((button,i) => button.setAttribute('aria-pressed',String(i === mode)));
      describe();
    };
    range.addEventListener('input', () => setLight(true));
    choices.forEach(button => button.addEventListener('click', event => {
      range.value = button.dataset.light;
      setLight(event.detail === 0);
    }));
    brief.addEventListener('click', () => {
      form.dispatchEvent(new CustomEvent('brief:light', { detail:{
        title:'Свет: ' + choices[current].textContent.toLowerCase() + (point < 0 ? '' : ' · ' + pins[point].textContent.toLowerCase()),
        src:'assets/img/portfolio-walnut-lounge-640.webp',
        mode: String(current),
        line:'Свет: ' + notes[current][1] + '.' + (point < 0 ? '' : ' Деталь интерьера: ' + views[point] + '.')
      }}));
    });
    lighting.querySelector('.lighting-console').hidden = false;
    brief.hidden = false;
    setLight(true);
  }
  form.addEventListener('submit',async e => {
    e.preventDefault();
    const service = form.elements.service.value;
    const text = form.elements.message.value.trim();
    if (!text && !samples.size && !service) {
      status.textContent = 'Опишите задачу или выберите услугу.';
      form.elements.message.focus();
      return;
    }
    const message = [
      'Здравствуйте! Хочу обсудить проект с FORMA STUDIO.',
      service && 'Услуга: ' + service + '.', text, ...samples.values()
    ].filter(Boolean).join('\n');
    output.hidden = false;
    output.textContent = message;
    try {
      await navigator.clipboard.writeText(message);
      if (!output.hidden) status.textContent = 'Бриф скопирован.';
    } catch {
      if (!output.hidden) {
        status.textContent = 'Выделите текст ниже и скопируйте вручную.';
        output.focus();
      }
    }
  });
})();

// Open the next interior through a bank of timber fins. A single clipped
// photo instead of a copy per fin keeps the transition lightweight on mobile.
(() => {
  const panel = document.querySelector('#palette');
  if (!panel) return;
  const rooms = [...panel.querySelectorAll('.palette-room img')];
  const options = [...panel.querySelectorAll('.palette-options button')];
  const caption = panel.querySelector('.palette-caption');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, visible = 0, sequence = 0, motion;
  const fins = time => {
    const points = [];
    for (let i=0; i<8; i++) {
      const x = i * 12.5;
      const edge = x + 12.5 * Math.max(0,Math.min(1,(time - i*.04)/.72));
      points.push(x+'% 0%', x+'% 100%', edge+'% 100%', edge+'% 0%');
    }
    return 'polygon('+points.join(',')+')';
  };
  function display(index, token) {
    if (sequence !== token) return;
    if (motion) motion.cancel();
    const previous = rooms[visible], next = rooms[index];
    rooms.forEach(room => {
      room.classList.toggle('selected', room === next);
      room.style.zIndex = '';
      room.setAttribute('aria-hidden',String(room !== next));
    });
    visible = index;
    if (next === previous || reduced.matches || !next.animate) return;
    previous.classList.add('selected');
    next.style.zIndex = '1';
    motion = next.animate([0,.28,.72,1].map(offset => ({offset,clipPath:fins(offset)})),
      {duration:640,easing:'cubic-bezier(.36,.04,.16,1)'});
    motion.onfinish = () => {
      if (next === rooms[visible]) previous.classList.remove('selected');
    };
  }
  function select(index) {
    active = index;
    const token = ++sequence, photo = rooms[index];
    options.forEach((option,i) => option.setAttribute('aria-pressed',String(i === index)));
    caption.textContent = options[index].dataset.caption;
    if (photo.complete && photo.naturalWidth) display(index,token);
    else {
      photo.loading = 'eager';
      photo.addEventListener('load',() => display(index,token),{once:true});
      photo.addEventListener('error',() => {
        if (sequence === token) caption.textContent = 'Не удалось загрузить интерьер. Выберите другой образец.';
      },{once:true});
    }
  }
  options.forEach((button,index) => {
    button.addEventListener('click',() => select(index));
    button.addEventListener('keydown',event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const neighbor = (index + (event.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length;
      options[neighbor].focus();
      select(neighbor);
    });
  });
  panel.querySelector('.palette-add').addEventListener('click', () => {
    const title = options[active].textContent.trim();
    document.querySelector('#brief-form').dispatchEvent(new CustomEvent('brief:palette', { detail:{
      title, src:rooms[active].getAttribute('src'), line:'Материалы: ' + title.toLowerCase() + '.'
    }}));
  });
  caption.textContent = options[0].dataset.caption;
  display(0,sequence);
  panel.hidden = false;
})();
