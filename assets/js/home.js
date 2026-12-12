(() => {
  'use strict';
  // Os exemplos são locais e não enviam dados nem consultam contas reais.

  const products = {
    1: ['Jade', '/assets/img/products/jade/small.webp', jade],
    2: ['Loja Inteligente', '/assets/img/products/loja-inteligente/small.webp', loja],
    3: ['Zuri', '/assets/img/products/zuri/small.webp', zuri],
  };
  const paths = {
    check: 'm5 12 4 4L19 6',
    reset: 'M4 11a8 8 0 1 1 1.5 6M4 4v7h7',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
    spark: 'M10 4q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8ZM19 2v6m-3-3h6',
    minus: 'M5 12h14',
    plus: 'M5 12h14M12 5v14',
    down: 'm6 9 6 6 6-6',
    pin: 'M19 10q0 4-7 11-7-7-7-11a7 7 0 1 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
    tag: 'm3 3 9 0 9 9-9 9-9-9ZM8 8h.1',
  };
  const icon = (name) =>
    `<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  const action = (name, label, primary = false) =>
    `<button type="button" data-sim="${name}" class="sim-btn${primary ? ' sim-primary' : ''}">${label}</button>`;
  const restart = action('reset', icon('reset') + 'Reiniciar');
  const success = (title) => `<strong class="sim-done">${icon('check')}${title}</strong>`;

  function showDemo(id) {
    const card = document.getElementById('sim');
    if (!card || !Object.hasOwn(products, id)) return;
    const [name, src, render] = products[id];
    card.dataset.product = id;
    card.setAttribute('aria-label', 'Simulação de ' + name);
    card.innerHTML = `
      <div class="sim-head">
        <img src="${src}" width="34" height="34" alt="">
        <strong>${name}</strong><span>Simulação</span>
      </div>
      <div class="sim-body"></div>`;
    const body = card.querySelector('.sim-body');
    const find = (field) => body.querySelector(`[data-sim="${field}"]`);
    function screen(content, controls, handlers) {
      const moveFocus = body.contains(document.activeElement);
      body.innerHTML = `
        <div class="sim-content" tabindex="-1" role="group">${content}</div>
        <div class="sim-actions">${controls}</div>`;
      for (const [key, callback] of Object.entries(handlers)) {
        find(key).addEventListener('click', callback);
      }
      if (moveFocus) body.querySelector('.sim-content').focus({ preventScroll: true });
    }
    render(screen, find);
  }

  function jade(screen, find) {
    const question = `
      <div class="sim-incoming">
        <small>Cliente</small>Posso retirar meu pedido no sábado?
      </div>`;
    const draft = 'Sim! Aos sábados, a retirada é das 9h às 12h.';
    function start() {
      screen(
        question +
          `
        <div class="sim-panel">
          <small>${icon('spark')}Rascunho da IA</small>${draft}
        </div>`,
        action('approve', icon('check') + 'Aprovar', true) + action('edit', 'Assumir'),
        { approve: () => finish(draft, 'Rascunho aprovado'), edit },
      );
    }
    function edit() {
      screen(
        question +
          `
        <label class="sim-answer">
          <small>Sua resposta</small>
          <textarea data-sim="text" maxlength="160" rows="2" placeholder="Escreva uma resposta…"></textarea>
        </label>`,
        action('answer', 'Responder', true) + action('cancel', 'Cancelar'),
        { answer: () => finish(field.value.trim(), 'Resposta manual'), cancel: start },
      );
      const field = find('text');
      const sync = () => {
        find('answer').disabled = !field.value.trim();
      };
      field.addEventListener('input', sync);
      sync();
      field.focus({ preventScroll: true });
    }
    function finish(reply, title) {
      screen(
        question +
          `
        <div class="sim-panel">
          ${success(title)}<div class="sim-message" data-sim="reply"></div>
        </div>`,
        restart,
        { reset: start },
      );
      find('reply').textContent = reply;
    }
    start();
  }

  function loja(screen, find) {
    const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const price = 80,
      stock = 8,
      cash = 240;
    let quantity;
    const totals = `
      <div class="sim-totals" aria-live="polite" aria-atomic="true">
        <div>Estoque<span>${stock} un.</span>${icon('arrow')}<strong data-sim="stock"></strong></div>
        <div>Caixa<span>${money.format(cash)}</span>${icon('arrow')}<strong data-sim="cash"></strong></div>
      </div>`;
    function update(delta) {
      quantity = Math.max(1, Math.min(stock, quantity + delta));
      find('qty').textContent = quantity;
      find('minus').setAttribute('aria-disabled', quantity === 1);
      find('plus').setAttribute('aria-disabled', quantity === stock);
      find('sell').textContent = 'Registrar venda · ' + money.format(quantity * price);
      updateTotals();
    }
    function updateTotals() {
      find('stock').textContent = stock - quantity + ' un.';
      find('cash').textContent = money.format(cash + quantity * price);
    }
    function start() {
      quantity = 1;
      screen(
        `
        <div class="sim-item">
          <div><strong>Camiseta básica</strong><small>${money.format(price)} por peça</small></div>
          <div class="sim-step" role="group" aria-label="Quantidade">
            <button type="button" data-sim="minus" aria-label="Diminuir quantidade">${icon('minus')}</button>
            <output data-sim="qty" aria-label="Peças"></output>
            <button type="button" data-sim="plus" aria-label="Aumentar quantidade">${icon('plus')}</button>
          </div>
        </div>
        <div><small>Prévia da venda</small>${totals}</div>`,
        action('sell', 'Registrar venda', true),
        { minus: () => update(-1), plus: () => update(1), sell },
      );
      update(0);
    }
    function sell() {
      screen(
        `
        <div>${success('Venda registrada')}${quantity} × Camiseta básica · ${money.format(quantity * price)}</div>
        <div><small>Saldos atualizados</small>${totals}</div>`,
        restart,
        { reset: start },
      );
      updateTotals();
    }
    start();
  }

  function zuri(screen, find) {
    const cities = ['Passos, MG', 'São Paulo, SP', 'Curitiba, PR'];
    const niches = ['Moda fitness', 'Nutrição', 'Beleza', 'Joias'];
    const selector = (key, label, glyph, options) => `
      <label class="sim-picker">
        <small>${label}</small>
        <span>${icon(glyph)}
          <select data-sim="${key}">${options.map((value) => `<option>${value}</option>`).join('')}</select>
          ${icon('down')}
        </span>
      </label>`;
    let city, niche;
    function start() {
      city = cities[0];
      niche = niches[0];
      edit();
    }
    function edit() {
      screen(
        `
        <strong>Descoberta no Instagram</strong>
        ${selector('city', 'Localização', 'pin', cities)}
        ${selector('niche', 'Nicho', 'tag', niches)}`,
        action('build', 'Montar rotina' + icon('arrow'), true),
        { build },
      );
      find('city').value = city;
      find('niche').value = niche;
    }
    function build() {
      city = find('city').value;
      niche = find('niche').value;
      review(false);
    }
    function review(approved) {
      screen(
        `
        <div>${approved ? success('Rotina aprovada') : '<strong>Revise a rotina</strong>'}</div>
        <div class="sim-panel">
          <small>Descoberta no Instagram</small>
          <span data-sim="criteria"></span>
        </div>
        <span>${approved ? 'Simulação concluída. Nenhuma busca foi executada.' : 'Os perfis encontrados ficariam disponíveis para revisão manual.'}</span>`,
        approved ? restart : action('approve', icon('check') + 'Aprovar', true) + action('edit', 'Ajustar'),
        approved ? { reset: start } : { approve: () => review(true), edit },
      );
      find('criteria').textContent = 'Buscar perfis de ' + niche.toLowerCase() + ' em ' + city + '.';
    }
    start();
  }

  const $ = (s) => document.querySelector(s);
  const all = [...document.querySelectorAll('[data-id]')];
  const navLink = $('.nav-cta'),
    defaultMessage = navLink.dataset.wa;
  function contact(message) {
    for (const link of [navLink, $('#talkLink')]) {
      const url = new URL(link.href);
      url.searchParams.set('text', message);
      link.href = url.href;
      link.dataset.wa = message;
    }
  }
  const header = $('.site-header'),
    menu = $('#menuBtn'),
    details = $('.details'),
    intro = $('.intro'),
    sound = $('#sound');
  const items = [
    null,
    {
      name: 'Jade',
      slug: 'jade',
      tag: 'Atendimento com IA',
      headline: 'A IA sugere.<br><em>Você decide.</em>',
      text: 'A Jade usa as regras da sua empresa para sugerir respostas no WhatsApp. Aprove o rascunho ou assuma a conversa.',
      prompt: 'agilizar o atendimento pelo WhatsApp com a Jade',
    },
    {
      name: 'Loja Inteligente',
      slug: 'loja-inteligente',
      tag: 'Gestão comercial',
      headline: 'Uma venda.<br><em>Tudo em dia.</em>',
      text: 'Na Loja Inteligente, a venda atualiza o estoque e o caixa juntos. Mude a quantidade e veja o que acontece com os dois saldos.',
      prompt: 'integrar vendas, estoque e caixa com a Loja Inteligente',
    },
    {
      name: 'Zuri',
      slug: 'zuri',
      tag: 'Automação para Instagram',
      headline: 'Seu público,<br><em>seus critérios.</em>',
      text: 'Com a Zuri, você define onde buscar e que perfis quer encontrar no Instagram. Escolha uma cidade e um nicho para montar uma rotina.',
      prompt: 'encontrar meu público no Instagram com a Zuri',
    },
  ];
  let selected = 0,
    origin = null;
  function navigation(open) {
    header.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.querySelector('use').setAttribute('href', open ? '#close' : '#menu');
  }
  function choose(id) {
    if (!items[id]) id = 0;
    if (id === selected) return;
    navigation(false);
    selected = id;
    document.body.classList.toggle('active', !!id);
    document.body.classList.toggle('return', !id);
    details.hidden = !id;
    intro.hidden = !!id;
    for (const btn of all) btn.setAttribute('aria-pressed', Number(btn.dataset.id) === id);
    if (id) {
      $('.back').lastChild.textContent = origin?.hasAttribute('data-demo') ? ' Voltar aos produtos' : ' Voltar ao início';
      const d = items[id];
      $('.description .kicker span').textContent = d.tag;
      $('.description h2').innerHTML = d.headline;
      $('.description p').textContent = d.text;
      $('#talkLink span').textContent = id === 2 ? 'Falar sobre a loja' : 'Falar sobre a ' + d.name;
      contact('Olá, Custom Mind! Vi a demonstração no site e quero conversar sobre como ' + d.prompt + '.');
      $('#caseLink').href = '/products/' + d.slug;

      showDemo(id);
      $('.description h2').focus({ preventScroll: true });
    } else {
      contact(defaultMessage);
      $('#sim').replaceChildren();
      origin?.focus({ preventScroll: true });
    }
    window.dispatchEvent(new CustomEvent('scene', { detail: id }));
    if (location.hash === '#produtos') $('#produtos').scrollIntoView();
    else if (id || !origin?.hasAttribute('data-demo')) window.scrollTo({ top: 0, behavior: 'instant' });
    chime(id);
  }
  function jump(id, trigger) {
    if (id === selected) {
      $('.description h2').focus({ preventScroll: true });
      scrollTo(0, 0);
      return;
    }
    if (!selected) origin = trigger;
    history[selected ? 'replaceState' : 'pushState']({ demo: true }, '', '#' + items[id].slug);
    choose(id);
  }
  function home() {
    if (history.state?.demo && selected) history.back();
    else {
      history.replaceState(null, '', location.pathname + location.search);
      choose(0);
    }
  }
  function sync() {
    choose(items.findIndex((d) => d?.slug === location.hash.slice(1)));
  }
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);
  all.forEach((btn) => btn.addEventListener('click', () => jump(+btn.dataset.id, btn)));
  $('#playDemo').addEventListener('click', (e) => jump(1, e.currentTarget));
  $('.back').addEventListener('click', home);
  menu.addEventListener('click', () => navigation(!header.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (header.classList.contains('open')) {
      navigation(false);
      menu.focus();
    } else if (
      selected &&
      $('.page').getBoundingClientRect().bottom > 0 &&
      !['TEXTAREA', 'SELECT'].includes(e.target.tagName)
    )
      home();
  });
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target) || e.target.closest('a')) navigation(false);
  });
  // Uma única lista de marcas para leitura. A repetição só existe durante a animação.
  function initMarks() {
    const trust = $('.trust');
    const button = $('#marks-motion');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const group = trust.querySelector('.marks');
    const copy = group.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    const update = () => {
      button.hidden = motion.matches;
      trust.classList.toggle('trust-running', !motion.matches);
      if (motion.matches) copy.remove();
      else group.after(copy);
    };

    button.addEventListener('click', () => {
      const paused = trust.classList.toggle('paused');
      button.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
      button.setAttribute('aria-label', paused ? 'Retomar faixa de empresas' : 'Pausar faixa de empresas');
    });
    motion.addEventListener('change', update);
    update();
  }
  initMarks();

  const panels = document.querySelectorAll(
    '.services-list a,.process-steps li,.product-grid article,.finale .wrap',
  );
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('entered');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    panels.forEach((panel) => observer.observe(panel));
  }
  document.addEventListener('focusin', (e) => {
    if (!header.contains(e.target)) navigation(false);
  });
  // A quiet, opt-in generative score. No microphone, downloads or autoplay.
  let ctx,
    mix,
    enabled = false,
    timer,
    beat = 0;
  function tone(hz, amp, duration, delay = 0, attack = 0.25) {
    const osc = ctx.createOscillator(),
      env = ctx.createGain(),
      t = ctx.currentTime + delay;
    osc.frequency.value = hz;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(amp, t + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(env);
    env.connect(mix);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }
  function chime(id) {
    if (!enabled) return;
    const base = [329.63, 440, 392, 493.88][id];
    tone(base, 0.078, 2.8, 0.03, 0.05);
    tone(base * 1.5, 0.041, 3.1, 0.21, 0.05);
    tone(base * 2, 0.019, 2.15, 0.3, 0.09);
  }
  function score() {
    if (!enabled) return;
    const n = [110, 130.812, 98, 146.832][beat++ % 4];
    [1, 1.5, 2.002, 3].forEach((r, i) => tone(n * r, 0.1 / (i + 1), 10 + 0.65 * i, 0.05 * i, 2.6 + i * 0.17));
    timer = setTimeout(score, 5800);
  }
  sound.hidden = !(window.AudioContext || window.webkitAudioContext);
  sound.addEventListener('click', () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      mix = ctx.createGain();
      mix.gain.value = 0;
      mix.connect(ctx.destination);
    }
    enabled = !enabled;
    mix.gain.setTargetAtTime(enabled ? 0.52 : 0, ctx.currentTime, 0.06);
    if (enabled) {
      ctx.resume();
      chime(selected);
      score();
    } else clearTimeout(timer);
    sound.setAttribute('aria-pressed', enabled);
    sound.setAttribute('aria-label', enabled ? 'Desativar som' : 'Ativar som');
  });
  document.addEventListener('visibilitychange', () => {
    if (ctx && enabled) {
      if (document.hidden) {
        clearTimeout(timer);
        ctx.suspend();
      } else {
        ctx.resume();
        score();
      }
    }
  });
  document.documentElement.classList.add('interactive');
  $('#playDemo').hidden = false;
  $('.picker').hidden = false;
  for (const btn of document.querySelectorAll('[data-demo]')) {
    const id = items.findIndex((item) => item?.slug === btn.dataset.demo);
    if (id < 1) continue;
    btn.hidden = false;
    btn.addEventListener('click', () => jump(id, btn));
  }
  sync();
})();
