(() => {
  const button = document.querySelector('.studio-menu');
  const nav = document.querySelector('#studio-nav');
  if (!button || !nav) return;
  function menu(show) {
    button.setAttribute('aria-expanded', String(show));
    button.setAttribute('aria-label', show ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('open', show);
  }
  button.addEventListener('click', () => {
    menu(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) nav.querySelector('a').focus({ preventScroll: true });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      menu(false);
      button.focus({ preventScroll: true });
    }
  });
  document.addEventListener('click', event => {
    if (!button.contains(event.target)) menu(false);
  });
  document.addEventListener('focusin', event => {
    if (!button.contains(event.target) && !nav.contains(event.target)) menu(false);
  });
  matchMedia('(max-width: 900px)').addEventListener('change', () => menu(false));
  document.documentElement.classList.add('has-nav');
})();
