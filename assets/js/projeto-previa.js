(() => {
  'use strict';

  // Só os exemplos abaixo entram no HTML. Nenhum dado do briefing é lido aqui.
  const icons = {
    pin: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    chat: 'M21 11.5a9 9 0 0 1-13 8L3 21l1.5-5A9 9 0 1 1 21 11.5ZM8 10h8m-8 4h5',
    calendar: 'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M9 15l2 2 4-4',
    cart: 'M2 3h3l3 12h11l3-9H6M11 20a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm9 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
    box: 'M3 7l9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10M8 4.5l9 5',
    cash: 'M19 6H5a2 2 0 1 1 0-4h12v4M3 4v14q0 2 2 2h14V6m2 4h-6a3 3 0 0 0 0 6h6Z',
    users: 'M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 21c0-10 14-10 14 0m0-17a3 3 0 0 1 0 6m1 4q4 1 4 6',
    form: 'M5 2h14v20H5zM9 7h6m-6 5h6m-6 5h3',
    grid: 'M3 3h18v18H3ZM3 9h18M3 15h18M10 9v12',
    bell: 'M5 11c0-10 14-10 14 0q0 4 2 6H3q2-2 2-6Zm5 9q2 3 4 0',
    time: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2',
    jade: 'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 1v6m-3-3h6',
    play: 'M7 4 20 12 7 20Z',
    ok: 'M5 12l5 5L20 7',
    refund: 'M3 8h12a6 6 0 0 1 0 12H8M8 3 3 8l5 5',
    back: 'M20 12H4m7-7-7 7 7 7',
    arrow: 'M3 12h17m-7-7 7 7-7 7',
    pending: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18Zm0 5v5m0 3v.1',
    reset: 'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  };
  const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[name] + '"/></svg>';
  const catalog = [
    ['anel-ametista', 'Anel', 'Ametista'],
    ['colar-larimar', 'Colar', 'Larimar'],
    ['pulseira-paraiba', 'Pulseira', 'Paraíba'],
  ];
  const picture = index => '/assets/img/clients/leopoldina/' + catalog[index][0] + '.webp';
  const features = [
    ['pedidos', 'cart', 'Pedido #281', 'Em aberto', 'Concluído'],
    ['estoque', 'box', 'Estoque de bolsas', '18 un.', '17 un.'],
    ['caixa', 'cash', 'Saldo do caixa', 'R$ 250', 'R$ 340'],
    ['clientes', 'users', 'Compras de Lia', '2 pedidos', '3 pedidos'],
  ];
  const flow = [
    ['formulario', 'form', 'Formulário', 'Receber pedido', 'Pedido recebido'],
    ['planilha', 'grid', 'Planilha', 'Adicionar linha', 'Linha adicionada'],
    ['crm', 'users', 'CRM', 'Criar oportunidade', 'Oportunidade criada'],
    ['alerta', 'bell', 'Equipe', 'Avisar responsável', 'Alerta enviado'],
    ['lembrete', 'time', 'Lembrete', 'Agendar retorno', 'Retorno agendado'],
    ['reposicao', 'bell', 'Reposição', 'Aguardar estoque', 'Aviso preparado'],
  ];

  window.CMPrevia = (tipo, ativos, destaque, context) => {
    const screen = document.getElementById('preview-screen');
    if (!screen) return;
    const on = id => ativos.includes(id);
    const mark = id => id === destaque ? ' pv-new' : '';
    const deck = document.createElement('div');
    screen.replaceChildren(deck);
    const status = document.createElement('span');
    status.className = 'cm-sr';
    status.setAttribute('role', 'status');
    screen.append(status);
    let done = false;
    let photo = 0;
    const action = (label, symbol, id = 'run', cls = '') =>
      '<button type="button" class="pv-btn ' + cls + '" data-pv="' + id + '">' + icon(symbol) + label + '</button>';
    const test = (before, after = 'Reiniciar teste') =>
      action(done ? after : before, done ? 'reset' : 'play');
    const shell = (name, html) => {
      deck.className = 'pv-wrap pv-' + name;
      deck.innerHTML = html;
    };

    function site() {
      const [, item, stone] = catalog[photo];
      const pictures = on('avaliacoes');
      const labels = on('catalogo');
      const buttons = on('whats') || on('agenda');
      shell('site', `
        <div class="pv-cover">
          <img src="${picture(photo)}" alt="">
          <div><span>Ateliê de joias</span><em>${item}<br>${stone}</em></div>
        </div>
        ${labels || pictures ? `<div class="pv-catalog${labels ? ' pv-labelled' : ''}${mark('catalogo') + mark('avaliacoes')}">
          ${catalog.map(([, type, name], i) => `<button type="button" data-pv="${i}" aria-label="Ver ${type.toLowerCase()} ${name}" aria-pressed="${photo === i}">
            ${pictures ? '<img src="' + picture(i) + '" alt="">' : ''}${labels ? type : ''}
          </button>`).join('')}
        </div>` : ''}
        ${on('mapa') ? '<div class="pv-address' + mark('mapa') + '">' + icon('pin') + 'Centro · Seg a sex, 9h às 18h</div>' : ''}
        ${buttons ? `<div class="pv-tools">
          ${on('agenda') ? action('Agendar visita', 'calendar', 'book', mark('agenda')) : ''}
          ${on('whats') ? action('WhatsApp', 'chat', 'ask', mark('whats')) : ''}
        </div><div class="pv-response" role="status" hidden></div>` : ''}`);
    }

    function bagArt() {
      return `<div class="pv-piece" aria-hidden="true">
          <svg viewBox="0 0 48 48"><path d="M17 16v-5a7 7 0 0 1 14 0v5"/><path d="M12 15h24l4 26H8Z" fill="#ab84dd"/><path fill="#714799" d="m36 15 6 26h-6Z"/><path fill="#e4cafa" d="M12 15h24v10L24 30l-13-5Z"/><rect x="21" y="26" width="6" height="6" rx="2" fill="#fff0bb"/></svg>
        </div>`;
    }

    function saleProduct() {
      return `<div class="pv-product">
        ${bagArt()}
        <div><b>Bolsa lilás</b><small>${tipo === 'linked' ? 'Pedido #281 · 1 un.' : '1 unidade'}</small></div>
        <strong>R$ 90</strong>
      </div>`;
    }

    function shop(sale) {
      function result(id, before, after) {
        if (sale) {
          if (sale.returned) {
            if (id === 'pedidos') return 'Devolvido';
            if (id === 'estoque' && sale.held) return '17 un.';
            return before;
          }
          if (id === 'caixa') return 'R$ ' + (250 + sale.amount);
          if (id === 'estoque' && sale.reserved) return after;
          if (id === 'pedidos' && sale.open) return 'Pagamento parcial';
          if (id === 'pedidos' && sale.reserved && !done) return 'Reservado';
        }
        return done ? after : before;
      }
      const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'];
      const chart = [45, 78, 35, 60, done ? 100 : 55];
      shell('shop', `
        ${sale?.example ? saleProduct() : `<div class="pv-name">Minha loja <span>${sale?.returned ? 'Venda estornada' : done ? 'Venda registrada' : 'Balcão'}</span></div>`}
        ${on('relatorios') ? `<div class="pv-report${mark('relatorios')}">
          <div>Vendas de hoje<strong>R$ ${done ? 200 : 110}</strong></div>
          <div class="pv-bars" aria-hidden="true">${days.map((day,i) => '<span><i style="height:' + chart[i] * .7 + '%"></i>' + day + '</span>').join('')}</div>
        </div>` : ''}
        ${sale?.payment || ''}
        <dl>${features.filter(([id]) => on(id)).map(([id, symbol, label, before, after]) => `
          <div class="${mark(id)}"><dt>${icon(symbol)}${sale?.held && id === 'estoque' ? 'Bolsas à venda' : label}</dt><dd>${result(id, before, after)}</dd></div>`).join('')}${sale?.balance || ''}</dl>
        ${sale ? sale.update + sale.actions : test('Simular venda de R$ 90', 'Desfazer venda')}`);
    }

    function automate() {
      const steps = flow.filter(([id]) => on(id));
      const restock = on('reposicao');
      shell('flow', `
        <div class="pv-name">${restock ? 'Rotina da loja' : 'Novo pedido'} <span>${done ? 'Concluído' : 'Em espera'}</span></div>
        <ol>${steps.map(([id, symbol, name, before, after]) => `
          <li class="${mark(id)}"><span>${icon(symbol)}</span><b>${name}</b><small>${done ? after : before}</small>${done ? icon('ok') : ''}</li>`).join('')}</ol>
        ${restock ? '<p>' + (done ? 'Produto disponível. O aviso fica pronto só para quem pediu. Nenhuma mensagem foi enviada.' :
          'Uma pessoa pediu um aviso. Simule a volta do produto ao estoque.') + '</p>' : ''}
        ${test(restock && steps.length === 1 ? 'Simular reposição' : 'Testar fluxo')}`);
    }

    // A equipe só recebe as informações disponíveis nesta simulação.
    const card = (symbol, label, value, tone = '') =>
      `<div class="pv-record ${tone}">${symbol === 'bag' ? bagArt() : icon(symbol)}<div><b>${label}</b><span>${value}</span></div></div>`;
    const completed = '<p class="pv-outcome">' + icon('ok') + 'Simulação concluída. Nenhuma mensagem foi enviada.</p>';
    const callTeam = () => action('Chamar equipe', 'users', 'handoff', 'pv-alt' + mark('humano'));
    const teamActions = () => action('Simular resposta da equipe', 'chat', 'reply') +
      action('Voltar à Jade', 'back', 'back', 'pv-alt');
    function transferSummary(from, request, sources, pending) {
      return `<div class="pv-handoff">
        <div class="pv-owner"><span>${icon('jade')} Jade ${icon('arrow')} ${icon('users')} Equipe</span>
          <small>IA em pausa</small></div>
        <div class="pv-brief"><b>${from}</b><strong>${request}</strong></div>
        ${sources.join('')}
        ${card('pending', 'A confirmar', pending, 'pv-pending')}
      </div>`;
    }
    function teamReply(text, replied) {
      return `<div class="pv-proposal pv-human"><b>${icon('users')}${replied ? 'Resposta da equipe' : 'Rascunho da equipe'}</b><p>${text}</p></div>`;
    }
    function focusAction(selector, showSummary) {
      const target = deck.querySelector(selector);
      target.focus({preventScroll:true});
      const summary = showSummary && deck.querySelector('.pv-handoff,.pv-message,.pv-quote,.pv-proposal,.pv-fulfillment');
      // Mantenha a escolha e o próximo botão à vista se couberem juntos.
      const actions = deck.querySelector('.pv-actions');
      const fits = el => summary && el.getBoundingClientRect().bottom - summary.getBoundingClientRect().top < innerHeight - 24;
      const end = actions && fits(actions) ? actions : target;
      if (fits(end) && summary.getBoundingClientRect().top < 0) {
        summary.scrollIntoView({block:'start',behavior:'instant'});
      } else end.scrollIntoView({block:'nearest',behavior:'instant'});
    }

    // A loja pode começar com a cotação aceita ou abrir direto pelo exemplo
    // de retirada. Os saldos derivam da etapa, sem acumular cliques ou renders.
    const order = {units:12, unitPrice:90, stock:18, opening:250};
    const reais = value => 'R$ ' + value.toLocaleString('pt-BR');
    const orderValue = order.units * order.unitPrice;
    const total = '<strong class="pv-price">' + reais(orderValue) + '</strong>';
    const reset = '<button type="button" data-pv="restart" aria-label="Reiniciar esta versão" title="Reiniciar esta versão">' + icon('reset') + '</button>';
    const pickupSteps = {
      store: {
        title:'Pedido confirmado', note:'Lia combinou a retirada. Ao separar o pedido, sobram 6 bolsas à venda.',
        log:'Lia confirmou a retirada na sexta às 15h.', status:'Venda ganha',
        actions:{reserve:['reserved','Separar 12 bolsas','box']},
      },
      reserved: {
        title:'Reserva feita', note:'As 12 bolsas continuam na loja. O caixa só muda quando Lia paga.',
        log:'A equipe separou as bolsas para Lia.', status:'Aguardando pagamento',
        actions:{pay:['paid','Simular pagamento','cash'], cancel:['released','Cancelar reserva','back']},
      },
      released: {
        title:'Reserva cancelada', note:'As 12 bolsas voltaram à venda. Nenhum valor entrou no caixa.',
        log:'A equipe liberou as bolsas antes do pagamento.', status:'Reserva cancelada',
        actions:{reserve:['reserved','Separar novamente','box']},
      },
      paid: {
        title:'Pagamento recebido', note:'Entraram ' + reais(orderValue) + ' no caixa. As 12 bolsas aguardam Lia na loja.',
        log:'Lia pagou o pedido. Falta retirar as bolsas.', status:'Pago',
        actions:{collect:['collected','Confirmar retirada','ok']},
      },
      collected: {
        title:'Retirada concluída', note:'Lia levou as 12 bolsas. O pagamento já estava no caixa.',
        log:'Lia retirou as 12 bolsas na loja.', status:'Retirado',
        actions:{},
      },
    };
    function fulfillment(stage) {
      const step = pickupSteps[stage];
      const collected = stage === 'collected';
      const paid = collected || stage === 'paid';
      const separated = paid || stage === 'reserved';
      const available = order.stock - (separated ? order.units : 0);
      const held = separated && !collected ? order.units : 0;
      const cash = order.opening + (paid ? orderValue : 0);
      const phases = [['Reserva',separated],['Pagamento',paid],['Retirada',collected]].map(([label, done], i) => {
        return `<li class="${done ? 'pv-ticked' : ''}"><span aria-hidden="true">${done ? icon('ok') : i + 1}</span>${label}${done ? '<small class="cm-sr">, etapa concluída</small>' : ''}</li>`;
      });
      const shelf = Array.from({length:order.stock}, (_,i) =>
        '<i class="' + (i < available ? 'free' : collected ? 'gone' : 'held') + '"></i>').join('');
      const buttons = Object.entries(step.actions).map(([key, [,label,symbol]]) =>
        action(label, symbol, key, key === 'cancel' ? 'pv-alt' : '')).join('');
      return {
        ...step,
        view:`<div class="pv-fulfillment">
          <ol class="pv-process" aria-label="Etapas do pedido">${phases.join('')}</ol>
          <div class="pv-counter">
            <div class="pv-quote-item">${bagArt()}<div><b>${order.units} bolsas lilás</b>Lia · Sexta às 15h</div>${total}</div>
            <div class="pv-shelf" aria-hidden="true">${shelf}</div>
            <dl>
              <div><dt>À venda</dt><dd data-stock="available">${available}</dd></div>
              <div><dt>Separadas</dt><dd data-stock="held">${held}</dd></div>
              <div><dt>Caixa</dt><dd data-stock="cash">${reais(cash)}</dd></div>
            </dl>
            <div class="pv-pickup-note"><b>${icon(stage === 'released' ? 'back' : paid ? 'ok' : 'box')}${step.title}</b>${step.note}</div>
          </div>
        </div>`,
        buttons:collected ? action('Simular novamente','reset','restart') : buttons + reset,
      };
    }
    const pickupEnd = '<p class="pv-outcome">' + icon('ok') + 'Simulação concluída. Nenhuma cobrança foi feita.</p>';

    function pickupDemo(sale) {
      function draw() {
        const {view, buttons} = fulfillment(sale.pickup);
        deck.dataset.stage = sale.pickup;
        shell('tools-demo', view + (sale.pickup === 'collected' ? pickupEnd : '') +
          '<div class="pv-actions">' + buttons + '</div>');
      }
      draw();
      deck.addEventListener('click', event => {
        const key = event.target.closest('[data-pv]')?.dataset.pv;
        const next = key === 'restart' ? 'store' : pickupSteps[sale.pickup].actions[key]?.[0];
        if (!next) return;
        sale.pickup = next;
        draw();
        focusAction('.pv-actions button', true);
        status.textContent = deck.querySelector('.pv-pickup-note').innerText + ' ' + deck.querySelector('dl').innerText;
      });
    }
    if (tipo === 'sistema' && context?.pickup) return pickupDemo(context);

    // O exemplo acompanha as tarefas escolhidas. Cada versão do projeto
    // guarda sua própria conversa e só usa textos e valores fictícios.
    function integrationDemo({tasks, first, progress}) {
      const ids = Object.keys(tasks);
      const timed = ids.some(id => tasks[id] !== 'first') || ativos.length !== first.length;
      const firstReady = first.length && ids.some(id => tasks[id] === 'first');
      const version = (id, name) =>
        `<button type="button" data-delivery="${id}" aria-pressed="${id === progress.version}">${name}</button>`;
      // Pedir o CEP é uma fala fictícia. A prévia não coleta o endereço.
      function teamView({name, price, known, records, pickup, replied}) {
        const pending = known ? 'Estoque e prazo para sexta-feira.' : 'Preço, estoque e prazo para sexta-feira.';
        const intro = known ? 'As 12 bolsas ficam em ' + price + '.' : 'Vou conferir o preço das 12 bolsas.';
        const question = pickup ? 'Você pode retirar na loja? Vou conferir se as bolsas ficam prontas até sexta.' :
          'Qual é o CEP? Vou conferir se conseguimos entregar até sexta.';
        const option = (id, label, selected) =>
          `<button type="button" data-route="${id}" aria-pressed="${selected}">${label}</button>`;
        return `${transferSummary('Lia · ' + name, '12 bolsas lilás até sexta-feira', records, pending)}
        ${replied ? '' : `<div class="pv-routes" role="group" aria-label="Como a equipe vai responder?">
            ${option('delivery', 'Pedir CEP', !pickup)}${option('pickup', 'Sugerir retirada', pickup)}
          </div>`}
        ${teamReply('Oi, Lia! ' + intro + ' ' + question, replied)}
        ${replied ? `<p class="pv-waiting">${icon('time')}${pickup ? 'Aguardando Lia confirmar se pode retirar na loja.' : 'Aguardando o CEP de Lia.'}</p>` : ''}`;
      }
      const lia = (channel, message) =>
        `<div class="pv-message"><div class="pv-initial" aria-hidden="true">L</div>
          <div><b>Lia · ${channel}</b><p>${message}</p></div></div>`;

      // A primeira pergunta e a proposta são escolhas distintas. Mesmo depois
      // de pedir o CEP, a equipe pode resolver o prazo com uma retirada.
      function negotiation({stage, pickup, offer, refused}, known) {
        const reply = pickup ? 'Posso buscar na sexta às 15h. Vocês conseguem separar as 12 até lá?' :
          'Mandei o CEP. Chega até sexta? Se precisar, posso buscar na loja às 15h.';
        const request = pickup ? 'Lia quer retirar na sexta às 15h.' : 'Lia informou o CEP e aceita retirar na loja.';
        if (stage === 'customer') return {
          view:lia('Resposta à equipe', reply) +
            `<p class="pv-waiting">${icon('time')}A equipe precisa conferir ${known ? 'o estoque e o prazo' : 'o preço, o estoque e o prazo'}.</p>`,
          log:request, status:'Em negociação',
          buttons:action(known ? 'Conferir estoque e prazo' : 'Conferir preço, estoque e prazo', 'box', 'check') + reset,
        };

        const collect = offer === 'pickup';
        const proposal = collect ? 'Lia, as 12 bolsas ficam em ' + total + '. Pode retirar na sexta às 15h. Combinado?' :
          'Lia, as 12 bolsas ficam em ' + total + '. Só conseguimos entregar na segunda. Ainda funciona para você?';
        const refusal = 'Na segunda já é tarde. Preciso das bolsas para um evento na sexta à noite. Ainda dá para buscar na loja?';
        const quote = (label, detail, tone = '') =>
          `<div class="pv-quote ${tone}">
            <div class="pv-quote-item">${bagArt()}<div><b>${label}</b>12 bolsas lilás</div>${total}</div>
            <p>${icon(tone === 'pv-late' ? 'time' : 'ok')}${detail}</p>
          </div>`;
        if (stage === 'checked') {
          const option = (id, label, date, disabled = false) =>
            `<button type="button" data-offer="${id}" aria-pressed="${offer === id}" ${disabled ? 'disabled' : ''}>
              ${label}<span>${date}</span></button>`;
          const choices = pickup ? '' : `<div class="pv-routes pv-offers" role="group" aria-label="Qual prazo oferecer à Lia?">
              ${option('pickup', 'Retirada', 'Sexta às 15h')}
              ${option('delivery', 'Entrega', refused ? 'Prazo recusado' : 'Segunda', refused)}
            </div>`;
          return {
            view:quote(known ? 'Estoque conferido' : 'Preço e estoque conferidos',
              pickup ? 'As 12 ficam prontas na sexta a partir das 14h.' :
                'Retirada na sexta a partir das 14h. Entrega só na segunda.') +
              choices + teamReply(proposal, false),
            log:refused ? 'Lia recusou a entrega e pediu para retirar na loja.' : request,
            status:refused ? 'Proposta em revisão' : 'Em negociação',
            buttons:action('Simular envio da proposta', 'chat', 'offer') + reset,
          };
        }
        if (stage === 'offered') return {
          view:teamReply(proposal, true) + `<p class="pv-waiting">${icon('time')}Aguardando a decisão de Lia.</p>`,
          log:collect ? 'A equipe propôs a retirada na sexta às 15h.' : 'A equipe propôs a entrega na segunda.',
          status:'Proposta enviada',
          buttons:action('Ver decisão da Lia', 'chat', 'decision') + reset,
        };
        if (stage === 'lost') return {
          view:lia('Resposta à proposta', refusal) + quote('Prazo recusado', 'A retirada na sexta ainda é possível.', 'pv-late'),
          log:'Lia recusou a entrega na segunda.', status:'Prazo recusado',
          buttons:action('Oferecer retirada', 'back', 'retry') + reset,
        };
        return {
          view:lia('Resposta à proposta', 'Fechado! Vou buscar as 12 bolsas na sexta às 15h. Obrigada!') +
            quote('Compra confirmada', 'Retirada na loja · Sexta às 15h', 'pv-won'),
          log:refused ? 'Lia trocou a entrega por retirada e confirmou a compra.' : 'Lia aceitou a retirada na sexta às 15h.',
          status:'Venda ganha',
          buttons:action('Ver estoque e caixa', 'box', 'store') + reset,
        };
      }

      function draw() {
        const key = progress.version;
        const full = key === 'all';
        const hasTask = id => Object.hasOwn(tasks, id) && (full || tasks[id] === 'first');
        const approval = full ? on('aprovacao') : first.includes('aprovacao');
        const human = full ? on('humano') : first.includes('humano');
        const {stage, pickup} = progress[key];
        const known = hasTask('catalog');
        const inStore = Object.hasOwn(pickupSteps, stage);
        const deal = inStore ? fulfillment(stage) : ['customer','checked','offered','lost','won'].includes(stage) ?
          negotiation(progress[key], known) : null;
        const handoff = stage === 'handoff' || stage === 'replied';
        const read = stage !== 'start';
        const complete = stage === 'done';
        const recorded = complete || stage === 'replied' || !!deal;
        const available = full || firstReady;
        const pending = ids.filter(id => tasks[id] !== 'first');
        const unsure = ids.some(id => !tasks[id]);
        const name = hasTask('chat') ? 'Chat do site' : hasTask('capture') ? 'Formulário do site' : 'Mensagem recebida';
        const question = hasTask('history') ? 'Pode refazer a cotação para 12 bolsas lilás? Preciso delas até sexta.' :
          'Quanto ficam 12 bolsas lilás? Preciso delas até sexta.';
        const price = known || (deal && stage !== 'customer') ? total : '';
        const answer = known ? 'As 12 bolsas ficam em ' + price + '. Vou verificar a disponibilidade para sexta.' :
          'Vou consultar o preço das 12 bolsas e conferir o prazo para sexta.';
        const records = [
          hasTask('capture') && card('form','Formulário recebido','Lia pediu uma cotação para a loja.'),
          hasTask('history') && card('time','Histórico no CRM','Cotação anterior · 8 bolsas lilás'),
          known && card('bag','Catálogo do site',handoff ? '12 × R$ 90 = ' + price : 'Bolsa lilás · R$ 90 por unidade'),
        ].filter(Boolean);
        const log = deal ? deal.log : !handoff ? 'Pedido de cotação anexado ao histórico.' :
          pickup ? 'A equipe sugeriu a retirada na loja.' : 'A equipe pediu o CEP para calcular o prazo.';
        const leadLabel = deal ? 'Oportunidade #042' : stage === 'replied' ? 'Oportunidade criada · #042' : 'Oportunidade criada';
        const leadStatus = deal ? '<span class="pv-deal-status">' + deal.status + '</span>' : ' · Em negociação';
        const writes = [
          hasTask('log') && card('chat',recorded ? 'Conversa registrada' : 'Registrar conversa',
            recorded ? 'CRM · ' + log : 'Aguardando a resposta.', recorded ? 'pv-finished' : ''),
          hasTask('lead') && card('users',recorded ? leadLabel : 'Criar oportunidade',
            recorded ? 'CRM · 12 bolsas' + (price ? ' · ' + price : '') + leadStatus :
              'Aguardando a resposta.', recorded ? 'pv-finished' : ''),
        ].filter(Boolean);
        const hasReads = records.length > 0;
        const label = !read ? hasReads ? 'Consultar e preparar resposta' : 'Preparar resposta' :
          approval ? 'Aprovar resposta' : 'Simular resposta';
        const versionNote = inStore ? 'Simulação da loja · Estoque e caixa fictícios' :
          human && stage === 'review' ? 'Para negociar o prazo com Lia, escolha “Chamar equipe”.' :
          full ? unsure ? 'Inclui tarefas com etapa a definir.' : 'Inclui também o que ficou para depois.' :
          !available ? 'Ainda não há tarefas de IA para a primeira entrega. Veja o projeto completo.' :
          on('humano') && !human ? 'A equipe pode assumir a conversa no projeto completo.' :
          pending.length === 2 && pending.includes('log') && pending.includes('lead') ?
            'No projeto completo, a Jade também registra a conversa e cria uma oportunidade no CRM.' :
          pending.length === 1 ? 'Mais 1 tarefa no projeto completo.' : pending.length ? 'Mais ' + pending.length + ' tarefas no projeto completo.' : 'Só as funções da primeira entrega.';
        const finalLabel = hasTask('chat') ? 'Resposta no chat' : 'Resposta simulada';
        const conversation = deal ? deal.view : handoff ? teamView({name, price, known, records, pickup, replied:recorded}) :
          `${lia(name, question)}
          ${read && hasReads ? '<div class="pv-sources">' + records.join('') + '</div>' : ''}
          ${read ? `<div class="pv-proposal"><b>${icon('jade')}${complete ? finalLabel : approval ? 'Revisão da equipe' : 'Sugestão da Jade'}</b><p>${answer}</p></div>` : ''}`;
        let buttons;
        if (deal) buttons = deal.buttons;
        else if (stage === 'replied') buttons = action('Ver resposta da Lia', 'chat', 'customer') + reset;
        else if (complete) buttons = action('Simular novamente', 'reset', 'restart');
        else if (handoff) buttons = teamActions();
        else buttons = action(label, read ? 'ok' : 'jade', 'continue') +
          (read && human ? callTeam() : '') + (read ? reset : '');
        deck.dataset.stage = stage;
        deck.dataset.version = key;
        shell('tools-demo', `
          ${timed ? `<div class="pv-versions" role="group" aria-label="Comparar entregas">
            ${version('first', 'Primeira entrega')}${version('all', 'Projeto completo')}
          </div><p class="pv-version-note">${versionNote}</p>` : ''}
          ${available ? `${conversation}
          ${writes.length && stage !== 'handoff' ? '<div class="pv-writes">' + writes.join('') + '</div>' : ''}
          ${complete ? completed : stage === 'collected' ? pickupEnd : ''}
          <div class="pv-actions">${buttons}</div>` : ''}`);
      }
      draw();
      deck.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button || button.disabled || button.getAttribute('aria-pressed') === 'true') return;
        const {delivery, pv, route, offer} = button.dataset;
        const state = progress[progress.version];
        if (delivery) progress.version = delivery;
        else if (route) state.pickup = route === 'pickup';
        else if (offer) state.offer = offer;
        else if (pv === 'restart') {
          state.stage = 'start';
          state.pickup = false;
          state.offer = 'pickup';
          state.refused = false;
        } else if (pv === 'continue') state.stage = state.stage === 'start' ? 'review' : 'done';
        else if (pv === 'handoff') state.stage = 'handoff';
        else if (pv === 'back') state.stage = 'review';
        else if (pv === 'reply') state.stage = 'replied';
        else if (pv === 'customer') state.stage = 'customer';
        else if (pv === 'check') state.stage = 'checked';
        else if (pv === 'offer') state.stage = 'offered';
        else if (pv === 'decision') state.stage = state.offer === 'pickup' ? 'won' : 'lost';
        else if (pv === 'store' && state.stage === 'won') state.stage = 'store';
        else if (pickupSteps[state.stage]?.actions[pv]) state.stage = pickupSteps[state.stage].actions[pv][0];
        else if (pv === 'retry') {
          state.refused = true;
          state.offer = 'pickup';
          state.stage = 'checked';
        } else return;
        draw();
        const selector = delivery ? '[data-delivery][aria-pressed=true]' :
          offer || (pv === 'check' && !state.pickup) ? '[data-offer][aria-pressed=true]' :
          route || pv === 'handoff' ? '[data-route][aria-pressed=true]' :
          pv === 'back' ? '[data-pv=handoff]' : '.pv-actions button';
        focusAction(selector, !!pickupSteps[state.stage] || pv === 'handoff' || !!offer || ['customer','check','offer','decision','retry'].includes(pv));
        const readable = route || offer ? '.pv-proposal' : '.pv-version-note,.pv-pickup-note,.pv-counter dl,.pv-message,.pv-quote,.pv-sources,.pv-handoff,.pv-proposal,.pv-waiting,.pv-writes,.pv-outcome';
        status.textContent = [...deck.querySelectorAll(readable)].map(el => el.innerText).join('. ') || 'Simulação reiniciada.';
      });
    }
    if (tipo === 'tools') return integrationDemo(context);

    function jade() {
      const agenda = on('agenda');
      const base = on('respostas');
      const review = on('aprovacao');
      const human = on('humano');
      const classify = on('triagem');
      const ask = agenda ? 'Tem horário amanhã depois das 17h?' : 'Vocês atendem aos sábados depois das 14h?';
      const known = [
        base && (agenda ? 'A loja abre de segunda a sábado.' : 'Abrimos aos sábados. Vou confirmar o horário de fechamento.'),
        agenda && 'Amanhã só vejo vagas às 10h e às 15h. Algum desses horários serve?',
      ].filter(Boolean);
      const message = known.join(' ') || 'Vou conferir essa informação para você.';
      const answer = review || known.length > 0;
      const direct = human && !answer;
      const pending = agenda ? 'Possibilidade de encaixe depois das 17h.' : 'Horário de fechamento aos sábados.';
      const reply = agenda ? 'Vou verificar se há um encaixe. Se não houver, qual outro dia seria bom para você?' :
        'Vou confirmar o horário deste sábado. A que horas você gostaria de vir?';
      let stage = 'start';
      function draw() {
        const replied = stage === 'replied';
        const transfer = replied || stage === 'handoff';
        const complete = replied || stage === 'done';
        const answerName = review ? (complete ? 'Resposta aprovada' : 'Aguardando aprovação') :
          complete ? 'Resposta da Jade' : 'Sugestão da Jade';
        const label = review ? 'Aprovar resposta' : answer ? 'Testar resposta' : 'Testar triagem';
        const topic = classify ? 'Triagem · ' + (agenda ? 'Agendamento' : 'Funcionamento') : 'Mensagem recebida';
        const sources = [
          base && card('time', 'Regra da loja', 'Aberta de segunda a sábado.'),
          agenda && card('calendar', 'Agenda de amanhã', 'Horários disponíveis · 10h e 15h'),
        ].filter(Boolean);
        const chat = `<div class="pv-name">${icon('jade')} Jade <span>Atendimento</span></div>
          <div class="pv-chat">
            <div>${ask}</div>
            ${classify ? '<p class="pv-intent' + mark('triagem') + '">' +
              (!answer && !human && !complete ? 'Aguardando classificação' : topic) + '</p>' : ''}
            ${answer ? `<div class="pv-bubble${mark('respostas') + mark('agenda') + mark('aprovacao')}">
              <b>${answerName}</b>${message}
            </div>` : ''}
          </div>`;
        let buttons;
        if (complete) buttons = action('Reiniciar teste', 'reset', 'restart');
        else if (transfer) buttons = teamActions();
        else if (direct) buttons = callTeam();
        else buttons = action(label, 'play', 'run') + (human ? callTeam() : '');
        deck.dataset.stage = stage;
        shell('jade', `
          ${transfer ? transferSummary(topic, ask, sources, pending) + teamReply(reply, replied) : chat}
          ${complete && (answer || replied) ? completed : ''}
          <div class="pv-actions">${buttons}</div>`);
      }
      draw();
      deck.addEventListener('click', event => {
        const button = event.target.closest('[data-pv]');
        if (!button) return;
        const key = button.dataset.pv;
        stage = key === 'run' ? 'done' : key === 'handoff' ? 'handoff' : key === 'reply' ? 'replied' : 'start';
        destaque = null;
        draw();
        focusAction(key === 'back' ? '[data-pv=handoff]' : '.pv-actions button', key === 'handoff');
        status.textContent = [...deck.querySelectorAll('.pv-chat,.pv-handoff,.pv-proposal,.pv-outcome')]
          .map(el => el.innerText).join('. ');
      });
    }
    if (tipo === 'ia') return jade();

    // Cada combinação tem uma única unidade e um aviso opcional nesta simulação.
    function storefront({assistant, inventory, catalog, automated}) {
      const jade = assistant !== 'none';
      const review = assistant === 'review';
      const canNotify = jade || automated;
      deck.dataset.assistant = assistant;
      deck.dataset.catalog = catalog;
      deck.dataset.automated = automated;

      const colors = {
        violeta:{label:'Violeta', image:picture(0)},
        azul:{label:'Azul', image:'/assets/img/projeto-anel-azul.webp'},
      };
      const sizes = ['16','18'];
      function item(size = inventory.size, color = inventory.color) {
        const id = color + '-' + size;
        return inventory.items[id] ??= {};
      }

      // Consulte o saldo no ato de mostrar e de abrir a sugestão.
      function alternative() {
        if (!jade || !item().held) return;
        return Object.keys(colors).find(color => color !== inventory.color && !item(inventory.size, color).held);
      }

      function offer(color) {
        return `<button type="button" data-pv="alternative">
          <img src="${colors[color].image}" width="52" height="40" alt="">
          Ver o ${color}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
        </button>`;
      }

      function backToOriginal() {
        const {origin, size} = inventory;
        if (!origin || !jade) return '';
        const {color, hadNotice} = origin;
        const waiting = item(size, color).notice === 'waiting';
        let notice = waiting ? `<span>${icon('bell')} Aviso do ${color} mantido</span>` : '';
        if (hadNotice && item().held) {
          notice = `<button type="button" data-pv="original-notice" role="switch" aria-checked="${waiting}">
            <img src="${colors[color].image}" alt="" width="50" height="42">
            <span>Aviso do ${color} · Aro&nbsp;${size}<small aria-hidden="true">${waiting ? 'Ativo' : 'Desativado'}</small></span>
            <i aria-hidden="true"></i>
          </button>`;
        }
        return `<div class="pv-compare">
          <button type="button" data-pv="return">${icon('reset')} Voltar ao ${color}</button>
          ${notice}
        </div>`;
      }

      function options() {
        const stones = Object.entries(colors).map(([color, {label}]) =>
          `<button type="button" data-color="${color}" aria-pressed="${color === inventory.color}">${label}</button>`);
        const rings = sizes.map(size => {
          const held = item(size).held;
          return `<button type="button" data-size="${size}" class="${held ? 'pv-held' : ''}" aria-pressed="${size === inventory.size}">
            Aro ${size}<span>${held ? 'Reservado' : 'Livre'}</span>
          </button>`;
        });
        return `<div class="pv-variants">
          <div role="group" aria-label="Cor da pedra">${stones.join('')}</div>
          <div role="group" aria-label="Aro do anel na cor ${inventory.color}">${rings.join('')}</div>
        </div>`;
      }

      function notifyControl(waiting) {
        const color = inventory.origin ? inventory.color : '';
        const label = color ? 'Aviso do ' + color + ' ativo' : 'Aviso solicitado';
        const request = color ? 'Me avise quando o ' + color + ' voltar' : 'Me avise quando voltar';
        return `<div class="pv-notify">
          ${waiting ? '<span>' + icon('ok') + label + '</span>' : ''}
          <button type="button" data-pv="${waiting ? 'unnotify' : 'notify'}">
            ${waiting ? 'Desistir do aviso' + (color ? ' do ' + color : '') : icon('bell') + request}
          </button>
        </div>`;
      }

      function restockMessage(approved, description) {
        return `<div class="pv-restock" data-approved="${approved}">
          <strong>${icon('bell')} Aviso de reposição</strong>
          <span>${jade ? 'Jade' : 'Automação'} · ${approved ? 'Aprovado na simulação' : 'Rascunho para revisão'}</span>
          <p>O anel ${description} está disponível de novo. Quer que eu separe para você?</p>
          <button type="button" data-pv="approve-notice" aria-disabled="${approved}">
            ${icon('ok')}${approved ? 'Aviso aprovado' : 'Aprovar aviso'}
          </button>
          <small>Simulação sem envio de mensagens</small>
        </div>`;
      }

      function render(key) {
        const {color, size} = inventory;
        const {held = false, blocked, approved = false, notice, changed} = item();
        const description = color + ' no aro ' + size;
        const selection = colors[color].label + ' · Aro ' + size;
        const waiting = notice === 'waiting';
        const draft = notice === 'draft' || notice === 'approved';
        const other = alternative();
        let answer = `Temos um anel ${description} disponível. Quer que eu separe para você?`;
        if (held) {
          answer = `O anel ${description} está reservado. ` + (other ?
            `Tenho o ${other} no mesmo tamanho. Quer ver?` :
            'Não há outra cor nesse aro. Posso avisar quando ele voltar.');
        }
        const state = !review ? 'Resposta automática' : approved ? 'Aprovada' :
          changed ? 'Estoque mudou · Revisar' : 'Em revisão';
        let note = jade ? 'Reserve a última peça e veja a resposta da Jade mudar.' :
          automated ? 'Reserve a última peça para testar o aviso de reposição.' :
          'Reserve a última peça no sistema e veja o que muda no site.';
        const showBlock = blocked && key !== 'notify' && key !== 'unnotify';
        if (showBlock) note = waiting ? 'Segunda reserva bloqueada. O aviso continua pendente.' :
          'Segunda reserva bloqueada. Esta peça já está reservada.';
        else if (waiting) note = 'Cancele a reserva da loja para liberar o anel e ver o aviso.';
        else if (held && other) note = 'Veja o que acontece se outra pessoa tentar reservar esta peça.';
        else if (held) note = canNotify ? 'Peça um aviso e depois cancele a reserva da loja.' :
          'Essa opção está reservada. Cancele a reserva para liberar a peça.';
        else if (draft) note = 'A peça voltou ao estoque. Uma pessoa pediu o aviso.';
        else if (key === 'release') note = canNotify ? 'Peça disponível de novo. Ninguém pediu um aviso.' :
          'Reserva cancelada. A peça já está disponível de novo no site.';
        deck.dataset.stage = held ? 'reserved' : 'available';
        shell('stock', `
          <div class="pv-cover">
            <img src="${colors[color].image}" width="680" height="${color === 'azul' ? 592 : 593}" alt="Anel com pedra ${color} em forma de coração">
            <div><span>${catalog ? 'Catálogo do site' : 'Produto da loja'}</span><em>Anel<br>Coração</em>
              <strong>${held ? 'Indisponível' : 'Última unidade'}</strong>
            </div>
          </div>
          ${options()}
          ${backToOriginal()}
          ${held && canNotify ? notifyControl(waiting) : ''}
          ${draft ? restockMessage(notice === 'approved', description) : jade ? `<div class="pv-stock-jade" data-approved="${approved}">
            <q>Ainda tem esse anel?</q>
            <strong>${icon('jade')} Jade <span>${state}</span></strong>
            <p>${answer}</p>
            ${other || review ? `<div class="pv-reply-actions">
              ${other ? offer(other) : ''}
              ${review ? `<button type="button" data-pv="approve" aria-disabled="${approved}">
                ${icon('ok')}${approved ? 'Resposta aprovada' : 'Aprovar resposta'}
              </button>` : ''}
            </div>` : ''}
          </div>` : ''}
          <div class="pv-stock-head">${icon('box')} Estoque da loja <span>${selection}</span></div>
          <dl>
            <div><dt>Na loja</dt><dd>1</dd></div>
            <div><dt>Reservada</dt><dd>${Number(held)}</dd></div>
            <div><dt>Disponível</dt><dd>${Number(!held)}</dd></div>
          </dl>
          <p class="pv-stock-note"${showBlock ? ' data-blocked' : ''}>${note}</p>
          <div class="pv-stock-actions">
            ${held ? action('Cancelar reserva', 'reset', 'release') : action('Reservar a última peça', 'box', 'reserve')}
            ${held ? '<button type="button" data-pv="retry"' + (blocked ? ' aria-disabled="true"' : '') + '>' +
              (blocked ? 'Reserva bloqueada' : 'Tentar outra reserva') + '</button>' : ''}
          </div>`);
        if (!key) return;
        const compare = key === 'alternative' || key === 'return';
        if (compare || key === 'color' || key === 'size') {
          const axis = compare ? 'color' : key;
          const choice = deck.querySelector('[data-' + axis + '][aria-pressed=true]');
          choice.focus({preventScroll:true});
          if (compare) {
            // Mantenha a foto e os controles juntos, sem deslocar a página
            // se a comparação já estiver visível.
            const cover = deck.querySelector('.pv-cover');
            if (cover.getBoundingClientRect().top < 0 || choice.getBoundingClientRect().bottom > innerHeight) {
              deck.closest('.window').scrollIntoView({block:'start'});
            }
          } else choice.scrollIntoView({block:'nearest'});
          const availability = held ? 'Reservado.' : 'Última unidade disponível.';
          const message = waiting ? 'Aviso solicitado.' : draft ?
            (notice === 'approved' ? 'Aviso aprovado.' : 'Aviso para revisão.') : '';
          const originalNotice = deck.querySelector('.pv-compare > span')?.textContent || '';
          status.textContent = [selection + '.', availability, message, originalNotice, other ? answer : ''].filter(Boolean).join(' ');
          return;
        }
        deck.classList.toggle('pv-just-held', key === 'reserve');
        const manage = key === 'reserve' && deck.querySelector('[data-pv=original-notice]');
        const next = {
          reserve:canNotify ? 'notify' : 'release', release:draft ? 'approve-notice' : 'reserve',
          notify:'unnotify', unnotify:'notify',
        };
        const button = manage || deck.querySelector('[data-pv="' + (next[key] || key) + '"]');
        button.focus({preventScroll:true});
        const focusArea = manage ? deck.querySelector('.pv-compare') : draft ? deck.querySelector('.pv-restock') :
          key === 'reserve' && canNotify ? deck.querySelector('.pv-notify') : button;
        focusArea.scrollIntoView({block:'nearest'});
        const feedback = {
          reserve:manage ? 'Reserva feita. Confira se ainda quer o aviso do ' + inventory.origin.color + '.' : '',
          approve:'Resposta aprovada na simulação.',
          notify:'Aviso solicitado. Cancele a reserva da loja para simular a volta da peça.',
          unnotify:'Pedido de aviso cancelado. A peça continua reservada.',
          'approve-notice':'Aviso aprovado na simulação. Nenhuma mensagem foi enviada.',
        };
        const update = draft ? note + ' ' + deck.querySelector('.pv-restock p').textContent + ' Rascunho para revisão.' :
          (held ? 'Indisponível. ' : 'Última unidade. ') + note + (jade ? ' Jade. ' + state + '. ' + answer : '');
        status.textContent = selection + '. ' + (feedback[key] || update);
      }
      render();
      deck.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button || button.getAttribute('aria-disabled') === 'true') return;
        const {color, size, pv:key} = button.dataset;
        if (key === 'alternative') {
          const other = alternative();
          if (!other) return;
          // A comparação guarda se o pedido já existia. O estado atual fica na peça original.
          inventory.origin = {color:inventory.color, hadNotice:item().notice === 'waiting'};
          inventory.color = other;
          return render(key);
        }
        if (key === 'original-notice') {
          const {origin, size} = inventory;
          if (!jade || !origin?.hadNotice || !item().held) return;
          const original = item(size, origin.color);
          if (!original.held) return;
          const enabled = original.notice !== 'waiting';
          original.notice = enabled ? 'waiting' : null;
          // O controle mantém o foco e a posição. Só o aviso original muda.
          button.setAttribute('aria-checked', String(enabled));
          button.querySelector('small').textContent = enabled ? 'Ativo' : 'Desativado';
          status.textContent = `Aviso do ${origin.color} no aro ${size} ${enabled ? 'reativado' : 'desativado'}. A reserva do ${inventory.color} continua valendo.`;
          return;
        }
        if (key === 'return' && inventory.origin) {
          inventory.color = inventory.origin.color;
          delete inventory.origin;
          return render(key);
        }
        if (color || size) {
          if (button.getAttribute('aria-pressed') === 'true') return;
          delete inventory.origin;
          if (color && Object.hasOwn(colors, color)) inventory.color = color;
          if (sizes.includes(size)) inventory.size = size;
          return render(color ? 'color' : 'size');
        }
        const current = item();
        if (key === 'reserve' || key === 'release') {
          current.held = key === 'reserve';
          current.blocked = false;
          // Uma resposta sobre uma peça reservada também depende da outra
          // cor no mesmo aro. A mudança não invalida avisos de reposição.
          for (const color of Object.keys(colors)) {
            const related = item(inventory.size, color);
            if (related === current || related.held) {
              related.approved = false;
              related.changed = true;
            }
          }
          // Uma nova reserva invalida o aviso, mesmo depois da aprovação.
          current.notice = key === 'release' && current.notice === 'waiting' ? 'draft' : null;
        }
        if (key === 'retry') current.blocked = true;
        if (key === 'approve') current.approved = true;
        if (key === 'notify') current.notice = 'waiting';
        if (key === 'unnotify') current.notice = null;
        if (key === 'approve-notice') current.notice = 'approved';
        render(key);
      });
    }
    if (tipo === 'stock') return storefront(context);

    // Site e Jade leem a mesma reserva fictícia. Só confirmar muda o horário.
    function sharedCalendar() {
      const hours = ['09:00', '11:30', '15:00'];
      const original = hours[0];
      let booked = original;
      let proposed = '';

      function render(focus) {
        const moved = booked !== original;
        const stage = proposed ? 'pending' : moved ? 'moved' : 'original';
        const reply = proposed ? `Posso mudar para as ${proposed}? Sua reserva das ${booked} continua valendo até você confirmar.` :
          moved ? `Pronto! Remarquei para as ${booked}. O horário das ${original} está livre de novo no site.` :
          `Sua reserva é às ${booked}. Para remarcar, escolha um horário livre no site.`;
        const slots = hours.map(time => {
          const held = time === booked;
          const pending = time === proposed;
          const state = held ? 'Reservado' : pending ? 'Proposta' : 'Livre';
          const label = `<strong>${time}</strong><span>${state}</span>`;
          if (held || moved) return `<div class="pv-slot${held ? ' pv-held' : ''}" data-time="${time}">${label}</div>`;
          return `<button type="button" class="pv-slot" data-pv="slot" data-time="${time}" aria-pressed="${pending}">${label}</button>`;
        });
        deck.dataset.stage = stage;
        deck.dataset.current = booked;
        deck.dataset.proposed = proposed;
        shell('calendar', `
          <div class="pv-day">
            <div class="pv-date" aria-hidden="true">MAI<strong>12</strong></div>
            <div><b>Agenda do site</b><p>Terça, 12 de maio</p></div>
            ${icon('calendar')}
          </div>
          <div class="pv-slots" role="group" aria-label="Horários no site">${slots.join('')}</div>
          <div class="pv-bridge" aria-hidden="true"><i></i>${icon('time')}<i></i></div>
          <div class="pv-answer">
            <b>${icon('jade')} Jade <span>${proposed ? 'A confirmar' : moved ? 'Troca confirmada' : 'Remarcação'}</span></b>
            <p>${reply}</p>
          </div>
          ${proposed ? `<div class="pv-confirm">
            ${action('Confirmar troca', 'ok', 'confirm')}
            <button type="button" data-pv="cancel">Manter ${booked}</button>
          </div>` : moved ? action('Reiniciar teste', 'reset', 'reset') : ''}
        `);
        if (focus) {
          const target = deck.querySelector(focus);
          target.focus({preventScroll:true});
          target.scrollIntoView({block:'nearest'});
          status.textContent = reply;
        }
      }
      render();
      deck.addEventListener('click', event => {
        const button = event.target.closest('button[data-pv]');
        if (!button) return;
        switch (button.dataset.pv) {
          case 'slot':
            proposed = button.dataset.time;
            render('[data-pv="confirm"]');
            break;
          case 'confirm':
            if (!proposed) return;
            booked = proposed;
            proposed = '';
            render('[data-pv="reset"]');
            break;
          case 'cancel': {
            const previous = proposed;
            proposed = '';
            render('[data-time="' + previous + '"]');
            break;
          }
          case 'reset':
            booked = original;
            render('[data-pv="slot"]');
            break;
        }
      });
    }
    if (tipo === 'calendar') return sharedCalendar();

    // A aprovação e a reserva são compartilhadas. A devolução afeta só a forma
    // de pagamento em teste. Guardar a etapa permite desfazer inclusive um atraso.
    function previewSale(state) {
      const linked = tipo === 'linked';
      const cash = on('caixa');
      // Só a confirmação altera os saldos. A escolha em revisão fica na tela atual.
      let destination = null;
      const stages = {
        ask: ['Sugestão da Jade', 'Temos, sim! Custa R$ 90. Quer que eu separe uma?', 'Aprovar resposta', 'ok'],
        approved: ['Resposta aprovada', 'Agora a equipe pode reservar a bolsa no sistema.', 'Reservar uma bolsa', 'box'],
        reserved: ['Bolsa reservada', cash ? 'Compare os pagamentos com a mesma reserva. O caixa ainda não mudou.' :
          'Uma unidade ficou reservada. Ainda há 17 bolsas para venda.'],
        partial: ['1ª parcela recebida', 'Entraram R$ 45 hoje. A segunda parcela vence em 30 dias.'],
        late: ['2ª parcela em atraso', 'O vencimento passou. Os R$ 45 em aberto ainda não entraram no caixa.'],
        paid: ['Pagamento recebido', 'A venda de R$ 90 está quitada.'],
      };

      function receipt(split, received, returned, held) {
        const early = received === 45;
        const line = (label, value) => `<div><span>${label}</span><strong>${value}</strong></div>`;
        const parts = early ? line('2ª parcela · R$ 45', returned ? 'Cancelada' : 'Será cancelada') : '';
        const arrow = '<span aria-hidden="true"> → </span><span class="cm-sr"> para </span>';
        const stock = held ? line('Em conferência', '1 un. · 17 à venda') : line('Disponíveis', '17' + arrow + '18 un.');
        const choice = on('estoque') && !returned ? `
          <div class="pv-destination" role="group" aria-label="Destino da peça devolvida">
            <button type="button" data-dest="released" aria-pressed="${!held}">Voltar à venda</button>
            <button type="button" data-dest="held" aria-pressed="${held}">Conferir depois</button>
          </div>` : '';
        return `<section class="pv-refund" aria-label="${returned ? 'Comprovante da simulação' : 'Revisão da devolução'}">
          <div class="pv-refund-title">${icon(returned ? 'ok' : 'refund')}${returned ? 'Devolução concluída' : 'Conferir devolução'}</div>
          <div class="pv-refund-value"><span>${returned ? 'Valor estornado' : 'Valor a estornar'}
            <small>${early ? 'Só a 1ª parcela' : split ? 'As duas parcelas' : 'Pagamento à vista'}</small></span><b>R$ ${received}</b></div>
          ${parts}
          ${line('Saldo do caixa', 'R$ ' + (250 + received) + arrow + 'R$ 250')}
          ${on('estoque') ? stock : ''}
          ${choice}
        </section>`;
      }

      function controls(stage, split, reserved, held) {
        if (stage === 'review') return `<div class="pv-actions">
          ${action('Voltar', 'back', 'back', 'pv-secondary')}
          ${action('Confirmar devolução', 'ok', 'confirm')}
        </div>`;
        const reset = action('Reiniciar teste', 'reset', 'reset');
        const restart = '<button type="button" data-pv="reset" aria-label="Reiniciar teste" title="Reiniciar teste">' + icon('reset') + '</button>';
        if (stage === 'returned') return `<div class="pv-actions">
            ${held ? action('Liberar para venda', 'box', 'release') + restart : reset}
          </div>
          <button type="button" class="pv-link" data-pv="undo">${icon('back')}Desfazer devolução</button>`;
        if (reserved && !cash) return `<div class="pv-actions">${reset}</div>`;
        const charge = split ? (stage === 'reserved' || !reserved ? 'Receber 1ª parcela de R$ 45' : 'Receber os R$ 45 restantes') :
          linked || reserved ? 'Receber R$ 90' : 'Simular venda de R$ 90';
        const advance = linked && !reserved ? action(stages[stage][2], stages[stage][3], 'advance') : action(charge, 'cash', 'advance');
        const paid = stage === 'paid';
        const open = stage === 'partial' || stage === 'late';
        return `<div class="pv-actions">
            ${paid ? action('Devolver compra', 'refund', 'return') : advance}
            ${stage !== 'ask' ? restart : ''}
          </div>
          ${open ? `<div class="pv-options">
            ${stage === 'partial' ? '<button type="button" class="pv-link" data-pv="late">' + icon('time') + 'Simular atraso</button>' : ''}
            <button type="button" class="pv-link" data-pv="return">${icon('refund')}Devolver compra</button>
          </div>` : ''}`;
      }

      function renderSale() {
        const split = state.payment === 'split';
        const reserved = state.stage === 'reserved';
        const phase = reserved ? state[state.payment] : state.stage;
        const returned = state.returned[state.payment];
        const held = on('estoque') && (destination || returned) === 'held';
        const stage = destination ? 'review' : returned ? 'returned' : phase;
        const received = phase === 'paid' ? 90 : phase === 'partial' || phase === 'late' ? 45 : 0;
        const amount = returned ? 0 : received;
        const open = amount === 45;
        const [title, description] = stages[phase];
        const payment = cash ? `
          <div class="pv-payment" role="group" aria-label="Comparar formas de pagamento">
            <button type="button" data-payment="full" aria-pressed="${!split}">À vista<small>R$ 90 agora</small></button>
            <button type="button" data-payment="split" aria-pressed="${split}">Em 2 vezes<small>2 × R$ 45</small></button>
          </div>` : '';
        const actions = controls(stage, split, reserved, held);
        const balance = split && cash ? `<div><dt>${icon('time')}A receber</dt><dd>R$ ${open ? 45 : 0}</dd></div>` : '';
        const refund = destination || returned;
        const update = refund ? receipt(split, received, returned, held) : `
          <div class="pv-update"><b>${icon(stage === 'ask' ? 'jade' : stage === 'late' ? 'time' : 'ok')}${title}</b>
          <p>${phase === 'paid' && split ? 'As duas parcelas de R$ 45 entraram no caixa. Não há saldo em aberto.' : description}</p></div>`;
        deck.dataset.stage = stage;
        deck.dataset.cash = String(cash);
        if (!linked) {
          done = amount > 0;
          const example = !!state.example && received > 0;
          deck.toggleAttribute('data-return-example', example);
          shop({payment, amount, balance, update:open || refund || example ? update : '', actions, reserved, open, returned, held, example});
          return;
        }
        const total = !cash ? 3 : split ? 5 : 4;
        const step = returned ? total : {ask:1, approved:2, reserved:3, partial:4, late:4, paid:total}[phase];
        shell('linked', `
          ${saleProduct()}
          <div class="pv-progress" aria-hidden="true">${Array.from({length:total}, (_,i) => '<i' + (i < step ? ' class="pv-filled"' : '') + '></i>').join('')}</div>
          ${payment}
          <div class="pv-dialogue">
            ${!reserved ? '<p class="pv-question">' + (stage === 'ask' ? 'Ainda tem a bolsa lilás?' : 'Sim, vou buscar hoje!') + '</p>' : ''}
            ${update}
          </div>
          <dl>
            <div><dt>${icon('box')}Disponíveis</dt><dd>${reserved && (!returned || held) ? 17 : 18}</dd></div>
            ${cash ? '<div><dt>' + icon('cash') + 'Caixa</dt><dd>R$ ' + (250 + amount) + '</dd></div>' : ''}
            ${balance}
          </dl>
          ${actions}`);
      }

      renderSale();
      deck.addEventListener('keydown', event => {
        if (destination && event.key === 'Escape') {
          event.preventDefault();
          deck.querySelector('[data-pv=back]').click();
        }
      });
      deck.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        const {payment, pv, dest} = button.dataset;
        if (payment) {
          if (payment === state.payment) return;
          state.payment = payment;
        } else if (pv === 'reset') {
          state.stage = 'ask';
          state.full = state.split = 'reserved';
          state.returned = {};
          delete state.example;
        } else if (pv === 'confirm' && destination) {
          state.returned[state.payment] = destination;
        } else if (pv === 'release' && state.returned[state.payment] === 'held') {
          state.returned[state.payment] = 'released';
        } else if (pv === 'undo') {
          delete state.returned[state.payment];
        } else if (pv === 'late') {
          state.split = 'late';
        } else if (pv === 'advance') {
          if (linked && state.stage !== 'reserved') {
            state.stage = state.stage === 'ask' ? 'approved' : 'reserved';
          } else {
            state.stage = 'reserved';
            state[state.payment] = state.payment === 'split' && state.split === 'reserved' ? 'partial' : 'paid';
          }
        }
        destination = pv === 'return' ? 'released' : dest || null;
        destaque = null;
        renderSale();
        const focus = {back:'return', confirm:state.returned[state.payment] === 'held' ? 'release' : 'undo',
          release:'undo', undo:'return'}[pv] || (deck.dataset.stage === 'paid' ? 'return' : 'advance');
        const selector = payment ? '[data-payment][aria-pressed=true]' : destination ?
          '[data-dest][aria-pressed=true]' : '[data-pv="' + focus + '"]';
        const target = deck.querySelector(selector) || deck.querySelector('.pv-actions button');
        target.focus({preventScroll:true});
        const area = deck.querySelector('.pv-refund');
        const top = area?.getBoundingClientRect().top;
        const bottom = deck.getBoundingClientRect().bottom;
        if (area && !payment && (top < 0 || bottom > innerHeight) && bottom - top < innerHeight - 20) {
          area.scrollIntoView({block:'start',behavior:'instant'});
        } else {
          target.scrollIntoView({block:'nearest',behavior:'instant'});
        }
        const method = !cash ? '' : state.payment === 'split' ? 'Em duas vezes. ' : 'À vista. ';
        const text = area ? [...area.children].filter(row => !row.matches('.pv-destination'))
          .map(row => row.innerText.replace('→', 'para')).join('. ') :
          (deck.querySelector('.pv-update') || deck.querySelector('.pv-name')).innerText;
        status.textContent = method + text + '. ' + deck.querySelector('dl').innerText;
      });
    }
    if (tipo === 'linked' || (tipo === 'sistema' && on('pedidos') && on('caixa'))) return previewSale(context);

    // Os testes afetam somente a prévia, sem links externos ou eventos de conversão.
    function render() {
      if (tipo === 'site') site();
      if (tipo === 'sistema') shop();
      if (tipo === 'automacao') automate();
    }
    render();
    deck.addEventListener('click', event => {
      const pressed = event.target.closest('[data-pv]');
      if (!pressed) return;
      const key = pressed.dataset.pv;
      if (key === 'book' || key === 'ask') {
        const box = deck.querySelector('.pv-response');
        box.hidden = false;
        box.textContent = key === 'book' ? 'Visita simulada · Terça às 15h' :
          'Mensagem de exemplo · Quero saber mais sobre ' + (photo === 2 ? 'a ' : 'o ') + catalog[photo][1].toLowerCase() + '.';
        return;
      }
      if (tipo === 'site') photo = Number(key);
      else done = !done;
      destaque = null;
      render();
      deck.querySelector('[data-pv="' + key + '"]').focus({preventScroll:true});
      status.textContent = tipo === 'site' ? catalog[photo].slice(1).join(' ') :
        done ? 'Teste concluído. ' + deck.innerText.trim() : 'Teste reiniciado.';
    });
  };
})();
