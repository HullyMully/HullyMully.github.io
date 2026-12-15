'use strict';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 650px)');
const hero = document.querySelector('.hero');
const depthLayers = [...hero.querySelectorAll('[data-depth]')];
const navigation = document.querySelector('.main-nav');
const menu = document.querySelector('.menu-toggle');
const header = document.querySelector('.site-header');

// A single world-space model: the reveal exposes the pipe wall and flow
// without moving the joint. Explicit choices override scroll until reload.
const pipeMode = hero.querySelector('.pipe-mode');
const sectionView = pipeMode.querySelector('[value="inner"]');
let manualView = false;
function showFlow(open) {
  hero.classList.toggle('show-flow', open);
  pipeMode.querySelector(open ? '[value="inner"]' : '[value="outer"]').checked = true;
}
function openSectionView() {
  if (location.hash !== '#xray') return;
  manualView = true;
  showFlow(true);
}
pipeMode.hidden = false;
pipeMode.addEventListener('change', () => {
  manualView = true;
  showFlow(sectionView.checked);
});
window.addEventListener('hashchange', openSectionView);
openSectionView();
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => hero.classList.toggle('in-viewport', entry.isIntersecting)).observe(hero);
} else {
  hero.classList.add('in-viewport');
}

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
}

header.classList.add('mobile-nav');
menu.hidden = !mobile.matches;
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'false';
  setMenu(open);
  if (open) menu.focus({ preventScroll: true });
});
navigation.addEventListener('click', (event) => {
  if (mobile.matches && event.target.closest('a')) setMenu(false);
});
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
mobile.addEventListener('change', () => {
  menu.hidden = !mobile.matches;
  if (mobile.matches && navigation.contains(document.activeElement)) menu.focus();
  setMenu(false);
});

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-pending');
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: .07 });
  for (const element of document.querySelectorAll('.reveal')) {
    if (element.getBoundingClientRect().top >= window.innerHeight) {
      element.classList.add('is-pending');
      observer.observe(element);
    }
  }
}

for (const item of document.querySelectorAll('.other-methods details')) {
  const summary = item.querySelector('summary');
  const content = item.querySelector('p');
  let motion;
  let opening;

  summary.addEventListener('click', (event) => {
    if (reducedMotion.matches || !item.animate) return;
    event.preventDefault();
    const from = item.getBoundingClientRect().height;
    opening = motion ? !opening : !item.open;
    motion?.cancel();
    item.open = true;
    item.classList.add('is-moving');
    item.classList.toggle('is-closing', !opening);
    const border = Number.parseFloat(getComputedStyle(item).borderBlockEndWidth) || 0;
    const to = summary.offsetHeight + border + (opening ? content.offsetHeight : 0);
    const animation = item.animate(
      { height: [`${from}px`, `${to}px`] },
      { duration: 320, easing: 'cubic-bezier(.22,.7,.3,1)', fill: 'both' },
    );
    motion = animation;
    animation.onfinish = () => {
      if (motion !== animation) return;
      item.open = opening;
      item.classList.remove('is-moving', 'is-closing');
      animation.cancel();
      motion = undefined;
    };
  });

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) motion?.finish();
  });
}

const mediaSection = document.querySelector('.media');
for (const video of mediaSection.querySelectorAll('video[src], video:has(source[src])')) {
  video.closest('figure').hidden = false;
  mediaSection.hidden = false;
}

const explorer = document.querySelector('.tech-explorer');
const groundView = explorer.querySelector('.ground-view');
const canvas = document.querySelector('#ground');
const ctx = canvas.getContext('2d');
const controls = explorer.querySelector('.tech-switch');
const range = document.querySelector('#stage');
const stageOutput = explorer.querySelector('output');
const stageTitle = explorer.querySelector('[data-stage-title]');
const stageDescription = explorer.querySelector('[data-stage-description]');
const notes = [...explorer.querySelectorAll('[data-note]')];
const referenceLabel = explorer.querySelector('[data-legend-reference]');
const activeLabel = explorer.querySelector('[data-legend-active]');
const clamp = (number) => Math.max(0, Math.min(1, number));

