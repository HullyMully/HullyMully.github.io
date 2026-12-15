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
