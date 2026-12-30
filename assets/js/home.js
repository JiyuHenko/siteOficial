(() => {
  'use strict';
  // Os exemplos são locais e não enviam dados nem consultam contas reais.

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

  // Uma única instância por produto. O rascunho fica apenas na página aberta.
  const demos = new Map();
  function showDemo(id, host) {
    if (!demos.has(id)) demos.set(id, createDemo(id));
    host.replaceChildren(demos.get(id));
  }
  function createDemo(id) {
    const { name, slug, render } = items[id];
    const card = document.createElement('section');
    card.className = 'sim-card';
    card.dataset.product = id;
    card.setAttribute('aria-label', 'Simulação de ' + name);
    card.innerHTML = `
      <div class="sim-head">
        <img src="/assets/img/products/${slug}/small.webp" width="50" height="34" alt="">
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
    return card;
  }

  // Os controles das duas demonstrações na home usam o mesmo exemplo por setor.
  const scenarios = {
    comercio: ['Camiseta', 80, 'Moda', 'Posso retirar meu pedido no sábado?', 'Sim! Aos sábados, a retirada é das 9h às 12h.'],
    saude: ['Garrafa', 45, 'Bem-estar', 'Tem horário para consulta na sexta?', 'A recepção confirma os horários. Você prefere de manhã ou à tarde?'],
    servicos: ['Xampu', 40, 'Beleza', 'Vocês têm horário para corte no sábado?', 'Abrimos das 9h às 14h. Que horário a equipe pode conferir para você?'],
    alimentos: ['Pão de queijo', 6, 'Gastronomia', 'Posso encomendar pão de queijo para amanhã?', 'Pode pedir até as 16h de hoje. Quantos pães de queijo você quer?'],
    industria: ['Caixa', 12, 'Embalagens', 'Qual o pedido mínimo de caixas?', 'O mínimo é de 20 caixas por tamanho. Quais medidas você procura?'],
  };
  const profile = () => window.CMJornada?.perfil();
  const scenario = () => scenarios[profile()?.setor];
  function jade(screen, find) {
    const question = `
      <div class="sim-incoming">
        <small>Cliente</small>${scenario()?.[3] || 'Posso retirar meu pedido no sábado?'}
      </div>`;
    let answer = '';
    const draft = scenario()?.[4] || 'Sim! Aos sábados, a retirada é das 9h às 12h.';
    function start() {
      document.body.removeAttribute('data-jade-draft');
      answer = '';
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
      // A vitrine retém a edição mesmo ao trocar de produto ou fechar o diálogo.
      document.body.setAttribute('data-jade-draft', '');
      const field = find('text');
      field.value = answer;
      const sync = () => {
        answer = field.value;
        find('answer').disabled = !answer.trim();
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
        action('edit', 'Editar resposta', true) + restart,
        { edit, reset: start },
      );
      answer = reply;
      find('reply').textContent = reply;
    }
    start();
  }

  function loja(screen, find) {
    const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const [product, price] = scenario() || ['Camiseta básica', 80];
    const stock = 8,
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
    function start(count = 1) {
      quantity = count;
      screen(
        `
        <div class="sim-item">
          <div><strong>${product}</strong><small>${money.format(price)} por unidade</small></div>
          <div class="sim-step" role="group" aria-label="Quantidade">
            <button type="button" data-sim="minus" aria-label="Diminuir quantidade">${icon('minus')}</button>
            <output data-sim="qty" aria-label="Unidades"></output>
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
        <div>${success('Venda registrada')}${quantity} × ${product} · ${money.format(quantity * price)}</div>
        <div><small>Saldos atualizados</small>${totals}</div>`,
        action('undo', 'Desfazer venda', true) + restart,
        { undo: () => start(quantity), reset: () => start(1) },
      );
      updateTotals();
    }
    start();
  }

  function zuri(screen, find) {
    const cities = ['Passos, MG', 'São Paulo, SP', 'Curitiba, PR'];
    const niches = ['Moda fitness', 'Nutrição', 'Beleza', 'Joias'];
    const sample = scenario()?.[2];
    if (sample && !niches.includes(sample)) niches.push(sample);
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
      niche = sample || niches[0];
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
        approved ? action('edit', 'Ajustar busca', true) + restart : action('approve', icon('check') + 'Aprovar', true) + action('edit', 'Ajustar'),
        approved ? { edit, reset: start } : { approve: () => review(true), edit },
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
    if (profile()) {
      const item = items[selected];
      const link = $('#talkLink');
      link.href = item ? '/contato#' + item.slug : '/contato';
      link.target = '_self';
      link.dataset.jornadaLink = 'contato';
      return;
    }
    $('#talkLink').target = '_blank';
    delete $('#talkLink').dataset.jornadaLink;
    if (!$('#talkLink').href.startsWith('https://wa.me/')) $('#talkLink').href = navLink.href;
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
      render: jade,
      hint: 'Aprove a sugestão da Jade ou assuma a conversa e escreva sua resposta.',
      tag: 'Atendimento com IA',
      headline: 'A IA sugere.<br><em>Você decide.</em>',
      text: 'No WhatsApp, a Jade sugere uma resposta com as regras da sua empresa. Você pode aprovar ou assumir.',
      prompt: 'agilizar o atendimento pelo WhatsApp com a Jade',
    },
    {
      name: 'Loja Inteligente',
      slug: 'loja-inteligente',
      render: loja,
      hint: 'Escolha a quantidade e veja como uma venda muda o estoque e o caixa.',
      tag: 'Gestão comercial',
      headline: 'Uma venda.<br><em>Tudo em dia.</em>',
      text: 'Escolha quantas peças vender e veja a Loja Inteligente atualizar o estoque e o caixa juntos.',
      prompt: 'integrar vendas, estoque e caixa com a Loja Inteligente',
    },
    {
      name: 'Zuri',
      slug: 'zuri',
      render: zuri,
      hint: 'Combine cidade e nicho para definir quem procurar no Instagram.',
      tag: 'Automação para Instagram',
      headline: 'Seu público,<br><em>seus critérios.</em>',
      text: 'Combine cidade e nicho para orientar a busca da Zuri por perfis no Instagram. Revise antes de aprovar.',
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
      const d = items[id];
      $('.description .kicker span').textContent = d.tag;
      $('.description h2').innerHTML = d.headline;
      $('.description p').textContent = id === 2 && scenario()
        ? 'Escolha a quantidade e acompanhe a mudança no estoque e no caixa da Loja Inteligente.' : d.text;
      $('#talkLink span').textContent = id === 2 ? 'Falar sobre a loja' : 'Falar sobre a ' + d.name;
      contact('Olá, Custom Mind! Vi a demonstração no site e quero conversar sobre como ' + d.prompt + '.');
      $('#caseLink').href = '/products/' + d.slug;

      showDemo(id, heroSim);
      $('.description h2').focus({ preventScroll: true });
    } else {
      contact(defaultMessage);
      heroSim.replaceChildren();
      origin?.focus({ preventScroll: true });
    }
    window.dispatchEvent(new CustomEvent('scene', { detail: id }));
    if (location.hash === '#produtos') $('#produtos').scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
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
  // Ao testar na vitrine, a abertura permanece no mesmo estado e a página não salta.
  const tester = $('#try-products');
  const tryButtons = [...tester.querySelectorAll('[data-try]')];
  const heroSim = $('#sim');
  let trigger, triggerY;
  function present(id) {
    const item = items[id];
    tester.dataset.product = id;
    for (const button of tryButtons) button.setAttribute('aria-pressed', +button.dataset.try === id);
    $('#try-name').textContent = item.name;
    $('#try-hint').textContent = item.hint;
    $('.try-art img').src = '/assets/img/products/' + item.slug + '/small.webp';
    $('.try-more').href = '/products/' + item.slug;
    $('.try-contact').href = '/contato#' + item.slug;
    if (!tester.open) {
      triggerY = trigger.getBoundingClientRect().top;
      if (selected) heroSim.style.height = heroSim.offsetHeight + 'px';
      tester.showModal();
      document.documentElement.classList.add('testing');
    }
    showDemo(id, $('#quick-sim'));
    tester.scrollTop = 0;
  }
  function openTester(id, button) {
    trigger = button;
    // O endereço de origem também vale para Voltar/Avançar no navegador.
    history.pushState({ test: id }, '');
    present(id);
  }
  function dismiss() {
    if (!tester.open) return;
    tester.close();
    $('#quick-sim').replaceChildren();
    if (selected) showDemo(selected, heroSim);
    heroSim.style.height = '';
    document.documentElement.classList.remove('testing');
    // A posição do botão pode mudar ao girar o celular ou ao editar o exemplo da abertura.
    requestAnimationFrame(() => {
      if (tester.open) return;
      trigger.focus({ preventScroll: true });
      const box = trigger.getBoundingClientRect();
      const top = Math.min(Math.max(0, triggerY), innerHeight - box.height);
      if (Math.abs(box.top - top) > 1) window.scrollBy(0, box.top - top);
    });
  }
  function closeTester() {
    if (history.state?.test) history.back();
    else dismiss();
  }
  for (const switcher of tryButtons) {
    switcher.addEventListener('click', () => {
      const id = +switcher.dataset.try;
      if (+tester.dataset.product === id) return;
      history.replaceState({ test: id }, '');
      present(id);
    });
  }
  $('.try-close').addEventListener('click', closeTester);
  tester.addEventListener('cancel', event => {
    event.preventDefault();
    closeTester();
  });
  tester.addEventListener('click', event => {
    if (event.target === tester) closeTester();
  });
  function sync() {
    const id = items.findIndex(item => item?.slug === location.hash.slice(1));
    const test = history.state?.test;
    if (items[test] && trigger) {
      if (!tester.open) present(test);
      return;
    }
    dismiss();
    choose(id);
  }
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);
  all.forEach((btn) => btn.addEventListener('click', () => jump(+btn.dataset.id, btn)));
  let demoId;
  $('#playDemo').addEventListener('click', (e) => jump(demoId, e.currentTarget));
  $('.back').addEventListener('click', home);
  menu.addEventListener('click', () => {
    const open = !header.classList.contains('open');
    navigation(open);
    if (open) $('#nav a').focus({ preventScroll: true });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || tester.open) return;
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
  // A quiet generative score, enabled by default; browser autoplay rules still apply.
  let ctx,
    mix,
    enabled = true,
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
    if (!enabled || document.hidden || ctx?.state !== 'running') return;
    const base = [329.63, 440, 392, 493.88][id];
    tone(base, 0.078, 2.8, 0.03, 0.05);
    tone(base * 1.5, 0.041, 3.1, 0.21, 0.05);
    tone(base * 2, 0.019, 2.15, 0.3, 0.09);
  }
  function score() {
    timer = undefined;
    if (!enabled || document.hidden || ctx?.state !== 'running') return;
    const n = [110, 130.812, 98, 146.832][beat++ % 4];
    [1, 1.5, 2.002, 3].forEach((r, i) => tone(n * r, 0.1 / (i + 1), 10 + 0.65 * i, 0.05 * i, 2.6 + i * 0.17));
    timer = setTimeout(score, 5800);
  }
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  sound.hidden = !AudioEngine;
  function stopScore() {
    clearTimeout(timer);
    timer = undefined;
  }
  async function startAudio() {
    if (!AudioEngine || !enabled || document.hidden || timer !== undefined) return;
    try {
      if (!ctx) {
        ctx = new AudioEngine();
        mix = ctx.createGain();
        mix.gain.value = 0;
        mix.connect(ctx.destination);
      }
      if (ctx.state !== 'running') await ctx.resume();
      if (!enabled || document.hidden || ctx.state !== 'running' || timer !== undefined) return;
      mix.gain.setTargetAtTime(0.52, ctx.currentTime, 0.06);
      chime(selected);
      score();
    } catch {
      // Autoplay may be blocked until the visitor interacts with the page.
    }
  }
  function unlockAudio(event) {
    if (sound.contains(event.target)) return;
    startAudio();
  }
  if (AudioEngine) {
    // Try on load, then retry on a real gesture if the browser blocks autoplay.
    document.addEventListener('click', unlockAudio, true);
    document.addEventListener('keydown', unlockAudio, true);
    sound.addEventListener('click', () => {
      enabled = !enabled;
      sound.setAttribute('aria-pressed', enabled);
      sound.setAttribute('aria-label', enabled ? 'Desativar som' : 'Ativar som');
      if (enabled) {
        startAudio();
      } else {
        stopScore();
        if (mix) mix.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopScore();
        if (ctx) ctx.suspend().catch(() => {});
      } else {
        startAudio();
      }
    });
    startAudio();
  }
  document.documentElement.classList.add('interactive');
  $('.picker').hidden = false;
  for (const btn of document.querySelectorAll('[data-demo]')) {
    const id = items.findIndex((item) => item?.slug === btn.dataset.demo);
    if (id < 1) continue;
    btn.hidden = false;
    if (typeof tester.showModal === 'function') {
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-controls', tester.id);
      btn.addEventListener('click', () => openTester(id, btn));
    } else btn.addEventListener('click', () => jump(id, btn));
  }
  const cards = ['jade','loja-inteligente','zuri'].map(slug => $('.show-' + slug + ' p'));
  const original = cards.map(el => el.textContent);
  let lastSector;
  function customize() {
    const visitor = profile();
    const demoUrl = visitor?.demo?.[1];
    demoId = visitor ? items.findIndex(item => item && demoUrl === '/products/' + item.slug + '#produto') : 1;
    const suggestedLink = $('#playAgenda');
    $('#playDemo').hidden = demoId < 1;
    suggestedLink.hidden = demoId > 0;
    if (demoId < 1) {
      const agenda = demoUrl === '/labs-agenda#agenda';
      suggestedLink.href = agenda ? demoUrl : visitor.example[1];
      suggestedLink.dataset.jornadaLink = agenda ? 'labs' : 'projeto';
      suggestedLink.querySelector('use').setAttribute('href', agenda ? '#play' : '#arrow');
      suggestedLink.querySelector('span').textContent = agenda ? 'Testar agenda' : 'Ver projeto';
      suggestedLink.setAttribute('aria-label', agenda ? 'Testar agenda' : 'Ver projeto ' + visitor.example[0]);
    }
    const sector = visitor?.setor;
    if (sector === lastSector) return;
    lastSector = sector;
    const sample = scenario();
    const texts = sample ? [
      '“' + sample[3] + '” Veja a sugestão da Jade e escolha quem responde.',
      'Simule a venda de um item do estoque (' + sample[0].toLowerCase() + ') e confira o novo saldo do caixa.',
      'Monte uma busca por perfis de ' + sample[2].toLowerCase() + ' e revise os critérios antes de aprovar.',
    ] : original;
    cards.forEach((card,i) => { card.textContent = texts[i]; });
    demos.clear();
    document.body.removeAttribute('data-jade-draft');
    if (selected) {
      if (tester.open) showDemo(+tester.dataset.product, $('#quick-sim'));
      else showDemo(selected, heroSim);
      contact('Olá, Custom Mind! Vi a demonstração no site e quero conversar sobre como ' + items[selected].prompt + '.');
    }
  }
  window.addEventListener('cm:perfil', customize);
  customize();
  sync();
})();
