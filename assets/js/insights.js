(() => {
  // Somente categorias conhecidas. A fila vive nesta página, mesmo sem o GTM.
  const products = ['jade', 'loja-inteligente', 'zuri'];
  const lab = document.querySelector('.lab[data-product]');
  const reach = document.querySelector('.reach');
  const hero = document.querySelector('#sim');
  const plan = document.querySelector('#plano-contato');
  const labs = document.querySelector('main.labs');
  const builder = document.querySelector('main.builder');

  const origin = builder ? 'configurador' : labs ? 'labs' : plan ? 'diagnostico' : reach ? 'contato'
    : lab ? 'produto' : hero ? 'inicio'
    : document.body.classList.contains('portfolio-page') ? 'portfolio'
    : document.querySelector('main.sv') ? 'servicos' : 'institucional';
  const destinations = ['servico', 'produto', 'projeto', 'contato', 'resultado', 'labs', 'configurador'];

  function record(event, source, product, step = 0, direction = 'nenhuma', details = {}) {
    try {
      window.dataLayer ??= [];
      window.dataLayer.push({
        event,
        cm_origem: source,
        cm_produto: products.includes(product) ? product : 'geral',
        cm_etapa: step,
        cm_direcao: direction,
        ...details,
      });
    } catch {
      // A indisponibilidade da medição não deve interromper a página.
    }
  }

  // A abertura e a vitrine compartilham a mesma simulação. Voltar ou reiniciar
  // preserva a primeira origem e não soma outra conclusão para o mesmo produto.
  const started = new Map();
  const completed = new Set();
  function demo(product, origin, done) {
    if (!products.includes(product) || completed.has(product)) return;
    if (!started.has(product)) {
      started.set(product, origin);
      record('cm_demo_inicio', origin, product);
    }
    if (done) {
      completed.add(product);
      record('cm_demo_conclusao', started.get(product), product);
    }
  }

  function homeProduct(host) {
    const id = host?.querySelector('.sim-card')?.dataset.product;
    return products[Number(id) - 1];
  }
  for (const host of [hero, document.querySelector('#quick-sim')]) {
    if (!host) continue;
    const update = () => demo(homeProduct(host), host === hero ? 'inicio' : 'vitrine', !!host.querySelector('.sim-done'));
    new MutationObserver(update).observe(host, { childList: true, subtree: true });
    update();
  }

  const workbench = lab?.querySelector('.workbench');
  if (workbench) {
    // Os controles da bancada atualizam o estado antes da propagação do evento.
    function interact() {
      demo(lab.dataset.product, 'produto', !!workbench.querySelector('.lab-contact:not([hidden])'));
    }
    workbench.addEventListener('input', interact);
    workbench.addEventListener('click', event => {
      if (event.target.closest('button:not([data-reset])')) interact();
    });
  }

  // Cada página escuta só o seu evento e registra apenas o número da etapa.
  function stages(signal, name, maxStep) {
    const seenStages = new Set();
    window.addEventListener(signal, event => {
      const step = event.detail?.step;
      if (event.target !== window || !Number.isInteger(step) || step < 1 || step > maxStep || seenStages.has(step)) return;
      seenStages.add(step);
      record(name, origin, null, step);
    });
  }
  if (builder) stages('cm:projeto', 'cm_projeto_etapa', 4);
  else if (labs?.classList.contains('schedule')) stages('cm:agenda', 'cm_agenda_etapa', 5);
  else if (labs) stages('cm:labs', 'cm_labs_etapa', 4);

  if (plan) {
    const seenSteps = new Set();
    window.addEventListener('cm:diagnostico', event => {
      const step = event.detail?.step;
      if (!Number.isInteger(step) || step < 1 || step > 6 || seenSteps.has(step)) return;
      seenSteps.add(step);
      const name = step === 1 ? 'inicio' : step === 6 ? 'resultado' : 'etapa';
      record('cm_diagnostico_' + name, 'diagnostico', null, step);
    }, true);
  }

  if (reach) {
    // O script de contato define o assunto inicial ao montar o formulário.
    const opened = () => record('cm_contato_aberto', 'contato', reach.dataset.topic);
    if (document.readyState === 'complete') opened();
    else document.addEventListener('DOMContentLoaded', opened, { once: true });
  }

  function whatsapp() {
    const product = reach?.dataset.topic || lab?.dataset.product || homeProduct(hero);
    record('cm_whatsapp_intencao', origin, product);
  }
  document.addEventListener('submit', event => {
    if (event.defaultPrevented) return;
    // Distingue o resumo e o briefing dos atalhos genéricos das mesmas páginas.
    if (event.target === plan) record('cm_whatsapp_intencao', 'diagnostico', null, 6);
    else if (builder && event.target.matches('form#orcamento-projeto')) record('cm_whatsapp_intencao', 'configurador', null, 3);
    else if (event.target.matches('form.reach-compose')) whatsapp();
  });
  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-abrir-jade]') && document.querySelector('dialog.cm-jade[open]')) {
      record('cm_guia_aberto', origin);
    }
    const destination = event.target.closest('a[data-jornada-link]')?.dataset.jornadaLink;
    if (destinations.includes(destination)) {
      record('cm_jornada_clique', event.target.closest('dialog.cm-jade') ? 'guia' : origin, null, 0, 'nenhuma', { cm_destino: destination });
    }
    if (event.target.closest('a[href^="https://wa.me/"]')) whatsapp();
    const screen = event.target.closest('button[data-tela]')?.dataset.tela;
    if (['1','2','3'].includes(screen)) record('cm_portfolio_tela', 'portfolio', null, Number(screen));
    const direction = event.target.closest('[data-percurso]')?.dataset.percurso;
    if (direction === 'anterior' || direction === 'proximo') {
      record('cm_portfolio_percurso', 'portfolio', null, 0, direction);
    }
  });

  // Uma amostra por carregamento, limitada ao primeiro período visível.
  // Não guardamos entradas, elementos, URLs ou textos da página.
  const supported = window.PerformanceObserver?.supportedEntryTypes;
  if (!supported || document.visibilityState !== 'visible' || document.prerendering) return;
  const observers = [];
  function observe(type, consume) {
    if (!supported.includes(type)) return false;
    try {
      const observer = new PerformanceObserver(list => consume(list.getEntries()));
      observer.observe({ type, buffered: true });
      observers.push({ observer, consume });
      return true;
    } catch {
      return false;
    }
  }
  let lcp = null;
  observe('largest-contentful-paint', entries => {
    for (const entry of entries) lcp = Math.round(entry.startTime);
  });

  let first = 0, last = 0, sum = 0, max = 0;
  const trackShifts = observe('layout-shift', entries => {
    for (const { hadRecentInput, startTime, value } of entries) {
      if (hadRecentInput) continue;
      // CLS usa o maior grupo de deslocamentos em até 5 s, com pausas menores que 1 s.
      if (!sum || startTime - last >= 1000 || startTime - first >= 5000) {
        first = startTime;
        sum = 0;
      }
      last = startTime;
      sum += value;
      max = Math.max(max, sum);
    }
  });

  if (!observers.length) return;
  function finish() {
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pagehide', finish);
    for (const { observer, consume } of observers) {
      consume(observer.takeRecords());
      observer.disconnect();
    }
    // Sem pintura confirmada, sair cedo não significa estabilidade perfeita.
    const painted = lcp !== null || performance.getEntriesByName('first-contentful-paint', 'paint').length;
    if (!painted || (!trackShifts && lcp === null)) return;
    record('cm_desempenho', origin, null, 0, 'nenhuma', {
      cm_lcp_ms: lcp,
      cm_cls: trackShifts ? Math.round(max * 10000) / 10000 : null,
    });
  }
  function onVisibility() {
    if (document.visibilityState === 'hidden') finish();
  }
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', finish);
})();
