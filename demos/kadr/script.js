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
    character:{src:'assets/animation-scene.webp',title:'Персонаж оживает',copy:'Знакомый образ начинает чувствовать, двигаться и рассказывать свою историю.',badge:'ЖИВОЙ ХАРАКТЕР'},
    product:{src:'assets/ai-ad-scene.webp',title:'Товар становится главным героем',copy:'Предмет, движение, свет и идея складываются в запоминающийся рекламный кадр.',badge:'ПРЕДМЕТНАЯ СЦЕНА'},
    learning:{src:'assets/learning-scene.webp',title:'Сложное становится наглядным',copy:'Показываем, как соединять инструменты и превращать задумку в последовательность действий.',badge:'ПОШАГОВЫЙ ПРОЦЕСС'}
  };
  $$('.scene-player').forEach(player=>{
    let sceneTimer;
    const image=$('.scene-image',player);
    const title=$('[data-scene-title]',player);
    const copy=$('[data-scene-copy]',player);
    const stamp=$('.scene-stamp',player);
    const tabButtons=$$('.scene-tab',player);
    const restart=()=>{
      if (!image) return;
      image.style.animation='none';
      void image.offsetWidth;
      image.style.animation='';
    };
    const selectScene=mode=>{
      if(!sceneData[mode] || player.dataset.mode===mode) return;
      clearTimeout(sceneTimer);
      player.classList.add('switching');
      sceneTimer=setTimeout(()=>{
        const data=sceneData[mode];
        image.srcset=`${data.src.replace('.webp','-640.webp')} 640w, ${data.src.replace('.webp','-960.webp')} 960w, ${data.src} 1536w`;
        image.src=data.src;image.alt=`Иллюстрация: ${data.title}`;
        title.textContent=data.title;copy.textContent=data.copy;stamp.textContent=data.badge;
        player.dataset.mode=mode;
        tabButtons.forEach(btn=>{
          const active=btn.dataset.scene===mode;
          btn.classList.toggle('active',active);
          btn.setAttribute('aria-pressed',String(active));
        });
        restart();
        player.classList.remove('switching');
      },reduced?0:220);
    };
    tabButtons.forEach(btn=>btn.addEventListener('click',()=>selectScene(btn.dataset.scene)));
    $('[data-action="restart"]',player)?.addEventListener('click',restart);
    const toggle=$('[data-action="toggle"]',player);
    toggle?.addEventListener('click',()=>{
      const pause=player.dataset.paused!=='true';
      player.dataset.paused=String(pause);
      toggle.setAttribute('aria-label',pause?'Продолжить анимацию':'Приостановить анимацию');
      toggle.setAttribute('title',pause?'Продолжить анимацию':'Приостановить анимацию');
      toggle.innerHTML=pause?'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 5v14l11-7z"/></svg>':'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
    });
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
    button.addEventListener('click',()=>{
      video.src=video.dataset.videoSrc;
      frame.classList.add('is-loaded');
      video.focus({preventScroll:true});
      video.play().catch(()=>{});
    },{once:true});
  });
  const form=$('#brief-form');
  const result=$('#brief-result');
  const output=$('#brief-output');
  const copyButton=$('#copy-brief');
  if(form){
    const svc=new URLSearchParams(location.search).get('service');
    const map={animation:'Анимация',ai:'Рекламный ролик с ИИ',learning:'Обучение ИИ'};
    if(map[svc]){
      const input=$(`input[name="service"][value="${map[svc]}"]`,form);
      if(input)input.checked=true;
    }
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const data=new FormData(form);
      const service=String(data.get('service')||'Анимация');
      const audience=String(data.get('audience')||'Личный проект');
      const message=String(data.get('message')||'').trim();
      output.value=`Здравствуйте! Хочу обсудить проект со студией.\n\nИнтересует: ${service}.\nТип проекта: ${audience}.\n${message?`\nМоя идея: ${message}.\n`:''}\nПодскажите, пожалуйста, как можно обсудить детали.`;
      result.hidden=false;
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
