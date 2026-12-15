(() => {
  const match = document.querySelector('.offer-match');
  const fit = document.getElementById('client-fit');
  if (match && fit) document.addEventListener('DOMContentLoaded', () => { match.hidden = fit.hidden || !fit.hasChildNodes(); }, { once: true });
})();
