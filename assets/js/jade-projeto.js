(() => {
  'use strict';

  const examples = [
    'Quero confirmar consultas pelo WhatsApp e passar exceções para a recepção.',
    'Preciso controlar o estoque e o caixa e ver relatórios de vendas.',
    'Quero um site com fotos, catálogo e um botão de WhatsApp.',
    'Quero receber pedidos por formulário, salvar em planilha e avisar a equipe.',
  ];

  window.CMJadeProjeto = (kinds, apply) => {
    const get = id => document.getElementById(id);
    const dialog = get('jade');
    if (!dialog?.showModal || !window.CMJadeInterpretar) return;
    const text = get('jp-text');
    const panel = get('jp-options');
    const title = get('jp-title');
    const submit = get('jp-apply');
    const notice = get('jp-change');
    const suggest = get('jp-suggest');
    let choice, undo, manual = false;

    function write(focus = true) {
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
    }
    function review(kind, selected) {
      const project = kinds[kind];
      choice = kind;
      answer(project.name, 'Ajuste as funções antes de aplicar. Essa seleção substitui as funções desse tipo de projeto. Seu rascunho será preservado.');
      for (const [id, [label, detail]] of Object.entries(project.features)) {
        const row = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.autocomplete = 'off';
        input.value = id;
        input.checked = selected.includes(id);
        const copy = document.createElement('span');
        const small = document.createElement('small');
        small.textContent = detail;
        copy.append(label,small);
        row.append(input,copy);
        panel.append(row);
      }
      submit.hidden = false;
      updateSubmit();
    }
    function updateSubmit() {
      submit.disabled = !panel.querySelector('input:checked');
    }
    function clarify(kind, result) {
      const ids = result.hits[kind];
      if (!ids.length) {
        answer(kinds[kind].name, 'Qual função é mais importante para começar? Você pode adicionar outras em seguida.');
        for (const [id, [label]] of Object.entries(kinds[kind].features)) {
          action(label, () => review(kind, [id]));
        }
      } else if (kind === 'ia' && result.askApproval) {
        answer('A equipe precisa aprovar cada resposta?', 'Sugiro incluir ' +
          new Intl.ListFormat('pt-BR').format(ids.map(id => kinds.ia.features[id][0].toLowerCase())) + '.');
        action('Sim, revisar antes do envio', () => review(kind, [...ids,'aprovacao']));
        action('Não, seguir sem aprovação', () => review(kind, ids));
      } else review(kind, ids);
    }
    function interpret() {
      const result = window.CMJadeInterpretar(text.value);
      if (result.options.length === 1) return clarify(result.options[0], result);
      if (!result.options.length) {
        answer('Pode dar um exemplo?', 'Ainda não identifiquei uma função. Tente explicar uma tarefa, como registrar vendas ou responder dúvidas. Para outros assuntos, fale com a equipe.');
        action('Tentar outra frase', () => write());
        const contact = document.createElement('a');
        contact.href = '/contato';
        contact.target = '_blank';
        contact.rel = 'noopener';
        contact.textContent = 'Abrir contato em outra aba ↗';
        panel.append(contact);
        return;
      }
      const schedule = result.options.length === 2 && ['ia','site'].every(key =>
        result.options.includes(key) && result.hits[key].length === 1 && result.hits[key][0] === 'agenda');
      answer(schedule ? 'Onde a pessoa vai agendar?' : 'Por onde vamos começar?',
        'Encontrei mais de um caminho. Escolha um para ver as funções sugeridas.');
      for (const kind of result.options) {
        const name = schedule ? (kind === 'ia' ? 'Pelo WhatsApp com a Jade' : 'Pelo site') : kinds[kind].name;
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
    get('jp-revise').addEventListener('click', () => write());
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
      const ids = [...panel.querySelectorAll('input:checked')].map(input => input.value);
      if (!ids.length) return;
      dialog.close();
      undo = apply(choice, ids);
      if (!undo) return;
      text.value = '';
      notice.hidden = false;
      notice.querySelector('span').textContent = 'Sugestão aplicada · ' + kinds[choice].name;
    });
    get('jp-undo').addEventListener('click', () => undo?.());
    if (location.hash === '#jade') requestAnimationFrame(open);
    window.addEventListener('hashchange', () => {
      if (location.hash === '#jade') open();
    });
    return { clear, clearUndo };
  };
})();
