(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const root = byId('montar');
  if (!root) return;
  const profiles = window.CMJornada;
  const kinds = {
    site: {
      name: 'Site', intro: 'Apresente o seu negócio',
      help: 'Escolha o que o visitante poderá ver ou fazer no site.',
      goal: 'apresentar meu negócio e facilitar o primeiro contato',
      preview: 'Site de um ateliê', example: ['Joias Leopoldina', '/portfolio/joias-leopoldina#telas'],
      tip: 'Quais fotos e textos você já tem? Quem vai manter essas informações em dia?',
      initial: ['catalogo', 'whats', 'avaliacoes'],
      features: {
        catalogo: ['Catálogo', 'Apresentar produtos ou serviços'],
        whats: ['Contato pelo WhatsApp', 'Iniciar uma conversa sobre um item'],
        agenda: ['Agendamento', 'Pedir um horário de visita'],
        avaliacoes: ['Galeria de fotos', 'Mostrar detalhes dos trabalhos'],
        mapa: ['Localização e horários', 'Orientar quem quer visitar a loja'],
      },
    },
    sistema: {
      name: 'Sistema sob medida', intro: 'Organize a operação',
      help: 'Escolha o que sua equipe precisa controlar em um só lugar.',
      goal: 'organizar a operação da minha equipe',
      preview: 'Painel de uma loja', example: ['JP Mix CRM', '/portfolio/jp-mix-crm'],
      tip: 'Onde a equipe registra os dados hoje? O histórico precisa entrar no novo sistema?',
      initial: ['pedidos', 'estoque', 'caixa', 'relatorios'],
      features: {
        pedidos: ['Controle de pedidos', 'Acompanhar vendas e entregas'],
        estoque: ['Estoque', 'Atualizar o saldo a cada venda'],
        caixa: ['Caixa', 'Registrar entradas e saídas'],
        clientes: ['Cadastro de clientes', 'Consultar o histórico de compras'],
        relatorios: ['Relatórios', 'Comparar vendas em um gráfico'],
      },
    },
    automacao: {
      name: 'Automação', intro: 'Conecte as ferramentas',
      help: 'Escolha o que acontece ao receber um pedido ou repor um produto.',
      goal: 'automatizar tarefas da minha equipe',
      preview: 'Fluxo de um pedido', example: ['Restaurant System', '/portfolio/restaurant-system'],
      tip: 'Quais ferramentas permitem integração? Quem deve ser avisado quando faltar uma informação?',
      initial: ['formulario', 'planilha', 'alerta'],
      features: {
        formulario: ['Formulário', 'Receber os dados do pedido'],
        planilha: ['Registro em planilha', 'Salvar uma linha para cada pedido'],
        crm: ['Integração com CRM', 'Criar uma oportunidade comercial'],
        alerta: ['Aviso para a equipe', 'Notificar quem vai atender'],
        lembrete: ['Lembrete de retorno', 'Acompanhar pedidos sem resposta'],
        reposicao: ['Aviso de reposição', 'Avisar quem pediu quando o produto voltar'],
      },
    },
    ia: {
      name: 'Atendimento com IA', intro: 'Defina o papel da IA',
      help: 'Escolha onde a assistente pode ajudar e quando chamar a equipe.',
      goal: 'agilizar o atendimento e definir quando a equipe deve intervir',
      preview: 'Conversa com a Jade', example: ['Jade', '/portfolio/jade'],
      tip: 'Quais informações a assistente pode consultar? Em quais assuntos ela sempre deve chamar alguém?',
      initial: ['respostas', 'aprovacao', 'humano'],
      features: {
        respostas: ['Respostas frequentes', 'Consultar orientações da empresa'],
        triagem: ['Triagem', 'Identificar o assunto da conversa'],
        agenda: ['Consulta de horários', 'Conferir a disponibilidade na agenda'],
        aprovacao: ['Aprovação de respostas', 'Revisar o texto antes do envio'],
        humano: ['Atendimento humano', 'Transferir a conversa para a equipe'],
      },
    },
  };

  const screens = ['choose-features', 'choose-priorities', 'check-brief'];
  const headings = [['O que vamos', 'construir?'], ['O que vem', 'primeiro?'], ['Seu projeto,', 'em resumo.']];
  const models = new Map();
  const message = byId('request-text');
  const feedback = byId('build-feedback');
  let kind, current, page = 0, started = false, previous = '', suggested = '', edited = false;
  let profileKey;
  // O atalho de entrada tem precedência sobre o perfil e sobre a âncora de início.
  const entry = location.hash.slice(1);
  const agenda = entry === 'agenda';
  const preset = agenda ? 'ia' : Object.hasOwn(kinds, entry) ? entry : null;
  // O fragmento indica o tipo de exemplo. Nenhum dado da simulação é lido.
  const labExamples = {
    'agenda-compartilhada': {
      title:'Uma agenda para o site e a Jade',
      description:'Escolha outro horário no site. A Jade mantém a reserva das 09:00 até você confirmar a troca. Você pode testar com dados fictícios e depois ajustar o projeto.',
      features:{site:['agenda'], ia:['agenda']},
    },
    'aviso-estoque': {
      title:'Me avise quando voltar',
      description:'Peça um aviso para o violeta no aro 16. Se reservar o azul, você pode manter ou desativar o aviso do violeta. Volte ao violeta e cancele a reserva para testar. Nenhuma mensagem será enviada.',
      features:{site:['catalogo'], sistema:['estoque'], ia:['respostas','aprovacao']},
      reserved:true,
    },
    'catalogo-jade': {
      title:'A Jade e a última peça',
      description:'Escolha uma cor e reserve a última peça. A Jade procura outra cor no mesmo aro. Abra a sugestão para conferir a foto e o estoque antes de decidir.',
      features:{site:['catalogo'], sistema:['estoque'], ia:['respostas','aprovacao']},
    },
    'catalogo-estoque': {
      title:'Catálogo e estoque',
      description:'Escolha a cor e o aro. Reserve a última unidade e troque de tamanho para ver como a vitrine acompanha o estoque de cada opção.',
      features:{site:['catalogo'], sistema:['estoque']},
    },
    'jade-crm': {
      title:'Do site ao CRM com a Jade',
      description:'Chame a equipe para negociar o prazo com Lia. Se ela aceitar, separe as 12 bolsas, simule o pagamento e confirme a retirada. Em “Projeto completo”, acompanhe também o CRM.',
      features:{ia:['respostas','aprovacao','humano']},
      tasks:{site:{chat:'first', catalog:'first'}, crm:{history:'first', log:'later', lead:'later'}},
    },
    'retirada': {
      title:'Da reserva à retirada',
      description:'Lia combinou de buscar 12 bolsas na sexta às 15h. Separe o pedido, teste o cancelamento ou simule o pagamento e a retirada.',
      features:{sistema:['pedidos','estoque','caixa']},
      requires:{sistema:['pedidos','estoque','caixa']},
      need:'Reservar os itens do pedido, liberar o estoque ao cancelar a reserva e registrar o pagamento e a retirada em momentos distintos.',
    },
    'devolucao': {
      title:'Devolução de uma compra',
      description:'A loja já recebeu a primeira parcela. Devolva a compra agora ou receba o restante antes de testar o estorno.',
      features:{sistema:['pedidos','estoque','caixa']},
    },
    'labs-pedido': {
      title:'Labs · Pedidos',
      requires:{sistema:['pedidos','estoque','caixa'], ia:['aprovacao']},
      description:'Aprove a resposta da Jade, reserve a bolsa e acompanhe a venda. Depois de receber, você pode testar uma devolução.',
      features:{sistema:['pedidos','estoque','caixa'], ia:['respostas','aprovacao','humano']},
      need:'Reservar os itens após a aprovação da equipe e registrar a venda no caixa só no pagamento.',
    },
    'labs-parcelas': {
      title:'Labs · Vendas parceladas',
      requires:{sistema:['pedidos','caixa']},
      description:'Compare o caixa da mesma venda à vista e em duas vezes. Teste a devolução antes ou depois de receber a segunda parcela.',
      features:{sistema:['pedidos','estoque','caixa'], ia:['respostas','aprovacao','humano']},
      need:'Separar o valor recebido do saldo a receber, identificar parcelas em atraso e estornar só o que já foi pago em caso de devolução.',
    },
    'labs-agenda': {
      title:'Labs · Agenda',
      requires:{ia:['agenda']},
      description:'Selecionamos a consulta de horários, a aprovação das respostas e o atendimento humano. Ajuste o que fizer sentido para sua equipe.',
      features:{ia:['agenda','aprovacao','humano']},
      need:'Manter o horário original até confirmar a troca e oferecer vagas à lista de espera após um cancelamento.',
    },
  };
  let lab = Object.hasOwn(labExamples, entry) ? labExamples[entry] : null;
  const labStart = byId('lab-start');
  const suggestion = byId('lab-suggestion');
  const labNeed = byId('lab-need');
  const need = byId('project-need');

  function signal(step) {
    window.dispatchEvent(new CustomEvent('cm:projeto', {detail: {step}}));
  }
  function begin() {
    if (started) return;
    started = true;
    signal(1);
  }

  // As prévias visitadas ficam em models. Só as soluções em scope vão para o pedido.
  let scope = [];
  const combined = () => scope.length > 1;
  const has = (key, id) => scope.includes(key) && models.get(key).chosen.has(id);
  const active = key => Object.keys(kinds[key].features).filter(id => models.get(key).chosen.has(id));
  const first = key => active(key).filter(id => !models.get(key).later.has(id));
  const later = key => active(key).filter(id => models.get(key).later.has(id));
  const describe = (key, ids) => ids.map(id => kinds[key].features[id][0]).join(', ');
  const countAll = select => scope.reduce((total, key) => total + select(key).length, 0);

  function setScope(keys, selected, initial) {
    scope = Object.keys(kinds).filter(key => keys.includes(key));
    for (const key of keys) {
      if (!models.has(key)) {
        models.set(key, {chosen:new Set(initial || kinds[key].initial), later:new Set()});
      }
    }
    for (const input of byId('kind').querySelectorAll('input')) {
      const hidden = combined() && !scope.includes(input.value);
      input.closest('label').hidden = hidden;
      input.closest('label').classList.toggle('wide-choice', scope.length === 3 && input.value === scope.at(-1));
      input.disabled = hidden;
    }
    byId('kind').querySelector('legend').textContent = combined() ? 'Solução em edição' : 'Tipo de projeto';
    byId('combine-project').querySelector('span').textContent = combined() ? 'Editar combinação' : 'Combinar soluções';
    byId('choose-features').classList.toggle('combined', combined());
    setKind(selected);
  }

  function setKind(id) {
    kind = id;
    current = models.get(id);
    byId('kind').querySelector('input[value="' + id + '"]').checked = true;
    const item = kinds[id];
    byId('feature-title').textContent = item.intro;
    byId('feature-lead').textContent = item.help;
    renderChoices(false);
    updatePreview();
  }

  function renderChoices(priorities) {
    const list = byId(priorities ? 'priorities' : 'features');
    list.replaceChildren();
    for (const key of priorities ? scope : [kind]) {
      const item = kinds[key];
      const model = models.get(key);
      let group = list;
      if (priorities && combined()) {
        group = document.createElement('fieldset');
        const legend = document.createElement('legend');
        legend.textContent = item.name;
        const move = document.createElement('button');
        move.type = 'button';
        move.dataset.move = key;
        group.append(legend, move);
        list.append(group);
      }
      for (const [id, [name, hint]] of Object.entries(item.features)) {
        if (priorities && !model.chosen.has(id)) continue;
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.value = id;
        input.dataset.kind = key;
        input.autocomplete = 'off';
        input.checked = priorities ? !model.later.has(id) : model.chosen.has(id);
        const text = document.createElement('span');
        const title = document.createElement('strong');
        title.textContent = name;
        const sub = document.createElement('small');
        sub.textContent = priorities ? (input.checked ? 'Primeira entrega' : 'Segunda etapa') : hint;
        text.append(title, sub);
        label.append(input, text);
        group.append(label);
      }
    }
    if (priorities) updatePriorities();
  }

  function updateScope() {
    const missing = scope.filter(key => !models.get(key).chosen.size);
    byId('choose-order').disabled = !!missing.length;
    byId('solution-note').textContent = combined()
      ? scope.length + ' soluções no pedido. Selecione uma para editar e testar.' : '';
    byId('scope-note').textContent = !combined() ? 'Você pode trocar de solução e voltar às suas escolhas.'
      : missing.length ? 'Escolha ao menos uma função em ' + missing.map(key => kinds[key].name).join(' e ') + '.'
      : scope.length + ' soluções no pedido · ' + countAll(active) + ' funções selecionadas';
    for (const input of byId('kind').querySelectorAll('input')) {
      const count = models.get(input.value)?.chosen.size;
      const badge = input.closest('label').querySelector('.kind-count');
      badge.hidden = !combined() || input.disabled;
      badge.textContent = badge.hidden ? '' : count;
      if (!badge.hidden) badge.setAttribute('aria-label', count + (count === 1 ? ' função' : ' funções'));
    }
  }

  // A prévia é ilustrativa. Somente uma escolha explícita altera o orçamento.
  const modes = byId('preview-modes');
  const individual = byId('preview-single');
  const connected = byId('preview-tools');
  const useTasks = byId('use-tasks');
  const storeDialog = byId('store-dialog');
  const storeOptions = byId('store-options');
  const reviewStore = byId('review-store');
  const storeChange = byId('store-change');
  let storeUndo = null;
  const inStore = () => !!byId('preview-screen').querySelector('.pv-tools-demo .pv-fulfillment');
  const together = byId('preview-together');
  const calendar = byId('preview-calendar');
  const stock = byId('preview-stock');
  const addSite = byId('lab-add-site');
  const removeSite = byId('lab-remove-site');
  function newInventory(reserved = false) {
    return {color:'violeta', size:'16', items:{'violeta-16':{held:reserved}}};
  }
  let inventory = newInventory(!!lab?.reserved);
  const installments = labExamples['labs-parcelas'];
  const returns = labExamples.devolucao;
  const pickup = labExamples.retirada;
  function newSale(example) {
    const split = example ? example !== 'refund' : lab === installments;
    const sale = {payment:split ? 'split' : 'full', stage:'ask', full:'reserved', split:'reserved', returned:{}};
    if (example === 'refund' || example === 'refund-split') {
      sale.stage = 'reserved';
      sale[sale.payment] = split ? 'partial' : 'paid';
      sale.example = true;
    }
    return sale;
  }
  // O balcão não pode pular a aprovação na conversa com a Jade.
  let counterSale, linkedSale;
  let mode = lab?.features.ia && lab.features.sistema ? together : individual;
  if (lab?.features.site) mode = lab.features.site.includes('agenda') ? calendar : stock;
  if (lab?.tasks) mode = connected;
  if ((mode === stock || mode === calendar || mode === connected || lab === installments || lab === returns || lab === pickup) && window.CMPrevia) {
    // Com JavaScript, o atalho leva direto ao teste, inclusive no celular.
    modes.before(byId(entry));
  }
  let siteAdded = false;
  const sharedStock = () => has('site','catalogo') && has('sistema','estoque');
  const restock = () => has('sistema','estoque') && has('automacao','reposicao');
  // A inclusão de Pedidos habilita outra prévia sem apagar a da loja.
  const stockJade = () => has('sistema','estoque') && has('ia','respostas');
  const sharedAgenda = () => has('site','agenda') && has('ia','agenda');
  modes.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    begin();
    mode = button;
    updatePreview();
  });
  function changeCalendarSite(include) {
    begin();
    storeUndo = null;
    assistant?.clearUndo();
    labStart.hidden = byId('prefill').hidden = true;
    siteAdded = include;
    mode = include ? calendar : individual;
    if (include) setScope(['site','ia'], 'site', ['agenda']);
    else setScope(['ia'], 'ia');
    if (!include && byId('calendar-option').hidden) {
      byId('kind').querySelector('input:checked').focus();
      return;
    }
    const focus = include ? calendar : addSite;
    focus.focus({preventScroll:true});
    focus.closest('.build-preview').scrollIntoView({block:'center'});
  }
  addSite.addEventListener('click', () => changeCalendarSite(true));
  removeSite.addEventListener('click', () => changeCalendarSite(false));

  function updatePreview(highlight) {
    const items = active(kind);
    const count = items.length;
    updateScope();
    const canOrder = has('sistema','pedidos') && has('sistema','estoque') && has('ia','respostas') && has('ia','aprovacao');
    const order = (kind === 'sistema' || kind === 'ia') && canOrder;
    if (!has('sistema','pedidos') || !has('sistema','caixa')) counterSale = newSale();
    if (counterSale.pickup && !has('sistema','estoque')) counterSale = newSale();
    if (!canOrder) linkedSale = newSale();
    else if (!has('sistema','caixa')) {
      // Retirar Caixa não deve reservar novamente a peça já devolvida.
      if (linkedSale.returned[linkedSale.payment]) linkedSale.stage = 'ask';
      linkedSale.full = linkedSale.split = 'reserved';
      linkedSale.returned = {};
    }
    const withJade = stockJade();
    const catalog = sharedStock();
    const automated = restock();
    const storefront = (catalog && kind === 'site') || (automated && kind === 'automacao') ||
      ((catalog || automated || withJade) && kind === 'sistema') || (withJade && kind === 'ia');
    // Trocar de aba preserva a loja. Remover uma função afeta todos os aros e cores.
    if (!catalog && !automated && !withJade) inventory = newInventory();
    if (!withJade) delete inventory.origin;
    for (const item of Object.values(inventory.items)) {
      if (!withJade && !automated) delete item.notice;
      if (!withJade || !has('ia','aprovacao')) item.approved = false;
    }
    const slots = (kind === 'site' || kind === 'ia') && sharedAgenda();
    const summary = count === 1 ? '1 função selecionada' : count + ' funções selecionadas';
    const area = {ia:'na IA', sistema:'no sistema', site:'no site', automacao:'na automação'};
    byId('feature-count').textContent = !count ? 'Escolha pelo menos uma função para continuar.' :
      combined() ? summary + ' ' + area[kind] : summary;

    // Evite recuperar funções de um site já editado ao oferecer o atalho.
    const site = models.get('site');
    const plainSite = !site || (site.chosen.size === 1 && site.chosen.has('agenda') && !site.later.size);
    const fromAgenda = agenda || lab === labExamples['labs-agenda'] || (!preset && !lab && profileKey === 'agenda');
    byId('calendar-option').hidden = !window.CMPrevia || !fromAgenda || combined() || !has('ia','agenda') ||
      !plainSite || !!tools.read().site || !picker.showModal;
    removeSite.hidden = !siteAdded || !slots || scope.length !== 2 || !plainSite;
    const tasks = kind === 'ia' && count ? previewTasks() : null;
    connected.hidden = !tasks;
    modes.hidden = !window.CMPrevia || !(slots || order || storefront || tasks);
    modes.classList.toggle('four-modes', [slots, order, storefront, tasks].filter(Boolean).length >= 3);
    stock.hidden = !storefront;
    stock.textContent = catalog ? (withJade ? 'Vitrine + Jade' : automated ? 'Vitrine + aviso' : 'Site + sistema') :
      withJade ? 'Estoque + Jade' : 'Reposição';
    together.hidden = !order;
    calendar.hidden = !slots;
    individual.textContent = kind === 'site' ? 'Só site' : kind === 'ia' ? 'Só Jade' : kind === 'automacao' ? 'Só automação' : 'Só sistema';
    const selected = mode.hidden || modes.hidden ? individual : mode;
    useTasks.hidden = selected !== connected || !tasks?.example;
    useTasks.disabled = byId('choose-order').disabled;
    for (const button of [individual, stock, calendar, connected, together]) button.setAttribute('aria-pressed', String(button === selected));
    const stockTitle = catalog ? (withJade ? 'Catálogo, estoque e Jade' : 'Catálogo e estoque') :
      withJade ? 'Estoque e atendimento' : 'Estoque e reposição';
    byId('preview-name').textContent = selected === individual && kind === 'sistema' && counterSale.pickup ? 'Retirada na loja' :
      selected === connected ? 'Jade e integrações' :
      selected === stock ? stockTitle :
      selected === calendar ? 'Agenda compartilhada' :
      selected === together ? 'Pedido na loja' :
      kind === 'automacao' && items.includes('reposicao') ? 'Automação da loja' : kinds[kind].preview;

    const screen = byId('preview-screen');
    if (!count || !window.CMPrevia) {
      const note = document.createElement('p');
      note.className = 'empty-preview';
      note.textContent = count ? describe(kind, items) : 'Sua prévia aparece aqui quando você escolhe uma função.';
      screen.replaceChildren(note);
    } else if (selected === connected) {
      window.CMPrevia('tools', items, highlight, tasks);
    } else if (selected === stock) {
      const assistant = !withJade ? 'none' : has('ia','aprovacao') ? 'review' : 'auto';
      const previous = screen.querySelector('.pv-stock')?.dataset;
      if (previous?.assistant !== assistant || previous.catalog !== String(catalog) || previous.automated !== String(automated)) {
        window.CMPrevia('stock', [], null, {assistant, inventory, catalog, automated});
      }
    } else if (selected === calendar) {
      // A troca de aba entre os dois canais preserva a confirmação pendente.
      if (!screen.querySelector('.pv-calendar')) window.CMPrevia('calendar', []);
    } else if (selected === together) {
      const previous = screen.querySelector('.pv-linked');
      if (previous?.dataset.cash !== String(has('sistema','caixa'))) window.CMPrevia('linked', active('sistema'), null, linkedSale);
    } else window.CMPrevia(kind, items, highlight, counterSale);
    showPaymentHint();
    syncBriefs();
    syncStore();
  }

  function updatePriorities() {
    const essential = countAll(first);
    const rest = countAll(later);
    for (const button of byId('priorities').querySelectorAll('[data-move]')) {
      const key = button.dataset.move;
      button.textContent = first(key).length ? 'Deixar tudo para depois' : 'Trazer tudo para o início';
      button.setAttribute('aria-label', button.textContent + ' · ' + kinds[key].name);
    }
    const conflict = tools.needsAI(tools.read(), scope) && !first('ia').length;
    byId('goal-warning').hidden = !conflict;
    byId('review-build').disabled = !essential || conflict;
    byId('priority-count').textContent = essential
      ? essential + (essential === 1 ? ' função na primeira entrega' : ' funções na primeira entrega') +
        (rest ? ' · ' + rest + ' para depois' : '')
      : 'Mantenha pelo menos uma função na primeira entrega.';
  }

  // Um texto sobre a integração de duas soluções não deve ir para outro pedido.
  const connections = new Map();
  const connection = byId('connection-text');
  // Por combinação, guarde as sugestões marcadas ou o texto livre da pessoa.
  // Desativar uma função só pode omitir uma sugestão que ainda não foi editada.
  const briefs = [
    { id:'stock', enabled:sharedStock },
    { id:'notice', enabled:() => stockJade() && !restock(), preview:'stock' },
    { id:'calendar', enabled:sharedAgenda },
  ].map(({id, enabled, preview = id}) => {
    const label = byId(id + '-brief');
    const input = byId(id + '-include');
    const description = label.querySelector('small');
    const original = description.textContent;
    // Trocar a integração não autoriza incluir outra frase no orçamento.
    const option = () => id === 'stock' && stockJade() ? 'stock-jade' : id;
    input.addEventListener('change', () => {
      if (label.hidden) return;
      begin();
      const key = scope.join('+');
      const selected = connections.get(key) || new Set();
      if (!(selected instanceof Set)) return;
      storeUndo = null;
      if (input.checked) selected.add(option());
      else selected.delete(option());
      connections.set(key, selected);
    });
    return {
      preview, enabled, label, input, option, description,
      get text() {
        return option() === 'stock-jade' ?
          'Sincronizar o catálogo e a Jade com o estoque por cor e tamanho.' : original;
      },
    };
  });
  // A sugestão da loja só vale para o conjunto de funções que a pessoa viu.
  // Uma frase editada continua sendo texto livre.
  const storeFunctions = {
    pedidos:'acompanhar o pedido até a retirada',
    estoque:'reservar itens e liberar o estoque ao cancelar',
    caixa:'registrar o pagamento no caixa',
  };
  const storeBrief = {
    selected() { return Object.keys(storeFunctions).filter(id => has('sistema', id)); },
    enabled() { return scope.includes('ia') && this.selected().length > 0; },
    option() { return 'store-' + this.selected().join('-'); },
    get text() {
      return 'Após a confirmação no atendimento, ' + list.format(this.selected().map(id => storeFunctions[id])) + '.';
    },
  };
  const connectionOptions = [storeBrief, ...briefs];
  function savedConnection() {
    const value = connections.get(scope.join('+'));
    if (typeof value === 'string') return value;
    return connectionOptions.filter(b => value?.has(b.option()) && b.enabled()).map(b => b.text).join(' ');
  }
  function syncBriefs() {
    const value = connections.get(scope.join('+'));
    for (const brief of briefs) {
      brief.description.textContent = brief.text;
      brief.label.hidden = (typeof value === 'string' && !!value) || !brief.enabled() ||
        !byId('preview-screen').querySelector('.pv-' + brief.preview);
      brief.input.checked = !brief.label.hidden && value instanceof Set && value.has(brief.option());
    }
  }
  const examples = byId('connection-examples');
  const choices = byId('connection-choices');
  function editConnection() {
    storeUndo = null;
    const match = connectionOptions.find(b => b.enabled() && b.text === connection.value);
    connections.set(scope.join('+'), match ? new Set([match.option()]) : connection.value);
    examples.hidden = !choices.childElementCount || !!connection.value;
  }
  connection.addEventListener('input', editConnection);

  function comparingInstallments() {
    return !!byId('preview-screen').querySelector('[data-payment=split][aria-pressed=true]');
  }
  function testingReturn() {
    return !!byId('preview-screen').querySelector('.pv-wrap[data-stage=returned], .pv-shop[data-return-example]');
  }
  function showPaymentHint() {
    const hint = byId('payment-hint');
    const refund = testingReturn();
    hint.hidden = !!need.value || !(refund || comparingInstallments());
    hint.textContent = refund ? 'Para incluir devoluções no orçamento, use a sugestão em Prioridades.' :
      'Para incluir o controle de parcelas no orçamento, use a sugestão em Prioridades.';
  }
  function showLabNeed() {
    if (testingReturn()) {
      const split = comparingInstallments();
      const stock = has('sistema','estoque') ? ' Devolver o item ao estoque após a conferência.' : '';
      suggestion.hidden = !!need.value;
      byId('lab-prompt').textContent = 'Incluir devoluções no orçamento';
      labNeed.textContent = (split ?
        'Nas devoluções, estornar só o valor recebido e cancelar as parcelas em aberto.' :
        'Registrar devoluções e estornar o valor recebido no caixa.') + stock;
      return;
    }
    const example = comparingInstallments() ? installments : lab;
    const relevant = example?.requires && Object.entries(example.requires).every(([key, ids]) => ids.every(id => has(key, id)));
    const otherColor = !example?.requires && stockJade() && !inStore();
    suggestion.hidden = !(relevant || otherColor) || !!need.value;
    byId('lab-prompt').textContent = example === pickup ? 'Incluir reserva e retirada no orçamento' :
      example === installments ? 'Incluir o controle de parcelas no orçamento' :
      otherColor ? 'Usar sugestão da prévia com a Jade' : 'Usar sugestão do Labs';
    labNeed.textContent = relevant ? example.need : otherColor ?
      'Sugerir outra cor disponível no mesmo tamanho e aguardar a confirmação para reservar.' : '';
  }
  need.addEventListener('input', showLabNeed);
  labNeed.addEventListener('click', () => {
    if (suggestion.hidden || need.value) return;
    need.value = labNeed.textContent;
    showLabNeed();
    need.focus();
  });

  function showConnection() {
    byId('connection').hidden = !combined();
    connection.value = combined() ? savedConnection() : '';
    choices.replaceChildren();
    if (!combined()) return;
    const pickupExample = inStore() && storeBrief.enabled();
    const options = [
      [pickupExample, storeBrief.text],
      ...briefs.map(b => [b.enabled() && !(pickupExample && b.preview === 'stock'), b.text]),
      [has('sistema','pedidos') && has('automacao','alerta'), 'Avisar a equipe quando um pedido entrar no sistema.'],
      [!pickupExample && !sharedStock() && stockJade(), 'Consultar o estoque por cor e tamanho nas respostas da IA.'],
      [has('site','catalogo') && has('ia','respostas'), 'Usar o catálogo do site para responder a dúvidas sobre produtos.'],
      [has('site','agenda') && has('automacao','lembrete'), 'Enviar um lembrete antes da visita agendada pelo site.'],
      [has('site','catalogo') && has('automacao','formulario'), 'Levar o item escolhido no catálogo para o formulário de pedido.'],
      [has('ia','humano') && has('automacao','alerta'), 'Avisar a equipe quando a IA transferir uma conversa.'],
    ];
    for (const [matches, example] of options) {
      if (!matches) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = example;
      button.addEventListener('click', () => {
        connection.value = example;
        editConnection();
        connection.focus();
      });
      choices.append(button);
      if (choices.childElementCount === 3) break;
    }
    examples.hidden = !choices.childElementCount || !!connection.value;
  }

  function delivery(select) {
    return scope.filter(key => select(key).length).map(key => ({
      name:kinds[key].name, features:describe(key, select(key)),
    }));
  }

  function writeDelivery(container, groups) {
    container.replaceChildren();
    for (const {name, features} of groups) {
      if (!combined()) {
        container.textContent = features;
        return;
      }
      const row = document.createElement('div');
      const heading = document.createElement('strong');
      heading.textContent = name;
      row.append(heading, features);
      container.append(row);
    }
  }

  // Os códigos confirmados ficam separados do campo livre, inclusive ao
  // desfazer. O resumo é montado só com rótulos conhecidos do configurador.
  const existingTools = byId('existing-tools');
  const goalPanel = byId('integration-goals');
  // Cada opção reúne o rótulo, a tarefa incluída no pedido e uma pergunta
  // para discutir a viabilidade com a equipe.
  const integrations = {
    crm: {
      where:'No CRM',
      tip:'Quando a IA pode consultar ou atualizar um registro? O que precisa de aprovação da equipe?',
      options:{
        history:['Consultar o histórico', 'consultar o histórico', 'Que informações do histórico a IA pode consultar? Como identificar o cliente certo?'],
        log:['Registrar a conversa', 'registrar a conversa', 'O que deve ficar no CRM depois do atendimento? Quem pode consultar esse registro?'],
        lead:['Criar uma oportunidade', 'criar uma oportunidade', 'Quando uma conversa vira uma oportunidade? Quem da equipe deve recebê-la?'],
      },
    },
    site: {
      where:'No site',
      tip:'Quais informações do site a IA pode usar? Quando a equipe deve assumir o atendimento?',
      options:{
        chat:['Atender pelo chat', 'atender pelo chat', 'Em quais páginas o chat deve aparecer? Quando a equipe precisa assumir a conversa?'],
        catalog:['Consultar o catálogo', 'consultar o catálogo', 'Quais dados do catálogo a IA pode consultar? Como manter preços e disponibilidade em dia?'],
        capture:['Ler contatos do formulário', 'receber contatos do formulário', 'Quais dados do formulário a IA pode usar? O que deve acontecer após o primeiro contato?'],
      },
    },
  };
  let goals = {};
  const goalKeys = (roles, keys) => keys.includes('ia')
    ? Object.keys(roles).filter(key => roles[key] === 'connect' && Object.hasOwn(integrations, key)) : [];
  const list = new Intl.ListFormat('pt-BR');
  // Cada tarefa escolhida tem uma etapa ou uma string vazia se ainda
  // não há uma decisão. A ausência da chave significa que ela ficou de fora.
  const stages = {first:'Primeira entrega', later:'Para depois', '':'A definir'};
  function validGoals(key, selection) {
    // Manter uma tarefa não deve trocar a ordem do texto no orçamento.
    return Object.fromEntries(Object.keys(integrations[key].options)
      .filter(id => Object.hasOwn(selection || {}, id) && Object.hasOwn(stages, selection[id]))
      .map(id => [id, selection[id]]));
  }
  function goalEntries(roles, keys, selection) {
    const lines = [];
    const enabled = goalKeys(roles, keys);
    const timed = enabled.some(key => Object.values(selection[key] || {}).some(Boolean));
    for (const [phase, title] of Object.entries(stages)) {
      for (const key of enabled) {
        const {where, options} = integrations[key];
        const tasks = Object.entries(validGoals(key, selection[key]))
          .filter(([, when]) => phase === when).map(([id]) => options[id][1]);
        if (!tasks.length) continue;
        const task = list.format(tasks) + '.';
        const label = timed ? title + ' · IA ' + where.replace('No ', 'no ') : '';
        const text = (label ? label + ' — ' : where + ', a IA deve ') + task;
        lines.push({phase, label, task, text});
      }
    }
    return lines;
  }
  function readGoal(field) {
    return Object.fromEntries([...field.querySelectorAll('select[data-goal-phase]')]
      .map(select => [select.dataset.id, select.value]));
  }
  function checkedGoals(field) {
    return [...field.querySelectorAll('input:checked')].map(input => input.value).filter(Boolean);
  }
  function addGoalStages(field, key, draft) {
    const details = document.createElement('details');
    details.className = 'goal-stages';
    const summary = document.createElement('summary');
    const rows = document.createElement('div');
    const warning = document.createElement('small');
    warning.id = 'goal-conflict-' + (page === 1 ? 'project-' : 'jade-') + key;
    warning.textContent = 'Há dois prazos para a mesma tarefa. Escolha uma etapa ou selecione “A definir”.';
    warning.setAttribute('role', 'status');
    details.append(summary, warning, rows);
    field.append(details);
    // Retenha a etapa ao alternar as opções. Só os controles visíveis na
    // lista de tarefas selecionadas são lidos na próxima tela.
    function update() {
      const conflict = !!rows.querySelector('[aria-invalid=true]');
      warning.hidden = !conflict;
      const timed = Object.values(readGoal(field)).some(Boolean);
      summary.textContent = conflict ? 'Revisar etapas' : timed ? 'Etapas das tarefas' : 'Definir etapas (opcional)';
      if (conflict) details.open = true;
    }
    function render() {
      const selected = checkedGoals(field);
      details.hidden = !selected.length;
      rows.replaceChildren();
      for (const id of selected) {
        const label = document.createElement('label');
        const select = document.createElement('select');
        select.dataset.goalPhase = key;
        select.dataset.id = id;
        select.autocomplete = 'off';
        if (draft[id] === 'ask') {
          select.add(new Option('Escolher etapa', 'ask'));
          select.setAttribute('aria-invalid', 'true');
          select.setAttribute('aria-describedby', warning.id);
        }
        select.add(new Option(stages[''], ''));
        select.add(new Option(stages.first, 'first'));
        select.add(new Option(stages.later, 'later'));
        select.value = draft[id] || '';
        if (select.value) details.open = true;
        label.append(integrations[key].options[id][0], select);
        rows.append(label);
      }
      update();
    }
    field.addEventListener('change', ({target}) => {
      if (target.dataset.goal) render();
      if (target.dataset.goalPhase) {
        draft[target.dataset.id] = target.value;
        target.removeAttribute('aria-invalid');
        target.removeAttribute('aria-describedby');
        target.querySelector('[value=ask]')?.remove();
        update();
      }
    });
    render();
  }
  // A Jade e a tela de Prioridades compartilham os mesmos controles.
  // Somente as alternativas explícitas começam em modo de escolha única.
  function goalField(key, selected = [], alternatives = [], hints = {}) {
    const {where, options} = integrations[key];
    const single = alternatives.length > 1;
    const draft = {...goals[key], ...hints};
    const field = document.createElement('fieldset');
    field.dataset.for = key;
    field.className = 'jp-goal';
    const legend = document.createElement('legend');
    legend.textContent = single ? where + ', qual tarefa você prefere?' : where + ', o que a IA deve fazer?';
    field.append(legend);
    const ids = single ? alternatives : Object.keys(options);
    for (const id of [...ids, '']) {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = single ? 'radio' : 'checkbox';
      if (single) input.name = 'jp-goal-' + key;
      input.dataset.goal = key;
      input.autocomplete = 'off';
      input.value = id;
      input.checked = id ? selected.includes(id) : !selected.length;
      label.append(input, id ? options[id][0] : 'Ainda não sei');
      field.append(label);
    }
    if (single) {
      const expand = document.createElement('button');
      expand.type = 'button';
      expand.textContent = 'Ver todas as tarefas';
      expand.title = 'Escolher mais de uma tarefa';
      expand.addEventListener('click', () => {
        const all = goalField(key, checkedGoals(field), [], draft);
        field.replaceWith(all);
        all.querySelector('input').focus();
      });
      field.append(expand);
    } else {
      field.addEventListener('change', ({target}) => {
        if (!target.dataset.goal) return;
        if (!target.value) {
          for (const input of field.querySelectorAll('input')) input.checked = !input.value;
        } else {
          field.querySelector('input[value=""]').checked = !checkedGoals(field).length;
        }
      });
    }
    addGoalStages(field, key, draft);
    return field;
  }
  const addIntegration = byId('add-integration');
  addIntegration.addEventListener('click', event => {
    const key = event.target.closest('[data-connect]')?.dataset.connect;
    if (!scope.includes('ia') || !Object.hasOwn(integrations, key)) return;
    setTools({...tools.read(), [key]:'connect'});
    showGoals();
    goalPanel.querySelector('[data-goal="' + key + '"]').focus();
  });
  function showGoals() {
    const roles = tools.read();
    for (const button of addIntegration.querySelectorAll('[data-connect]')) {
      button.hidden = Object.hasOwn(roles, button.dataset.connect);
    }
    addIntegration.hidden = !scope.includes('ia') || !addIntegration.querySelector('button:not([hidden])');
    const keys = goalKeys(roles, scope);
    goalPanel.replaceChildren();
    goalPanel.hidden = !keys.length;
    for (const key of keys) {
      const field = goalField(key, Object.keys(goals[key] || {}), [], goals[key]);
      field.addEventListener('change', () => {
        goals[key] = readGoal(field);
        updatePriorities();
      });
      goalPanel.append(field);
    }
  }
  existingTools.addEventListener('change', ({target}) => {
    if (target.value !== 'connect') delete goals[target.dataset.tool];
    showGoals();
    updatePriorities();
  });

  const tools = {
    integrations, stages, goalKeys, goalField, readGoal,
    selectedGoals(key, edits) {
      return edits[key] ?? goals[key] ?? {};
    },
    needsAI(roles, keys, edits = {}) {
      return goalKeys(roles, keys).some(key => Object.values(this.selectedGoals(key, edits)).includes('first'));
    },
    names: {
      site:'o site', sistema:'o sistema', automacao:'a automação', ia:'a IA',
      planilha:'a planilha', crm:'o CRM', whats:'o WhatsApp',
    },
    roles: {keep:'Manter como está', connect:'Integrar ao projeto', change:'Alterar ou trocar', ignore:'Deixar de fora'},
    render(container, selection) {
      container.replaceChildren();
      for (const [key, role] of Object.entries(selection)) {
        if (!Object.hasOwn(this.names, key) || !Object.hasOwn(this.roles, role)) continue;
        const label = document.createElement('label');
        const name = this.names[key].slice(2);
        const select = document.createElement('select');
        select.autocomplete = 'off';
        select.dataset.tool = key;
        for (const [value, title] of Object.entries(this.roles)) select.add(new Option(title, value));
        select.value = role;
        label.append(name[0].toUpperCase() + name.slice(1), select);
        container.append(label);
      }
    },
    read(container = existingTools) {
      return Object.fromEntries([...container.querySelectorAll('select[data-tool]')].map(el => [el.dataset.tool, el.value]));
    },
    describe(selection) {
      if (!Object.keys(selection).length) return '';
      const actions = {keep:'Manter', connect:'Integrar', change:'Alterar ou trocar'};
      const lines = [];
      for (const [role, verb] of Object.entries(actions)) {
        const names = Object.keys(this.names).filter(key => selection[key] === role).map(key => this.names[key]);
        if (names.length) {
          const suffix = role === 'connect' ? ' ao projeto' : '';
          lines.push(verb + ' ' + list.format(names) + suffix);
        }
      }
      return lines.join(' · ');
    },
  };
  function setTools(selection) {
    tools.render(existingTools, selection);
    existingTools.hidden = !existingTools.childElementCount;
    byId('tools-label').textContent = existingTools.hidden ? 'O que sua equipe já usa?' : 'Outras ferramentas que sua equipe usa';
  }

  // Uma simulação usa só os códigos das tarefas. O exemplo da página da Jade
  // fica separado das escolhas reais até a pessoa decidir usá-lo.
  let conversation;
  function previewTasks() {
    const roles = tools.read();
    const example = !!lab?.tasks && (!labStart.hidden || conversation?.storeExample) && !Object.keys(roles).length;
    const selection = example ? lab.tasks : goals;
    const keys = example ? Object.keys(selection) : goalKeys(roles, scope);
    const tasks = Object.assign({}, ...keys.map(key => validGoals(key, selection[key])));
    const ids = Object.keys(tasks);
    if (!ids.length) {
      conversation = null;
      return null;
    }
    const early = first('ia');
    const signature = JSON.stringify([tasks, early, active('ia')]);
    if (conversation?.signature !== signature) {
      const initial = early.length && ids.some(id => tasks[id] === 'first');
      const scenario = () => ({stage:'start', pickup:false, offer:'pickup', refused:false});
      conversation = {signature, version:initial ? 'first' : 'all', first:scenario(), all:scenario()};
    }
    if (!example) delete conversation.storeExample;
    return {tasks, example, first:early, progress:conversation};
  }
  useTasks.addEventListener('click', () => {
    if (useTasks.hidden || useTasks.disabled || !previewTasks()?.example) return;
    goals = structuredClone(lab.tasks);
    setTools({site:'connect', crm:'connect'});
    useTasks.hidden = true;
    byId('choose-order').click();
  });

  // Só os códigos das funções e suas etapas saem da revisão. A conversa
  // pode continuar avançando, inclusive entre uma inclusão e outra.
  function syncStore() {
    const available = kind === 'ia' && mode === connected && storeDialog.showModal && inStore();
    byId('store-project').hidden = !available && !(storeUndo && kind === 'ia' && mode === connected && !connected.hidden);
    reviewStore.hidden = !available;
    const complete = Object.keys(storeFunctions).every(id => has('sistema', id));
    reviewStore.querySelector('span').textContent = complete ? 'Ver funções da loja' : 'Escolher funções da loja';
    storeChange.hidden = !storeUndo;
    storeChange.querySelector('span').textContent = storeUndo?.notice || '';
  }
  function storePlan() {
    const additions = [];
    for (const input of storeOptions.querySelectorAll('input:enabled')) {
      const select = storeOptions.querySelector('select[data-id="' + input.value + '"]');
      select.disabled = !input.checked;
      if (input.checked) additions.push({id:input.value, phase:select.value});
    }
    return additions;
  }
  function compareStore() {
    const additions = storePlan();
    const summary = byId('store-summary');
    const before = countAll(active);
    const title = document.createElement('strong');
    title.textContent = additions.length ? 'Seu projeto passa de ' + before + ' para ' + (before + additions.length) + ' funções' :
      storeOptions.querySelector('input:enabled') ? 'Nenhuma função nova selecionada' : 'As três funções já estão no projeto';
    summary.replaceChildren(title);
    for (const phase of ['first','later']) {
      const names = additions.filter(a => a.phase === phase).map(a => kinds.sistema.features[a.id][0]);
      if (!names.length) continue;
      const row = document.createElement('p');
      const label = document.createElement('span');
      label.textContent = stages[phase];
      row.append(label, list.format(names));
      summary.append(row);
    }
    byId('store-apply').disabled = !additions.length;
  }
  reviewStore.addEventListener('click', () => {
    if (reviewStore.hidden) return;
    storeOptions.replaceChildren();
    for (const [id, hint] of Object.entries(storeFunctions)) {
      const name = kinds.sistema.features[id][0];
      const included = has('sistema', id);
      const phase = currentPhase('sistema', id) || 'first';
      const row = document.createElement('div');
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = id;
      input.checked = true;
      input.disabled = included;
      const text = document.createElement('span');
      const title = document.createElement('strong');
      const detail = document.createElement('small');
      title.textContent = name;
      detail.textContent = included ? 'Já no projeto' : hint[0].toUpperCase() + hint.slice(1) + '.';
      text.append(title, detail);
      label.append(input, text);
      row.append(label);
      if (included) {
        const saved = document.createElement('span');
        saved.textContent = stages[phase];
        row.append(saved);
      } else {
        const select = document.createElement('select');
        select.setAttribute('aria-label', 'Etapa de ' + name);
        select.dataset.id = id;
        for (const key of ['first','later']) select.add(new Option(stages[key], key));
        select.value = phase;
        row.append(select);
      }
      storeOptions.append(row);
    }
    byId('store-hint').textContent = storeOptions.querySelector('input:enabled')
      ? 'Escolha o que incluir no sistema e quando. Suas escolhas anteriores continuam valendo.'
      : 'Você pode mudar as etapas em Prioridades.';
    byId('store-note').hidden = useTasks.hidden || !storeOptions.querySelector('input:enabled');
    compareStore();
    storeDialog.showModal();
    storeDialog.scrollTop = 0;
  });
  storeOptions.addEventListener('change', compareStore);
  byId('store-cancel').addEventListener('click', () => storeDialog.close());
  byId('store-apply').addEventListener('click', () => {
    const additions = storePlan();
    if (!storeDialog.open || !additions.length) return;
    begin();
    assistant?.clearUndo();
    storeDialog.close();
    const system = models.get('sistema');
    const expanding = !scope.includes('sistema');
    const keys = Object.keys(kinds).filter(key => key === 'sistema' || scope.includes(key));
    const target = keys.join('+');
    const names = additions.map(a => kinds.sistema.features[a.id][0]);
    if (!useTasks.hidden) conversation.storeExample = true;
    storeUndo = {scope, system, previous:storeUndo,
      connection:connections.get(target), notice:'No projeto · ' + list.format(names)};
    // Outra combinação pode ter sido apenas visitada. Não puxe seu texto
    // nem as funções padrão do sistema para o pedido atual.
    if (expanding) {
      const value = connections.get(scope.join('+'));
      if (value === undefined) connections.delete(target);
      else connections.set(target, structuredClone(value));
    }
    const model = expanding ? {chosen:new Set(), later:new Set()} : structuredClone(system);
    for (const {id, phase} of additions) {
      model.chosen.add(id);
      if (phase === 'later') model.later.add(id);
    }
    models.set('sistema', model);
    setScope(keys, 'ia');
    byId('store-undo').focus({preventScroll:true});
    storeChange.scrollIntoView({block:'nearest'});
  });
  byId('store-undo').addEventListener('click', () => {
    if (!storeUndo) return;
    const before = storeUndo;
    storeUndo = before.previous;
    if (before.system) models.set('sistema', before.system);
    else models.delete('sistema');
    if (!before.scope.includes('sistema')) {
      if (before.connection === undefined) connections.delete(scope.join('+'));
      else connections.set(scope.join('+'), before.connection);
    }
    setScope(before.scope, 'ia');
    const focus = reviewStore.hidden ? connected : reviewStore;
    focus.focus({preventScroll:true});
    focus.scrollIntoView({block:'nearest'});
  });

  function generate(now, future, link, context) {
    const extra = need.value.trim();
    const manualTools = byId('current-tools').value.trim();
    const timing = byId('timing').value;
    const budget = byId('investment').value.trim();
    function compose(compact) {
      const section = (title, groups) => combined()
        ? title + '\n' + groups.map(group => {
          const name = compact ? group.name.replace('Sistema sob medida', 'Sistema').replace('Atendimento com IA', 'IA') : group.name;
          return (compact ? '' : '• ') + name + ' — ' + group.features + '.';
        }).join('\n')
        : title + ' — ' + groups[0].features + '.';
      return [
        compact ? 'Olá! Gostaria de um orçamento.' : 'Olá, Custom Mind! Gostaria de pedir um orçamento.',
        combined() && !compact && 'Quero combinar as soluções abaixo em um projeto.',
        !combined() && 'Projeto — ' + kinds[kind].name + '.',
        !combined() && 'Quero ' + kinds[kind].goal + '.',
        section('Primeira entrega', now),
        future.length ? section('Para depois', future) : '',
        link && (compact ? 'Integração' : 'Integração desejada') + ' — ' + link,
        extra && (compact ? 'Extras' : 'Outras necessidades') + ' — ' + extra,
        context && 'O que já uso — ' + context,
        manualTools && (compact ? 'Ferramentas' : context ? 'Outras ferramentas' : 'Ferramentas atuais') + ' — ' + manualTools,
        timing && (compact ? 'Prazo' : 'Prazo desejado') + ' — ' + timing,
        budget && (compact ? 'Investimento' : 'Investimento em mente') + ' — ' + budget,
        !compact && 'Podemos conversar sobre o que é viável, os valores e o prazo?',
      ].filter(Boolean).join('\n');
    }
    // Encurte só os títulos e as frases de apresentação em pedidos longos.
    const full = compose(false);
    return full.length <= message.maxLength ? full : compose(true);
  }

  function textChanged() {
    message.setCustomValidity('');
    feedback.textContent = '';
    byId('size-request').textContent = message.value.length + ' / ' + message.maxLength;
  }
  // A pessoa decide qual texto usar antes de compartilhar se mudou o escopo.
  function setConflict(pending) {
    byId('draft-conflict').hidden = !pending;
    byId('draft-conflict').querySelector('details').open = false;
    byId('draft-proposal').textContent = pending ? suggested : '';
    message.readOnly = pending;
    for (const button of byId('orcamento-projeto').querySelectorAll('.build-share button, button[type=submit]')) {
      button.disabled = pending;
    }
  }
  function useNewSummary() {
    message.value = suggested;
    previous = suggested;
    edited = false;
    setConflict(false);
    textChanged();
  }
  function review() {
    const now = delivery(first);
    const future = delivery(later);
    const project = kinds[scope.find(key => first(key).length)];
    byId('summary-title').textContent = combined() ? scope.length + ' soluções em um projeto' : project.name;
    writeDelivery(byId('first-scope'), now);
    byId('future-scope').hidden = !future.length;
    writeDelivery(byId('future-scope').querySelector('dd'), future);
    const confirmed = tools.read();
    const manual = combined() ? connection.value.trim() : '';
    const entries = goalEntries(confirmed, scope, goals).filter(line => !manual.includes(line.text));
    const link = [manual, ...entries.map(line => line.text)].filter(Boolean).join('\n');
    const summary = byId('connection-summary');
    summary.hidden = !link;
    const detail = summary.querySelector('dd');
    const timed = entries.some(line => line.label);
    detail.textContent = timed ? manual : link;
    if (timed) {
      for (const {phase, label, task} of entries) {
        const row = document.createElement('div');
        row.dataset.stage = phase;
        const heading = document.createElement('strong');
        heading.textContent = label;
        row.append(heading, task[0].toUpperCase() + task.slice(1));
        detail.append(row);
      }
    }
    const context = tools.describe(confirmed);
    byId('tools-summary').hidden = !context;
    byId('tools-summary').querySelector('dd').textContent = context;
    let tip = project.tip;
    if (combined()) tip = link
      ? 'Em que momento os dados precisam ser atualizados? Quem pode consultar ou alterar essas informações?'
      : 'Que informações precisam passar de uma solução para outra? Quem usa cada parte do projeto?';
    if (sharedStock()) tip = 'Quanto tempo a última peça pode ficar reservada? Quem pode liberar a reserva?';
    if (has('automacao','reposicao') || (stockJade() && manual.includes(byId('notice-brief').querySelector('small').textContent))) {
      tip = 'Por qual canal a pessoa quer receber o aviso? Como ela pode desistir?';
    }
    if (sharedAgenda()) tip = 'Quando alguém pede uma troca, quem confirma o novo horário e libera o anterior?';
    if (Object.values(confirmed).includes('connect')) {
      tip = 'Quais dados a nova solução precisa consultar ou atualizar nas ferramentas que você já usa?';
    }
    if (confirmed.site === 'connect' && scope.includes('ia')) {
      tip = 'Em quais páginas a IA deve atender? Quando uma pessoa da equipe precisa assumir a conversa?';
    }
    const prompts = goalKeys(confirmed, scope).map(key => {
      const selected = Object.keys(goals[key] || {});
      const {options, tip} = integrations[key];
      return selected.length > 1 ? tip : options[selected[0]]?.[2];
    }).filter(Boolean);
    byId('talk-point').textContent = prompts.length > 1
      ? 'Em que momento o atendimento no site deve consultar ou atualizar o CRM? Quem pode acessar esses dados?'
      : prompts[0] || tip;
    byId('case-link').href = project.example[1];
    byId('case-link').querySelector('span').textContent = 'Ver no portfólio · ' + project.example[0];
    suggested = generate(now, future, link, context);
    if (!edited) useNewSummary();
    else {
      setConflict(previous !== suggested);
      textChanged();
    }
  }

  function show(step, scroll = true) {
    page = step;
    if (assistant) root.querySelector('.jp-open').hidden = step !== 0;
    assistant?.clearUndo();
    document.querySelectorAll('.build-progress li').forEach((item, i) => {
      if (i === page) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
      item.classList.toggle('done', i < page);
    });
    screens.forEach((id, i) => { byId(id).hidden = page !== i; });
    const title = byId('build-question');
    const em = document.createElement('em');
    em.textContent = headings[step][1];
    title.replaceChildren(headings[step][0] + ' ', em);
    if (step === 1) {
      renderChoices(true);
      showConnection();
      showLabNeed();
      showGoals();
    }
    if (step === 2) review();
    if (scroll) {
      title.focus({preventScroll:true});
      root.scrollIntoView({block:'start'});
    }
  }

  function initialize() {
    counterSale = newSale(lab === returns ? 'refund-split' : null);
    if (lab === pickup) counterSale.pickup = 'store';
    linkedSale = newSale();
    const profile = profiles?.perfil();
    const recommended = {atrair:'site', vendas:'sistema', atender:'ia', integrar:'automacao', agenda:'ia'}[profile?.prioridade];
    profileKey = profile?.prioridade;
    byId('prefill').hidden = !!(preset || lab) || !recommended;
    labStart.hidden = !lab;
    if (lab) {
      labStart.querySelector('strong').textContent = lab.title;
      labStart.querySelector('p').textContent = lab.description;
      for (const [key, ids] of Object.entries(lab.features)) {
        models.set(key, {chosen:new Set(ids), later:new Set()});
      }
      const keys = Object.keys(lab.features);
      setScope(keys, keys[0]);
      return;
    }
    const start = preset || recommended || 'sistema';
    setScope([start], start,
      agenda || (!preset && profileKey === 'agenda') ? ['agenda','aprovacao','humano'] : null);
  }
  window.addEventListener('cm:perfil', () => {
    if (profileKey === profiles?.perfil()?.prioridade) return;
    byId('prefill').hidden = true;
    if (!started) {
      models.clear();
      initialize();
    }
  });
  byId('start-build').addEventListener('click', event => {
    begin();
    if ((preset || lab) && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      root.focus({preventScroll:true});
      root.scrollIntoView();
    }
  });
  const picker = byId('combine-dialog');
  const combine = byId('combine-project');
  const confirm = byId('combine-apply');
  const selection = () => [...picker.querySelectorAll('input:checked')].map(input => input.value);
  for (const input of byId('kind').querySelectorAll('input')) {
    const badge = document.createElement('span');
    badge.className = 'kind-count';
    input.closest('label').append(badge);
    const key = input.value;
    const row = document.createElement('label');
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.autocomplete = 'off';
    check.value = key;
    const copy = document.createElement('span');
    const title = document.createElement('strong');
    const hint = document.createElement('small');
    title.textContent = kinds[key].name;
    hint.textContent = kinds[key].intro;
    copy.append(title, hint);
    row.append(check, input.nextElementSibling.cloneNode(true), copy);
    byId('combine-options').append(row);
  }
  combine.hidden = !picker.showModal;
  combine.addEventListener('click', () => {
    for (const check of picker.querySelectorAll('input')) check.checked = scope.includes(check.value);
    confirm.disabled = false;
    picker.showModal();
    picker.scrollTop = 0;
  });
  picker.addEventListener('change', () => { confirm.disabled = !selection().length; });
  byId('combine-cancel').addEventListener('click', () => picker.close());
  confirm.addEventListener('click', () => {
    const keys = selection();
    if (!keys.length) return;
    picker.close();
    if (keys.length === scope.length && keys.every(key => scope.includes(key))) return;
    begin();
    storeUndo = null;
    if (conversation) delete conversation.storeExample;
    assistant?.clearUndo();
    byId('prefill').hidden = true;
    labStart.hidden = true;
    siteAdded = false;
    const focus = keys.find(key => !scope.includes(key)) || (keys.includes(kind) ? kind : keys[0]);
    setScope(keys, focus);
    byId('kind').querySelector('input:checked').focus({preventScroll:true});
  });

  byId('kind').addEventListener('change', event => {
    if (event.target.checked) {
      begin();
      byId('prefill').hidden = true;
      const key = event.target.value;
      if (combined()) setKind(key);
      else {
        storeUndo = null;
        if (conversation) delete conversation.storeExample;
        assistant?.clearUndo();
        labStart.hidden = true;
        setScope([key], key);
      }
    }
  });
  byId('features').addEventListener('change', ({target}) => {
    begin();
    storeUndo = null;
    assistant?.clearUndo();
    if (!lab?.tasks) labStart.hidden = true;
    if (kind === 'site') siteAdded = false;
    if (target.checked) current.chosen.add(target.value);
    else {
      current.chosen.delete(target.value);
      current.later.delete(target.value);
    }
    if (!current.chosen.size && kind === 'ia') conversation = null;
    updatePreview(target.checked ? target.value : null);
  });
  byId('preview-screen').addEventListener('click', event => {
    if (event.target.closest('button')) begin();
    if (mode === connected) syncStore();
    if (event.target.closest('[data-payment],[data-pv]')) showPaymentHint();
  });
  function setPriority(input, essential) {
    if (input.dataset.kind === 'sistema') storeUndo = null;
    const model = models.get(input.dataset.kind);
    input.checked = essential;
    if (essential) model.later.delete(input.value);
    else model.later.add(input.value);
    input.closest('label').querySelector('small').textContent = essential ? 'Primeira entrega' : 'Segunda etapa';
  }
  byId('priorities').addEventListener('change', ({target}) => {
    setPriority(target, target.checked);
    updatePriorities();
  });
  byId('priorities').addEventListener('click', ({target}) => {
    const button = target.closest('[data-move]');
    if (!button) return;
    const essential = !first(button.dataset.move).length;
    for (const input of button.closest('fieldset').querySelectorAll('input')) setPriority(input, essential);
    updatePriorities();
  });
  byId('choose-order').addEventListener('click', () => {
    begin();
    labStart.hidden = true;
    signal(2);
    show(1);
  });
  byId('review-build').addEventListener('click', () => {
    show(2);
    signal(3);
  });
  byId('edit-features').addEventListener('click', () => {
    // Prioridades pode ter alterado o texto, as etapas ou as ferramentas atuais.
    updatePreview();
    show(0);
  });
  byId('edit-order').addEventListener('click', () => show(1));
  byId('regenerate').addEventListener('click', () => {
    useNewSummary();
    message.focus();
  });
  byId('keep-draft').addEventListener('click', () => {
    previous = suggested;
    setConflict(false);
    message.focus();
  });
  message.addEventListener('input', () => {
    edited = message.value !== previous;
    textChanged();
  });

  function validMessage() {
    if (page !== 2 || !byId('draft-conflict').hidden) {
      if (page === 2) byId('regenerate').focus();
      return false;
    }
    message.setCustomValidity(message.value.trim() ? '' : 'Escreva o pedido ou volte para revisar as escolhas.');
    return message.reportValidity();
  }
  byId('orcamento-projeto').addEventListener('submit', event => {
    if (!validMessage()) event.preventDefault();
  });
  byId('copy-request').addEventListener('click', async () => {
    if (!validMessage()) return;
    const value = message.value;
    try {
      await navigator.clipboard.writeText(value);
      signal(4);
      if (message.value === value) feedback.textContent = 'Pedido copiado.';
    } catch {
      if (message.value !== value) return;
      message.focus();
      message.select();
      feedback.textContent = 'Texto selecionado. Use a opção Copiar do seu dispositivo.';
    }
  });
  byId('save-request').addEventListener('click', () => {
    if (!validMessage()) return;
    const file = new Blob([message.value], {type:'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(file);
    const download = document.createElement('a');
    download.href = url;
    download.download = 'meu-projeto-custom-mind.txt';
    download.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    signal(4);
    feedback.textContent = 'Download solicitado.';
  });

  const dialog = byId('clear-project');
  function forgetLab() {
    storeUndo = null;
    conversation = null;
    mode = individual;
    siteAdded = false;
    lab = null;
    labStart.hidden = suggestion.hidden = true;
    if (Object.hasOwn(labExamples, location.hash.slice(1))) {
      try { history.replaceState(history.state, '', '#montar'); }
      catch { location.hash = 'montar'; }
    }
  }
  byId('lab-clear').addEventListener('click', () => {
    connections.delete(scope.join('+'));
    forgetLab();
    models.clear();
    initialize();
    byId('build-question').focus();
  });
  function reset() {
    storeUndo = null;
    if (lab) forgetLab();
    else {
      mode = individual;
      siteAdded = false;
    }
    models.clear();
    connections.clear();
    connection.value = '';
    byId('goal-warning').hidden = true;
    byId('connection-summary').hidden = true;
    byId('connection-summary').querySelector('dd').textContent = '';
    goals = {};
    conversation = null;
    setTools({});
    showGoals();
    byId('tools-summary').hidden = true;
    byId('tools-summary').querySelector('dd').textContent = '';
    assistant?.clear();
    started = edited = false;
    previous = suggested = '';
    for (const id of ['request-text','project-need','current-tools','timing','investment']) byId(id).value = '';
    textChanged();
    setConflict(false);
    byId('first-scope').textContent = '';
    byId('future-scope').querySelector('dd').textContent = '';
    initialize();
    show(0);
  }
  byId('build-reset').addEventListener('click', () => {
    if (dialog.showModal) dialog.showModal();
    else if (window.confirm(byId('clear-note').textContent)) reset();
  });
  byId('keep-project').addEventListener('click', () => dialog.close());
  byId('confirm-clear').addEventListener('click', () => {
    dialog.close();
    reset();
  });

  function currentPhase(key, id) {
    const model = models.get(key);
    if (!model?.chosen.has(id)) return null;
    return model.later.has(id) ? 'later' : 'first';
  }

  // Comparar e aplicar usam o mesmo plano. As prévias visitadas podem guardar
  // prioridades, mas só as funções do pedido atual entram na comparação.
  function suggestionPlan(selections, phases, changes, goalEdits) {
    const keys = Object.keys(selections);
    const included = combined() ? [...new Set([...scope, ...keys])] : keys;
    const updates = new Map();
    for (const key of keys) {
      const chosen = new Set(selections[key]);
      const later = new Set(selections[key].filter(id =>
        (phases?.[key][id] ?? currentPhase(key, id)) === 'later'));
      updates.set(key, {chosen, later});
    }
    const confirmed = {...tools.read(), ...changes};
    for (const [key, role] of Object.entries(changes)) {
      if (role === 'ignore') delete confirmed[key];
    }
    const tasks = {...goals};
    for (const key of Object.keys(integrations)) {
      if (confirmed[key] !== 'connect') delete tasks[key];
      else if (included.includes('ia') && Object.hasOwn(goalEdits, key)) {
        tasks[key] = validGoals(key, goalEdits[key]);
      }
    }
    return {included, updates, confirmed, tasks};
  }

  function compareSuggestion(selections, phases, changes, goalEdits) {
    const {included, updates, confirmed, tasks} = suggestionPlan(selections, phases, changes, goalEdits);
    const result = {add:[], remove:[], move:[], keep:[]};
    for (const [key, project] of Object.entries(kinds)) {
      const next = updates.get(key) || models.get(key);
      for (const [id, [label]] of Object.entries(project.features)) {
        const from = has(key, id) ? currentPhase(key, id) : null;
        const to = included.includes(key) && next.chosen.has(id) ?
          (next.later.has(id) ? 'later' : 'first') : null;
        if (!from && !to) continue;
        const type = !from ? 'add' : !to ? 'remove' : from !== to ? 'move' : 'keep';
        result[type].push({key, id, label, from, to});
      }
    }
    // Uma etapa vazia significa “A definir”. Só null indica uma tarefa ausente.
    const before = goalKeys(tools.read(), scope);
    const after = goalKeys(confirmed, included);
    const groups = [];
    for (const [key, {where, options}] of Object.entries(integrations)) {
      const enabled = after.includes(key);
      const rows = [];
      for (const [id, [label]] of Object.entries(options)) {
        const from = before.includes(key) ? goals[key]?.[id] ?? null : null;
        const to = enabled ? tasks[key]?.[id] ?? null : null;
        if (from === null && to === null) continue;
        const type = from === null ? 'add' : to === null ? 'remove' : from !== to ? 'move' : 'keep';
        rows.push({id, label, from, to, type});
      }
      if (rows.length) groups.push({key, where, rows, enabled});
    }
    const early = groups.some(group => group.rows.some(row => row.to === 'first'));
    const conflict = early && !Object.values(result).some(rows => rows.some(row => row.key === 'ia' && row.to === 'first'));
    return {features:result, groups, conflict};
  }

  // A revisão só modifica a seleção ao confirmar. Guarde os modelos anteriores
  // para restaurar as prioridades de todas as soluções ao desfazer.
  const assistant = window.CMJadeProjeto?.(kinds, (selections, phases, changes, goalEdits, saleExample) => {
    const keys = Object.keys(selections);
    if (!keys.length || !keys.every(key => Object.hasOwn(kinds, key) &&
        Array.isArray(selections[key]) && selections[key].length &&
        selections[key].every(id => Object.hasOwn(kinds[key].features, id) &&
          (!phases || ['first','later'].includes(phases[key]?.[id]))))) return;
    begin();
    const before = {
      kind, page, scope, mode, counterSale:structuredClone(counterSale), linkedSale:structuredClone(linkedSale), inventory:structuredClone(inventory),
      conversation:structuredClone(conversation), storeUndo,
      siteAdded, models:new Map(models), tools:tools.read(), goals, labHidden:labStart.hidden, prefill:byId('prefill').hidden,
    };
    const {included, updates, confirmed, tasks} = suggestionPlan(selections, phases, changes, goalEdits);
    storeUndo = null;
    goals = tasks;
    setTools(confirmed);
    for (const [key, model] of updates) models.set(key, model);
    byId('prefill').hidden = true;
    labStart.hidden = true;
    siteAdded = false;
    conversation = null;
    const demo = ['refund','refund-split','split'].includes(saleExample) &&
      selections.sistema?.includes('pedidos') && selections.sistema.includes('caixa');
    if (demo) {
      counterSale = newSale(saleExample);
      mode = individual;
    } else if (selections.site?.includes('agenda') && selections.ia?.includes('agenda')) mode = calendar;
    else if (selections.sistema?.includes('estoque') &&
        (selections.site?.includes('catalogo') || selections.automacao?.includes('reposicao') ||
          (selections.ia?.includes('respostas') && !(selections.sistema.includes('pedidos') && selections.ia.includes('aprovacao'))))) mode = stock;
    const connectionsDemo = !demo && selections.ia && goalKeys(confirmed, included)
      .some(key => Object.keys(goals[key] || {}).length);
    if (connectionsDemo) mode = connected;
    setScope(included, demo ? 'sistema' : connectionsDemo ? 'ia' : keys[0]);
    show(0);
    return () => {
      models.clear();
      goals = before.goals;
      conversation = before.conversation;
      storeUndo = before.storeUndo;
      setTools(before.tools);
      before.models.forEach((model, key) => models.set(key, model));
      byId('prefill').hidden = before.prefill || !profiles?.perfil();
      labStart.hidden = before.labHidden;
      mode = before.mode;
      counterSale = before.counterSale;
      linkedSale = before.linkedSale;
      inventory = before.inventory;
      // Recrie a prévia para que os controles usem o saldo restaurado.
      byId('preview-screen').querySelector('.pv-stock, .pv-linked')?.remove();
      siteAdded = before.siteAdded;
      setScope(before.scope, before.kind);
      show(before.page);
    };
  }, () => combined() ? scope : [], currentPhase, tools, compareSuggestion);

  byId('build-steps').hidden = false;
  initialize();
  show(0, false);
  byId('build-fallback').hidden = true;
  root.querySelector('.build-progress').hidden = false;
})();
