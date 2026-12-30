(() => {
  'use strict';
  // Apenas códigos de opções fechadas. O rascunho do WhatsApp nunca entra no armazenamento.
  const key = 'cm:diagnostico:v1';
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
      demo: ['Agenda interativa', '/labs-agenda#agenda'],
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
  function valid(answers) {
    return Array.isArray(answers) && answers.length === questions.length && questions.every((q, i) => {
      const a = answers[i];
      return Array.isArray(a) && a.length > 0 && (q.multiple || a.length === 1)
        && new Set(a).size === a.length && (!a.includes('nenhuma') || a.length === 1)
        && a.every(code => typeof code === 'string' && Object.hasOwn(q.options, code));
    });
  }
  function respostas() {
    try {
      const data = JSON.parse(sessionStorage.getItem(key));
      if (valid(data)) return data;
    } catch { /* O visitante pode ter bloqueado o armazenamento. */ }
    return null;
  }
  function sugerir(answers) {
    const [[sector], [channel], [pain], , [goal]] = answers;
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
    if (priority === 'atender' && sector === 'outro') {
      example = ['Transcritor WPP', '/portfolio/transcritor-wpp'];
    }
    if (priority === 'atrair' && channel === 'insta') {
      action = 'Escolha um público para alcançar no Instagram. Prepare uma página que responda à dúvida mais comum desse público e facilite o primeiro contato.';
    }
    if (sector === 'saude' && ['atrair','agenda'].includes(priority)) {
      solution = ['Site para saúde', '/sites-para-profissionais-de-saude'];
      action = 'Mostre as modalidades de consulta e como pedir um horário. Combine com a recepção quem confirma o agendamento, sem solicitar dados clínicos pelo site.';
      if (priority === 'atrair') demo = null;
    } else if (sector === 'comercio' && ['vendas','atrair'].includes(priority)) {
      solution = ['Comércio e varejo', '/tecnologia-para-comercio'];
    }
    // O exemplo de estoque só se aplica a pedidos no varejo, não a contas a receber.
    let simulacao = null;
    if (priority === 'agenda') simulacao = 'agenda';
    if (priority === 'vendas' && pain === 'contas') simulacao = 'contas';
    if (priority === 'vendas' && sector === 'comercio' && pain === 'pedidos') simulacao = 'pedidos';
    return {
      setor: sector, canal: channel, prioridade: priority, simulacao,
      area: questions[0].options[sector], foco: questions[4].options[priority],
      plan, solution, action, example, demo,
    };
  }
  const perfil = () => {
    const a = respostas();
    return a && sugerir(a);
  };
  function salvar(answers) {
    if (!valid(answers)) return;
    try { sessionStorage.setItem(key, JSON.stringify(answers)); }
    catch { return; }
    window.dispatchEvent(new Event('cm:perfil'));
  }
  function esquecer() {
    try { sessionStorage.removeItem(key); }
    catch { return; }
    window.dispatchEvent(new Event('cm:perfil'));
  }
  window.CMJornada = { perfil, salvar, esquecer, respostas, sugerir, questions, sources };
  if (document.querySelector('#plano-contato')) return;
  document.documentElement.classList.remove('cm-pending');

  const path = location.pathname.replace(/(?:index)?\.html$/, '');
  const main = document.querySelector('main');
  const hero = document.querySelector('.page .intro');
  const nav = document.querySelector('header .nav-cta');
  if (!main || !nav) return;

  // Guarde a ordem original, inclusive quando a página volta do cache do navegador.
  const collections = ['.services-list', '.product-grid', '.sv-products > div:last-child', '.fp-index ol']
    .map(selector => document.querySelector(selector)).filter(Boolean)
    .map(group => ({ group, elements:[...group.children] }));
  const choices = [...document.querySelectorAll('#escolha summary')];
  const originalChoice = choices.find(item => item.parentElement.open);
  const baseline = nav.href;
  const originalTarget = nav.target;
  const intro = hero?.querySelector('p');
  const mainAction = hero?.querySelector('.pill');
  const original = intro?.textContent;
  let active;
  let panel;

  function prioritize(p) {
    const focus = [p?.example[1], p?.demo?.[1].split('#')[0], p?.plan.solution[1]];
    const rank = url => {
      const position = focus.indexOf(url);
      return position === -1 ? focus.length : position;
    };
    for (const {group, elements} of collections) {
      const url = el => (el.matches('a') ? el : el.querySelector('a')).getAttribute('href');
      const sorted = p ? [...elements].sort((a,b) => rank(url(a)) - rank(url(b))) : elements;
      for (const [i, el] of sorted.entries()) {
        const a = el.matches('a') ? el : el.querySelector('a');
        const number = el.querySelector('.fp-number');
        const recommended = !!p && focus.includes(url(el));
        if (recommended) {
          a.dataset.jornadaLink = url(el).startsWith('/portfolio/') ? 'projeto' : url(el).startsWith('/products/') ? 'produto' : 'servico';
        } else delete a.dataset.jornadaLink;
        if (number) number.textContent = String(i + 1).padStart(2, '0');
        el.classList.toggle('cm-first', recommended);
        if (group.children[i] !== el) group.insertBefore(el, group.children[i]);
      }
    }
    const choice = p ? choices.find(item => item.parentElement.querySelector('a')?.getAttribute('href') === p.plan.solution[1]) : originalChoice;
    if (choice) choice.parentElement.open = true;
    if (hero) {
      const summaries = {
        atender: 'Teste como responder às dúvidas mais frequentes e quando passar a conversa para a equipe.',
        vendas: 'Veja como uma venda muda o estoque e o caixa ou explore um projeto de controle financeiro.',
        atrair: 'Explore caminhos para seu público encontrar a empresa e fazer o primeiro contato.',
        integrar: 'Descubra como levar um pedido de uma etapa para a outra sem digitar tudo de novo.',
        agenda: 'Explore como receber pedidos de horário e organizar as confirmações da equipe.',
      };
      intro.textContent = p ? summaries[p.prioridade] : original;
      mainAction.firstChild.textContent = p ? 'Meu diagnóstico ' : 'Fazer diagnóstico ';
      if (p) mainAction.dataset.jornadaLink = 'resultado';
      else delete mainAction.dataset.jornadaLink;
    }
  }
  function update() {
    const p = perfil();
    const snapshot = JSON.stringify(p);
    if (snapshot === active || (!active && !p)) return;
    active = snapshot;
    panel?.remove();
    document.querySelector('.cm-off')?.remove();
    document.documentElement.classList.toggle('cm-adapted', !!p);
    prioritize(p);
    if (path !== '/contato') {
      // Exibir primeiro a mensagem local no formulário. Nunca anexar respostas ao link externo.
      nav.href = p ? '/contato' : baseline;
      nav.target = p ? '_self' : originalTarget;
      if (p) nav.dataset.jornadaLink = 'contato';
      else delete nav.dataset.jornadaLink;
    }
    if (!p) return;

    panel = document.createElement('aside');
    panel.className = 'cm-plan';
    panel.setAttribute('aria-label', 'Suas sugestões');
    panel.innerHTML = `
      <div class="wrap">
        <div class="cm-goal">
          <svg width="27" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M14 26V7M10 26V15L5 10M18 26V15L23 10"/><circle cx="5" cy="8" r="2"/><circle cx="14" cy="5" r="2"/><circle cx="23" cy="8" r="2"/></svg>
          <div><span></span><strong></strong></div>
        </div>
        <div class="cm-related"></div>
        <div class="cm-tools"><a href="/diagnostico" data-jornada-link="resultado">Ver diagnóstico</a>
          <button type="button" title="Desativar e apagar escolhas desta aba">Desativar<span class="cm-sr"> personalização e apagar minhas escolhas desta aba</span></button>
        </div>
      </div>`;
    panel.querySelector('.cm-goal span').textContent = p.area;
    panel.querySelector('.cm-goal strong').textContent = p.foco;
    for (const [kind, item] of [['servico',p.solution],[p.demo?.[1].startsWith('/labs') ? 'labs' : 'produto',p.demo],['projeto',p.example],['contato',['Conversar', '/contato']]]) {
      if (!item || path === item[1].split('#')[0]) continue;
      const link = document.createElement('a');
      link.href = item[1];
      link.dataset.jornadaLink = kind;
      link.textContent = item[0];
      panel.querySelector('.cm-related').append(link);
    }
    panel.querySelector('button').addEventListener('click', () => {
      const y = panel.getBoundingClientRect().top;
      esquecer();
      const confirmation = document.createElement('div');
      confirmation.className = 'cm-off';
      confirmation.tabIndex = -1;
      confirmation.textContent = 'Personalização desativada. Escolhas apagadas desta aba.';
      if (hero) document.querySelector('main .page').after(confirmation);
      else main.before(confirmation);
      confirmation.focus({preventScroll:true});
      if (y < 0) confirmation.scrollIntoView({block:'nearest'});
    });
    if (hero) document.querySelector('main .page').after(panel);
    else main.before(panel);
  }
  window.addEventListener('cm:perfil', update);
  window.addEventListener('pageshow', event => {
    if (event.persisted) window.dispatchEvent(new Event('cm:perfil'));
  });
  update();
})();