const diagram = {
  drill: {
    reference: 'Профиль скважины',
    active: 'Труба ПНД',
    steps: [[0, 'Пилотная скважина', 'Буровая головка и штанги проходят под дорогой.', 'Буровые штанги', '#a4b8bc'], [.36, 'Обратное расширение', 'Расширитель возвращается от точки выхода к установке.', 'Расширенный ствол', '#b39b7e'], [.68, 'Протяжка трубы', 'Плеть ПНД тянут за расширителем через вертлюг.']],
    draw: drawDrilling,
    sky: '#204759',
    pipe: ['#144462', '#2d9bc3', '#9eeaff'],
    points: [
      ...curve([[201,130],[309,160],[335,294],[480,294]]),
      ...curve([[480,294],[666,294],[733,275],[864,148]]).slice(1),
    ],
  },
  burst: {
    reference: 'Старая труба',
    active: 'Труба ПНД',
    steps: [[0, 'Пропуск штанг', 'Гидравлическая установка подаёт тяговые штанги по старой трубе.', 'Тяговые штанги', '#b5cacd'], [.28, 'Разрушение и протяжка', 'Режущая головка разрушает стенку, расширитель раздвигает фрагменты, следом идёт новая труба.']],
    draw: drawReplacement,
    sky: '#2f3941',
    pipe: ['#13455e', '#329fbc', '#a4f0ff'],
    points: curve([[100,247],[360,247],[635,247],[909,247]]),
  },
  bypass: {
    reference: 'Участок ремонта',
    active: 'Временная линия',
    steps: [[0, 'Подключение обвода', 'Всасывающая линия опущена в колодец перед участком ремонта.', 'Временная линия', '#91afa4'], [.33, 'Перекачка', 'Насос подаёт стоки в колодец ниже по течению.'], [.67, 'Ремонт отключённого участка', 'Перекрытый участок остаётся доступен, пока поток идёт по временному трубопроводу.']],
    draw: drawBypass,
    sky: '#1b4644',
    pipe: ['#174b48', '#429f83', '#a1f9d6'],
    points: [[303,110],[330,96],[852,96],[897,119],[897,252]],
  },
};

let activeMethod = 'drill';
let manualStage = false;
let request = 0;
let lastDrawing = '';
let renderingWidth = 0;
let renderingHeight = 0;
let sceneTransition;
const zoomButton = explorer.querySelector('.zoom-tool');
let magnification = 1;
let zoomAnimation = 0;

// The preview follows the tool, rather than enlarging a static centre crop.
function toolPosition(scene, progress) {
  const end = (t, reverse = false) => trace(reverse ? [...scene.points].reverse() : scene.points, clamp(t)).at(-1);
  switch (activeMethod) {
    case 'burst':
      return progress < .28 ? end(progress / .28, true) : end((progress - .28) / .72);
    case 'bypass':
      if (progress < .33) return [248, 110];
      if (progress < .67) return end((progress - .33) / .34);
      return [500, 217];
    default:
      if (progress < .36) return end(progress / .36);
      if (progress < .68) return end((progress - .36) / .32, true);
      return end((progress - .68) / .32, true);
  }
}

function setCloseup(on, instant = false) {
  cancelAnimationFrame(zoomAnimation);
  zoomButton.setAttribute('aria-pressed', String(on));
  zoomButton.querySelector('span').textContent = on ? 'Общий план' : 'Крупный план';
  const from = magnification;
  const to = on ? 2.85 : 1;
  const start = performance.now();
  function frame(now) {
    const t = instant || reducedMotion.matches ? 1 : clamp((now - start) / 340);
    magnification = from + (to - from) * (1 - (1 - t) ** 3);
    drawGround(Number(range.value) / 100);
    if (t < 1) zoomAnimation = requestAnimationFrame(frame);
  }
  frame(start);
}

zoomButton.addEventListener('click', event => {
  const zoomIn = zoomButton.getAttribute('aria-pressed') !== 'true';
  manualStage = true;
  if (zoomIn && (Number(range.value) >= 98 || Number(range.value) <= 2)) {
    range.value = { drill: 53, burst: 63, bypass: 49 }[activeMethod];
    queueRender();
  }
  setCloseup(zoomIn, event.detail === 0);
});

