(() => {
  'use strict';
  const stage = document.querySelector('#motion');
  if (!stage) return;
  const actor = stage.querySelector('.cut-actor');
  const shadow = stage.querySelector('.cut-shadow');
  const track = stage.querySelector('.cut-track input');
  const counter = stage.querySelector('.cut-count b');
  const progress = stage.querySelector('.cut-fill');
  const play = stage.querySelector('.cut-go');
  const actions = stage.querySelectorAll('[data-trick]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const echoes = [4, 2].map(() => {
    const ghost = actor.cloneNode(false);
    ghost.alt = '';
    ghost.className = 'cut-echo';
    ghost.setAttribute('aria-hidden', 'true');
    actor.before(ghost);
    return ghost;
  });

  // 48 exposures / 24 fps. Key: frame, x (% of travel), lift (% of cel),
  // rotation, perspective scale, vertical stretch. Rest pose at both ends.
  const rest = [0, 0, 0, 1, 1];
  const clips = {
    jump: [
      [1,...rest], [7,-10,0,-9,1,.84], [10,-6,9,0,.92,1.08],
      [20,10,39,13,.71,1], [29,4,0,-5,1,.82], [36,1,7,3,.97,1.04],
      [41,0,0,-2,1,.96], [48,...rest]
    ],
    flip: [
      [1,...rest], [8,-28,0,-14,.93,.87], [12,-28,17,5,.82,1],
      [17,-17,33,78,.69,1], [23,1,40,181,.68,1],
      [29,22,32,280,.7,1], [35,29,0,365,.96,.8],
      [40,12,4,355,.99,1.02], [48,0,0,360,1,1]
    ],
    dash: [
      [1,...rest], [9,-58,0,-13,.86,.95], [16,-69,0,13,.84,.83],
      [22,44,12,21,.78,.96], [26,76,0,-12,.86,.91],
      [33,52,2,7,.9,1], [42,-5,0,-5,1,.96], [48,...rest]
    ]
  };
  let mode = 'jump';
  let request = 0;
  let frame = 1;
  let travel = 0;
  const pose = f => {
    const keys = clips[mode];
    const end = keys.findIndex(k => k[0] >= f);
    if (end < 1) return rest;
    const a = keys[end - 1], b = keys[end];
    const t = (f - a[0]) / (b[0] - a[0]);
    const blend = t*t*(3 - 2*t);
    return rest.map((_,i) => {
      // Constant angular velocity through the centre of the somersault.
      const u = i === 2 && mode === 'flip' && a[0] >= 12 && b[0] <= 35 ? t : blend;
      return a[i+1] + (b[i+1] - a[i+1]) * u;
    });
  };
  const transform = ([x, lift, angle, scale, stretch]) => {
    const y = lift + 50 * (scale * stretch - 1);
    return 'translate3d(' + (travel*x/100) + 'px,' + -y + '%,0) rotate(' + angle +
           'deg) scale(' + (scale / Math.sqrt(stretch)) + ',' + (scale*stretch) + ')';
  };
  const render = f => {
    frame = Math.min(48, Math.max(1, f));
    const key = pose(frame);
    actor.style.transform = transform(key);
    shadow.style.transform = 'translateX(calc(-50% + ' + (travel * key[0]/100) +
      'px)) scale(' + (1-key[1]/68) + ')';
    shadow.style.opacity = 1-key[1]/55;
    echoes.forEach((ghost, i) => {
      const earlier = pose(frame - (i ? 2 : 4));
      const delta = Math.abs(key[0] - earlier[0]) + Math.abs(key[1] - earlier[1]) +
        Math.abs(key[2] - earlier[2])/4;
      ghost.style.opacity = reduced.matches ? 0 : (i ? .21 : .11) * Math.min(delta/27,1);
      ghost.style.transform = transform(earlier);
    });
    const label = String(Math.round(frame));
    if (track.value !== label) track.value = label;
    counter.textContent = label.padStart(2, '0');
    progress.style.transform = 'scaleX(' + (frame-1)/47 + ')';
  };
  const stop = () => {
    cancelAnimationFrame(request);
    request = 0;
    play.classList.remove('is-on');
    play.setAttribute('aria-label', 'Воспроизвести');
  };
  const run = () => {
    stop();
    play.classList.add('is-on');
    play.setAttribute('aria-label', 'Приостановить');
    const start = performance.now() - (frame-1)*1000/24;
    const step = now => {
      render(1 + (now-start)*24/1000);
      if (frame === 48) stop();
      else request = requestAnimationFrame(step);
    };
    request = requestAnimationFrame(step);
  };
  play.addEventListener('click', () => {
    if (request) return stop();
    if (frame >= 47.5) render(1);
    run();
  });
  actions.forEach(button => button.addEventListener('click', () => {
    stop();
    mode = button.dataset.trick;
    actions.forEach(action => action.setAttribute('aria-pressed', String(action === button)));
    render(reduced.matches ? clips[mode][Math.floor(clips[mode].length / 2)][0] : 1);
    if (!reduced.matches) run();
  }));
  track.addEventListener('pointerdown',stop);
  track.addEventListener('input', () => {stop(); render(Number(track.value));});
  const fit = () => {
    travel = Math.max(0, (stage.clientWidth - actor.offsetWidth) * .46);
    render(frame);
  };
  reduced.addEventListener('change', () => {stop();render(1);});
  window.addEventListener('resize', fit, {passive:true});
  document.addEventListener('visibilitychange', () => {if (document.hidden) stop();});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) stop(); }).observe(stage);
  }
  stage.querySelector('.cut-desk').hidden = false;
  fit();
  if (!reduced.matches && stage.getBoundingClientRect().bottom > 0) run();
})();

(() => {
  const section = document.getElementById('layers');
  if (!section) return;
  const toggle = section.querySelector('button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let opened = true;
  function setOpen(value) {
    opened = value;
    section.classList.toggle('is-open', opened);
    toggle.textContent = opened ? 'Собрать кадр' : 'Разобрать на слои';
  }
  toggle.hidden = false;
  setOpen(true);
  toggle.addEventListener('click', () => setOpen(!opened));
  if ('IntersectionObserver' in window && !reduced.matches) {
    // Let the viewer see the finished composition before lifting the acetate.
    setOpen(false);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setOpen(true);
    }, {threshold:.48});
    observer.observe(section.querySelector('.cels-stage'));
    toggle.addEventListener('click', () => observer.disconnect(), {once:true});
  }
})();
