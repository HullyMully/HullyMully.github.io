(() => {
  const section = document.querySelector('[data-client-fit]');
  if (!section || section.childElementCount) return;

  // Each pair goes straight to the interaction, not the top of the demo.
  const tasks = [
    {
      title: 'Выбрать место',
      links: [
        ['by-the-river', 'tables', 'У реки', 'Выбрать столик на террасе', 'images/photo-32-640.webp'],
        ['horizon', 'route', 'Горизонт', 'Проложить маршрут на глобусе', 'images/balloon-escape-640w.webp']
      ]
    },
    {
      title: 'Узнать цену',
      links: [
        ['auto-care', 'services', 'Auto Care', 'Узнать цену полировки', 'detail-macro-768w.webp'],
        ['engineer-systems', 'network', 'Инжсети', 'Запросить смету на ремонт', 'pipe.webp']
      ]
    },
    {
      title: 'Рассмотреть детали',
      links: [
        ['forma', 'light', 'Forma', 'Сравнить интерьер днём и вечером', 'img/portfolio-walnut-lounge-640.webp'],
        ['kadr', 'motion', 'Кадр', 'Приблизить героя в прыжке', 'studio-mascot-400.webp']
      ]
    }
  ];
  section.setAttribute('aria-labelledby', 'fit-title');
  section.innerHTML = `
    <h2 id="fit-title">Что нужно вашему клиенту?</h2>
    <div class="fit-options" role="radiogroup" aria-labelledby="fit-title">
      ${tasks.map(({title}, i) => `
        <label><input type="radio" name="client-task" value="${i}" ${i ? '' : 'checked'}>
          <span>${title}</span>
        </label>`).join('')}
      <svg class="fit-marker" viewBox="-51 -51 102 102" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4">
        ${Array.from({ length: 10 }, (_, n) => `<ellipse rx="47" ry="15" transform="rotate(${n*18})"/>`).join('')}
      </svg>
    </div>
    <div class="fit-results">
      ${tasks.map(({links}, i) => `
        <div class="fit-pair" aria-hidden="${i !== 0}">
          ${links.map(([slug, hash, name, action, src]) => `
            <a href="demos/${slug}/#${hash}" target="_blank" rel="noopener" tabindex="${i ? -1 : 0}"
              aria-label="${action}. ${name}. Открыть демо в новой вкладке.">
              <span class="fit-image"><img loading="lazy" decoding="async" alt="" src="demos/${slug}/assets/${src}"></span>
              <strong>${name}</strong><span class="fit-action">${action}</span>
            </a>`).join('')}
        </div>`).join('')}
    </div>
    <a class="fit-contact" href="#contact">Обсудить сайт</a>
    <span class="fit-announcement" role="status"></span>`;

  section.hidden = false;
  const pairs = [...section.querySelectorAll('.fit-pair')];
  const options = section.querySelector('.fit-options');
  const announcement = section.querySelector('.fit-announcement');
  function select(index, announce) {
    options.style.setProperty('--fit-offset', index * 100 + '%');
    pairs.forEach((pair, i) => {
      pair.setAttribute('aria-hidden', String(index !== i));
      pair.querySelectorAll('a').forEach(a => { a.tabIndex = index === i ? 0 : -1; });
    });
    if (announce) announcement.textContent = 'Примеры: ' + tasks[index].links.map(link => link[2]).join(', ');
  }
  options.addEventListener('change', event => select(Number(event.target.value), true));
  // Browser history can restore a non-default radio after the original render.
  window.addEventListener('pageshow', () => select(Number(options.querySelector(':checked')?.value || 0), false));
})();
