(() => {
  const lab = document.querySelector('.lab[data-product]');
  if (!lab) return;
  const get = selector => lab.querySelector(selector);
  function status(message, complete = false) {
    get('.feedback').textContent = message;
    get('.lab-contact').hidden = !complete;
  }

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
    const next = get('#next-chat');
    const titles = [...inbox.options].map(option => option.text);
    let chats;
    const current = () => chats[inbox.selectedIndex];
    function load() {
      const { question, rule, draft, human, manual, done } = current();
      get('#incoming').textContent = question;
      get('#policy').textContent = rule;
      get('#author').textContent = done
        ? (manual ? 'Resposta da equipe' : 'Resposta aprovada')
        : (manual ? 'Sua resposta' : 'Rascunho da Jade');
      answer.value = manual ? human : draft;
      answer.readOnly = done;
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
    inbox.onchange = load;
    answer.oninput = () => {
      const chat = current();
      if (chat.manual) chat.human = answer.value;
      else chat.draft = answer.value;
      approve.disabled = !answer.value.trim();
    };
    take.onclick = () => {
      const chat = current();
      chat.manual = !chat.manual;
      load();
      answer.focus();
    };
    approve.onclick = () => {
      current().done = true;
      inbox.selectedOptions[0].text = titles[inbox.selectedIndex] + ' ✓';
      load();
      (next.hidden ? get('.lab-contact') : next).focus({ preventScroll: true });
    };
    next.onclick = () => {
      do {
        inbox.selectedIndex = (inbox.selectedIndex + 1) % chats.length;
      } while (current().done);
      load();
      inbox.focus();
    };
    return () => {
      chats = examples.map(([question, rule, draft]) => ({
        question, rule, draft, human: '', manual: false, done: false
      }));
      titles.forEach((title, index) => { inbox.options[index].text = title; });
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
    const labels = ['Camiseta', 'Boné'];
    const prices = [80, 50];
    const sales = [];
    let stock, quantity, balance;
    const total = () => quantity.reduce((sum, count, i) => sum + count * prices[i], 0);
    function showReceipt(sale) {
      get('#receipt-order').textContent = 'Pedido ' + String(sales.length).padStart(2, '0');
      const lines = get('#receipt-items');
      lines.replaceChildren();
      sale.quantity.forEach((count, i) => {
        if (!count) return;
        const label = document.createElement('dt');
        label.textContent = `${count} × ${labels[i]}`;
        const subtotal = document.createElement('small');
        subtotal.textContent = currency.format(count * prices[i]);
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
          if (!receipt.hidden) status('Última venda registrada. Selecione peças para uma nova venda.', true);
          else status(total() ? 'Venda em aberto. O caixa ainda não mudou.' : 'Escolha uma peça para começar.');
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
      status('Venda desfeita. As peças voltaram ao estoque.');
      sell.focus({ preventScroll: true });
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
    const list = get('#profiles');
    const excluded = new Set();
    let matches;
    function updateCount() {
      const count = matches.filter(([name]) => !excluded.has(name)).length;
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
        checkbox.checked = !excluded.has(name);
        checkbox.onchange = () => {
          if (checkbox.checked) excluded.delete(name);
          else excluded.add(name);
          updateCount();
        };
        detail.textContent = `${place} · ${field}`;
        label.dataset.initial = name[0];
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
      city.selectedIndex = 1;
      niche.selectedIndex = 0;
      edit();
    };
  }
  const reset = { jade, 'loja-inteligente': store, zuri }[lab.dataset.product]();
  get('[data-reset]').onclick = reset;
  reset();
  get('.workbench').hidden = false;
})();
