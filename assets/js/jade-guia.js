(() => {
  'use strict';
  const triggers = document.querySelectorAll('[data-abrir-jade]');
  if (!triggers.length || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  // As opções são fechadas. A sequência dura apenas enquanto o guia está aberto.
  const topics = {
    inicio: {
      title: 'O que você quer melhorar?',
      options: [
        ['Atrair novos clientes', 'atrair'],
        ['Agilizar o atendimento', 'atender'],
        ['Organizar a operação', 'organizar'],
        ['Descrever meu projeto', '/monte-seu-projeto#jade'],
        ['Ver projetos por área', 'projetos'],
        ['Ainda estou em dúvida', 'diagnostico'],
      ],
    },
    atrair: {
      title: 'Onde começa o contato?',
      text: 'Um site ajuda quem já procura seu serviço. Se você quer encontrar novas pessoas no Instagram, o primeiro passo é definir o público.',
      options: [
        ['Quero criar ou renovar meu site', 'site'],
        ['Quero alcançar pessoas no Instagram', 'instagram'],
      ],
    },
    site: {
      title: 'O que mostrar no site?',
      text: 'Comece pela dúvida que mais aparece antes de fechar negócio. No site da Fernanda Lemos, por exemplo, o visitante entende como funciona o acompanhamento antes de marcar a consulta.',
      options: [
        ['Ver as telas do site da Fernanda', '/portfolio/fernanda-lemos#telas'],
        ['Conhecer o serviço de criação de sites', '/presenca-digital'],
      ],
    },
    instagram: {
      title: 'Quem você quer alcançar?',
      text: 'Pense em quem costuma comprar de você e em quais assuntos esse público acompanha. Na simulação da Zuri, você escolhe os critérios para encontrar perfis no Instagram.',
      options: [['Experimentar a Zuri', '/products/zuri#produto'], ['Conhecer a Zuri', '/products/zuri']],
      contact: '#zuri',
    },
    atender: {
      title: 'O que chega pelo WhatsApp?',
      text: 'Escolha uma situação da sua rotina. Você pode testar cada uma com exemplos fictícios.',
      options: [['Dúvidas de clientes', 'duvidas'], ['Pedidos de horário', 'agenda'], ['Pedidos de compra', 'pedidos']],
    },
    duvidas: {
      title: 'Quando a equipe assume?',
      text: 'Horários e formas de pagamento podem ter respostas prontas. Já uma exceção, como um desconto especial, pode pedir a aprovação de alguém. Experimente decidir quando intervir.',
      options: [['Testar respostas da Jade', '/products/jade#produto'], ['Conhecer a Jade', '/products/jade']],
      contact: '#jade',
    },
    organizar: {
      title: 'Onde está o retrabalho?',
      options: [['Vendas, estoque e caixa', 'pedidos'], ['Confirmações e remarcações', 'agenda'], ['Copiar dados entre sistemas', 'integrar']],
    },
    pedidos: {
      title: 'Do pedido ao caixa',
      text: 'Um item reservado ainda está na loja, mas já saiu do saldo disponível. No Labs, faça uma reserva e depois cancele para ver como o estoque muda.',
      options: [['Simular um pedido', '/labs#pedido'], ['Testar a Loja Inteligente', '/products/loja-inteligente#produto']],
      contact: '#loja-inteligente',
    },
    agenda: {
      title: 'E se um horário ficar livre?',
      text: 'Experimente confirmar um horário, remarcar e depois cancelar. Veja como a equipe pode oferecer a vaga a quem está na lista de espera.',
      options: [['Experimentar a agenda', '/labs-agenda#agenda'], ['Explorar automações', '/automacao']],
      contact: '#agenda',
    },
    integrar: {
      title: 'Um cadastro, dois sistemas',
      text: 'Escolha um dado que a equipe digita duas vezes. Identifique onde ele nasce e quem precisa recebê-lo. Essa é uma boa primeira integração para avaliar com a equipe.',
      options: [['Conhecer as automações', '/automacao'], ['Explorar software sob medida', '/software-sob-medida'], ['Ver o projeto JP Mix CRM', '/portfolio/jp-mix-crm']],
    },
    projetos: {
      title: 'Qual é a sua área?',
      options: [
        ['Comércio · Joias Leopoldina', '/portfolio/joias-leopoldina#telas'],
        ['Saúde · Fernanda Lemos', '/portfolio/fernanda-lemos#telas'],
        ['Serviços · Lívia Lopes', '/portfolio/livia-lopes#telas'],
        ['Alimentação · Restaurant System', '/portfolio/restaurant-system'],
        ['Explorar todo o portfólio', '/portfolio/'],
      ],
    },
    diagnostico: {
      title: 'Por onde começar?',
      text: 'Responda a cinco perguntas sobre o seu negócio para ver uma sugestão de projeto e um exemplo do portfólio. Você escolhe se quer usar o resultado nesta aba.',
      options: [['Fazer o diagnóstico', '/diagnostico'], ['Comparar soluções', '/solucoes']],
    },
    orcamento: {
      title: 'Quanto custa o projeto?',
      text: 'O valor depende do que você precisa construir. Conte o que toma tempo hoje, quais ferramentas já usa e o que precisa funcionar primeiro. Você pode revisar a mensagem antes de abrir o WhatsApp.',
      options: [['Montar meu pedido de orçamento', '/monte-seu-projeto'], ['Preparar minha mensagem', '/contato'], ['Fazer o diagnóstico', '/diagnostico']],
    },
  };

  const dialog = document.createElement('dialog');
  dialog.className = 'cm-jade';
  dialog.setAttribute('aria-labelledby', 'cm-jade-name');
  dialog.setAttribute('aria-describedby', 'cm-jade-local');
  dialog.innerHTML = `
    <div class="jg-head">
      <img src="/assets/img/products/jade/small.webp" width="96" height="64" alt="">
      <div><strong id="cm-jade-name">Jade</strong><span>Guia da Custom Mind</span></div>
      <button type="button" aria-label="Fechar guia da Jade" class="jg-close">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg>
      </button>
    </div>
    <div class="jg-body">
      <div class="jg-trail">
        <button type="button" class="jg-back">← Voltar</button>
        <button type="button" class="jg-home">Início do guia</button>
      </div>
      <h2 tabindex="-1" autofocus></h2>
      <p class="jg-answer"></p>
      <div class="jg-actions"></div>
      <div class="jg-bottom"></div>
      <p id="cm-jade-local">Respostas guiadas no navegador, sem atendimento ao vivo.</p>
    </div>`;

  const find = selector => dialog.querySelector(selector);
  const title = find('h2');
  const answer = find('.jg-answer');
  const actions = find('.jg-actions');
  const bottom = find('.jg-bottom');
  const trail = [];
  let opener;
  let profile;
  let anchor;

  function destination(url) {
    if (url.startsWith('/monte-seu-projeto')) return 'configurador';
    if (url.startsWith('/labs')) return 'labs';
    if (url.startsWith('/portfolio')) return 'projeto';
    if (url.startsWith('/products')) return 'produto';
    if (url.startsWith('/contato')) return 'contato';
    if (url === '/diagnostico') return 'resultado';
    return 'servico';
  }
  function option(label, go) {
    const link = go.startsWith('/');
    const element = document.createElement(link ? 'a' : 'button');
    if (link) {
      element.href = go;
      element.dataset.jornadaLink = destination(go);
    } else {
      element.type = 'button';
      element.dataset.step = go;
    }
    element.textContent = label;
    return element;
  }

  function render() {
    const key = trail.at(-1) || 'inicio';
    const topic = key === 'perfil' ? {
      title: profile.foco,
      text: profile.action,
      options: [profile.demo, profile.solution, profile.example, ['Ver meu diagnóstico', '/diagnostico']].filter(Boolean),
    } : topics[key];
    find('.jg-trail').hidden = !trail.length;
    find('.jg-home').hidden = trail.length < 2;
    title.textContent = topic.title;
    answer.hidden = !topic.text;
    answer.textContent = topic.text || '';
    actions.replaceChildren();
    if (profile && key === 'inicio') actions.append(option('Minha prioridade · ' + profile.foco, 'perfil'));
    const contact = key === 'orcamento' ? topics[trail.at(-2)]?.contact : topic.contact;
    for (const [label, go] of topic.options) {
      if (go === '/monte-seu-projeto' || go === '/monte-seu-projeto#jade') {
        // Um visitante que já está montando o pedido não deve perder o rascunho.
        if (document.querySelector('main.builder')) {
          actions.append(option('Voltar ao meu projeto', '/monte-seu-projeto#montar'));
          continue;
        }
        const from = { site:'site', pedidos:'sistema', integrar:'automacao', duvidas:'ia', agenda:'agenda' }[trail.at(-2)];
        if (from) {
          actions.append(option(label, go + '#' + from));
          continue;
        }
      }
      actions.append(option(label, go === '/contato' && contact ? go + contact : go));
    }
    bottom.hidden = key === 'orcamento';
    bottom.replaceChildren(option('Quanto custa?', 'orcamento'), option('Falar com a equipe', '/contato' + (topic.contact || '')));
    dialog.scrollTop = 0;
    if (dialog.open) title.focus({preventScroll:true});
  }

  for (const button of triggers) {
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => {
      if (!dialog.isConnected) document.body.append(dialog);
      opener = button;
      profile = window.CMJornada?.perfil();
      trail.length = 0;
      render();
      dialog.showModal();
      dialog.scrollTop = 0;
    });
    button.hidden = false;
  }
  // O Escape do guia não deve mudar a cena da home ao fundo.
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') event.stopPropagation();
  });
  dialog.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link) {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        if (link.hash === '#montar' && document.querySelector('main.builder')) {
          event.preventDefault();
          anchor = document.getElementById('montar');
          anchor.scrollIntoView();
        } else if (link.pathname === location.pathname && link.hash) anchor = document.getElementById(link.hash.slice(1));
        dialog.close();
      }
      return;
    }
    const button = event.target.closest('button');
    if (button?.classList.contains('jg-close') || event.target === dialog) dialog.close();
    else if (button) {
      if (button.classList.contains('jg-home')) trail.length = 0;
      else if (button.classList.contains('jg-back')) trail.pop();
      else trail.push(button.dataset.step);
      render();
    }
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    trail.length = 0;
    profile = null;
    // O menu móvel recolhe ao abrir o guia. Só devolver o foco se não houve navegação.
    if (anchor) {
      if (!anchor.hasAttribute('tabindex')) {
        anchor.tabIndex = -1;
        anchor.addEventListener('blur', event => event.target.removeAttribute('tabindex'), {once:true});
      }
      anchor.focus({preventScroll:true});
      anchor = null;
    } else if (document.activeElement === document.body || dialog.contains(document.activeElement)) {
      const target = opener?.getClientRects().length ? opener : document.querySelector('.studio-menu, #menuBtn');
      target?.focus({preventScroll:true});
    }
    dialog.remove();
  });
})();
