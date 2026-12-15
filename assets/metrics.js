/* Public counters are optional. Set this to the deployed HTTPS Worker origin (no trailing slash). */
(() => {
  const endpoint = 'https://hully-public-counts.hullymully.workers.dev';
  if (!endpoint || window.top !== window || !window.crypto?.getRandomValues) return;
  const page = document.currentScript.dataset.page;
  const home = page === 'home';
  const prefix = 'portfolio:public:v1:';
  const keyFor = slug => prefix + 'like:' + slug;
  const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), n => n.toString(16).padStart(2, '0')).join('');
  const valid = value => Number.isSafeInteger(value) && value >= 0;
  const isCounts = data => valid(data?.views) && valid(data?.likes);
  const number = new Intl.NumberFormat('ru');
  const short = new Intl.NumberFormat('ru', {notation: 'compact', maximumFractionDigits: 0});
  const format = n => n < 10000 ? number.format(n) : short.format(n).replace(/\s|\./g, '');
  const cards = new Map();
  const eye = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M1.8 12Q12 -3 22.2 12Q12 27 1.8 12Z"/><circle cx="12" cy="12" r="3.3"/></svg>';
  const heart = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20.8 3.4 12C-1.6 6.4 6.2-.8 11 4.5l1 1.2 1-1.2C17.8-.8 25.6 6.4 20.6 12Z"/></svg>';
  let homeViews, status, noticeTimer, lastHome;
  let refreshId = 0;
  async function request(route, data) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);
    try {
      const response = await fetch(endpoint + route, {
        credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        signal: controller.signal, redirect: 'error',
        ...(data && {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)})
      });
      if (!response.ok) throw Error('Counters unavailable');
      return await response.json();
    } finally { clearTimeout(timer); }
  }
  function showViews(node, n, label) {
    node.lastElementChild.textContent = format(n);
    node.title = label + ': ' + number.format(n);
    node.setAttribute('aria-label', node.title);
  }
  function showHome(n) {
    if (!homeViews) {
      homeViews = document.createElement('span');
      homeViews.className = 'portfolio-views';
      homeViews.setAttribute('role', 'img');
      homeViews.innerHTML = eye + '<span></span>';
      document.querySelector('.role').append(homeViews);
    }
    lastHome = Math.max(lastHome ?? 0, n);
    showViews(homeViews, lastHome, 'Просмотры портфолио');
  }
  function notify(message) {
    if (!status) {
      status = document.createElement('div');
      status.className = 'counter-notice';
      status.setAttribute('role', 'status');
      document.body.append(status);
    }
    status.textContent = message;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { status.textContent = ''; }, 4500);
  }
  function readLike(slug) {
    try {
      const data = JSON.parse(localStorage.getItem(keyFor(slug)));
      if (/^[a-f0-9]{48}$/.test(data?.token)) return data;
    } catch {}
    return {liked: false};
  }
  function paint(card, data, liked) {
    card.counts = data;
    card.liked = liked;
    showViews(card.views, data.views, 'Просмотры проекта');
    card.button.lastElementChild.textContent = format(data.likes);
    card.button.setAttribute('aria-pressed', String(liked));
    card.button.title = (liked ? 'Снять лайк' : 'Поставить лайк') + ' · ' + number.format(data.likes);
    card.button.setAttribute('aria-label', card.name + '. Нравится. Лайков: ' + number.format(data.likes));
  }
  async function toggle(card) {
    if (card.pending) return;
    const saved = readLike(card.slug);
    const token = saved.token || randomId();
    const liked = !card.liked;
    const previous = card.counts;
    const wasLiked = card.liked;
    try {
      if (!saved.token) localStorage.setItem(keyFor(card.slug), JSON.stringify({token, liked: false}));
    } catch {
      notify('Чтобы поставить лайк, разрешите сайту сохранять данные.');
      return;
    }
    card.pending = true;
    card.version++;
    card.button.setAttribute('aria-busy', 'true');
    paint(card, {...previous, likes: Math.max(0, previous.likes + (liked ? 1 : -1))}, liked);
    try {
      const result = await request('/like', {page:card.slug, token, liked});
      if (result?.page !== card.slug || result.liked !== liked || !isCounts(result)) throw Error('Invalid response');
      paint(card, result, liked);
      try { localStorage.setItem(keyFor(card.slug), JSON.stringify({token, liked})); } catch {}
    } catch {
      paint(card, previous, wasLiked);
      notify('Не удалось сохранить лайк. Попробуйте ещё раз.');
    } finally {
      card.pending = false;
      card.version++;
      card.button.removeAttribute('aria-busy');
    }
  }
  function createCard(sample, slug) {
    const controls = document.createElement('div');
    controls.className = 'public-counts';
    controls.innerHTML = '<span role="img">' + eye + '<span></span></span><button type="button">' + heart + '<span></span></button>';
    const card = {slug, version: 0, name: sample.querySelector('h3').textContent,
      views: controls.firstElementChild, button: controls.lastElementChild};
    card.button.addEventListener('click', () => toggle(card));
    sample.append(controls);
    sample.classList.add('with-counts');
    cards.set(slug, card);
    return card;
  }
  async function refresh() {
    const id = ++refreshId;
    const versions = new Map(Array.from(cards, ([slug, card]) => [slug, card.version]));
    try {
      const {pages} = await request('/counts');
      if (id !== refreshId || !pages) return;
      if (isCounts(pages.home)) showHome(pages.home.views);
      for (const sample of document.querySelectorAll('.sample')) {
        const slug = sample.querySelector('.work').pathname.split('/').filter(Boolean).pop();
        if (!isCounts(pages[slug])) continue;
        const card = cards.get(slug) || createCard(sample, slug);
        if (!card.pending && card.version === (versions.get(slug) ?? 0)) {
          paint(card, pages[slug], !!readLike(slug).liked);
        }
      }
    } catch { /* Offline: never replace verified figures with made-up zeroes. */ }
  }
  async function view() {
    const key = prefix + 'view:' + page;
    let id;
    try {
      id = sessionStorage.getItem(key);
      if (id === 'seen') return;
      if (!id) { id = randomId(); sessionStorage.setItem(key, id); }
    } catch { return; }
    try {
      const counts = await request('/view', {page, id});
      if (counts?.page !== page || !isCounts(counts)) return;
      sessionStorage.setItem(key, 'seen');
      if (home) showHome(counts.views);
    } catch { /* A retry on re-entry will reuse the same id. */ }
  }
  let timer;
  function visible() {
    clearTimeout(timer);
    if (document.visibilityState !== 'visible') return;
    if (home) refresh();
    timer = setTimeout(view, 1000);
  }
  document.addEventListener('visibilitychange', visible);
  window.addEventListener('pageshow', event => { if (event.persisted) visible(); });
  visible();
})();
