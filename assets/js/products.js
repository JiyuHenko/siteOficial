(() => {
  const lab = document.querySelector('.lab[data-product]');
  if (!lab) return;
  const get = selector => lab.querySelector(selector);
  const status = message => { get('.feedback').textContent = message; };

  function jade() {
    const examples = [
      ['Oi! Posso buscar meu pedido no sábado?', 'Retiradas aos sábados, das 9h às 12h.', 'Oi, Luísa! Pode sim. No sábado, as retiradas são das 9h às 12h. Qual horário fica melhor para você?'],
      ['A camiseta ficou grande. Posso trocar?', 'Para trocar o tamanho na loja, traga a peça com a etiqueta e o comprovante.', 'Oi, Caio! Para trocar o tamanho na loja, traga a camiseta com a etiqueta e o comprovante. Qual tamanho você precisa?'],
      ['Se eu levar três, dá pra fazer um desconto?', 'Somente a equipe de vendas pode negociar descontos.', 'Oi, Bia! Vou chamar a equipe de vendas para conferir as condições para três peças.']
    ];
    const inbox = get('#inbox');
    const take = get('#take');
    const approve = get('#approve');
    const answer = get('#answer');
    let manual, draftText, humanText;
    function load() {
      const [question, rule, draft] = examples[inbox.selectedIndex];
      manual = false;
      draftText = draft;
      humanText = '';
      get('#incoming').textContent = question;
      get('#policy').textContent = rule;
      get('#author').textContent = 'Rascunho da Jade';
      answer.value = draft;
      answer.readOnly = false;
      take.disabled = approve.disabled = false;
      approve.textContent = 'Aprovar resposta';
      take.textContent = 'Assumir conversa';
      status('Aguardando sua revisão.');
    }
    inbox.onchange = load;
    answer.oninput = () => { approve.disabled = !answer.value.trim(); };
    take.onclick = () => {
      if (manual) humanText = answer.value;
      else draftText = answer.value;
      manual = !manual;
      get('#author').textContent = manual ? 'Sua resposta' : 'Rascunho da Jade';
      answer.value = manual ? humanText : draftText;
      approve.disabled = !answer.value.trim();
      take.textContent = manual ? 'Voltar ao rascunho' : 'Assumir conversa';
      approve.textContent = manual ? 'Usar minha resposta' : 'Aprovar resposta';
      status(manual ? 'Jade pausada. Escreva como você responderia.' : 'Aguardando sua revisão.');
      answer.focus();
    };
    approve.onclick = () => {
      answer.readOnly = take.disabled = approve.disabled = true;
      get('#author').textContent = manual ? 'Resposta da equipe' : 'Resposta aprovada';
      status('Simulação concluída. Nenhuma mensagem foi enviada.');
    };
    return () => { inbox.selectedIndex = 0; load(); };
  }

  function store() {
    const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const items = [...lab.querySelectorAll('.item')];
    const sell = get('#sell');
    const undo = get('#undo');
    const sales = [];
    let stock, quantity, balance;
    const total = () => quantity[0] * 80 + quantity[1] * 50;
    function draw() {
      items.forEach((item, i) => {
        item.querySelector('[data-stock]').textContent = stock[i];
        item.querySelector('output').value = quantity[i];
        item.querySelector('button:first-child').disabled = quantity[i] === 0;
        item.querySelector('button:last-child').disabled = quantity[i] >= stock[i];
      });
      get('#balance').textContent = currency.format(balance);
      get('#total').textContent = currency.format(total());
      sell.disabled = !total();
      undo.disabled = !sales.length;
    }
    items.forEach((item, i) => {
      item.querySelectorAll('button').forEach((button, index) => {
        button.onclick = () => {
          quantity[i] += index ? 1 : -1;
          draw();
          status(total() ? 'Venda em aberto. O caixa ainda não mudou.' : 'Escolha uma peça para começar.');
        };
      });
    });
    sell.onclick = () => {
      sales.push({ stock, quantity, balance });
      const amount = total();
      balance += amount;
      stock = stock.map((n, i) => n - quantity[i]);
      quantity = [0, 0];
      draw();
      status(`Venda de ${currency.format(amount)} registrada. ${stock.some(Boolean) ? 'Estoque atualizado.' : 'Estoque esgotado.'}`);
    };
    undo.onclick = () => {
      ({ stock, quantity, balance } = sales.pop());
      draw();
      status('Venda desfeita. As peças voltaram ao estoque.');
    };
    return () => {
      sales.length = 0;
      stock = [8, 5];
      quantity = [1, 0];
      balance = 240;
      draw();
      status('Ajuste as quantidades e registre o pedido.');
    };
  }

  function zuri() {
    const profiles = [
      ['Linha de Sol', 'Passos', 'Moda'], ['Café da Praça', 'Passos', 'Gastronomia'],
      ['Estúdio Brisa', 'Franca', 'Bem-estar'], ['Trama Livre', 'Franca', 'Moda'],
      ['Horta na Mesa', 'Ribeirão Preto', 'Gastronomia'], ['Casa da Pausa', 'Ribeirão Preto', 'Bem-estar']
    ];
    const city = get('#city');
    const niche = get('#niche');
    const preview = get('#preview');
    const adjust = get('#adjust');
    let matches;
    function filter() {
      matches = profiles.filter(([, c, n]) => (!city.value || c === city.value) && (!niche.value || n === niche.value));
      const list = get('#profiles');
      list.replaceChildren();
      for (const [name, place, field] of matches) {
        const row = document.createElement('li');
        const detail = document.createElement('small');
        detail.textContent = `${place} · ${field}`;
        row.dataset.initial = name[0];
        row.append(name, detail);
        list.append(row);
      }
      get('#matches').textContent = matches.length === 1 ? '1 perfil na seleção' : `${matches.length} perfis na seleção`;
      preview.disabled = !matches.length;
      status(matches.length ? 'Somente os perfis da amostra aparecem aqui.' : 'Nenhum perfil na amostra. Altere a cidade ou o nicho.');
    }
    function edit() {
      city.disabled = niche.disabled = false;
      preview.textContent = 'Revisar critérios';
      adjust.hidden = true;
      filter();
    }
    city.onchange = niche.onchange = filter;
    preview.onclick = () => {
      if (!adjust.hidden) {
        preview.disabled = true;
        status('Seleção confirmada na simulação. Nenhuma conta foi acessada.');
        return;
      }
      city.disabled = niche.disabled = true;
      adjust.hidden = false;
      preview.textContent = 'Confirmar seleção';
      status(`Confira a seleção para ${niche.value || 'todos os nichos'} em ${city.value || 'todas as cidades'}.`);
    };
    adjust.onclick = () => { edit(); city.focus(); };
    return () => { city.selectedIndex = 1; niche.selectedIndex = 0; edit(); };
  }
  const reset = { jade, 'loja-inteligente': store, zuri }[lab.dataset.product]();
  get('[data-reset]').onclick = reset;
  reset();
  get('.workbench').hidden = false;
})();
