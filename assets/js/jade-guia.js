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
      options: [['Pedidos e estoque', 'pedidos'], ['Fechar as contas', 'contas'], ['Confirmações e remarcações', 'agenda'], ['Copiar dados entre sistemas', 'integrar']],
    },
    pedidos: {
      title: 'E se a última peça já estiver reservada?',
      text: 'A cliente quer o anel violeta no aro 16. Veja a Jade sugerir o azul no mesmo aro e peça um aviso para quando o violeta voltar.',
      example: {label:'Testar o aviso de estoque', url:'/monte-seu-projeto#aviso-estoque', image:'/assets/img/clients/leopoldina/anel-ametista.webp'},
      options: [['Do pedido ao caixa · Labs', '/labs#pedido'], ['Testar a Loja Inteligente', '/products/loja-inteligente#produto']],
      contact: '#loja-inteligente',
    },
    contas: {
      title: 'Quanto entrou no caixa?',
      text: 'Luísa vai pagar R$ 160 em duas vezes. Receba a entrada e veja quanto falta receber.',
      example: {label:'Simular no Labs', url:'/labs#parcelas'},
      options: [['Conhecer a Loja Inteligente', '/products/loja-inteligente']],
      contact: '#parcelas',
    },
    agenda: {
      title: 'Dá para trocar de horário?',
      text: 'Escolha 11h30 no site e confira a resposta da Jade. A reserva das 9h continua valendo até você confirmar a troca.',
      example: {label:'Simular uma remarcação', url:'/monte-seu-projeto#agenda-compartilhada'},
      options: [['Testar a lista de espera · Labs', '/labs-agenda#agenda'], ['Explorar automações', '/automacao']],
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
      <section class="jg-sale" hidden aria-label="Venda simulada em duas parcelas">
        <div class="jg-ticket">
          <div class="jg-total"><span>Venda simulada</span><strong>2 × R$ 80</strong></div>
          <div class="jg-parts"><span></span><span></span></div>
          <dl id="jg-balance">
            <div><dt>No caixa</dt><dd></dd></div>
            <div><dt>A receber</dt><dd></dd></div>
          </dl>
        </div>
        <p class="jg-result" tabindex="-1" aria-describedby="jg-balance"></p>
        <div class="jg-choices"></div>
      </section>
      <div class="jg-actions"></div>
      <div class="jg-bottom"></div>
      <p id="cm-jade-local">Respostas guiadas no navegador, sem atendimento ao vivo.</p>
    </div>`;

  const find = selector => dialog.querySelector(selector);
  const title = find('h2');
  const answer = find('.jg-answer');
  const sale = find('.jg-sale');
  const result = find('.jg-result');
  const choices = find('.jg-choices');
  const actions = find('.jg-actions');
  const bottom = find('.jg-bottom');
  const trail = [];
  const builder = document.querySelector('main.builder');
  const resume = '/monte-seu-projeto#montar';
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
  function preserveDraft(link) {
    if (!builder && !document.querySelector('main.labs, form.reach-compose, #plano-contato, .workbench textarea, [data-jade-draft]')) return;
    link.target = '_blank';
    link.rel = 'noopener';
    const notice = document.createElement('small');
    notice.textContent = 'Abre em nova aba';
    return notice;
  }

  function option(label, go) {
    const link = go.startsWith('/');
    const element = document.createElement(link ? 'a' : 'button');
    if (link) {
      element.href = go;
      if (go !== resume) element.dataset.jornadaLink = destination(go);
    } else {
      element.type = 'button';
      element.dataset.step = go;
    }
    element.textContent = label;
    if (go === '/monte-seu-projeto#labs-parcelas' || go === '/contato#parcelas') {
      const notice = preserveDraft(element);
      if (notice) {
        const copy = document.createElement('span');
        copy.append(label, notice);
        element.replaceChildren(copy);
      }
    }
    return element;
  }

  // Uma venda fictícia, sem saldo anterior. Só ações do visitante mudam as parcelas.
  const restart = ['Recomeçar', 'start'];
  const afterPayment = [['Devolver e estornar R$ 160', 'refunded'], restart];
  const refund = ['Devolver e estornar a entrada', 'returned'];
  const saleSteps = {
    start: {paid:0, parts:['Na retirada','Em 30 dias'], actions:[['Receber entrada de R$ 80', 'partial']]},
    partial: {paid:1, parts:['Recebida','A vencer'], text:'Você recebeu a entrada. A segunda parcela vence em 30 dias.',
      actions:[['Receber R$ 80', 'paid'], ['Simular atraso', 'late'], refund]},
    late: {paid:1, parts:['Recebida','Em atraso'], text:'O prazo de 30 dias passou. Os R$ 80 em aberto continuam sem juros neste exemplo.',
      actions:[['Receber R$ 80', 'paidLate'], refund]},
    paid: {paid:2, parts:['Recebida','Recebida'], text:'Luísa pagou as duas parcelas. A venda está quitada.', actions:afterPayment},
    paidLate: {paid:2, parts:['Recebida','Recebida'], text:'Luísa pagou a segunda parcela em atraso. A venda está quitada.', actions:afterPayment},
    returned: {paid:0, void:true, parts:['Estornada','Cancelada'], text:'Você devolveu R$ 80 e cancelou a parcela que ainda estava em aberto.', actions:[restart]},
    refunded: {paid:0, void:true, parts:['Estornada','Estornada'], text:'Você devolveu os R$ 160 das duas parcelas. O saldo da venda voltou a zero.', actions:[restart]},
  };
  function showSale(phase, focus = false) {
    const step = saleSteps[phase];
    const installment = 80;
    const cash = installment * step.paid;
    const due = step.void ? 0 : installment * (2 - step.paid);
    const [received, remaining] = sale.querySelectorAll('dd');
    sale.dataset.phase = phase;
    sale.querySelectorAll('.jg-parts span').forEach((part, i) => {
      part.textContent = (i + 1) + 'ª · ' + step.parts[i];
    });
    received.textContent = 'R$ ' + cash;
    remaining.textContent = 'R$ ' + due;
    answer.hidden = phase !== 'start';
    result.hidden = !step.text;
    result.textContent = step.text || '';
    choices.replaceChildren();
    for (const [label, next] of step.actions) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.sale = next;
      button.textContent = label;
      choices.append(button);
    }
    if (focus) {
      if (step.text) result.focus();
      else title.focus();
    }
  }

  function exampleLink({label, url, image}) {
    const link = option(label, url);
    link.className = 'jg-example';
    const copy = document.createElement('span');
    const note = preserveDraft(link) || document.createElement('small');
    if (!note.textContent) note.textContent = url === '/labs#parcelas' ? 'Outros valores e cenários' : 'Simulação';
    copy.append(note, label);
    const visual = document.createElement('span');
    visual.className = 'jg-preview';
    visual.setAttribute('aria-hidden', 'true');
    if (image) {
      const ring = document.createElement('img');
      ring.alt = '';
      ring.src = image;
      visual.append(ring);
    } else if (url === '/labs#parcelas') {
      visual.classList.add('jg-split');
      visual.textContent = '2×';
    } else {
      visual.innerHTML = '<span>MAI</span>12';
    }
    link.replaceChildren(visual, copy);
    return link;
  }

  function render() {
    const key = trail.at(-1) || 'inicio';
    const suggested = topics[profile?.simulacao];
    const topic = key === 'perfil' ? {
      title: profile.foco,
      text: suggested?.text || profile.action,
      example: suggested?.example,
      contact: suggested?.contact,
      options: [profile.demo, profile.solution, profile.example, ['Ver meu diagnóstico', '/diagnostico']].filter(Boolean),
    } : topics[key];
    find('.jg-trail').hidden = !trail.length;
    find('.jg-home').hidden = trail.length < 2;
    title.textContent = topic.title;
    answer.hidden = !topic.text;
    answer.textContent = topic.text || '';
    sale.hidden = (key === 'perfil' ? profile.simulacao : key) !== 'contas';
    if (!sale.hidden) showSale(sale.dataset.phase || 'start');
    actions.replaceChildren();
    if (topic.example) {
      actions.append(exampleLink(topic.example));
      if (builder) actions.append(option('Voltar ao meu projeto', resume));
    }
    if (profile && key === 'inicio') actions.append(option('Minha prioridade · ' + profile.foco, 'perfil'));
    const previous = trail.at(-2) === 'perfil' ? profile.simulacao : trail.at(-2);
    const contact = key === 'orcamento' ? topics[previous]?.contact : topic.contact;
    for (const [label, go] of topic.options) {
      if (go === '/monte-seu-projeto' || go === '/monte-seu-projeto#jade') {
        // Um visitante que já está montando o pedido não deve perder o rascunho.
        if (builder) {
          actions.append(option('Voltar ao meu projeto', resume));
          continue;
        }
        const from = { site:'site', pedidos:'sistema', contas:'labs-parcelas', integrar:'automacao', duvidas:'ia', agenda:'agenda' }[previous];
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
      delete sale.dataset.phase;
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
      if (link.target === '_blank') return;
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        if (link.hash === '#montar' && builder) {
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
    else if (button?.dataset.sale) showSale(button.dataset.sale, true);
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
