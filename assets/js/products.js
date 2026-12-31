(() => {
  const lab = document.querySelector('.lab[data-product]');
  if (!lab) return;
  const get = selector => lab.querySelector(selector);
  // Cenários fictícios. Só o código do setor influencia a demonstração.
  function currentSector() {
    const key = window.CMJornada?.perfil?.()?.setor;
    return ['comercio', 'saude', 'servicos', 'alimentos', 'industria'].includes(key) ? key : null;
  }
  let sector = currentSector();
  const hint = get('.hint');
  const defaultHint = hint.textContent;
  const heading = get('.lab-top span');
  const defaultHeading = heading.textContent;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  function animate(element, frames, duration, direction = 'normal') {
    if (!motion.matches || !element.animate || get('.workbench').hidden) return;
    element.getAnimations().forEach(animation => animation.cancel());
    element.animate(frames, { duration, direction, easing: 'ease-out' });
  }

  function status(message, complete = false) {
    get('.feedback').textContent = message;
    get('.lab-contact').hidden = !complete;
  }

  function jade() {
    const examples = {
      saude: {
        desk: 'Recepção da clínica',
        hint: 'Ajude a recepção a orientar sobre horários e modalidades de consulta. A equipe confere a agenda antes de confirmar.',
        rule: 'Regra da recepção',
        messages: [
          ['Luísa · Horário', 'Tem horário para consulta na sexta?', 'A recepção confirma a disponibilidade da agenda.', 'Oi, Luísa! A recepção confirma os horários. Você prefere de manhã ou à tarde?',
            'Confirme o período de preferência antes de oferecer um horário.',
            'Oi, Luísa! Vou conferir a agenda de sexta. Qual período funciona melhor para você?'],
          ['Caio · Consulta on-line', 'Como faço para entrar na videochamada?', 'O link é enviado depois da confirmação do horário.', 'Oi, Caio! Depois que o horário estiver confirmado, a recepção envia o link da videochamada.',
            'Confira se a consulta já foi confirmada antes de orientar sobre o link.',
            'Oi, Caio! A recepção envia o link após confirmar o horário. Você já recebeu a confirmação da consulta?'],
          ['Bia · Remarcação', 'Posso mudar meu horário para amanhã?', 'A equipe verifica a nova data antes de alterar a reserva.', 'Oi, Bia! Vou pedir à recepção que verifique as opções para amanhã. Seu horário atual continua reservado por enquanto.',
            'Verifique a nova data antes de liberar o horário atual.',
            'Oi, Bia! Qual período seria melhor amanhã? Vou consultar a agenda e manter seu horário atual enquanto isso.']
        ]
      },
      servicos: {
        desk: 'Agenda do salão',
        hint: 'Confira os horários do salão, ajuste a resposta e assuma a conversa quando o pedido depender da agenda da equipe.',
        rule: 'Regra do salão',
        messages: [
          ['Luísa · Corte', 'Vocês têm horário para corte no sábado?', 'O salão abre aos sábados das 9h às 14h. A equipe confirma as vagas.', 'Oi, Luísa! Aos sábados, atendemos das 9h às 14h. Qual horário você prefere? A equipe vai conferir a agenda.',
            'Pergunte o horário desejado e confira as vagas para corte.',
            'Oi, Luísa! No sábado, abrimos das 9h às 14h. Que horas seriam boas para o corte? Vou conferir se há vaga.'],
          ['Caio · Encaixe', 'Dá para me atender hoje sem agendar?', 'Encaixes dependem da disponibilidade do dia.', 'Oi, Caio! Posso pedir à equipe que verifique um encaixe para hoje. Em qual período você consegue vir?',
            'Confira a agenda de hoje antes de prometer um encaixe.',
            'Oi, Caio! Que horas você poderia vir hoje? Vou verificar se algum profissional tem disponibilidade.'],
          ['Bia · Evento', 'Vocês fazem penteado no local do evento?', 'A equipe avalia deslocamentos conforme a data e o bairro.', 'Oi, Bia! Qual é a data do evento e em que bairro ele vai acontecer? A equipe vai verificar a possibilidade de ir até lá.',
            'Confirme data e bairro para avaliar o deslocamento.',
            'Oi, Bia! Em qual bairro vai ser o evento e para quando você precisa do penteado? Vou verificar se conseguimos ir até lá.']
        ]
      },
      alimentos: {
        desk: 'Pedidos da cafeteria',
        hint: 'Confira o prazo para encomendas e explique como retirar o pedido. Se a quantidade for maior, passe a conversa para a cozinha.',
        rule: 'Regra da cafeteria',
        messages: [
          ['Luísa · Encomenda', 'Posso encomendar pão de queijo para amanhã?', 'Encomendas para o dia seguinte até as 16h.', 'Oi, Luísa! Aceitamos encomendas para amanhã até as 16h de hoje. Quantos pães de queijo você quer?',
            'Confira a quantidade e se ainda está dentro do prazo das 16h.',
            'Oi, Luísa! Para amanhã, o prazo de encomenda é hoje às 16h. Quantas unidades você quer? Vou conferir se ainda conseguimos preparar.'],
          ['Caio · Retirada', 'Onde pego a minha encomenda?', 'A retirada é no balcão ao lado do caixa, com o número do pedido.', 'Oi, Caio! É só apresentar o número do pedido no balcão ao lado do caixa.',
            'Oriente a retirada no balcão e lembre o cliente do número do pedido.',
            'Oi, Caio! Procure o balcão ao lado do caixa. Tenha o número do pedido em mãos para a retirada.'],
          ['Bia · Evento', 'Conseguem preparar 100 unidades para uma reunião?', 'A cozinha precisa avaliar pedidos acima de 50 unidades.', 'Oi, Bia! Para qual dia e horário você precisa das 100 unidades? Vou consultar a cozinha antes de confirmar.',
            'Confira com a cozinha se é possível preparar as 100 unidades a tempo.',
            'Oi, Bia! Para qual dia e horário é a reunião? Vou verificar com a cozinha se conseguimos preparar as 100 unidades.']
        ]
      },
      industria: {
        desk: 'Vendas da fábrica',
        hint: 'Oriente o comprador sobre quantidades e prazos. Quando as medidas fugirem do padrão, deixe a negociação com a equipe.',
        rule: 'Regra da fábrica',
        messages: [
          ['Luísa · Lote mínimo', 'Qual o pedido mínimo de caixas?', 'Lotes a partir de 20 caixas do mesmo tamanho.', 'Oi, Luísa! O pedido mínimo é de 20 caixas por tamanho. Quais medidas você procura?',
            'Confirme as medidas e a quantidade por tamanho.',
            'Oi, Luísa! Trabalhamos com lotes de pelo menos 20 caixas por tamanho. De quais medidas e quantidades você precisa?'],
          ['Caio · Prazo', 'Quanto tempo leva para produzir os tubos?', 'O prazo é calculado pela produção após a definição das medidas e do lote.', 'Oi, Caio! Quantos tubos você precisa e de quais medidas? Com isso, a produção consegue calcular o prazo.',
            'Peça as medidas e o volume do lote para consultar a produção.',
            'Oi, Caio! Para calcular o prazo, preciso das medidas e da quantidade de tubos. Pode me passar esses detalhes?'],
          ['Bia · Sob medida', 'Fazem caixas em medidas especiais?', 'Formatos especiais precisam de análise técnica.', 'Oi, Bia! Pode me passar o comprimento, a largura e a altura da caixa? A equipe técnica vai avaliar o formato.',
            'Peça as três medidas para a equipe técnica avaliar o formato.',
            'Oi, Bia! Quais são o comprimento, a largura e a altura da caixa? Vou levar as medidas à equipe técnica para avaliar o formato.']
        ]
      },
      comercio: {
        desk: 'Loja de roupas',
        hint: 'Confira a resposta sobre retirada ou troca de tamanho. Se o cliente pedir um desconto, assuma a negociação.',
        rule: 'Regra da loja',
        messages: [
          ['Luísa · Retirada', 'Oi! Posso buscar meu pedido no sábado?', 'Retiradas aos sábados, das 9h às 12h.', 'Oi, Luísa! Pode sim. No sábado, as retiradas são das 9h às 12h. Qual horário fica melhor para você?',
            'Combine um horário de retirada entre 9h e 12h.',
            'Oi, Luísa! Você consegue passar na loja no sábado entre 9h e 12h? Me diga o horário que prefere.'],
          ['Caio · Troca', 'A camiseta ficou grande. Posso trocar?', 'Para trocar o tamanho na loja, traga a peça com a etiqueta e o comprovante.', 'Oi, Caio! Para trocar o tamanho na loja, traga a camiseta com a etiqueta e o comprovante. Qual tamanho você precisa?',
            'Confira a etiqueta, o comprovante e o tamanho desejado.',
            'Oi, Caio! A camiseta está com a etiqueta e você tem o comprovante? Me diga o tamanho que procura para eu conferir na loja.'],
          ['Bia · Desconto', 'Se eu levar três, dá pra fazer um desconto?', 'Somente a equipe de vendas pode negociar descontos.', 'Oi, Bia! Vou chamar a equipe de vendas para conferir as condições para três peças.',
            'Confira com vendas se há desconto para as três peças.',
            'Oi, Bia! Quais são as três peças que você escolheu? Vou conferir as condições com a equipe de vendas antes de confirmar o valor.']
        ]
      }
    };
    const inbox = get('#inbox');
    const take = get('#take');
    const approve = get('#approve');
    const answer = get('#answer');
    const next = get('#next-chat');
    const note = get('#team-note');
    const useExample = get('#team-draft');
    let chats;
    const current = () => chats[inbox.selectedIndex];
    const voice = text => window.dispatchEvent(new CustomEvent('cm:voz', { detail: { id:'ouvir-jade', text } }));
    function load(changed = false) {
      const { question, rule, draft, human, manual, done } = current();
      get('#incoming').textContent = question;
      get('#policy').textContent = rule;
      get('.draft').classList.toggle('manual', manual);
      note.hidden = !manual || done;
      get('#team-next').textContent = current().task;
      useExample.hidden = note.hidden || !!human;
      if (note.hidden) answer.removeAttribute('aria-describedby');
      else answer.setAttribute('aria-describedby', 'team-next');
      get('.seal').hidden = !done;
      if (changed) {
        if (motion.matches && !done && !manual && get('.typing').getAnimations) {
          get('.typing').getAnimations({ subtree: true }).forEach(animation => { animation.currentTime = 0; });
        }
        animate(get('#incoming'), [
          { transform: 'translate(-8px, 6px)', opacity: 0.4 },
          { transform: 'translate(0, 0)', opacity: 1 }
        ], 280);
      }
      get('#author').textContent = done
        ? (manual ? 'Resposta da equipe' : 'Resposta aprovada')
        : (manual ? 'Sua resposta' : 'Rascunho da Jade');
      answer.value = manual ? human : draft;
      answer.readOnly = done;
      const original = current().original;
      voice(!manual && !done && draft === original ? original : '');
      take.hidden = approve.hidden = done;
      approve.disabled = done || !answer.value.trim();
      take.textContent = manual ? 'Voltar ao rascunho' : 'Assumir conversa';
      approve.textContent = manual ? 'Usar minha resposta' : 'Aprovar resposta';
      next.hidden = !done || chats.every(chat => chat.done);
      if (done) {
        status('Simulação concluída. Nenhuma mensagem foi enviada.', true);
      } else {
        status(manual ? 'Jade pausada. Escreva como você responderia.' : 'Aguardando sua revisão.');
      }
    }
    inbox.onchange = () => load(true);
    answer.oninput = () => {
      voice('');
      const chat = current();
      if (chat.manual) {
        chat.human = answer.value;
        useExample.hidden = !!answer.value;
      } else chat.draft = answer.value;
      approve.disabled = !answer.value.trim();
    };
    useExample.onclick = () => {
      const chat = current();
      if (chat.done || !chat.manual || answer.value) return;
      chat.human = chat.example;
      load();
      answer.focus();
      answer.setSelectionRange(0, 0);
      status('Exemplo inserido. Ajuste a resposta antes de concluir.');
    };
    take.onclick = () => {
      const chat = current();
      chat.manual = !chat.manual;
      load();
      // Mostre a pendência sem abrir o teclado. Tab leva ao campo de resposta.
      if (chat.manual && !chat.human) {
        useExample.focus({preventScroll:true});
        useExample.scrollIntoView({block:'center', behavior:'instant'});
      } else answer.focus();
    };
    approve.onclick = () => {
      current().done = true;
      inbox.selectedOptions[0].text = current().title + ' ✓';
      load();
      (next.hidden ? get('.lab-contact') : next).focus({ preventScroll: true });
    };
    next.onclick = () => {
      do {
        inbox.selectedIndex = (inbox.selectedIndex + 1) % chats.length;
      } while (current().done);
      load(true);
      inbox.focus();
    };
    return () => {
      const example = examples[sector] || examples.comercio;
      heading.textContent = sector ? example.desk : defaultHeading;
      hint.textContent = sector ? example.hint : defaultHint;
      get('.context b').textContent = example.rule;
      chats = example.messages.map(([title, question, rule, draft, task, example]) => ({
        title, question, rule, draft, task, example, original: draft, human: '', manual: false, done: false
      }));
      chats.forEach(({ title }, i) => { inbox.options[i].text = title; });
      inbox.selectedIndex = 0;
      load();
    };
  }

  function store() {
    const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const items = [...lab.querySelectorAll('.item')];
    const sell = get('#sell');
    const undo = get('#undo');
    const receipt = get('.receipt');
    const bag = get('.bag-scene');
    const pieces = [...bag.querySelectorAll('.piece')];
    function pack(i, adding) {
      const side = i ? -1 : 1;
      animate(pieces[i], [
        { transform: 'translate(0, 0)', opacity: 1 },
        { transform: `translate(${side * 50}px, -35px) rotate(${side * 16}deg) scale(.88)`, opacity: 1 },
        { transform: `translate(${side * 110}px, 6px) scale(.58)`, opacity: .8 }
      ], 470, adding ? 'normal' : 'reverse');
    }
    // O ícone da prateleira também é usado na animação da sacola.
    const catalogs = {
      comercio: {
        desk: 'Loja de roupas',
        hint: 'Monte uma venda de camisetas e bonés. Confira como cada peça altera o caixa e o estoque, inclusive ao desfazer o pedido.',
        products: [
          ['Camiseta', 80, 'uma camiseta', 'Camisetas'],
          ['Boné', 50, 'um boné', 'Bonés']
        ]
      },
      saude: {
        desk: 'Estúdio de bem-estar',
        hint: 'No balcão de um estúdio, uma cliente escolhe acessórios para a aula. Registre a venda e confira o novo saldo e o estoque.',
        products: [
          ['Garrafa', 45, 'uma garrafa', 'Garrafas', 'M18 5h12v6H18zM20 11v4l-5 6v17q0 4 4 4h10q4 0 4-4V21l-5-6v-4M15 23h18M15 34h18M19 28h4'],
          ['Tapete', 90, 'um tapete', 'Tapetes', 'M8 29 26 8a9 9 0 1 1 14 12L22 41M8 29a9 9 0 1 0 14 12A9 9 0 1 0 8 29M12 33a4 4 0 1 0 6 5 4 4 0 1 0-6-5M16 20q9-1 13 8M20 15q9-1 13 8']
        ]
      },
      servicos: {
        desk: 'Balcão do salão',
        hint: 'Depois do corte, a cliente leva produtos para casa. Ajuste as quantidades e confira como o pedido muda o estoque e o saldo do salão.',
        products: [
          ['Xampu', 40, 'um xampu', 'Xampus', 'M17 6h18v4M23 6v6M19 12h9v5h-9zM13 23q0-6 6-6h9q6 0 6 6v16q0 3-3 3H16q-3 0-3-3zM13 26h21M13 36h21M20 31h7'],
          ['Máscara', 55, 'uma máscara', 'Máscaras', 'M7 14h34v7H7zM9 21l2 14q0 3 4 3h18q4 0 4-3l2-14M18 28h12M21 32h6M12 14v-3h24v3']
        ]
      },
      alimentos: {
        desk: 'Cafeteria',
        hint: 'Um cliente pediu pão de queijo e café. Inclua a bebida, registre a venda e compare o saldo e as quantidades antes e depois.',
        products: [
          ['Pão de queijo', 6, 'um pão de queijo', 'Pães de queijo', 'M5 28Q5 12 22 11Q42 10 43 28Q43 39 24 39Q5 39 5 28ZM14 23l3-4 4 1M26 27l4-4 3 1M30 15l3 2M10 31l4 2M23 34h3'],
          ['Café', 8, 'um café', 'Cafés', 'M8 18h26v8a13 13 0 0 1-26 0ZM34 20h4a5 5 0 0 1 0 10h-4M6 41h33M14 13c-5-5 5-4 0-9M22 13c-5-5 5-4 0-9M30 13c-5-5 5-4 0-9']
        ]
      },
      industria: {
        desk: 'Fábrica de embalagens',
        hint: 'Monte um pedido de embalagens para expedição. Registre a venda, confira as unidades disponíveis e simule o cancelamento.',
        products: [
          ['Caixa', 12, 'uma caixa', 'Caixas', 'M5 14 24 5l19 9v20l-19 9-19-9zM5 14l19 9 19-9M24 23v20M14 10l19 9v7M10 30l7 3'],
          ['Tubo', 16, 'um tubo', 'Tubos', 'M12 11a12 6 0 1 0 24 0 12 6 0 1 0-24 0M12 11v26a12 6 0 0 0 24 0V11M12 32a12 6 0 0 0 24 0M12 16a12 6 0 0 0 24 0']
        ]
      }
    };
    const originalShapes = items.map(item => item.querySelector('svg path').getAttribute('d'));
    let products;
    const sales = [];
    let stock, quantity, balance;
    const total = () => quantity.reduce((sum, count, i) => sum + count * products[i][1], 0);
    function showReceipt(sale) {
      get('#receipt-order').textContent = 'Pedido ' + String(sales.length).padStart(2, '0');
      const lines = get('#receipt-items');
      lines.replaceChildren();
      sale.quantity.forEach((count, i) => {
        if (!count) return;
        const label = document.createElement('dt');
        label.textContent = `${count} × ${products[i][0]}`;
        const subtotal = document.createElement('small');
        subtotal.textContent = currency.format(count * products[i][1]);
        label.append(subtotal);
        const value = document.createElement('dd');
        value.textContent = `${sale.stock[i]} → ${stock[i]} em estoque`;
        lines.append(label, value);
      });
      get('#receipt-balance').textContent = `${currency.format(sale.balance)} → ${currency.format(balance)}`;
    }
    function draw() {
      items.forEach((item, i) => {
        item.querySelector('[data-stock]').textContent = stock[i];
        item.querySelector('output').value = quantity[i];
        item.querySelector('button:first-child').disabled = quantity[i] === 0;
        item.querySelector('button:last-child').disabled = quantity[i] >= stock[i];
      });
      get('#balance').textContent = currency.format(balance);
      const lastSale = sales.at(-1);
      const showLast = !total() && !!lastSale;
      get('#total-title').textContent = showLast ? 'Última venda' : 'Total da venda';
      get('#total').textContent = currency.format(showLast ? lastSale.amount : total());
      bag.classList.toggle('sold', showLast);
      get('#bag-count').textContent = quantity[0] + quantity[1];
      pieces.forEach((piece, i) => piece.classList.toggle('picked', quantity[i] > 0));
      receipt.hidden = !showLast;
      if (showLast) showReceipt(lastSale);
      sell.disabled = !total();
      undo.disabled = !sales.length;
    }
    items.forEach((item, i) => {
      item.querySelectorAll('button').forEach((button, index) => {
        button.onclick = () => {
          quantity[i] += index ? 1 : -1;
          draw();
          pack(i, index);
          if (!receipt.hidden) status('Última venda registrada. Selecione peças para uma nova venda.', true);
          else status(total() ? 'Venda em aberto. O caixa ainda não mudou.' : 'Escolha um item para começar.');
        };
      });
    });
    sell.onclick = () => {
      const amount = total();
      sales.push({ stock, quantity, balance, amount });
      balance += amount;
      stock = stock.map((n, i) => n - quantity[i]);
      quantity = [0, 0];
      draw();
      status(`Venda de ${currency.format(amount)} registrada. ${stock.some(Boolean) ? 'Estoque atualizado.' : 'Estoque esgotado.'}`, true);
      undo.focus({ preventScroll: true });
    };
    undo.onclick = () => {
      ({ stock, quantity, balance } = sales.pop());
      draw();
      status('Venda desfeita. Os itens voltaram ao estoque.');
      sell.focus({ preventScroll: true });
    };
    return () => {
      const catalog = catalogs[sector] || catalogs.comercio;
      heading.textContent = sector ? catalog.desk : defaultHeading;
      hint.textContent = sector ? catalog.hint : defaultHint;
      products = catalog.products;
      items.forEach((item, i) => {
        const [name, price, unit, plural, shape] = products[i];
        item.querySelector('svg path').setAttribute('d', shape || originalShapes[i]);
        item.querySelector('[data-item]').textContent = name;
        item.querySelector('[data-price]').textContent = currency.format(price);
        item.querySelector('button:first-child').setAttribute('aria-label', 'Tirar ' + unit);
        item.querySelector('output').setAttribute('aria-label', plural);
        item.querySelector('button:last-child').setAttribute('aria-label', 'Incluir ' + unit);
      });
      get('#receipt-items').replaceChildren();
      get('#receipt-balance').textContent = '';
      sales.length = 0;
      stock = [8, 5];
      quantity = [1, 0];
      balance = 240;
      draw();
      status('Ajuste as quantidades e registre o pedido.');
    };
  }

  function zuri() {
    const fields = { comercio: 'Moda', alimentos: 'Gastronomia', saude: 'Bem-estar', servicos: 'Beleza', industria: 'Embalagens' };
    const samples = {
      servicos: [
        ['Fio de Mel', 'Passos', 'Beleza'], ['Olhar Solar', 'Passos', 'Fotografia'],
        ['Ateliê Luar', 'Franca', 'Eventos'], ['Salão Jardim', 'Franca', 'Beleza'],
        ['Lente Livre', 'Ribeirão Preto', 'Fotografia'], ['Pátio Azul', 'Ribeirão Preto', 'Eventos']
      ],
      industria: [
        ['Dobra Azul', 'Passos', 'Embalagens'], ['Grão Puro', 'Passos', 'Alimentos'],
        ['Lume Verde', 'Franca', 'Cosméticos'], ['Papel Vivo', 'Franca', 'Embalagens'],
        ['Raiz Solar', 'Ribeirão Preto', 'Alimentos'], ['Essência Sul', 'Ribeirão Preto', 'Cosméticos']
      ]
    };
    const originalProfiles = [
      ['Linha de Sol', 'Passos', 'Moda'], ['Café da Praça', 'Passos', 'Gastronomia'],
      ['Estúdio Brisa', 'Franca', 'Bem-estar'], ['Trama Livre', 'Franca', 'Moda'],
      ['Horta na Mesa', 'Ribeirão Preto', 'Gastronomia'], ['Casa da Pausa', 'Ribeirão Preto', 'Bem-estar']
    ];
    const city = get('#city');
    const niche = get('#niche');
    const preview = get('#preview');
    const adjust = get('#adjust');
    const list = get('#profiles');
    const network = get('.network');
    const positions = [[28, 21], [72, 79], [72, 21], [28, 79], [12, 50], [88, 50]];
    const paths = positions.map(([x, y]) => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M50 50 Q${x < 50 ? 46 : 54} ${y} ${x} ${y}`);
      network.querySelector('svg').append(path);
      return path;
    });
    const excluded = new Set();
    // Evita que dois nomes da amostra tenham o mesmo marcador no mapa.
    const initial = name => name.startsWith('C') ? name.slice(0, 3) : name[0];
    // O mapa e a lista compartilham os mesmos controles e critérios de seleção.
    const nodes = positions.map(([x, y], i) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.style.left = x + '%';
      node.style.top = y + '%';
      node.onclick = () => list.querySelectorAll('input')[i].click();
      network.append(node);
      return node;
    });
    function updateNetwork(count) {
      const boxes = list.querySelectorAll('input');
      nodes.forEach((node, i) => {
        const box = boxes[i];
        node.hidden = !box;
        paths[i].classList.toggle('connected', !!box?.checked);
        if (!box) return;
        const [name, place, field] = matches.find(([key]) => key === box.value);
        node.textContent = initial(name);
        node.classList.toggle('abbreviated', node.textContent.length > 1);
        node.title = `${name} · ${place} · ${field}`;
        node.setAttribute('aria-label', node.title);
        node.disabled = preview.hidden;
        node.setAttribute('aria-pressed', String(box.checked));
      });
      const hub = get('#network-count');
      hub.textContent = count;
      animate(hub, [{ scale: '.86' }, { scale: '1.06' }, { scale: '1' }], 320);
    }
    let profiles, matches;
    function updateCount() {
      const count = matches.filter(([name]) => !excluded.has(name)).length;
      updateNetwork(count);
      get('#matches').textContent = count === 1 ? '1 perfil selecionado' : `${count} perfis selecionados`;
      preview.disabled = !count;
      if (!matches.length) status('Nenhum perfil na amostra. Altere a cidade ou o nicho.');
      else if (!count) status('Marque pelo menos um perfil para continuar.');
      else status(adjust.hidden ? 'Desmarque os perfis que quiser deixar de fora.' : 'Confira os perfis antes de confirmar a seleção.');
    }
    function filter() {
      matches = profiles.filter(([, c, n]) => (!city.value || c === city.value) && (!niche.value || n === niche.value));
      list.replaceChildren();
      for (const [name, place, field] of matches) {
        const row = document.createElement('li');
        const label = document.createElement('label');
        const detail = document.createElement('small');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.value = name;
        checkbox.checked = !excluded.has(name);
        checkbox.onchange = () => {
          if (checkbox.checked) excluded.delete(name);
          else excluded.add(name);
          updateCount();
        };
        detail.textContent = `${place} · ${field}`;
        label.dataset.initial = initial(name);
        label.classList.toggle('abbreviated', label.dataset.initial.length > 1);
        label.append(name, detail, checkbox);
        row.append(label);
        list.append(row);
      }
      list.scrollTop = 0;
      updateCount();
    }
    function edit() {
      city.disabled = niche.disabled = false;
      preview.hidden = false;
      preview.textContent = 'Revisar perfis';
      adjust.hidden = true;
      filter();
    }
    city.onchange = niche.onchange = filter;
    preview.onclick = () => {
      for (const box of list.querySelectorAll('input:not(:checked)')) box.closest('li').remove();
      list.scrollTop = 0;
      if (!adjust.hidden) {
        preview.hidden = preview.disabled = true;
        for (const box of list.querySelectorAll('input')) box.disabled = true;
        updateNetwork(list.children.length);
        status('Seleção confirmada na simulação. Nenhuma conta foi acessada.', true);
        adjust.focus({ preventScroll: true });
        return;
      }
      city.disabled = niche.disabled = true;
      adjust.hidden = false;
      preview.textContent = 'Confirmar seleção';
      updateCount();
    };
    adjust.onclick = () => { edit(); city.focus(); };
    return () => {
      excluded.clear();
      const field = fields[sector];
      profiles = samples[sector] || originalProfiles;
      const options = new Set(profiles.map(([, , name]) => name));
      niche.replaceChildren(new Option('Todos', ''), ...Array.from(options, name => new Option(name, name)));
      hint.textContent = field
        ? 'Comece com os perfis de ' + field.toLowerCase() + ' em todas as cidades. Experimente outro filtro ou toque nos pontos do mapa para ajustar a seleção.'
        : defaultHint;
      city.selectedIndex = field ? 0 : 1;
      niche.value = field || '';
      edit();
    };
  }
  const reset = { jade, 'loja-inteligente': store, zuri }[lab.dataset.product]();
  get('[data-reset]').onclick = reset;
  reset();
  get('.workbench').hidden = false;

  // O perfil pode ter sido apagado enquanto esta página estava no histórico.
  function syncSector() {
    const next = currentSector();
    if (sector === next) return;
    sector = next;
    reset();
  }
  window.addEventListener('cm:perfil', syncSector);
  window.addEventListener('pageshow', syncSector);
})();
