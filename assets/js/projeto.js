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

  const active = () => Object.keys(kinds[kind].features).filter(id => current.chosen.has(id));
  const first = () => active().filter(id => !current.later.has(id));
  const later = () => active().filter(id => current.later.has(id));
  const describe = ids => ids.map(id => kinds[kind].features[id][0]).join(', ');

  function setKind(id, preset) {
    kind = id;
    if (!models.has(id)) {
      models.set(id, {chosen: new Set(preset || kinds[id].initial), later: new Set()});
    }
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
    for (const [id, [name, hint]] of Object.entries(kinds[kind].features)) {
      if (priorities && !current.chosen.has(id)) continue;
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = id;
      input.autocomplete = 'off';
      input.checked = priorities ? !current.later.has(id) : current.chosen.has(id);
      const text = document.createElement('span');
      const title = document.createElement('strong');
      title.textContent = name;
      const sub = document.createElement('small');
      sub.textContent = priorities ? (input.checked ? 'Primeira entrega' : 'Segunda etapa') : hint;
      text.append(title, sub);
      label.append(input, text);
      list.append(label);
    }
    if (priorities) updatePriorities();
  }

  function updatePreview(highlight) {
    const items = active();
    const count = items.length;
    byId('choose-order').disabled = count === 0;
    byId('feature-count').textContent = count === 0 ? 'Escolha pelo menos uma função para continuar.' :
      count === 1 ? '1 função selecionada' : count + ' funções selecionadas';
    if (!count || !window.CMPrevia) {
      const note = document.createElement('p');
      note.className = 'empty-preview';
      note.textContent = count ? describe(items) : 'Sua prévia aparece aqui quando você escolhe uma função.';
      byId('preview-screen').replaceChildren(note);
    } else {
      window.CMPrevia(kind, items, highlight);
    }
  }

  function updatePriorities() {
    const essential = first().length;
    const rest = later().length;
    byId('review-build').disabled = !essential;
    byId('priority-count').textContent = essential
      ? essential + (essential === 1 ? ' função na primeira entrega' : ' funções na primeira entrega') +
        (rest ? ' · ' + rest + ' para depois' : '')
      : 'Mantenha pelo menos uma função na primeira entrega.';
  }

  function generate() {
    const extra = byId('project-need').value.trim();
    const tools = byId('current-tools').value.trim();
    const timing = byId('timing').value;
    const budget = byId('investment').value.trim();
    return [
      'Olá, Custom Mind! Gostaria de pedir um orçamento.',
      'Projeto — ' + kinds[kind].name + '.',
      'Quero ' + kinds[kind].goal + '.',
      'Primeira entrega — ' + describe(first()) + '.',
      later().length ? 'Para depois — ' + describe(later()) + '.' : '',
      extra && 'Outras necessidades — ' + extra,
      tools && 'Ferramentas atuais — ' + tools,
      timing && 'Prazo desejado — ' + timing,
      budget && 'Investimento em mente — ' + budget,
      'Podemos conversar sobre o que é viável, os valores e o prazo?',
    ].filter(Boolean).join('\n');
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
    const project = kinds[kind];
    byId('summary-title').textContent = project.name;
    byId('first-scope').textContent = describe(first());
    byId('future-scope').hidden = !later().length;
    byId('future-scope').querySelector('dd').textContent = describe(later());
    byId('talk-point').textContent = project.tip;
    byId('case-link').href = project.example[1];
    byId('case-link').querySelector('span').textContent = 'Ver no portfólio · ' + project.example[0];
    suggested = generate();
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
    if (step === 1) renderChoices(true);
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
    setKind(preset || recommended || 'sistema',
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
  byId('kind').addEventListener('change', event => {
    if (event.target.checked) {
      begin();
      byId('prefill').hidden = true;
      assistant?.clearUndo();
      setKind(event.target.value);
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
  byId('priorities').addEventListener('change', ({target}) => {
    if (target.checked) current.later.delete(target.value);
    else current.later.add(target.value);
    target.closest('label').querySelector('small').textContent = target.checked ? 'Primeira entrega' : 'Segunda etapa';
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

  const assistant = window.CMJadeProjeto?.(kinds, (target, choices) => {
    if (!Object.hasOwn(kinds, target) || !Array.isArray(choices) || !choices.length ||
        !choices.every(id => Object.hasOwn(kinds[target].features, id))) return;
    begin();
    const before = { kind, page, model:models.get(target), prefill:byId('prefill').hidden };
    const chosen = new Set(choices);
    // Mantenha prioridades anteriores das funções que continuaram no projeto.
    const later = new Set([...(before.model?.later || [])].filter(id => chosen.has(id)));
    models.set(target, {chosen, later});
    byId('prefill').hidden = true;
    setKind(target);
    show(0);
    return () => {
      if (before.model) models.set(target, before.model);
      else models.delete(target);
      byId('prefill').hidden = before.prefill || !profiles?.perfil();
      setKind(before.kind);
      show(before.page);
    };
  });

  byId('build-steps').hidden = false;
  initialize();
  show(0, false);
  byId('build-fallback').hidden = true;
  root.querySelector('.build-progress').hidden = false;
})();
