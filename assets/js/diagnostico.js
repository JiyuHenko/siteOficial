(() => {
  'use strict';
  const session = window.CMJornada;
  if (!session) return;
  const { questions, sources } = session;
  const $ = (id) => document.getElementById(id);
  const tools = {
    planilha: 'Use uma cópia da planilha com exemplos fictícios para testar o fluxo.',
    gestao: 'Confira quais dados o sistema de gestão já permite consultar ou exportar.',
    crm: 'Confira quais informações do CRM podem ser reaproveitadas pela equipe.',
    agenda: 'Use a agenda atual como referência para horários livres e confirmações.',
    loja: 'Verifique o que já fica registrado na loja virtual antes de criar outro cadastro.',
    nenhuma: 'Faça um teste com a equipe usando um exemplo fictício antes de escolher a ferramenta.',
  };
  const answers = questions.map(() => []);
  function selectSector() {
    const preset = location.hash.slice(1);
    if (!['comercio', 'saude'].includes(preset)) return;
    answers[0] = [preset];
  }

  let step = 0;
  let previousDraft = '';
  const label = (i, key = answers[i][0]) => questions[i].options[key];
  const title = (node, [main, accent]) => {
    const em = document.createElement('em');
    em.textContent = accent;
    node.replaceChildren(main + ' ', em);
  };
  const link = (id, item) => {
    const a = $(id);
    a.hidden = !item;
    if (!item) return;
    a.querySelector('strong').textContent = item[0];
    a.href = item[1];
    a.dataset.jornadaLink = item[1].startsWith('/labs') ? 'labs' : {service:'servico',demo:'produto',example:'projeto'}[id];
  };
  // Sem perfil, o próprio link identifica a solução escolhida. O resumo fica nesta aba.
  const projects = {
    agenda: ['agenda', 'Montar projeto de agenda'],
    atrair: ['site', 'Planejar meu site'],
    atender: ['ia', 'Planejar atendimento com IA'],
    vendas: ['sistema', 'Planejar meu sistema'],
    integrar: ['automacao', 'Planejar uma automação'],
  };
  function showPreference(priority = session.sugerir(answers).prioridade) {
    const enabled = !!session.perfil();
    const [route, label] = projects[priority];
    const project = $('build-project');
    project.href = '/monte-seu-projeto' + (enabled ? '' : '#' + route);
    project.querySelector('strong').textContent = label;
    $('personalize').checked = enabled;
    $('storage-note').textContent = enabled
      ? 'Exemplos e projetos adaptados nesta aba. Desmarque para apagar suas escolhas.'
      : 'Usar as cinco respostas nesta aba para adaptar as demonstrações e o contato. O texto editado fica só nesta página.';
    for (const a of document.querySelectorAll('.references a')) {
      // Uma nova aba não herda o perfil. Sem personalização, mantenha o resumo aberto.
      if (enabled) {
        a.removeAttribute('target');
        a.removeAttribute('rel');
      } else {
        a.target = '_blank';
        a.rel = 'noopener';
      }
    }
  }
  $('personalize').addEventListener('change', () => {
    const save = $('personalize').checked;
    if (save) session.salvar(answers);
    else session.esquecer();
    showPreference();
    if (save && !$('personalize').checked) {
      $('storage-note').textContent = 'O navegador não permitiu guardar as escolhas. Você ainda pode testar os exemplos e usar seu resumo.';
    }
  });
  function recommend() {
    const profile = session.sugerir(answers);
    const { setor: sector, canal: channel, prioridade: priority, plan, example, demo, solution, action } = profile;
    const stack = answers[3];
    if (session.perfil()) session.salvar(answers);
    showPreference(priority);
    const preferred = { agenda:'agenda', atrair:'loja', atender:'crm', vendas:'gestao', integrar:'planilha' }[priority];
    const tool = stack.includes(preferred) ? preferred : stack[0];
    const items = stack.map(key => key === 'crm' ? 'CRM' : label(3, key).toLowerCase());
    const equipment = items.length > 1 ? items.slice(0, -1).join(', ') + ' e ' + items.at(-1) : items[0];
    const focus = label(4, priority).toLowerCase();
    $('area').textContent = label(0);
    title($('suggestion'), plan.title);
    $('reason').textContent = action;
    const challenge = label(2).toLowerCase();
    $('context').textContent = 'Hoje, ' + challenge + ' é o que mais toma tempo. Para ' + focus + ', comece por um atendimento ' + sources[channel] + '.';
    $('first').textContent = tools[tool];
    link('service', solution);
    link('demo', demo);
    link('example', example);
    const segment = sector === 'outro' ? '' : 'Minha área é ' + label(0).toLowerCase() + '. ';
    const message = [
      'Olá, Custom Mind! ' + segment + 'Quero conversar sobre como ' + focus + '.',
      'Atendemos principalmente ' + sources[channel] + '. O que mais toma tempo é ' + challenge + '.',
      stack.includes('nenhuma') ? '' : 'Hoje usamos ' + equipment + '.',
      'Como vocês podem ajudar?',
    ].filter(Boolean).join('\n');
    const edited = $('draft').value.trim() && $('draft').value !== previousDraft;
    if (!edited) {
      $('draft').value = message;
      $('draft').setCustomValidity('');
    }
    $('feedback').textContent = edited && message !== previousDraft
      ? 'Mantivemos o texto que você editou. Confira se ele reflete as novas respostas.' : '';
    previousDraft = message;
  }

  function progress() {
    const selected = answers[step].length > 0;
    $('next').disabled = !selected;
    const count = step + Number(selected);
    document.querySelectorAll('.meter i').forEach((bar, i) => {
      bar.classList.toggle('done', i < count);
      bar.classList.toggle('current', i === step);
    });
    window.dispatchEvent(new CustomEvent('cm:circuitos', {detail: count}));
  }
  function display(initial = false) {
    const done = step === questions.length;
    $('questions').hidden = document.querySelector('.portrait').hidden = done;
    $('result').hidden = $('plano-contato').hidden = !done;
    document.querySelector('.guide').classList.toggle('complete', done);
    if (done) recommend();
    else {
      const q = questions[step];
      $('count').textContent = '0' + (step + 1) + ' / 05';
      title($('question'), q.title);
      $('hint').textContent = q.hint;
      $('answers').replaceChildren();
      for (const [key, text] of Object.entries(q.options)) {
        const option = document.createElement('label');
        const input = document.createElement('input');
        input.type = q.multiple ? 'checkbox' : 'radio';
        input.name = 'choice';
        input.autocomplete = 'off';
        input.value = key;
        input.checked = answers[step].includes(key);
        const mark = document.createElement('span');
        mark.setAttribute('aria-hidden', 'true');
        option.append(input, mark, text);
        $('answers').append(option);
      }
      $('next').firstElementChild.textContent = step === questions.length - 1 ? 'Ver sugestão' : 'Continuar';
      $('back').hidden = step === 0;
      $('local').hidden = step !== 0;
      progress();
    }
    window.dispatchEvent(new CustomEvent('cm:diagnostico', {detail: {step:step + 1}}));
    if (!initial) {
      $(done ? 'suggestion' : 'question').focus({preventScroll:true});
      if (window.scrollY > 0) window.scrollTo(0, 0);
    }
  }
  $('answers').addEventListener('change', ({target}) => {
    const active = [...$('answers').querySelectorAll('input:checked')];
    if (target.checked && questions[step].multiple) {
      for (const input of active) {
        if (input !== target && (target.value === 'nenhuma' || input.value === 'nenhuma')) input.checked = false;
      }
    }
    answers[step] = active.filter(input => input.checked).map(input => input.value);
    progress();
  });
  $('next').addEventListener('click', () => {
    if (!answers[step]?.length) return;
    // Depois da primeira resposta o atalho não pode sobrescrever o setor ao voltar.
    if (step === 0 && ['#comercio','#saude'].includes(location.hash) && location.protocol.startsWith('http')) {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
    step++;
    display();
  });
  $('back').addEventListener('click', () => { step--; display(); });
  $('review').addEventListener('click', () => { step = 0; display(); });
  $('reset').addEventListener('click', () => {
    session.esquecer();
    answers.forEach(a => a.length = 0);
    $('draft').value = previousDraft = '';
    if (location.hash && location.protocol.startsWith('http')) history.replaceState(null, '', location.pathname + location.search);
    step = 0;
    display();
  });
  $('draft').addEventListener('input', () => {
    $('feedback').textContent = '';
    $('draft').setCustomValidity('');
  });
  $('plano-contato').addEventListener('submit', event => {
    if ($('draft').value.trim()) return;
    event.preventDefault();
    $('draft').setCustomValidity('Escreva uma mensagem antes de abrir o WhatsApp.');
    $('draft').reportValidity();
  });
  $('copy').addEventListener('click', async () => {
    const text = $('draft').value;
    if (!text.trim()) return $('draft').focus();
    try {
      await navigator.clipboard.writeText(text);
      $('feedback').textContent = 'Texto copiado.';
    } catch {
      $('draft').focus();
      $('draft').select();
      $('feedback').textContent = 'Texto selecionado. Use a opção de copiar do seu dispositivo.';
    }
  });
  window.addEventListener('hashchange', () => {
    if (['#comercio','#saude'].includes(location.hash)) {
      step = 0;
      selectSector();
      display();
    }
  });
  function resume() {
    const saved = session.respostas();
    if (saved) {
      saved.forEach((a, i) => answers[i] = [...a]);
      if (!['#comercio','#saude'].includes(location.hash)) step = questions.length;
    }
    selectSector();
    display(true);
  }
  resume();
  // Ao voltar pelo histórico, respeite uma remoção feita em outra página.
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    if (session.perfil()) resume();
    else if ($('personalize').checked) $('reset').click();
  });
  $('alternative').hidden = true;
  $('survey').hidden = false;
})();
