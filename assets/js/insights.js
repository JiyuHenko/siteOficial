(() => {
  // Somente categorias conhecidas. A fila vive nesta página, mesmo sem o GTM.
  const products = ['jade', 'loja-inteligente', 'zuri'];
  const lab = document.querySelector('.lab[data-product]');
  const reach = document.querySelector('.reach');
  const hero = document.querySelector('#sim');
  const plan = document.querySelector('#plano-contato');

  function record(event, origin, product, step = 0, direction = 'nenhuma') {
    try {
      window.dataLayer ??= [];
      window.dataLayer.push({
        event,
        cm_origem: origin,
        cm_produto: products.includes(product) ? product : 'geral',
        cm_etapa: step,
        cm_direcao: direction,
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
    if (plan) record('cm_whatsapp_intencao', 'diagnostico');
    else if (reach) record('cm_whatsapp_intencao', 'contato', reach.dataset.topic);
    else if (lab) record('cm_whatsapp_intencao', 'produto', lab.dataset.product);
    else if (hero) record('cm_whatsapp_intencao', 'inicio', homeProduct(hero));
    else if (document.body.classList.contains('portfolio-page')) record('cm_whatsapp_intencao', 'portfolio');
    else if (document.querySelector('main.sv')) record('cm_whatsapp_intencao', 'servicos');
    else record('cm_whatsapp_intencao', 'institucional');
  }
  document.addEventListener('submit', event => {
    if (event.defaultPrevented) return;
    // Distingue o resumo do diagnóstico dos atalhos genéricos da mesma página.
    if (event.target === plan) record('cm_whatsapp_intencao', 'diagnostico', null, 6);
    else if (event.target.matches('form.reach-compose')) whatsapp();
  });
  document.addEventListener('click', event => {
    if (event.target.closest('a[href^="https://wa.me/"]')) whatsapp();
    const direction = event.target.closest('[data-percurso]')?.dataset.percurso;
    if (direction === 'anterior' || direction === 'proximo') {
      record('cm_portfolio_percurso', 'portfolio', null, 0, direction);
    }
  });
})();
