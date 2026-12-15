(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const $ = (s,r=document) => r.querySelector(s);
  const $$ = (s,r=document) => [...r.querySelectorAll(s)];
  const clamp = (v,min=0,max=1) => Math.max(min,Math.min(max,v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = $('#site-header');
  const mobileButton = $('#mobile-menu-button');
  const mobileMenu = $('#mobile-nav');
  const closeMenu = () => { if (!mobileMenu || !mobileButton) return; mobileMenu.hidden=true; mobileButton.setAttribute('aria-expanded','false'); mobileButton.setAttribute('aria-label','Открыть меню'); document.body.classList.remove('menu-open'); };
  mobileButton?.addEventListener('click',() => {
    const open = mobileButton.getAttribute('aria-expanded') !== 'true';
    mobileButton.setAttribute('aria-expanded',String(open));
    mobileButton.setAttribute('aria-label', open?'Закрыть меню':'Открыть меню');
    mobileMenu.hidden=!open;
    document.body.classList.toggle('menu-open',open);
  });
  $$('.mobile-nav a').forEach(link => link.addEventListener('click',closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobileButton?.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      mobileButton.focus({ preventScroll: true });
    }
  });
  header?.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) closeMenu();
  });
  addEventListener('resize',()=>{if(innerWidth>1060) closeMenu();},{passive:true});
  if ('IntersectionObserver' in window && !reduced) {
    const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target);}
    }), {threshold:.08,rootMargin:'0px 0px -20px 0px'});
    $$('.reveal').forEach(el=>observer.observe(el));
  } else $$('.reveal').forEach(el=>el.classList.add('in-view'));
  $$('.current-year').forEach(el=>el.textContent=String(new Date().getFullYear()));
  const hero = $('#hero-playground');
  if(hero && !reduced && matchMedia('(hover:hover) and (pointer:fine)').matches){
    hero.addEventListener('pointermove',e=>{
      const r=hero.getBoundingClientRect();
      const x=(e.clientX-r.left)/r.width-.5;
      const y=(e.clientY-r.top)/r.height-.5;
      hero.style.setProperty('--mouse-x',`${(x*24).toFixed(1)}px`);
      hero.style.setProperty('--mouse-y',`${(y*18).toFixed(1)}px`);
      hero.style.setProperty('--mouse-r',`${(x*3).toFixed(2)}deg`);
    });
    hero.addEventListener('pointerleave',()=>{
      hero.style.setProperty('--mouse-x','0px');hero.style.setProperty('--mouse-y','0px');hero.style.setProperty('--mouse-r','0deg');
    });
  }
  const sceneData = {
    character: {clip:'showcase',poster:'animation-scene',service:'animation',title:'Лисёнок в невесомости',cta:'Обсудить анимацию',copy:'Придумаем героя для бренда или оживим вашего персонажа. Начнём с раскадровки и пробы движения.'},
    product: {clip:'product',poster:'ai-ad-scene',service:'ai',title:'Свет на гранях',cta:'Обсудить рекламу',copy:'Покажем продукт в движении. Подберём свет и ракурс, соберём короткий ролик для сайта или соцсетей.'},
    learning: {clip:'learning',poster:'learning-scene',service:'learning',title:'Мастерская лисёнка',cta:'Обсудить обучение',copy:'На практике разберём, как из наброска получить изображение и собрать из него первый ролик.'},
  };
  $$('.scene-player').forEach(player => {
    const frame = $('.vk-embed-frame', player);
    const video = $('video', frame);
    const launch = $('.vk-play-cover', frame);
    const action = $('.scene-brief', player);
    const tabs = $$('.scene-tab', player);
    tabs.forEach(tab => tab.addEventListener('click', () => {
      const mode = tab.dataset.scene;
      if (mode === player.dataset.mode) return;
      const data = sceneData[mode];
      // Retire the previous resource synchronously, even on rapid tab changes.
      player.dataset.mode = mode;
      video.pause();
      video.controls = false;
      video.removeAttribute('src');
      video.tabIndex = -1;
      video.poster = 'assets/' + data.poster + '-960.webp';
      video.dataset.videoSrc = 'assets/motion-' + data.clip + '.mp4';
      video.setAttribute('aria-label', data.title);
      video.load();
      frame.classList.remove('is-loaded');
      launch.setAttribute('aria-label','Смотреть видео: ' + data.title);
      $('[data-scene-title]', player).textContent = data.title;
      $('[data-scene-copy]', player).textContent = data.copy;
      action.href = 'contact.html?service=' + data.service + '#brief-form';
      action.textContent = data.cta;
      tabs.forEach(btn => {
        btn.classList.toggle('active', btn === tab);
        btn.setAttribute('aria-pressed', String(btn === tab));
      });
      if (!reduced && video.animate) video.animate([{opacity:.55},{opacity:1}], {duration:220});
    }));
  });
  const process = $('.process-scroll');
  const processRail = $('#process-rail');
  const processProgress = $('#process-progress');
  const processSlides = processRail ? [...processRail.querySelectorAll('.process-slide')] : [];
  let frameId=0;
  const animateScroll=()=>{
    frameId=0;
    header?.classList.toggle('scrolled',scrollY>10);
    if(process && processRail && processProgress && innerWidth>800){
      const rect=process.getBoundingClientRect();
      const max=Math.max(1,rect.height-innerHeight);
      const p=clamp(-rect.top/max);
      const step=Math.min(2,Math.floor(p*3));
      processSlides.forEach((slide,i)=>slide.classList.toggle('is-active',i===step));
      $$('.story-nav-item',process).forEach((item,i)=>item.classList.toggle('is-active',i===step));
      const chapterCopy=$('[data-story-copy]',process);
      if(chapterCopy && chapterCopy.dataset.step!==String(step)){
        const storyCopies=[
          'Всё начинается с одного вопроса. Каким должен быть герой, чтобы его захотелось узнать?',
          'Мы пробуем характер, ракурсы и движение. Теперь замысел обретает голос и ритм.',
          'Кадры соединяются, история находит настроение. То, что было мыслью, можно увидеть.'
        ];
        chapterCopy.textContent=storyCopies[step];
        chapterCopy.dataset.step=String(step);
      }
      processProgress.style.width=`${(p*100).toFixed(1)}%`;
    }else if(processRail){
      processRail.style.transform='';
      processSlides.forEach(slide=>slide.classList.add('is-active'));
    }
  };
  const requestScroll=()=>{if(!frameId)frameId=requestAnimationFrame(animateScroll)};
  addEventListener('scroll',requestScroll,{passive:true});
  addEventListener('resize',requestScroll,{passive:true});
  animateScroll();
  if(!reduced && matchMedia('(hover:hover) and (pointer:fine)').matches){
    $$('.tilt').forEach(card=>{
      card.addEventListener('pointermove',e=>{
        const r=card.getBoundingClientRect();
        const x=(e.clientX-r.left)/r.width-.5;
        const y=(e.clientY-r.top)/r.height-.5;
        card.style.transform=`perspective(1200px) rotateX(${(-y*3.6).toFixed(2)}deg) rotateY(${(x*4.2).toFixed(2)}deg) translateY(-5px)`;
      });
      card.addEventListener('pointerleave',()=>{card.style.transform='';});
    });
  }
  $$('.vk-embed-frame').forEach(frame=>{
    const button=$('.vk-play-cover',frame);
    const video=$('video[data-video-src]',frame);
    if(!button||!video)return;
    video.controls = false;
    video.tabIndex = -1;
    button.addEventListener('click', () => {
      video.src = video.dataset.videoSrc;
      video.controls = true;
      video.tabIndex = 0;
      frame.classList.add('is-loaded');
      video.focus({preventScroll:true});
      // Native controls stay available if the browser blocks playback.
      video.play().catch(() => {});
    });
    video.addEventListener('play', () => {
      $$('video.scene-video').forEach(other => { if (other !== video) other.pause(); });
    });
    video.addEventListener('error', () => {
      if (!video.hasAttribute('src')) return;
      video.controls = false;
      video.tabIndex = -1;
      frame.classList.remove('is-loaded');
      button.setAttribute('aria-label', 'Повторить загрузку: ' + video.getAttribute('aria-label'));
    });
  });
  const form=$('#brief-form');
  const result=$('#brief-result');
  const output=$('#brief-output');
  const copyButton=$('#copy-brief');
  if(form){
    const params = new URLSearchParams(location.search);
    const svc = params.get('service');
    const shot = params.get('shot'), trick = params.get('trick'), frame = Number(params.get('frame'));
    const shots = {wide:'общий план', face:'крупный план шлема', shoes:'крупный план кед'};
    const tricks = {jump:'прыжок', flip:'сальто', dash:'рывок'};
    if (svc === 'animation' && Object.hasOwn(shots, shot) && Object.hasOwn(tricks, trick) &&
        Number.isInteger(frame) && frame >= 1 && frame <= 48 && !form.elements.message.value) {
      form.elements.message.value = 'Мне нравится ' + tricks[trick] + ' лисёнка: ' + shots[shot] + ', кадр ' + frame + ' из 48.';
    }
    const map={animation:'Анимация',ai:'Рекламный ролик с ИИ',learning:'Обучение ИИ'};
    if(Object.hasOwn(map, svc)){
      const input=$(`input[name="service"][value="${map[svc]}"]`,form);
      if(input)input.checked=true;
    }
    const prompts = {
      [map.animation]: 'Кого оживить и где будет жить персонаж? Например, лисёнок для заставки на сайте.',
      [map.ai]: 'Что рекламируем и где покажем ролик? Например, новую коллекцию обуви в соцсетях.',
      [map.learning]: 'Что уже пробовали и чему хотите научиться?'
    };
    function updateBrief() {
      result.hidden = true;
      output.value = '';
      copyButton.textContent = 'Скопировать текст';
      form.elements.message.placeholder = prompts[form.elements.service.value];
    }
    updateBrief();
    form.addEventListener('input', updateBrief);
    form.addEventListener('change', updateBrief);
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const data=new FormData(form);
      const service=String(data.get('service')||'Анимация');
      const audience=String(data.get('audience')||'Личный проект');
      const message=String(data.get('message')||'').trim();
      output.value=`Здравствуйте! Хочу обсудить проект со студией.\n\nИнтересует: ${service}.\nТип проекта: ${audience}.\n${message?`\nМоя идея: ${message}\n`:''}\nПодскажите, пожалуйста, как можно обсудить детали.`;
      result.hidden=false;
      output.focus({preventScroll:true});
      result.scrollIntoView({behavior:reduced?'auto':'smooth',block:'nearest'});
    });
    copyButton?.addEventListener('click',async()=>{
      try{
        if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(output.value);
        else{output.select(); if(!document.execCommand('copy'))throw Error('copy unavailable')}
        copyButton.textContent='Текст скопирован';
      }catch{
        output.select();copyButton.textContent='Текст выделен — скопируйте';
      }
    });
  }
})();