function path(points, color, width, dash = []) {
  ctx.beginPath();
  ctx.setLineDash(dash);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.stroke();
  ctx.setLineDash([]);
}

function circle(x, y, radius, fill, border) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function curve(points) {
  const [a, b, c, d] = points;
  return Array.from({ length: 61 }, (_, step) => {
    const t = step / 60;
    const k = 1 - t;
    return [0, 1].map((i) => k ** 3 * a[i] + 3 * k ** 2 * t * b[i] + 3 * k * t ** 2 * c[i] + t ** 3 * d[i]);
  });
}

function trace(points, progress) {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  let remaining = lengths.reduce((total, length) => total + length, 0) * progress;
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i]) {
      const [x, y] = points[i];
      const [nextX, nextY] = points[i + 1];
      const fraction = remaining / lengths[i];
      return [...points.slice(0, i + 1), [x + (nextX - x) * fraction, y + (nextY - y) * fraction]];
    }
    remaining -= lengths[i];
  }
  return points;
}

function box(x, y, width, height, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, width, height);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
  }
}

function polygon(points, fill, border = fill) {
  path([...points, points[0]], border, 1);
  ctx.fillStyle = fill;
  ctx.fill();
}

function steel(x, y, width, height, light = '#cad6d8', dark = '#344b55') {
  const gradient = ctx.createLinearGradient(0, y, 0, y + height);
  gradient.addColorStop(0, light);
  gradient.addColorStop(.42, '#84969b');
  gradient.addColorStop(1, dark);
  box(x, y, width, height, gradient, dark);
}

function drawRig() {
  box(17, 119, 124, 22, '#27343b', '#607078');
  for (let x = 26; x <= 127; x += 17) circle(x, 130, 9, '#36434a', '#829099');
  polygon([[21,116],[31,84],[100,84],[134,116]], '#b78c43', '#dec489');
  box(42, 67, 29, 48, '#334f5e', '#96b5bc');
  box(47, 71, 19, 20, '#83a2aa', '#c4d2d3');
  for (let y = 93; y <= 109; y += 5) path([[85,y],[112,y]], '#71572e', 2);
  ctx.save();
  ctx.translate(94, 102);
  ctx.rotate(.27);
  steel(0, -6, 125, 12, '#aabbbe', '#44575c');
  box(18, -13, 30, 25, '#a98646', '#edcc92');
  steel(48, -3, 83, 6);
  ctx.restore();
}

function drawRoad() {
  polygon([[299,146],[320,126],[685,126],[705,146]], '#525e60', '#889697');
  box(321, 122, 364, 7, '#39434b');
  path([[334,123],[672,123]], '#e6d3ad', 2, [25,16]);
  for (const x of [324, 682]) {
    path([[x,122],[x,110]], '#9baaad', 2);
    box(x - 4, 109, 8, 3, '#d7e2db');
  }
  path([[831,140],[848,165],[910,165],[935,140]], '#a89776', 2);
}

function drawShaft(x, depth, isManhole = false) {
  const width = isManhole ? 34 : 51;
  const left = x - width;
  const right = x + width;
  box(left, 144, width * 2, depth - 144, '#101f25', '#6f7a78');
  for (let y = 155; y < depth; y += 17) {
    path([[left - 3,y],[left + 6,y]], '#a9997c', 2);
    path([[right - 6,y],[right + 3,y]], '#a9997c', 2);
  }
  steel(left - 4, 139, width * 2 + 8, 6, '#a4a8a0', '#4b5c62');
  box(left + 3, depth - 10, width * 2 - 6, 10, '#4b5148');
}

function drawPuller() {
  steel(904, 235, 29, 27);
  box(929, 224, 18, 49, '#ae874f', '#dfc08a');
  steel(934, 242, 22, 10);
  path([[948,223],[948,198],[961,181]], '#755a3c', 3);
}

function drawPump() {
  box(202, 106, 101, 28, '#315a55', '#789991');
  box(215, 83, 37, 29, '#3c7168', '#97b5a0');
  circle(264, 112, 16, '#6d8175', '#d2dad0');
  circle(264, 112, 8, '#273b3b', '#a8bcb0');
  for (let y = 89; y < 108; y += 5) path([[224,y],[243,y]], '#203e3b', 2);
  steel(292, 103, 13, 13);
  box(192, 132, 121, 7, '#47595c', '#83918b');
}

