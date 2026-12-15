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
        $('#requestForm').focus({preventScroll:true});
        $('#requestForm').scrollIntoView({ behavior:reduceMotion?'instant':'smooth',block:'start' });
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
  const departure = form.elements.departure;
  const format = form.elements.format;
  const hotelOnly = () => format.value === 'Только отель';
  const syncFormat = () => {
    departure.closest('label').hidden = hotelOnly();
    result.hidden = true;
  };
  syncFormat();
  format.addEventListener('change', syncFormat);
  $$('[data-format]').forEach(link => link.addEventListener('click', () => {
    format.value = link.dataset.format;
    syncFormat();
  }));
  form.addEventListener('input', () => {
    result.hidden = true;
    form.elements.dates.setCustomValidity('');
  });
  form?.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.elements.dates.value.trim()) form.elements.dates.setCustomValidity('Укажите месяц или даты поездки.');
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
      ...(hotelOnly() ? [] : [`Город вылета: ${field('departure') || 'Уточним при общении'}`]),
      `Бюджет на всех: ${field('budget') || 'Уточним при общении'}`,
      ...($('.day-wish').hidden ? [] : [$('.day-wish span').textContent]),
      `Пожелания: ${field('notes') || 'Расскажу при общении'}`,
      '',
      'Буду ждать варианты. Спасибо!'
    ].join('\n');
    resultText.value = message;
    result.hidden = false;
    resultText.focus({preventScroll:true});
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

// Turn over the atlas postcards. Only an explicit add carries a plan into the draft.
(() => {
  const section = document.getElementById('day');
  const landing = document.getElementById('landing');
  const form = document.getElementById('requestForm');
  const wish = form.querySelector('.day-wish');
  const stack = section.querySelector('.day-stack');
  const city = section.querySelector('h3');
  const steps = section.querySelectorAll('dd');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const plans = {
    'Турция': ['Завтрак в старом городе Калеичи', 'Пляж Коньяалты', 'Прогулка по старой гавани'],
    'Египет': ['Снорклинг на рифе', 'Обед с видом на Красное море', 'Прогулка по марине Хургады'],
    'Вьетнам': ['Кофе на набережной Халонга', 'На лодке между скалами в бухте', 'Ужин на ночном рынке'],
    'Таиланд': ['Купание на пляже Ката', 'Прогулка по старому Пхукету', 'Закат на мысе Промтеп'],
    'Китай': ['Сад Юйюань', 'Пельмени сяолунбао в старом городе', 'Огни Пудуна с набережной Бунд'],
    'ОАЭ': ['Завтрак у канала Дубай-Крик', 'На лодке абра на рынки Дейры', 'Променад в Дубай Марине']
  };
  const photos = new Map([...document.querySelectorAll('.destination-tile')].map(tile =>
    [tile.dataset.destination, tile.querySelector('img').src]));
  const deck = Array.from(landing.options, option => {
    const card = document.createElement('div');
    const image = new Image();
    image.loading = 'lazy';
    image.alt = '';
    image.draggable = false;
    image.src = photos.get(option.value);
    const label = document.createElement('span');
    label.textContent = option.text;
    card.append(image, label);
    stack.append(card);
    return {card, name: option.text.split(',')[0], plan: plans[option.value]};
  });

  function show(direction = 0) {
    const index = landing.selectedIndex;
    const trip = deck[index];
    city.textContent = trip.name;
    steps.forEach((step,i) => {step.textContent = trip.plan[i];});
    deck.forEach(({card},i) => {
      const distance = (i - index + deck.length) % deck.length;
      card.hidden = distance > 2;
      card.dataset.slot = distance;
    });
    if (!direction || reduced.matches || !trip.card.animate) return;
    [trip.card, ...steps].forEach((el,i) => {
      el.getAnimations().forEach(animation => animation.cancel());
      const from = i === 0
        ? 'translateX(' + direction * 38 + '%) rotate(' + direction * 14 + 'deg)'
        : 'translateY(8px)';
      el.animate([{transform:from,opacity:i ? 0 : .65}, {transform:'none',opacity:1}],
        {duration:i ? 240 : 420, delay:i*35, easing:'cubic-bezier(.22,1,.36,1)', fill:'backwards'});
    });
  }
  let direction = 0;
  function flip(by) {
    direction = by;
    landing.selectedIndex = (landing.selectedIndex + by + deck.length) % deck.length;
    landing.dispatchEvent(new Event('change', {bubbles:true}));
    direction = 0;
  }
  landing.addEventListener('change', () => show(direction));
  section.querySelector('.day-prev').addEventListener('click', () => flip(-1));
  section.querySelector('.day-next').addEventListener('click', () => flip(1));
  section.querySelector('.day-actions').addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    flip(e.key === 'ArrowLeft' ? -1 : 1);
  });
  let origin;
  stack.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    stack.setPointerCapture(e.pointerId);
    origin = [e.clientX,e.clientY];
  });
  stack.addEventListener('pointercancel', () => {origin = null;});
  stack.addEventListener('pointerup', e => {
    if (!origin || !e.isPrimary) return;
    const dx = e.clientX - origin[0], dy = e.clientY - origin[1];
    origin = null;
    if (Math.abs(dx) > Math.max(32, Math.abs(dy)*1.3)) flip(dx < 0 ? 1 : -1);
  });
  const result = document.getElementById('formResult');
  function clearWish() {
    wish.hidden = true;
    wish.querySelector('span').textContent = '';
    result.hidden = true;
  }
  form.elements.destination.addEventListener('change', () => {
    form.elements.resort.value = '';
    clearWish();
  });
  form.elements.resort.addEventListener('input',clearWish);
  const originCity = document.getElementById('port');
  let chosenOrigin = false;
  originCity.addEventListener('change', () => { chosenOrigin = true; });
  form.elements.departure.addEventListener('input', () => { chosenOrigin = false; });
  document.querySelector('.day-link').addEventListener('click', () => { chosenOrigin = true; });

  function useTrip(fromAtlas) {
    if (wish.dataset.country !== landing.value) clearWish();
    form.elements.destination.value = landing.value;
    form.elements.resort.value = deck[landing.selectedIndex].name;
    // Looking only at the postcards is not consent to use the default city.
    if (fromAtlas || chosenOrigin) form.elements.departure.value = originCity.value;
    result.hidden = true;
  }
  // Explicit choices on the globe also populate the request reached from
  // the header; browsing postcards by itself does not change the draft.
  originCity.addEventListener('change', () => useTrip(true));
  landing.addEventListener('change', () => {
    if (direction) return;
    chosenOrigin = true;
    useTrip(true);
  });
  document.getElementById('routeApply').addEventListener('click', () => useTrip(true));
  wish.querySelector('button').addEventListener('click', () => {
    clearWish();
    form.elements.notes.focus({preventScroll:true});
  });
  document.getElementById('dayApply').addEventListener('click', () => {
    const trip = deck[landing.selectedIndex];
    useTrip(false);
    wish.querySelector('span').textContent = 'Хочу включить в поездку: ' + trip.plan.join('; ') + '.';
    wish.dataset.country = landing.value;
    wish.hidden = false;
    result.hidden = true;
  });
  show();
  section.hidden = false;
})();
