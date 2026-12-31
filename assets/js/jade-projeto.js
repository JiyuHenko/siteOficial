(() => {
  'use strict';

  const examples = {
    'jp-shop': 'Preciso controlar o estoque e o caixa e ver relatórios de vendas.',
    'jp-orders': 'Quero receber pedidos por formulário, salvar em planilha e avisar a equipe.',
    'jp-installments': 'Quero controlar vendas parceladas e acompanhar o caixa e o estoque.',
    'jp-refund': 'Quero controlar devoluções de vendas parceladas, estornar o valor recebido no caixa e atualizar o estoque.',
    'jp-stock': 'Quero integrar o catálogo do site ao estoque por cor e tamanho.',
    'jp-combo': 'Quero um site com catálogo, um sistema para controlar o estoque e uma IA para responder dúvidas.',
    'jp-restock': 'Quero avisar quem pediu quando o tamanho escolhido voltar ao estoque.',
    'jp-alternative': 'Quero que a Jade consulte o estoque e sugira outra cor no mesmo tamanho.',
    'jp-site': 'Quero um site com fotos, catálogo e um botão de WhatsApp.',
    'jp-existing': 'Já tenho um site e quero uma IA para responder dúvidas.',
    'jp-appointments': 'Quero confirmar consultas pelo WhatsApp e passar exceções para a recepção.',
    'jp-shared': 'Quero que o site e a Jade usem a mesma agenda.',
    'jp-integrate': 'Já uso um CRM e quero integrar uma IA para responder dúvidas, consultar o histórico e registrar a conversa.',
    'jp-phases': 'Quero um site com catálogo agora, o estoque depois e uma IA para responder dúvidas futuramente.',
    'jp-goal-stages': 'Já uso um CRM e quero integrar uma IA para responder dúvidas. Quero consultar o histórico agora e registrar a conversa depois.',
    'jp-site-stages': 'Já tenho um site e quero integrar a IA para responder perguntas. Na primeira etapa, atender visitantes e consultar o catálogo. Depois, receber contatos do formulário.',
  };

  // Apenas a prioridade escolhida na aba orienta a pergunta. Cada resposta
  // aponta para funções existentes, que a pessoa pode revisar antes de aplicar.
  const paths = {
    agenda: {
      question: 'Como a pessoa vai agendar?',
      options: [
        ['Consultar horários com a Jade', 'ia', ['agenda','humano']],
        ['Pedir um horário pelo site', 'site', ['agenda']],
      ],
    },
    atrair: {
      question: 'O que o visitante precisa encontrar?',
      options: [
        ['Produtos e um contato pelo WhatsApp', 'site', ['catalogo','whats']],
        ['Fotos, endereço e horários', 'site', ['avaliacoes','mapa']],
      ],
    },
    atender: {
      question: 'Quando a Jade deve ajudar?',
      options: [
        ['Ao responder dúvidas frequentes', 'ia', ['respostas']],
        ['Ao identificar o assunto e chamar a equipe', 'ia', ['triagem','humano']],
      ],
    },
    vendas: {
      question: 'O que você quer acompanhar?',
      options: [
        ['Pedidos e estoque', 'sistema', ['pedidos','estoque']],
        ['Caixa e relatórios de vendas', 'sistema', ['caixa','relatorios']],
      ],
    },
    integrar: {
      question: 'Para onde vão os dados de um formulário?',
      options: [
        ['Para uma planilha, com aviso à equipe', 'automacao', ['formulario','planilha','alerta']],
        ['Para o CRM, com lembrete de retorno', 'automacao', ['formulario','crm','lembrete']],
      ],
    },
  };

  window.CMJadeProjeto = (kinds, apply, getCombined, currentPhase, tools, compare) => {
    const get = id => document.getElementById(id);
    const dialog = get('jade');
    if (!dialog?.showModal || !window.CMJadeInterpretar || !get('jp-profile')) return;
    const text = get('jp-text');
    const panel = get('jp-options');
    const title = get('jp-title');
    const submit = get('jp-apply');
    const plan = get('jp-plan');
    const status = get('jp-status');
    const diff = get('jp-diff');
    const tasks = get('jp-tasks');
    const next = get('jp-next');
    const context = get('jp-context');
    const editGoals = get('jp-edit-goals');
    let changes = {}, goalEdits = {};
    let cancelGoals;
    const notice = get('jp-change');
    const suggest = get('jp-suggest');
    const profileButton = get('jp-profile');
    const revise = get('jp-revise');
    const restore = get('jp-restore');
    let draft = '';
    let undo, manual = false;
    let profileStep = null;
    let timing = {}, edits = {}, staged = null, saleExample;

    function updateProfile() {
      const profile = window.CMJornada?.perfil();
      const path = paths[profile?.prioridade];
      profileButton.hidden = !path;
      profileButton.querySelector('strong').textContent = path ? profile.foco : '';
      return path;
    }
    function useProfile() {
      const path = updateProfile();
      if (!path) return write();
      profileStep = 'question';
      revise.textContent = '← Voltar ao início';
      answer(path.question, 'Você pode revisar as funções antes de aplicar a sugestão.');
      function reviewPath(kind, ids, done) {
        profileStep = 'review';
        revise.textContent = '← Trocar minha resposta';
        recommend(kind, ids, true, done);
      }
      for (const [label, kind, ids] of path.options) {
        action(label, () => reviewPath(kind, ids));
      }
      if (path === paths.agenda) {
        sharedOption(() => reviewPath('ia', ['agenda'], (_, ids) => reviewSelection({site:['agenda'], ia:ids})));
      }
    }

    function write(focus = true) {
      profileStep = null;
      saleExample = null;
      timing = {};
      changes = {};
      goalEdits = {};
      cancelGoals = null;
      edits = {};
      staged = null;
      revise.textContent = '← Editar minha frase';
      updateProfile();
      get('jp-write').hidden = false;
      get('jp-answer').hidden = true;
      suggest.disabled = !text.value.trim();
      dialog.scrollTop = 0;
      if (focus) text.focus({preventScroll:true});
    }
    function answer(question, hint) {
      get('jp-write').hidden = true;
      get('jp-answer').hidden = false;
      title.textContent = question;
      get('jp-explanation').textContent = hint;
      panel.replaceChildren();
      next.hidden = true;
      next.onclick = null;
      context.hidden = true;
      cancelGoals = null;
      editGoals.hidden = true;
      editGoals.onclick = null;
      submit.hidden = true;
      plan.hidden = true;
      status.hidden = true;
      diff.hidden = true;
      diff.open = false;
      tasks.hidden = true;
      tasks.open = false;
      dialog.scrollTop = 0;
      title.focus({preventScroll:true});
    }
    function action(label, run) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', run);
      panel.append(button);
      return button;
    }
    function showContext() {
      context.textContent = tools.describe({...tools.read(), ...changes});
      context.hidden = !context.textContent;
    }
    // A revisão pode voltar às tarefas sem refazer a pergunta sobre
    // aprovação, nem perder uma função ou etapa editada na sugestão.
    function reviewContext(keys) {
      showContext();
      const enabled = tools.goalKeys({...tools.read(), ...changes}, keys.concat(getCombined()));
      if (!enabled.length) return;
      editGoals.hidden = false;
      editGoals.onclick = () => {
        const previous = staged || readSelections();
        const back = revise.textContent;
        const restore = () => {
          revise.textContent = back;
          if (staged) reviewPlan();
          else reviewSelection(previous);
        };
        answer('Tarefas da IA', 'Marque as tarefas e ajuste as etapas que já souber.');
        revise.textContent = '← Voltar sem alterar';
        cancelGoals = restore;
        const group = document.createElement('div');
        group.className = 'jp-tools';
        for (const key of enabled) {
          const selected = tools.selectedGoals(key, goalEdits);
          group.append(tools.goalField(key, Object.keys(selected), [], selected));
        }
        panel.append(group);
        next.hidden = false;
        next.disabled = false;
        next.onclick = () => {
          saveGoals(group);
          restore();
        };
      };
    }
    function saveGoals(group) {
      for (const field of group.querySelectorAll('.jp-goal')) {
        goalEdits[field.dataset.for] = tools.readGoal(field);
      }
    }
    function review(kind, selected) {
      reviewSelection({[kind]:selected});
    }
    function reviewSelection(selections) {
      const keys = Object.keys(selections);
      const multiple = keys.length > 1;
      const keep = getCombined().filter(key => !keys.includes(key));
      const timed = keys.some(key => timing[key]);
      const payment = saleExample && selections.sistema?.includes('pedidos') && selections.sistema.includes('caixa');
      const hint = payment ? (saleExample === 'split' ?
        'Com Pedidos e Caixa, você pode comparar uma venda à vista e em duas vezes.' :
        'Com Pedidos e Caixa, você pode testar um estorno. Inclua a regra de devolução em Prioridades se quiser.') :
        multiple ? 'Abra cada solução para ajustar as funções.' : 'Confira as funções.';
      const retained = keep.length ? ' As outras soluções do pedido serão mantidas.' : '';
      answer(multiple ? 'Confira as ' + keys.length + ' soluções' : kinds[keys[0]].name,
        hint + (timed ? ' A seguir, revise o que entra em cada etapa.' :
          ' Ao aplicar, você troca a seleção atual pela sugestão e mantém seu rascunho.') + retained);
      reviewContext(keys);
      for (const kind of keys) {
        const project = kinds[kind];
        let group = panel;
        if (multiple) {
          group = document.createElement('details');
          const summary = document.createElement('summary');
          const description = document.createElement('small');
          summary.append(project.name, description);
          group.append(summary);
          panel.append(group);
        }
        const selected = selections[kind];
        for (const [id, [label, detail]] of Object.entries(project.features)) {
          const row = document.createElement('label');
          const input = document.createElement('input');
          input.type = 'checkbox';
          input.autocomplete = 'off';
          input.value = id;
          input.dataset.kind = kind;
          input.checked = selected.includes(id);
          const copy = document.createElement('span');
          const small = document.createElement('small');
          small.textContent = detail;
          copy.append(label,small);
          row.append(input,copy);
          group.append(row);
        }
      }
      updateSubmit();
    }
    function readSelections() {
      const selections = {};
      for (const input of panel.querySelectorAll('input[data-kind]')) {
        const selected = selections[input.dataset.kind] ??= [];
        if (input.checked) selected.push(input.value);
      }
      return selections;
    }
    function suggestedPhase(kind, id) {
      const cues = timing[kind] || {};
      const hint = cues[id] ?? cues['*'];
      if (hint) return hint === 'ask' ? '' : hint;
      const previous = currentPhase(kind, id);
      if (previous) return previous;
      // Ao escolher aprovação na pergunta da Jade, acompanhe o início do atendimento.
      if (kind === 'ia' && id === 'aprovacao' &&
          staged.ia.some(key => key !== id) &&
          staged.ia.every(key => key === id || cues[key] === 'later')) return 'later';
      return 'first';
    }
    function reviewPlan() {
      staged ??= readSelections();
      revise.textContent = '← Voltar às funções';
      const retained = getCombined().some(key => !staged[key]);
      answer('O que vem primeiro?', 'Confira as etapas antes de substituir a seleção atual. Seu rascunho será mantido.' +
        (retained ? ' As demais soluções continuam no pedido.' : ''));
      reviewContext(Object.keys(staged));
      for (const [kind, ids] of Object.entries(staged)) {
        const group = document.createElement('fieldset');
        group.className = 'jp-stages';
        const legend = document.createElement('legend');
        legend.textContent = kinds[kind].name;
        group.append(legend);
        for (const id of ids) {
          const label = document.createElement('label');
          const select = document.createElement('select');
          select.dataset.kind = kind;
          select.dataset.id = id;
          select.autocomplete = 'off';
          select.setAttribute('aria-describedby', 'jp-status');
          const phase = edits[kind]?.[id] ?? suggestedPhase(kind, id);
          if (!phase) select.add(new Option('Escolher etapa', ''));
          select.add(new Option('Primeira entrega', 'first'));
          select.add(new Option('Para depois', 'later'));
          select.value = phase;
          label.append(kinds[kind].features[id][0], select);
          group.append(label);
        }
        panel.append(group);
      }
      submit.hidden = false;
      status.hidden = false;
      updatePlan();
    }
    function readPhases() {
      if (!staged) return null;
      const phases = {};
      for (const select of panel.querySelectorAll('select')) {
        const {kind, id} = select.dataset;
        (phases[kind] ??= {})[id] = select.value;
      }
      return phases;
    }

    // Só recoloque funções da solução em edição. Ao trocar de solução,
    // preservar o projeto anterior exigiria criar uma combinação diferente.
    function keepFeature(key, id) {
      if (staged) {
        staged[key].push(id);
        (edits[key] ??= {})[id] = currentPhase(key, id);
        reviewPlan();
        diff.open = true;
      } else {
        panel.querySelector(`input[data-kind="${key}"][value="${id}"]`).checked = true;
        updateSubmit();
      }
      diff.querySelector('summary').focus({preventScroll:true});
      diff.scrollIntoView({block:'nearest'});
    }

    const titles = {
      add:['Entra', 'Entram'], remove:['Sai', 'Saem'],
      move:['Muda de etapa', 'Mudam de etapa'], keep:['Continua', 'Continuam'],
    };
    function countsFor(groups) {
      const counts = [];
      for (const [type, names] of Object.entries(titles)) {
        const count = groups[type].length;
        if (type !== 'keep' && count) counts.push(count + ' ' + names[count === 1 ? 0 : 1].toLowerCase());
      }
      return counts.join(' · ');
    }

    function keepTask(key, id, from) {
      // Só altere o rascunho da sugestão. A seleção original ainda é necessária
      // para comparar as demais tarefas e para desfazer a aplicação.
      goalEdits[key] = {...tools.selectedGoals(key, goalEdits), [id]:from};
      if (staged) updatePlan();
      else updateSubmit();
      tasks.querySelector('summary').focus({preventScroll:true});
      tasks.scrollIntoView({block:'nearest'});
    }

    function taskComparison(groups) {
      const list = get('jp-task-list');
      const initial = tasks.hidden;
      tasks.hidden = !groups.length;
      list.replaceChildren();
      if (!groups.length) return;
      const tally = {add:[], remove:[], move:[], keep:[]};
      for (const {key, where, rows, enabled} of groups) {
        const section = document.createElement('div');
        const heading = document.createElement('strong');
        heading.textContent = where;
        section.append(heading);
        for (const {id, label, type, from, to} of rows) {
          tally[type].push(id);
          const row = document.createElement('div');
          row.dataset.task = id;
          row.dataset.change = type;
          const copy = document.createElement('div');
          const detail = document.createElement('span');
          const when = phase => tools.stages[phase];
          detail.textContent = type === 'move' ? when(from) + ' → ' + when(to) :
            titles[type][0] + ' · ' + when(to ?? from);
          copy.append(label, detail);
          row.append(copy);
          if (enabled && (type === 'remove' || type === 'move')) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = type === 'move' ? 'Manter etapa' : 'Manter';
            button.setAttribute('aria-label', button.textContent + ' · ' + label + ' · ' + when(from));
            button.addEventListener('click', () => keepTask(key, id, from));
            row.append(button);
          }
          section.append(row);
        }
        if (!enabled) {
          const note = document.createElement('small');
          note.textContent = 'A sugestão deixa essa integração com a IA fora do pedido.';
          section.append(note);
        }
        list.append(section);
      }
      get('jp-task-counts').textContent = countsFor(tally) || 'Mesmas tarefas e etapas';
      if (initial) tasks.open = !!(tally.remove.length || tally.move.length || (tally.add.length && groups.length === 1));
    }

    function updateComparison(selections, preview, disabled) {
      taskComparison(preview.groups);
      diff.hidden = disabled;
      if (disabled) return;
      const groups = preview.features;
      const list = get('jp-diff-list');
      list.replaceChildren();
      for (const [type, rows] of Object.entries(groups)) {
        if (!rows.length) continue;
        const name = titles[type][rows.length === 1 ? 0 : 1];
        const block = document.createElement('div');
        block.dataset.change = type;
        const title = document.createElement('strong');
        title.textContent = name;
        block.append(title);
        for (const key of new Set(rows.map(row => row.key))) {
          const line = document.createElement('p');
          const solution = document.createElement('b');
          solution.textContent = kinds[key].name;
          line.append(solution);
          const items = rows.filter(row => row.key === key);
          if (type === 'remove' && selections[key]) {
            for (const {id, label, from} of items) {
              const row = document.createElement('span');
              const button = document.createElement('button');
              button.type = 'button';
              button.textContent = 'Manter';
              button.setAttribute('aria-label', 'Manter ' + label);
              button.addEventListener('click', () => keepFeature(key, id));
              row.append(label + (from === 'later' ? ' (para depois)' : ''), button);
              line.append(row);
            }
          } else {
            line.append(items.map(({label, from, to}) => {
              if (type === 'move') return label + (from === 'later' ?
                ' (depois → primeira entrega)' : ' (primeira entrega → depois)');
              return label + (plan.hidden && (to || from) === 'later' ? ' (para depois)' : '');
            }).join(' · '));
          }
          block.append(line);
        }
        list.append(block);
      }
      const same = plan.hidden ? 'Mesmas funções e etapas' : 'Mesmas funções · revise as etapas';
      get('jp-counts').textContent = countsFor(groups) || same;
    }

    function updatePlan() {
      const selects = [...panel.querySelectorAll('select')];
      const unresolved = selects.some(select => !select.value);
      // O total inclui soluções já confirmadas que a sugestão não substitui.
      const phases = selects.map(select => select.value);
      for (const kind of getCombined()) {
        if (staged[kind]) continue;
        for (const id of Object.keys(kinds[kind].features)) {
          const phase = currentPhase(kind, id);
          if (phase) phases.push(phase);
        }
      }
      const first = phases.filter(phase => phase === 'first').length;
      const preview = compare(staged, readPhases(), changes, goalEdits);
      submit.disabled = unresolved || !first || preview.conflict;
      updateComparison(staged, preview, submit.disabled);
      status.classList.toggle('jp-warning', submit.disabled);
      status.textContent = unresolved ? 'Encontrei prazos diferentes para a mesma escolha. Selecione a etapa.' :
        preview.conflict ? conflictMessage(staged) :
        !first ? 'Escolha pelo menos uma função para a primeira entrega ou volte e adicione outra função.' :
        first + ' na primeira entrega · ' + (phases.length - first) + ' para depois';
    }
    function conflictMessage(selections) {
      return selections.ia ? 'Há tarefas de IA na primeira entrega. Inclua uma função de IA nessa etapa ou reveja as tarefas.' :
        'O atendimento com IA ficou para depois. Em “Editar tarefas e etapas”, reveja as tarefas da primeira entrega.';
    }
    function updateSubmit() {
      const selections = readSelections();
      const preview = compare(selections, null, changes, goalEdits);
      // Uma tarefa recuperada pode exigir IA antes do prazo atual.
      const review = Object.keys(selections).some(key => timing[key]) || (preview.conflict && !!selections.ia);
      plan.hidden = !review;
      submit.hidden = review;
      const button = review ? plan : submit;
      const blocked = preview.conflict && !selections.ia;
      status.hidden = !blocked;
      status.classList.toggle('jp-warning', blocked);
      status.textContent = blocked ? conflictMessage(selections) : '';
      button.disabled = blocked || !panel.querySelector('input:checked');
      for (const group of panel.querySelectorAll('details')) {
        const labels = [...group.querySelectorAll('input:checked')].map(input =>
          kinds[input.dataset.kind].features[input.value][0]);
        const description = group.querySelector('summary small');
        description.textContent = labels.join(' · ') || 'Selecione pelo menos uma função';
        description.classList.toggle('jp-missing', !labels.length);
        if (!labels.length) button.disabled = true;
      }
      updateComparison(selections, preview, button.disabled);
    }
    function clarify(kind, result, done = review, ids = result.hits[kind], pending = result.conflicts?.[kind] || []) {
      if (pending.length) {
        const [id, ...rest] = pending;
        const [label, detail] = kinds[kind].features[id];
        answer('Incluir “' + label + '”?', 'Fiquei em dúvida sobre essa função. Ela permite ' +
          detail[0].toLowerCase() + detail.slice(1) + '.');
        action('Sim, incluir', () => clarify(kind, result, done, [...ids, id], rest));
        action('Não, deixar de fora', () => clarify(kind, result, done, ids, rest));
        return;
      }
      if (ids.length) return recommend(kind, ids, result.askApproval, done);
      const available = Object.entries(kinds[kind].features)
        .filter(([id]) => !result.excluded[kind].includes(id));
      if (!available.length) {
        answer('O que mais você precisa?', 'Você deixou de fora todas as funções desta lista. Tente outra frase ou descreva o que falta no pedido manual.');
        action('Tentar outra frase', () => write());
        return;
      }
      answer(kinds[kind].name, 'Qual função é mais importante para começar? Você pode adicionar outras em seguida.');
      for (const [id, [label]] of available) {
        action(label, () => recommend(kind, [id], result.askApproval && id !== 'aprovacao', done));
      }
    }
    function recommend(kind, ids, askApproval, done = review) {
      if (kind === 'ia' && askApproval) {
        answer('A equipe precisa aprovar cada resposta?', 'Sugiro incluir ' +
          new Intl.ListFormat('pt-BR').format(ids.map(id => kinds.ia.features[id][0].toLowerCase())) + '.');
        action('Sim, revisar antes do envio', () => done(kind, [...ids,'aprovacao']));
        action('Não, seguir sem aprovação', () => done(kind, ids));
      } else done(kind, ids);
    }
    function combine(result) {
      const selections = {};
      function next(index) {
        if (index === result.combination.length) return reviewSelection(selections);
        clarify(result.combination[index], result, (kind, ids) => {
          selections[kind] = ids;
          next(index + 1);
        });
      }
      next(0);
    }
    function askGoals(group, result) {
      const keys = result.combination.length ? result.combination : result.options;
      const roles = tools.read(group);
      const enabled = tools.goalKeys(roles, keys);
      for (const key of Object.keys(tools.integrations)) {
        const previous = group.querySelector('[data-for="' + key + '"]');
        if (!enabled.includes(key)) {
          previous?.remove();
          continue;
        }
        if (previous) continue;
        const field = tools.goalField(key, result.goals[key], result.goalChoices[key], result.goalTiming[key]);
        group.querySelector('[data-tool="' + key + '"]').closest('label').after(field);
      }
    }
    function interpret() {
      const result = window.CMJadeInterpretar(text.value);
      saleExample = result.saleExample;
      timing = result.timing || {};
      const keys = Object.keys(result.existing || {});
      if (!keys.length) return propose(result);
      const question = keys.length === 1 ? 'Como ' + tools.names[keys[0]] + ' entra no projeto?' :
        'Como usar as ferramentas atuais?';
      const hasAI = [...result.options, ...result.combination].includes('ia');
      const canAsk = hasAI && keys.some(key => tools.integrations[key]);
      const hint = 'Ao integrar, marque as tarefas da IA ou decida depois.';
      answer(question, canAsk ? hint :
        'Escolha o que fazer com cada ferramenta. Só as opções que você confirmar entram no pedido.');
      const group = document.createElement('div');
      group.className = 'jp-tools';
      tools.render(group, result.existing);
      function checkGoals() {
        next.disabled = !!group.querySelector('select[aria-invalid=true]');
      }
      askGoals(group, result);
      checkGoals();
      group.addEventListener('change', ({target}) => {
        if (target.dataset.tool) askGoals(group, result);
        checkGoals();
      });
      panel.append(group);
      next.hidden = false;
      next.onclick = () => {
        changes = tools.read(group);
        saveGoals(group);
        // Corrigir “alterar” também corrige as soluções que serão oferecidas.
        const combined = result.combination.length > 1;
        const wanted = new Set(combined ? result.combination : result.options);
        const alternatives = !combined && wanted.size > 1;
        for (const key of keys) {
          if (!Object.hasOwn(kinds, key)) continue;
          if (result.existing[key] === 'change' && changes[key] !== 'change') wanted.delete(key);
          if (result.existing[key] !== 'change' && changes[key] === 'change') wanted.add(key);
        }
        const options = [...wanted];
        propose({...result, options, combination:alternatives ? [] : options});
      };
    }
    function sharedOption(run) {
      action('Nos dois, com a mesma agenda', run).id = 'jp-both-channels';
    }
    function propose(result) {
      if (result.combination?.length > 1) {
        answer('Vamos juntar as soluções?', 'Você pode montar um único pedido ou começar por uma das opções abaixo.');
        action('Combinar as ' + result.combination.length + ' soluções', () => combine(result)).id = 'jp-combine';
        for (const kind of result.combination) action(kinds[kind].name, () => clarify(kind, result));
        return;
      }
      if (result.options.length === 1) return clarify(result.options[0], result);
      if (!result.options.length) {
        if (result.askRecipient) {
          answer('Quem precisa do aviso?', 'Você pode avisar quem pediu o produto, a equipe da loja ou os dois.');
          const select = automacao => reviewSelection(result.includeStock ? {sistema:['estoque'], automacao} : {automacao});
          action('Quem pediu o produto', () => select(['reposicao']));
          action('A equipe da loja', () => select(['alerta']));
          action('Os dois', () => select(['alerta','reposicao']));
          return;
        }
        if (result.askRestock) {
          answer('O que vai voltar?', 'Se for um produto, você pode testar o aviso de reposição sem informar nenhum contato.');
          action('Produto de volta ao estoque', () => reviewSelection({sistema:['estoque'], automacao:['reposicao']}));
          action('É outro caso', () => write());
          return;
        }
        if (Object.keys(changes).length) {
          answer('O que você quer acrescentar?', 'Escolha uma solução para ver as funções ou edite sua frase para contar o que precisa.');
          showContext();
          for (const [key, project] of Object.entries(kinds)) {
            if (!result.refused?.includes(key)) action(project.name, () => clarify(key, result));
          }
          if (!panel.childElementCount) action('Tentar outra frase', () => write());
          return;
        }
        answer('Pode dar um exemplo?', 'Ainda não identifiquei uma função. Tente explicar uma tarefa, como registrar vendas ou responder dúvidas. Para outros assuntos, fale com a equipe.');
        action('Tentar outra frase', () => write());
        const contact = document.createElement('a');
        contact.href = '/contato';
        contact.target = '_blank';
        contact.rel = 'noopener';
        contact.textContent = 'Abrir contato em outra aba';
        panel.append(contact);
        return;
      }
      const schedule = result.options.length === 2 && ['ia','site'].every(key =>
        result.options.includes(key) && result.hits[key].length === 1 && result.hits[key][0] === 'agenda');
      answer(schedule ? 'Onde a pessoa vai agendar?' : 'Por onde vamos começar?',
        'Encontrei mais de um caminho. Escolha um para ver as funções sugeridas.');
      const channel = result.excluded.site.includes('whats') ? 'Com a Jade' : 'Pelo WhatsApp com a Jade';
      for (const kind of result.options) {
        const name = schedule ? (kind === 'ia' ? channel : 'Pelo site') : kinds[kind].name;
        action(name, () => clarify(kind, result));
      }
      // Uma alternativa explícita (“site ou Jade”) continua sendo uma escolha.
      if (schedule && !result.alternatives && !result.existing.site && !result.existing.ia) {
        sharedOption(() => combine({...result, combination:['site','ia']}));
      }
    }
    function open() {
      if (dialog.open) return;
      manual = false;
      write(false);
      dialog.showModal();
      if (!matchMedia('(pointer:coarse)').matches) text.focus({preventScroll:true});
    }
    function clearUndo() {
      undo = null;
      notice.hidden = true;
    }
    function clear() {
      clearUndo();
      draft = '';
      restore.hidden = true;
      text.value = '';
      write(false);
    }
    for (const button of document.querySelectorAll('.jp-open')) {
      button.hidden = false;
      button.addEventListener('click', open);
    }
    get('jp-close').addEventListener('click', () => dialog.close());
    get('jp-manual').addEventListener('click', () => {
      manual = true;
      dialog.close();
    });
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (!manual) return;
      const root = get('montar');
      root.focus({preventScroll:true});
      root.scrollIntoView();
    });
    profileButton.addEventListener('click', useProfile);
    window.addEventListener('cm:perfil', () => {
      if (profileStep && dialog.open) write();
      else updateProfile();
    });
    revise.addEventListener('click', () => {
      if (cancelGoals) return cancelGoals();
      if (staged) {
        const previous = staged;
        staged = null;
        revise.textContent = '← Editar minha frase';
        reviewSelection(previous);
      } else if (profileStep === 'review') useProfile();
      else write();
    });
    text.addEventListener('input', () => { suggest.disabled = !text.value.trim(); });
    // A frase original só existe nesta página. Testar vários exemplos em
    // sequência não deve substituir o rascunho por outro exemplo.
    function restoreDraft() {
      text.value = draft;
      draft = '';
      restore.hidden = true;
    }
    restore.addEventListener('click', () => {
      restoreDraft();
      write();
    });
    get('jp-samples').addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || !Object.hasOwn(examples, button.id)) return;
      if (!draft && text.value.trim() && !Object.values(examples).includes(text.value)) {
        draft = text.value;
        restore.hidden = false;
      }
      text.value = examples[button.id];
      write();
    });
    suggest.addEventListener('click', interpret);
    plan.addEventListener('click', reviewPlan);
    panel.addEventListener('change', ({target}) => {
      if (target.dataset.tool || target.dataset.goal || target.dataset.goalPhase) return;
      if (!staged) return updateSubmit();
      const {kind, id} = target.dataset;
      (edits[kind] ??= {})[id] = target.value;
      updatePlan();
    });
    submit.addEventListener('click', () => {
      const selections = staged || readSelections();
      const phases = readPhases();
      const keys = Object.keys(selections);
      if (submit.disabled || !keys.length) return;
      dialog.close();
      undo = apply(selections, phases, changes, goalEdits, saleExample);
      if (!undo) return;
      if (!profileStep) restoreDraft();
      notice.hidden = false;
      const sale = saleExample && selections.sistema?.includes('pedidos') && selections.sistema.includes('caixa') &&
        get('preview-screen').querySelector('[data-payment]');
      get('jp-preview').hidden = !sale && !get('preview-screen').querySelector('.pv-tools-demo');
      const label = keys.length > 1 ? keys.length + ' soluções' : kinds[keys[0]].name;
      notice.querySelector('span').textContent = phases ? 'Funções e etapas aplicadas' : 'Sugestão aplicada · ' + label;
    });
    get('jp-preview').addEventListener('click', () => {
      const screen = get('preview-screen');
      const target = screen.querySelector('[data-payment][aria-pressed=true], [data-delivery][aria-pressed=true], .pv-tools-demo .pv-btn');
      target?.focus({preventScroll:true});
      screen.closest('.build-preview').scrollIntoView({block:'start'});
    });
    get('jp-undo').addEventListener('click', () => undo?.());
    if (location.hash === '#jade') requestAnimationFrame(open);
    window.addEventListener('hashchange', () => {
      if (location.hash === '#jade') open();
    });
    return { clear, clearUndo };
  };
})();