function pipe(points, colors, width) {
  const [edge, body, highlight] = colors;
  path(points, edge, width);
  path(points, body, width - 5);
  path(points, highlight, 2);
}

function toolAt(segments, type, clockwise = true) {
  if (segments.length < 2) return;
  const [x, y] = segments.at(-1);
  const [px, py] = segments.at(-2);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(y - py, x - px) + (clockwise ? 0 : Math.PI));
  if (type === 'pilot') {
    steel(-17, -4, 18, 8);
    polygon([[-3,-6],[13,-6],[18,-2],[7,4],[-3,4]], '#c2cacc', '#edf5ee');
    for (let x = 4; x < 14; x += 4) path([[x,-5],[x - 3,1]], '#536970', 1.5);
  } else {
    steel(-22, -4, 46, 8);
    polygon([[-13,-11],[8,-13],[20,-5],[20,5],[8,13],[-13,11]], '#8b7661', '#fff1cb');
    path([[-11,-10],[2,-3],[9,-11]], '#d8c3a2', 2);
    path([[-11,10],[2,3],[9,11]], '#d8c3a2', 2);
    if (type === 'splitter') {
      polygon([[11,-6],[19,-13],[24,-10],[18,1]], '#b5c4c6', '#e5ece5');
      polygon([[11,6],[19,13],[24,10],[18,-1]], '#b5c4c6', '#e5ece5');
    } else {
      circle(-24, 0, 4, '#a6b0ad', '#e3ece1');
    }
  }
  ctx.restore();
}

function drawDrilling(scene, stage) {
  const points = scene.points;
  const reverse = [...points].reverse();
  const pilot = clamp(stage / .36);
  const ream = clamp((stage - .36) / .32);
  const pull = clamp((stage - .68) / .32);

  drawRoad();
  drawRig();
  path(points, '#c0b29280', 2, [7,7]);

  if (pilot < 1) {
    const drilled = trace(points, pilot);
    path(drilled, '#3d352b', 13);
    path(drilled, '#a4b8bc', 4);
    path(drilled, '#e0e9e9', 1.5, [3,19]);
    toolAt(drilled, 'pilot');
    return;
  }

  path(points, '#4e4437', 12);
  const widened = trace(reverse, ream);
  path(widened, '#473e36', 31);
  path(widened, '#a7947855', 27);
  path(points, '#c2c8bc', ream < 1 ? 3 : 1, [7,15]);
  if (ream < 1) {
    toolAt(widened, 'reamer');
    return;
  }

  const installed = trace(reverse, pull);
  pipe(installed, scene.pipe, 17);
  if (pull < 1) {
    toolAt(installed, 'reamer');
    const end = points.at(-1);
    pipe([[984,135],[949,136],[928,142],end], scene.pipe, 15);
  }
}

function drawReplacement(scene, stage) {
  const points = scene.points;
  drawShaft(100, 294);
  drawShaft(910, 294);
  drawPuller();

  const pull = clamp((stage - .28) / .72);
  path(points, '#432b22', 22);
  path(points, '#846044', 17);
  path(points, '#b08865', 2, [11,5]);

  if (stage < .28) {
    const rods = trace([...points].reverse(), stage / .28);
    path(rods, '#b5cacd', 4);
    path(rods, '#e1e9e7', 1.5, [4,16]);
    return;
  }

  const installed = trace(points, pull);
  path(installed, '#d49b6a', 31, [7,16]);
  pipe(installed, scene.pipe, 18);

  if (pull < 1) {
    const [x,y] = installed.at(-1);
    path([[x, y],[890,247]], '#c1cbca', 3);
    toolAt(installed, 'splitter');
  }
}

