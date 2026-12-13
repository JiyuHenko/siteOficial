(() => {
  const catalog = document.querySelector('.fp-index');
  if (!catalog) return;
  const filters = catalog.querySelector('.fp-filters');
  const search = filters.querySelector('input');
  const service = filters.querySelector('select');
  const reset = catalog.querySelector('button');
  const results = catalog.querySelector('.fp-results');
  const normalize = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const entries = [...catalog.querySelectorAll('li')].map(node => ({
    node,
    services: node.dataset.services.split(' '),
    text: normalize(node.textContent + ' ' + node.dataset.kind)
  }));
  function filter() {
    const terms = normalize(search.value.trim()).split(/\s+/);
    let count = 0;
    for (const {node, services, text} of entries) {
      node.hidden = (service.value && !services.includes(service.value)) || !terms.every(term => text.includes(term));
      if (!node.hidden) count++;
    }
    reset.hidden = !service.value && !search.value;
    results.textContent = reset.hidden ? '' : !count ? 'Nenhum projeto encontrado.' :
      count === 1 ? '1 projeto encontrado' : count + ' projetos encontrados';
  }
  search.addEventListener('input', filter);
  service.addEventListener('change', filter);
  reset.addEventListener('click', () => {
    search.value = service.value = '';
    filter();
    search.focus({preventScroll: true});
  });
  filters.hidden = false;
  filter();
})();

(() => {
  const tour = document.querySelector('.fp-tour');
  if (!tour) return;
  const scene = tour.querySelector('.fp-scenes');
  const frames = [...scene.querySelectorAll('figure')];
  const previous = tour.querySelector('[data-percurso="anterior"]');
  const next = tour.querySelector('[data-percurso="proximo"]');
  const theme = tour.querySelector('.fp-ledger-bar button');
  let index = 0;
  function change(delta) {
    frames[index].setAttribute('aria-hidden','true');
    index = (index + delta + frames.length) % frames.length;
    frames[index].removeAttribute('aria-hidden');
  }
  previous.addEventListener('click', () => change(-1));
  next.addEventListener('click', () => change(1));
  tour.querySelector('.fp-controls').hidden = false;
  tour.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    (event.key === 'ArrowRight' ? next : previous).click();
  });
  if (theme) {
    theme.hidden = false;
    theme.addEventListener('click', () => {
      theme.setAttribute('aria-pressed', String(tour.classList.toggle('fp-light')));
    });
  }
  let start;
  scene.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('figcaption')) return;
    scene.setPointerCapture(event.pointerId);
    start = event;
  });
  scene.addEventListener('pointerup', event => {
    if (start?.pointerId !== event.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    if (Math.abs(dx) > Math.max(42, Math.abs(dy)*1.5)) (dx < 0 ? next : previous).click();
  });
  scene.addEventListener('lostpointercapture', () => { start = null; });
})();

(() => {
  const preview = document.querySelector('.fp-preview');
  if (!preview) return;
  const devices = preview.querySelector('.fp-devices');
  const images = [...devices.querySelectorAll('img')];
  const stops = preview.querySelector('.fp-stops');
  const buttons = [...stops.querySelectorAll('button')];
  const label = devices.getAttribute('aria-label').replace(/^Abertura/, '');
  let index = 0;
  function select(i) {
    index = i;
    for (const img of images) img.style.setProperty('--offset', img.dataset.offsets.split(' ')[i]);
    buttons.forEach((button, j) => button.setAttribute('aria-pressed', String(j === i)));
    devices.setAttribute('aria-label', buttons[i].lastChild.textContent + label);
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  stops.hidden = false;
  function move(delta, focus) {
    const next = buttons[(index + buttons.length + delta) % buttons.length];
    if (focus) next.focus({preventScroll:true});
    next.click();
  }
  stops.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1, true);
  });
  let drag;
  devices.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    devices.setPointerCapture(event.pointerId);
    drag = event;
  });
  devices.addEventListener('lostpointercapture', () => { drag = null; });
  devices.addEventListener('pointerup', event => {
    if (event.pointerId !== drag?.pointerId) return;
    const dx = event.clientX - drag.clientX;
    if (Math.abs(dx) > Math.max(32, 1.4 * Math.abs(event.clientY - drag.clientY))) move(dx < 0 ? 1 : -1, false);
  });
  if (!('IntersectionObserver' in window)) return;
  preview.classList.add('waiting');
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    preview.classList.replace('waiting','in-view');
    observer.disconnect();
  }, {threshold: .15}).observe(preview);
})();
