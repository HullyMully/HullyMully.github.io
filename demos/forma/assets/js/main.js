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

  document.querySelectorAll('.service-trigger').forEach(btn=>btn.addEventListener('click',()=>{
    const item=btn.closest('.service');const isOpen=item.classList.contains('is-open');
    document.querySelectorAll('.service').forEach(el=>{el.classList.remove('is-open');el.querySelector('.service-trigger').setAttribute('aria-expanded','false')});
    if(!isOpen){item.classList.add('is-open');btn.setAttribute('aria-expanded','true');}
  }));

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

  const form=document.querySelector('#brief-form');
  form?.addEventListener('submit',async e=>{
    e.preventDefault();
    const data=new FormData(form);const name=String(data.get('name')||'').trim();const contact=String(data.get('contact')||'').trim();
    const status=form.querySelector('.form-state');const output=form.querySelector('.form-output');
    if(!name||!contact){status.textContent='Укажите имя и контакт для связи.';return;}
    const message=['Здравствуйте! Хочу обсудить архитектурный проект.','Имя: '+name,'Контакт: '+contact,'Задача: '+(String(data.get('message')||'').trim()||'Расскажу при общении')].join('\n');
    output.hidden=false;output.textContent=message;
    try{await navigator.clipboard.writeText(message);status.textContent='Текст обращения скопирован. После добавления контактов бюро его можно отправить удобным способом.'}
    catch{status.textContent='Текст обращения подготовлен ниже. Скопируйте его вручную.'}
  });
})();