function drawBypass(scene, stage) {
  drawShaft(113, 286, true);
  drawShaft(897, 286, true);
  const section = [[113,253],[897,253]];
  pipe(section, ['#333638','#5e6261','#8c9a95'], 17);
  path([[405,253],[594,253]], '#e2ab6a', 3, [8,6]);
  box(383, 242, 10, 23, '#b78859', '#edbd86');
  box(608, 242, 10, 23, '#b78859', '#edbd86');
  drawPump();
  pipe([[113,252],[113,124],[129,112],[247,112]], ['#172f32','#547b71','#83a9a0'], 13);
  pipe(scene.points, ['#273d3f','#54756f','#7d9d93'], 15);
  if (stage > .33) {
    const active = trace(scene.points, clamp((stage - .33) / .34));
    pipe(active, scene.pipe, 15);
    path(active, '#dfecd2', 2, [6,17]);
  }
}

function drawGround(stage) {
  const key = [activeMethod, stage, renderingWidth, renderingHeight, magnification].join(':');
  if (key === lastDrawing) return;
  lastDrawing = key;
  ctx.setTransform(canvas.width / 1000, 0, 0, canvas.height / 400, 0, 0);
  ctx.clearRect(0, 0, 1000, 400);
  const scene = diagram[activeMethod];

  if (magnification > 1) {
    const [x, y] = toolPosition(scene, stage);
    const edge = (pos, size) => Math.min(size * (magnification - 1), Math.max(0, pos * magnification - size / 2));
    ctx.translate(-edge(x, 1000), -edge(y, 400));
    ctx.scale(magnification, magnification);
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 156);
  sky.addColorStop(0, '#0c1822');
  sky.addColorStop(1, scene.sky);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1000, 150);

  const soil = ctx.createLinearGradient(0, 150, 0, 370);
  soil.addColorStop(0, '#665945');
  soil.addColorStop(.24, '#4b4133');
  soil.addColorStop(.65, '#352f2d');
  soil.addColorStop(1, '#1b2327');
  ctx.fillStyle = soil;
  ctx.fillRect(0, 150, 1000, 250);

  for (let x = 0; x <= 1000; x += 50) path([[x,0],[x,400]], '#8acff010', 1);
  for (let y = 30; y < 400; y += 35) path([[0,y],[1000,y]], '#8acff010', 1);
  for (let row = 0; row < 9; row++) {
    const stratum = Array.from({ length: 41 }, (_, col) => [
      col * 25,
      168 + row * 22 + Math.sin(col * .4 + row * .5) * 5 + Math.sin(col * 1.5 + row) * 2,
    ]);
    path(stratum, row % 3 === 0 ? '#79b4cd2b' : '#6193aa13', 1);
  }
  for (let i = 0; i < 345; i++) {
    const x = (i * 87.157) % 1000;
    const y = 158 + (i * 71.84) % 193;
    ctx.fillStyle = i % 4 === 0 ? '#b5dbe33d' : '#a3c4ce1f';
    ctx.fillRect(x, y, i % 3 + 1, 1);
  }

  box(0, 143, 1000, 7, '#345262');
  path([[0,150],[1000,150]], '#5a8ba1', 1);

  ctx.lineCap = 'round';
  scene.draw(scene, stage);
  ctx.lineCap = 'butt';
}

function resizeGround() {
  const bounds = groundView.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  renderingWidth = Math.round(bounds.width * scale);
  renderingHeight = Math.round(bounds.height * scale);
  if (canvas.width !== renderingWidth || canvas.height !== renderingHeight) {
    canvas.width = renderingWidth;
    canvas.height = renderingHeight;
    lastDrawing = '';
  }
}

