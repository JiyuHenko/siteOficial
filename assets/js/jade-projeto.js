(() => {
  'use strict';

  const examples = [
    'Quero confirmar consultas pelo WhatsApp e passar exceções para a recepção.',
    'Preciso controlar o estoque e o caixa e ver relatórios de vendas.',
    'Quero um site com fotos, catálogo e um botão de WhatsApp.',
    'Quero receber pedidos por formulário, salvar em planilha e avisar a equipe.',
    'Quero um site com catálogo, um sistema para controlar o estoque e uma IA para responder dúvidas.',
  ];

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

  window.CMJadeProjeto = (kinds, apply, getCombined) => {
    const get = id => document.getElementById(id);
    const dialog = get('jade');
    if (!dialog?.showModal || !window.CMJadeInterpretar || !get('jp-profile')) return;
    const text = get('jp-text');
    const panel = get('jp-options');
    const title = get('jp-title');
    const submit = get('jp-apply');
    const notice = get('jp-change');
    const suggest = get('jp-suggest');
    const profileButton = get('jp-profile');
    const revise = get('jp-revise');
    let undo, manual = false;
    let profileStep = null;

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
      for (const [label, kind, ids] of path.options) {
        action(label, () => {
          profileStep = 'review';
          revise.textContent = '← Trocar minha resposta';
          recommend(kind, ids, true);
        });
      }
    }

    function write(focus = true) {
      profileStep = null;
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
      submit.hidden = true;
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
    function review(kind, selected) {
      reviewSelection({[kind]:selected});
    }
    function reviewSelection(selections) {
      const keys = Object.keys(selections);
      const multiple = keys.length > 1;
      const keep = getCombined().filter(key => !keys.includes(key));
      const hint = multiple ? 'Abra cada solução para ajustar as funções.' : 'Confira as funções.';
      const retained = keep.length ? ' As outras soluções do pedido serão mantidas.' : '';
      answer(multiple ? 'Confira as ' + keys.length + ' soluções' : kinds[keys[0]].name,
        hint + ' Ao aplicar, você troca a seleção atual pela sugestão e mantém seu rascunho.' + retained);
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
      submit.hidden = false;
      updateSubmit();
    }
    function updateSubmit() {
      submit.disabled = !panel.querySelector('input:checked');
      for (const group of panel.querySelectorAll('details')) {
        const labels = [...group.querySelectorAll('input:checked')].map(input =>
          kinds[input.dataset.kind].features[input.value][0]);
        const description = group.querySelector('summary small');
        description.textContent = labels.join(' · ') || 'Selecione pelo menos uma função';
        description.classList.toggle('jp-missing', !labels.length);
        if (!labels.length) submit.disabled = true;
      }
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
    function interpret() {
      const result = window.CMJadeInterpretar(text.value);
      if (result.combination?.length > 1) {
        answer('Vamos juntar as soluções?', 'Você pode montar um único pedido ou começar por uma das opções abaixo.');
        action('Combinar as ' + result.combination.length + ' soluções', () => combine(result)).id = 'jp-combine';
        for (const kind of result.combination) action(kinds[kind].name, () => clarify(kind, result));
        return;
      }
      if (result.options.length === 1) return clarify(result.options[0], result);
      if (!result.options.length) {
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
      if (profileStep === 'review') useProfile();
      else write();
    });
    text.addEventListener('input', () => { suggest.disabled = !text.value.trim(); });
    document.querySelectorAll('#jp-samples button').forEach((button, i) => {
      button.addEventListener('click', () => {
        text.value = examples[i];
        write();
      });
    });
    suggest.addEventListener('click', interpret);
    panel.addEventListener('change', updateSubmit);
    submit.addEventListener('click', () => {
      const selections = {};
      for (const input of panel.querySelectorAll('input:checked')) {
        (selections[input.dataset.kind] ??= []).push(input.value);
      }
      const keys = Object.keys(selections);
      if (submit.disabled || !keys.length) return;
      dialog.close();
      undo = apply(selections);
      if (!undo) return;
      if (!profileStep) text.value = '';
      notice.hidden = false;
      const label = keys.length > 1 ? keys.length + ' soluções' : kinds[keys[0]].name;
      notice.querySelector('span').textContent = 'Sugestão aplicada · ' + label;
    });
    get('jp-undo').addEventListener('click', () => undo?.());
    if (location.hash === '#jade') requestAnimationFrame(open);
    window.addEventListener('hashchange', () => {
      if (location.hash === '#jade') open();
    });
    return { clear, clearUndo };
  };
})();
