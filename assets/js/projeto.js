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
      help: 'Escolha o que deve acontecer quando um novo pedido chegar.',
      goal: 'reduzir o trabalho manual no recebimento de pedidos',
      preview: 'Fluxo de um pedido', example: ['Restaurant System', '/portfolio/restaurant-system'],
      tip: 'Quais ferramentas permitem integração? Quem deve ser avisado quando faltar uma informação?',
      initial: ['formulario', 'planilha', 'alerta'],
      features: {
        formulario: ['Formulário', 'Receber os dados do pedido'],
        planilha: ['Registro em planilha', 'Salvar uma linha para cada pedido'],
        crm: ['Integração com CRM', 'Criar uma oportunidade comercial'],
        alerta: ['Aviso para a equipe', 'Notificar quem vai atender'],
        lembrete: ['Lembrete de retorno', 'Acompanhar pedidos sem resposta'],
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
    byId('preview-name').textContent = item.preview;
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

  function updatePreview(highlight) {
    const items = active(kind);
    const count = items.length;
    updateScope();
    byId('feature-count').textContent = count === 0 ? 'Escolha pelo menos uma função para continuar.' :
      count === 1 ? '1 função selecionada' : count + ' funções selecionadas';
    if (!count || !window.CMPrevia) {
      const note = document.createElement('p');
      note.className = 'empty-preview';
      note.textContent = count ? describe(kind, items) : 'Sua prévia aparece aqui quando você escolhe uma função.';
      byId('preview-screen').replaceChildren(note);
    } else {
      window.CMPrevia(kind, items, highlight);
    }
  }

  function updatePriorities() {
    const essential = countAll(first);
    const rest = countAll(later);
    for (const button of byId('priorities').querySelectorAll('[data-move]')) {
      const key = button.dataset.move;
      button.textContent = first(key).length ? 'Deixar tudo para depois' : 'Trazer tudo para o início';
      button.setAttribute('aria-label', button.textContent + ' · ' + kinds[key].name);
    }
    byId('review-build').disabled = !essential;
    byId('priority-count').textContent = essential
      ? essential + (essential === 1 ? ' função na primeira entrega' : ' funções na primeira entrega') +
        (rest ? ' · ' + rest + ' para depois' : '')
      : 'Mantenha pelo menos uma função na primeira entrega.';
  }

  // Um texto sobre a integração de duas soluções não deve ir para outro pedido.
  const connections = new Map();
  const connection = byId('connection-text');
  const examples = byId('connection-examples');
  const choices = byId('connection-choices');
  function editConnection() {
    connections.set(scope.join('+'), connection.value);
    examples.hidden = !choices.childElementCount || !!connection.value;
  }
  connection.addEventListener('input', editConnection);

  function showConnection() {
    byId('connection').hidden = !combined();
    connection.value = combined() ? connections.get(scope.join('+')) || '' : '';
    choices.replaceChildren();
    if (!combined()) return;
    const has = (key, id) => scope.includes(key) && models.get(key).chosen.has(id);
    const options = [
      [has('site','catalogo') && has('sistema','estoque'), 'Mostrar no catálogo apenas os itens disponíveis em estoque.'],
      [has('site','agenda') && has('ia','agenda'), 'Usar a mesma agenda para o site e o atendimento com IA.'],
      [has('sistema','pedidos') && has('automacao','alerta'), 'Avisar a equipe quando um pedido entrar no sistema.'],
      [has('sistema','estoque') && has('ia','respostas'), 'Deixar a IA consultar o estoque para responder sobre disponibilidade.'],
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
  function validGoals(key, ids) {
    const options = integrations[key].options;
    return Array.isArray(ids) ? [...new Set(ids)].filter(id => Object.hasOwn(options, id)) : [];
  }
  function goalLines(roles, keys, selection) {
    const lines = [];
    for (const key of goalKeys(roles, keys)) {
      const {where, options} = integrations[key];
      const tasks = validGoals(key, selection[key]).map(id => options[id][1]);
      if (tasks.length) lines.push(where + ', a IA deve ' + list.format(tasks) + '.');
    }
    return lines;
  }
  function readGoal(field) {
    return [...field.querySelectorAll('input:checked')].map(input => input.value).filter(Boolean);
  }
  // A Jade e a tela de Prioridades compartilham os mesmos controles.
  // Somente as alternativas explícitas começam em modo de escolha única.
  function goalField(key, selected = [], alternatives = []) {
    const {where, options} = integrations[key];
    const single = alternatives.length > 1;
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
        const all = goalField(key, readGoal(field));
        field.replaceWith(all);
        all.querySelector('input').focus();
      });
      field.append(expand);
    } else {
      field.addEventListener('change', ({target}) => {
        if (!target.value) {
          for (const input of field.querySelectorAll('input')) input.checked = !input.value;
        } else {
          field.querySelector('input[value=""]').checked = !readGoal(field).length;
        }
      });
    }
    return field;
  }
  function showGoals() {
    const keys = goalKeys(tools.read(), scope);
    goalPanel.replaceChildren();
    goalPanel.hidden = !keys.length;
    for (const key of keys) {
      const field = goalField(key, goals[key]);
      field.addEventListener('change', () => { goals[key] = readGoal(field); });
      goalPanel.append(field);
    }
  }
  existingTools.addEventListener('change', ({target}) => {
    if (target.value !== 'connect') delete goals[target.dataset.tool];
    showGoals();
  });

  const tools = {
    integrations, goalKeys, goalField, readGoal,
    previewGoals(roles, keys, edits) {
      return goalLines(roles, keys, {...goals, ...edits});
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

  function generate(now, future, link, context) {
    const extra = byId('project-need').value.trim();
    const manualTools = byId('current-tools').value.trim();
    const timing = byId('timing').value;
    const budget = byId('investment').value.trim();
    const section = (title, groups) => combined()
      ? title + '\n' + groups.map(group => '• ' + group.name + ' — ' + group.features + '.').join('\n')
      : title + ' — ' + groups[0].features + '.';
    const details = [
      !combined() && 'Projeto — ' + kinds[kind].name + '.',
      !combined() && 'Quero ' + kinds[kind].goal + '.',
      section('Primeira entrega', now),
      future.length ? section('Para depois', future) : '',
      link && 'Integração desejada — ' + link,
      extra && 'Outras necessidades — ' + extra,
      context && 'O que já uso — ' + context,
      manualTools && (context ? 'Outras ferramentas' : 'Ferramentas atuais') + ' — ' + manualTools,
      timing && 'Prazo desejado — ' + timing,
      budget && 'Investimento em mente — ' + budget,
    ].filter(Boolean);
    const full = [
      'Olá, Custom Mind! Gostaria de pedir um orçamento.',
      combined() && 'Quero combinar as soluções abaixo em um projeto.',
      ...details,
      'Podemos conversar sobre o que é viável, os valores e o prazo?',
    ].filter(Boolean).join('\n');
    if (full.length <= message.maxLength) return full;
    // Com todas as funções e campos preenchidos, encurte apenas a saudação
    // e o convite final. Preserve as escolhas e o texto livre na íntegra.
    return ['Olá! Gostaria de um orçamento para este projeto.', ...details].join('\n');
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
    const lines = goalLines(confirmed, scope, goals);
    const manual = combined() ? connection.value.trim() : '';
    const link = [manual, ...lines.filter(line => !manual.includes(line))].filter(Boolean).join('\n');
    byId('connection-summary').hidden = !link;
    byId('connection-summary').querySelector('dd').textContent = link;
    const context = tools.describe(confirmed);
    byId('tools-summary').hidden = !context;
    byId('tools-summary').querySelector('dd').textContent = context;
    let tip = project.tip;
    if (combined()) tip = link
      ? 'Em que momento os dados precisam ser atualizados? Quem pode consultar ou alterar essas informações?'
      : 'Que informações precisam passar de uma solução para outra? Quem usa cada parte do projeto?';
    if (Object.values(confirmed).includes('connect')) {
      tip = 'Quais dados a nova solução precisa consultar ou atualizar nas ferramentas que você já usa?';
    }
    if (confirmed.site === 'connect' && scope.includes('ia')) {
      tip = 'Em quais páginas a IA deve atender? Quando uma pessoa da equipe precisa assumir a conversa?';
    }
    const prompts = goalKeys(confirmed, scope).map(key => {
      const selected = goals[key] || [];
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
      showGoals();
    }
    if (step === 2) review();
    if (scroll) {
      title.focus({preventScroll:true});
      root.scrollIntoView({block:'start'});
    }
  }

  function initialize() {
    const profile = profiles?.perfil();
    const recommended = {atrair:'site', vendas:'sistema', atender:'ia', integrar:'automacao', agenda:'ia'}[profile?.prioridade];
    byId('prefill').hidden = preset || !recommended;
    profileKey = profile?.prioridade;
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
    if (preset && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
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
    assistant?.clearUndo();
    byId('prefill').hidden = true;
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
        assistant?.clearUndo();
        setScope([key], key);
      }
    }
  });
  byId('features').addEventListener('change', ({target}) => {
    begin();
    assistant?.clearUndo();
    if (target.checked) current.chosen.add(target.value);
    else {
      current.chosen.delete(target.value);
      current.later.delete(target.value);
    }
    updatePreview(target.checked ? target.value : null);
  });
  byId('preview-screen').addEventListener('click', event => {
    if (event.target.closest('button')) begin();
  });
  function setPriority(input, essential) {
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
    signal(2);
    show(1);
  });
  byId('review-build').addEventListener('click', () => {
    show(2);
    signal(3);
  });
  byId('edit-features').addEventListener('click', () => show(0));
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
  function reset() {
    models.clear();
    connections.clear();
    connection.value = '';
    byId('connection-summary').hidden = true;
    byId('connection-summary').querySelector('dd').textContent = '';
    goals = {};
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

  // A revisão só modifica a seleção ao confirmar. Guarde os modelos anteriores
  // para restaurar as prioridades de todas as soluções ao desfazer.
  const assistant = window.CMJadeProjeto?.(kinds, (selections, phases, changes, goalEdits) => {
    const keys = Object.keys(selections);
    if (!keys.length || !keys.every(key => Object.hasOwn(kinds, key) &&
        Array.isArray(selections[key]) && selections[key].length &&
        selections[key].every(id => Object.hasOwn(kinds[key].features, id) &&
          (!phases || ['first','later'].includes(phases[key]?.[id]))))) return;
    begin();
    const before = {kind, page, scope, models:new Map(models), tools:tools.read(), goals, prefill:byId('prefill').hidden};
    const confirmed = {...before.tools, ...changes};
    for (const [key, role] of Object.entries(changes)) {
      if (role === 'ignore') delete confirmed[key];
    }
    const included = combined() ? [...new Set([...scope, ...keys])] : keys;
    goals = {...before.goals};
    for (const key of Object.keys(integrations)) {
      if (confirmed[key] !== 'connect') delete goals[key];
      else if (included.includes('ia') && Object.hasOwn(goalEdits, key)) {
        goals[key] = validGoals(key, goalEdits[key]);
      }
    }
    setTools(confirmed);
    for (const key of keys) {
      const chosen = new Set(selections[key]);
      const later = new Set(selections[key].filter(id =>
        (phases?.[key][id] ?? currentPhase(key, id)) === 'later'));
      models.set(key, {chosen, later});
    }
    byId('prefill').hidden = true;
    setScope(included, keys[0]);
    show(0);
    return () => {
      models.clear();
      goals = before.goals;
      setTools(before.tools);
      before.models.forEach((model, key) => models.set(key, model));
      byId('prefill').hidden = before.prefill || !profiles?.perfil();
      setScope(before.scope, before.kind);
      show(before.page);
    };
  }, () => combined() ? scope : [], currentPhase, tools);

  byId('build-steps').hidden = false;
  initialize();
  show(0, false);
  byId('build-fallback').hidden = true;
  root.querySelector('.build-progress').hidden = false;
})();