function renderScroll() {
  request = 0;
  const heroBounds = hero.getBoundingClientRect();
  if (!reducedMotion.matches && heroBounds.bottom > 0) {
    const progress = clamp(-heroBounds.top / heroBounds.height);
    if (!manualView && !pipeMode.contains(document.activeElement)) {
      if (progress > .18 && !sectionView.checked) showFlow(true);
      else if (progress < .08 && sectionView.checked) showFlow(false);
    }
    for (const layer of depthLayers) {
      const multiplier = mobile.matches ? .48 : 1;
      layer.style.setProperty('--offset', `${(progress * Number(layer.dataset.depth) * multiplier).toFixed(2)}px`);
    }
  }
  if (!ctx) return;

  if (!manualStage) {
    const bounds = groundView.getBoundingClientRect();
    const progress = reducedMotion.matches ? 1 : clamp((window.innerHeight * .91 - bounds.top) / (window.innerHeight * .62));
    range.value = String(Math.round(progress * 100));
  }
  const progress = Number(range.value) / 100;
  const scene = diagram[activeMethod];
  const [, title, description, legend = scene.active, color = scene.pipe[2]] = scene.steps.findLast(([start]) => progress >= start);
  const percent = `${range.value}%`;
  if (stageTitle.textContent !== title) {
    stageTitle.textContent = title;
    stageDescription.textContent = description;
    activeLabel.textContent = legend;
    explorer.style.setProperty('--diagram-active', color);
  }
  if (stageOutput.textContent !== percent) {
    stageOutput.textContent = percent;
    range.style.setProperty('--stage', percent);
  }
  range.setAttribute('aria-valuetext', `${percent} · ${title}`);
  drawGround(progress);
}

function queueRender() {
  if (!request) request = requestAnimationFrame(renderScroll);
}

function setMethod(method) {
  const changed = activeMethod !== method;
  activeMethod = method;
  explorer.dataset.method = method;
  referenceLabel.textContent = diagram[method].reference;
  for (const note of notes) note.setAttribute('aria-hidden', String(note.dataset.note !== method));
  if (changed && zoomButton.getAttribute('aria-pressed') === 'true') range.value = { drill: 53, burst: 63, bypass: 49 }[method];
  if (changed && !reducedMotion.matches && canvas.animate) {
    sceneTransition?.cancel();
    sceneTransition = canvas.animate({ opacity: [.36,1] }, { duration: 340, easing: 'ease-out' });
  }
  queueRender();
}

if (ctx) {
  explorer.classList.add('is-ready');
  document.querySelector('[data-tech-intro]').textContent = 'Выберите технологию. На крупном плане камера следует за инструментом, пока вы двигаете ползунок.';
  controls.hidden = false;
  range.closest('.ground-controls').hidden = false;
  const checked = controls.querySelector(':checked');
  setMethod(checked.value);
  controls.addEventListener('change', (event) => setMethod(event.target.value));
  range.addEventListener('focus', () => { manualStage = true; });
  range.addEventListener('input', () => {
    manualStage = true;
    queueRender();
  });
  resizeGround();
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      resizeGround();
      queueRender();
    }).observe(groundView);
  }
}

window.addEventListener('scroll', queueRender, { passive: true });
window.addEventListener('pageshow', queueRender);
window.addEventListener('resize', () => {
  if (ctx) resizeGround();
  queueRender();
}, { passive: true });
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) sceneTransition?.cancel();
  queueRender();
});
queueRender();

// One active branch is always enough to keep the two buildings connected.
(() => {
  const net = document.getElementById('network');
  const reports = {
    open: 'Вода поступает по обеим веткам.',
    high: 'Верхняя ветка закрыта. Вода идёт по нижней.',
    low: 'Нижняя ветка закрыта. Вода идёт по верхней.'
  };
  const camera = net.querySelector('.net-camera');
  function frame(close) {
    camera.querySelector('span').textContent = close ? 'Вся сеть' : 'Крупный план';
    net.classList.toggle('net-close', close);
  }
  let signal;
  function update() {
    const mode = net.querySelector(':checked').value;
    net.dataset.closed = mode;
    net.querySelector('.net-report').textContent = reports[mode];
    frame(mode !== 'open');
    signal?.cancel();
    if (mode === 'open' || reducedMotion.matches) return;
    const live = net.querySelector('[data-route="' + (mode === 'high' ? 'low' : 'high') + '"]');
    if (live.animate) {
      signal = live.animate([
        { strokeDashoffset:12, opacity:0 },
        { strokeDashoffset:0, opacity:1, offset:.12 },
        { strokeDashoffset:-85, opacity:1, offset:.85 },
        { strokeDashoffset:-100, opacity:0 }
      ], {duration:1050, easing:'linear'});
    }
  }
  camera.addEventListener('click', () => frame(!net.classList.contains('net-close')));
  reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) signal?.cancel(); });
  net.hidden = false;
  update();
  net.addEventListener('change', update);
  // Valve hit regions mirror the native, keyboard-accessible selector.
  net.querySelectorAll('[data-branch]').forEach(valve => {
    valve.addEventListener('click', () => {
      const mode = net.dataset.closed === valve.dataset.branch ? 'open' : valve.dataset.branch;
      net.querySelector('input[value="' + mode + '"]').click();
    });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => net.classList.toggle('is-visible', entry.isIntersecting)).observe(net);
  } else net.classList.add('is-visible');
})();

