(() => {
  'use strict';
  const root = document.documentElement;
  root.classList.add('js');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, scope=document) => scope.querySelector(s);
  const $$ = (s, scope=document) => [...scope.querySelectorAll(s)];
  const header = $('#siteHeader');
  const menuButton = $('#menuButton');
  const mobileNav = $('#mobileNav');
  const hero = $('.hero');
  const passage = $('.visual-passage');
  let rafQueued = false;
  const closeMenu = () => {
    if (!menuButton || !mobileNav) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Открыть меню');
    mobileNav.hidden = true;
    document.body.classList.remove('menu-open');
  };
  menuButton?.addEventListener('click', () => {
    const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Открыть меню' : 'Закрыть меню');
    mobileNav.hidden = isOpen;
    document.body.classList.toggle('menu-open', !isOpen);
  });
  $$('.mobile-nav a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuButton.focus({ preventScroll: true });
    }
  });
  header?.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) closeMenu();
  });
  document.addEventListener('click', e => { if (header && !header.contains(e.target)) closeMenu(); });
  addEventListener('resize', () => { if (innerWidth > 900) closeMenu(); });

  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
    }), { threshold:.075, rootMargin:'0px 0px -36px 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('is-visible'));

  const updateScroll = () => {
    rafQueued = false;
    const sy = window.scrollY || 0;
    header?.classList.toggle('is-scrolled', sy > 25);
    if (reduceMotion) return;
    if (hero && sy < hero.offsetHeight + 80) {
      hero.style.setProperty('--hero-y', `${Math.round(Math.min(106, sy * .18))}px`);
    }
    if (passage) {
      const rect = passage.getBoundingClientRect();
      if (rect.top < innerHeight && rect.bottom > 0) {
        const progress = (innerHeight - rect.top) / (innerHeight + rect.height);
        passage.style.setProperty('--passage-y', `${(-8 + progress * 16).toFixed(2)}%`);
      }
    }
  };
  addEventListener('scroll', () => { if (!rafQueued) { rafQueued = true; requestAnimationFrame(updateScroll); } }, { passive:true });
  updateScroll();
  if (hero && !reduceMotion && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const x = (e.clientX / innerWidth - .5) * -13;
      hero.style.setProperty('--hero-x', `${x.toFixed(1)}px`);
    }, { passive:true });
    hero.addEventListener('pointerleave', () => hero.style.setProperty('--hero-x', '0px'));
  }

  const track = $('#destinationTrack');
  const progressLine = $('#galleryProgress');
  if (track) {
    const updateProgress = () => {
      const total = Math.max(1, track.scrollWidth - track.clientWidth);
      const ratio = Math.max(0, Math.min(1, track.scrollLeft / total));
      if (progressLine) progressLine.style.transform = `translateX(${(ratio * 400).toFixed(2)}%)`;
    };
    const moveBy = direction => {
      const tile = $('.destination-tile', track);
      if (!tile) return;
      track.scrollBy({ left:direction * (tile.getBoundingClientRect().width - 16), behavior:reduceMotion ? 'instant' : 'smooth' });
    };
    $('#destPrev')?.addEventListener('click', () => moveBy(-1));
    $('#destNext')?.addEventListener('click', () => moveBy(1));
    track.addEventListener('scroll', updateProgress, {passive:true});
    track.addEventListener('keydown', e => {
      if (e.target !== track) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); moveBy(e.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    let startX=0,startLeft=0,isDown=false,didDrag=false,preventClick=false;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.button !== 0) return;
      startX = e.clientX; startLeft = track.scrollLeft; isDown = true; didDrag = false;
    });
    track.addEventListener('pointermove', e => {
      if (!isDown) return;
      const delta = e.clientX - startX;
      if (Math.abs(delta)>7 && !didDrag) {
        didDrag=true;
        try { track.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (didDrag) track.scrollLeft = startLeft - delta;
    });
    const endDrag = () => { if (didDrag) { preventClick=true; setTimeout(()=>{preventClick=false},80); } isDown=false; didDrag=false; };
    track.addEventListener('pointerup',endDrag);
    track.addEventListener('pointercancel',endDrag);
    track.addEventListener('click', e => { if (preventClick) { e.preventDefault();e.stopPropagation(); } },true);
    $$('.destination-tile', track).forEach(tile => {
      tile.addEventListener('click', () => {
        if (preventClick) return;
        const select = $('#destinationSelect');
        if (select) {
          select.value = tile.dataset.destination || '';
          select.dispatchEvent(new Event('change', { bubbles: true }));
        }
        $('#requestForm')?.scrollIntoView({ behavior:reduceMotion?'instant':'smooth',block:'start' });
      });
    });
    updateProgress();
  }

  // Accessible, smoothly expanding FAQ. Only one answer stays open.
  const faqItems = $$('.faq-list .faq-item');
  faqItems.forEach(item => {
    const button = $('.faq-question', item);
    const answer = $('.faq-answer', item);
    if (!button || !answer) return;
    button.addEventListener('click', () => {
      const willOpen = button.getAttribute('aria-expanded') !== 'true';
      faqItems.forEach(other => {
        const otherButton = $('.faq-question', other);
        const otherAnswer = $('.faq-answer', other);
        other.classList.remove('is-open');
        otherButton?.setAttribute('aria-expanded','false');
        otherAnswer?.setAttribute('aria-hidden','true');
      });
      if (willOpen) {
        item.classList.add('is-open');
        button.setAttribute('aria-expanded','true');
        answer.setAttribute('aria-hidden','false');
      }
    });
  });

  const form = $('#requestForm');
  const result = $('#formResult');
  const resultText = $('#resultText');
  const copyStatus = $('#copyStatus');
  form?.addEventListener('input', () => { result.hidden = true; });
  form?.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const field = k => String(data.get(k)||'').trim();
    const message = [
      'Здравствуйте! Помогите подобрать путешествие.',
      '',
      `Направление: ${field('destination')}`,
      ...(field('resort') ? [`Город или курорт: ${field('resort')}`] : []),
      `Формат: ${field('format')}`,
      `Даты: ${field('dates')}`,
      `Путешественников: ${field('travelers')}`,
      `Город вылета: ${field('departure') || 'Уточним при общении'}`,
      `Бюджет: ${field('budget') || 'Уточним при общении'}`,
      `Пожелания: ${field('notes') || 'Расскажу при общении'}`,
      '',
      'Буду ждать варианты. Спасибо!'
    ].join('\n');
    resultText.value = message;
    result.hidden = false;
    copyStatus.textContent = 'Сообщение готово. Скопируйте его и отправьте команде.';
    result.scrollIntoView({ behavior:reduceMotion?'instant':'smooth',block:'nearest' });
  });
  $('#copyButton')?.addEventListener('click', async () => {
    let copied = false;
    try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(resultText.value);copied=true; } } catch (_) {}
    if (!copied) {
      resultText.focus();resultText.select();
      try { copied = document.execCommand('copy'); } catch (_) {}
    }
    copyStatus.textContent = copied ? 'Скопировано. Текст можно вставить в WhatsApp или MAX.' : 'Выделите текст и скопируйте его вручную.';
  });
  $('#year').textContent = new Date().getFullYear().toString();
})();
