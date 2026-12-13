(() => {
  'use strict';
  // Respostas e texto editado existem só na memória desta página.
  const $ = (id) => document.getElementById(id);
  const questions = [
    {
      title: ['Qual é a área', 'da sua empresa?'],
      hint: 'Responda a cinco perguntas e veja por onde começar.',
      options: {
        comercio: 'Comércio e varejo', saude: 'Saúde e bem-estar', servicos: 'Serviços',
        alimentos: 'Alimentação', industria: 'Indústria', outro: 'Outra área',
      },
    },
    {
      title: ['Onde começa', 'o atendimento?'],
      hint: 'Escolha o canal por onde chega a maioria dos pedidos.',
      options: {
        whats: 'WhatsApp', insta: 'Instagram', site: 'Site ou loja virtual',
        balcao: 'Presencial', telefone: 'Telefone', outro: 'Outros canais',
      },
    },
    {
      title: ['O que mais', 'toma tempo?'],
      hint: 'Pense no que mais se repetiu na última semana.',
      options: {
        duvidas: 'Responder dúvidas', atrair: 'Buscar clientes', pedidos: 'Conferir pedidos',
        dados: 'Copiar dados', agenda: 'Confirmar horários', contas: 'Fechar as contas',
      },
    },
    {
      title: ['Quais ferramentas', 'vocês já usam?'],
      hint: 'Marque todas as opções que fazem parte da rotina.',
      multiple: true,
      options: {
        planilha: 'Planilhas', gestao: 'Sistema de gestão', crm: 'CRM',
        agenda: 'Agenda digital', loja: 'Loja virtual', nenhuma: 'Nenhuma dessas',
      },
    },
    {
      title: ['O que você quer', 'melhorar primeiro?'],
      hint: 'Essa prioridade vai orientar a sugestão de projeto.',
      options: {
        atrair: 'Atrair clientes', atender: 'Agilizar respostas', vendas: 'Controlar vendas',
        integrar: 'Integrar sistemas', agenda: 'Organizar a agenda', aberto: 'Quero uma sugestão',
      },
    },
  ];

  const plans = {
    atrair: {
      title: ['Um caminho até', 'o primeiro contato.'],
      step: 'Escolha um serviço ou produto, mostre como funciona e dê ao visitante um caminho direto para pedir mais informações.',
      solution: ['Presença digital', '/presenca-digital'],
      demo: ['Zuri', '/products/zuri#produto'],
    },
    atender: {
      title: ['Respostas com', 'a sua voz.'],
      step: 'Separe as três dúvidas mais comuns. Escreva uma resposta para cada uma e defina quando a equipe precisa assumir a conversa.',
      solution: ['Inteligência artificial', '/inteligencia-artificial'],
      demo: ['Jade', '/products/jade#produto'],
    },
    vendas: {
      title: ['Da venda', 'ao caixa.'],
      step: 'Acompanhe uma venda do pedido ao recebimento. Simule também um cancelamento e confira o que deve mudar no caixa e no estoque.',
      solution: ['Software sob medida', '/software-sob-medida'],
      demo: ['Loja Inteligente', '/products/loja-inteligente#produto'],
    },
    integrar: {
      title: ['Um registro,', 'menos retrabalho.'],
      step: 'Siga um pedido e marque onde a equipe digita o mesmo dado duas vezes. Comece pela transferência que mais se repete.',
      solution: ['Automação', '/automacao'],
    },
    agenda: {
      title: ['Do pedido', 'à confirmação.'],
      step: 'Desenhe o percurso de um pedido de horário. Defina quem consulta a disponibilidade, confirma a reserva e cuida de uma remarcação.',
      solution: ['Automação', '/automacao'],
    },
  };
  const priorities = { duvidas:'atender', atrair:'atrair', pedidos:'vendas', dados:'integrar', agenda:'agenda', contas:'vendas' };
  const examples = {
    comercio: ['Joias Leopoldina', '/portfolio/joias-leopoldina'],
    saude: ['Fernanda Lemos', '/portfolio/fernanda-lemos'],
    servicos: ['Lívia Lopes', '/portfolio/livia-lopes'],
    alimentos: ['Restaurant System', '/portfolio/restaurant-system'],
    industria: ['Auto Elétrica Avelar', '/portfolio/auto-eletrica-avelar'],
    outro: ['Portal de serviços', '/portfolio/portal-de-servicos'],
  };
  const sources = {
    whats: 'pelo WhatsApp', insta: 'pelo Instagram', site: 'pelo site',
    balcao: 'presencialmente', telefone: 'por telefone', outro: 'por outros canais',
  };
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
    a.target = '_blank';
    a.rel = 'noopener';
    a.setAttribute('aria-label', item[0] + ' (abre em outra aba)');
  };
  function recommend() {
    const [[sector], [channel], [pain], stack, [goal]] = answers;
    const priority = goal === 'aberto' ? priorities[pain] : goal;
    const plan = plans[priority];
    const retail = ['comercio', 'alimentos'].includes(sector);
    let example = examples[sector];
    let demo = plan.demo;
    let solution = plan.solution;
    let action = plan.step;
    if (priority === 'vendas' && (!retail || pain === 'contas')) {
      action = 'Escolha um recebimento e ligue o cadastro do cliente ao valor, ao vencimento e à confirmação de pagamento. Confira como identificar pendências.';
      example = ['JP Mix CRM', '/portfolio/jp-mix-crm'];
      if (!retail) demo = null;
    }
    if (priority === 'integrar') {
      if (retail) demo = plans.vendas.demo;
      if (sector !== 'alimentos') example = ['JP Mix CRM', '/portfolio/jp-mix-crm'];
    }
    if (priority === 'agenda' && channel === 'whats') demo = plans.atender.demo;
    if (priority === 'atender' && sector === 'outro') {
      example = ['Transcritor WPP', '/portfolio/transcritor-wpp'];
    }
    if (priority === 'atrair' && channel === 'insta') {
      action = 'Escolha um público para alcançar no Instagram. Prepare uma página que responda à dúvida mais comum desse público e facilite o primeiro contato.';
    }
    if (sector === 'saude' && ['atrair','agenda'].includes(priority)) {
      solution = ['Site para saúde', '/sites-para-profissionais-de-saude'];
      action = 'Mostre as modalidades de consulta e como pedir um horário. Combine com a recepção quem confirma o agendamento, sem solicitar dados clínicos pelo site.';
      demo = null;
    } else if (sector === 'comercio' && ['vendas','atrair'].includes(priority)) {
      solution = ['Comércio e varejo', '/tecnologia-para-comercio'];
    }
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
    if (answers[step]?.length) { step++; display(); }
  });
  $('back').addEventListener('click', () => { step--; display(); });
  $('review').addEventListener('click', () => { step = 0; display(); });
  $('reset').addEventListener('click', () => {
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
    if (step === 0) {
      selectSector();
      display();
    }
  });
  selectSector();
  display(true);
  $('alternative').hidden = true;
  $('survey').hidden = false;
})();