// Draft only: no visitor data is sent or persisted.
(() => {
  const request = document.querySelector('#request');
  const job = request.querySelector('#job');
  const pipe = request.querySelector('#pipe');
  const length = request.querySelector('#length-m');
  const note = request.querySelector('#conditions');
  const keep = request.querySelector('#keep-supply');
  const draft = request.querySelector('#request-text');
  const status = request.querySelector('[role="status"]');
  const hint = status.textContent;
  const pick = document.querySelector('.method-link');
  const tip = document.querySelector('#job-hint');
  const tips = {
    drill: 'Для бурения укажите ширину дороги и где можно разместить установку.',
    burst: 'Для замены важны диаметр и материал старой трубы.',
    bypass: 'Для обвода укажите расход воды или стоков и срок ремонта.',
    open: 'Уточните глубину прокладки и тип покрытия над трассой.',
    excavation: 'Укажите размеры котлована и уровень грунтовых вод, если он известен.'
  };
  function preview() {
    groups.forEach(sync => sync());
    tip.textContent = tips[job.value] || '';
    tip.hidden = !tip.textContent;
    const metres = length.validity.valid && length.value ? ' Длина трассы: ' + length.valueAsNumber.toLocaleString('ru-RU') + ' м.' : '';
    const conditions = note.value.trim() ? ' Условия: ' + note.value.trim() : '';
    keep.closest('label').hidden = pipe.value !== 'Водоснабжение';
    const continuity = keep.checked && pipe.value === 'Водоснабжение' ? ' На время работ важно сохранить подачу воды.' : '';
    draft.textContent = 'Здравствуйте! Прошу рассчитать работы. ' + pipe.value + '. Задача: ' +
      job.selectedOptions[0].textContent.toLowerCase() + '.' + metres + continuity + conditions;
    status.textContent = hint;
  }
  function syncChoice() {
    job.value = activeMethod;
    preview();
  }
  if (explorer.classList.contains('is-ready')) {
    pick.hidden = false;
    pick.addEventListener('click', syncChoice);
    controls.addEventListener('change', syncChoice);
  }
  document.querySelector('.net-request').addEventListener('click', () => {
    const zone = document.querySelector('#network').dataset.closed;
    pipe.selectedIndex = 0;
    job.value = zone === 'open' ? 'choice' : 'burst';
    keep.checked = true;
    preview();
  });
  // Expose all options inline while keeping one source of truth for the draft.
  const groups = [job, pipe].map(select => {
    const source = select.parentElement;
    const group = document.createElement('fieldset');
    group.className = 'wide field-picks';
    const title = document.createElement('legend');
    title.textContent = source.firstChild.textContent.trim();
    group.append(title);
    const picks = [...select.options].map(option => {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = select.id + '-choice';
      radio.value = option.value;
      const title = document.createElement('span');
      title.textContent = option.textContent;
      label.append(radio,title);
      group.append(label);
      radio.addEventListener('change', () => {
        select.value = radio.value;
        preview();
      });
      return radio;
    });
    source.hidden = true;
    source.after(group);
    return () => picks.forEach(radio => { radio.checked = radio.value === select.value; });
  });
  request.addEventListener('input', event => { if (event.target.type !== 'radio') preview(); });
  request.addEventListener('submit', async event => {
    event.preventDefault();
    preview();
    try {
      await navigator.clipboard.writeText(draft.textContent);
      status.textContent = 'Текст скопирован. Его можно вставить в письмо.';
    } catch {
      draft.focus();
      const range = document.createRange();
      range.selectNodeContents(draft);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Скопируйте выделенный текст вручную.';
    }
  });
  request.hidden = false;
  preview();
})();
