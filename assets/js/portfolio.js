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
