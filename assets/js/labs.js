(() => {
  const $ = id => document.getElementById(id);
  const scenarios = {
    comercio: ['Camiseta', 'camisetas', 80, 'uma', 'duas'],
    alimentos: ['Pão de queijo', 'pães de queijo', 6, 'um', 'dois'],
    saude: ['Garrafa', 'garrafas', 45, 'uma', 'duas'],
    servicos: ['Xampu', 'xampus', 40, 'um', 'dois'],
    industria: ['Caixa', 'caixas', 12, 'uma', 'duas'],
  };
  const business = $('business');
  const form = $('order');
  const money = new Intl.NumberFormat('pt-BR', { style:'currency', currency:'BRL' });
  const currency = n => money.format(n);
  const capacity = 4;
  const initialCash = 240;
  const profile = () => window.CMJornada?.perfil()?.setor;
  const voice = text => window.dispatchEvent(new CustomEvent('cm:voz', { detail:{ id:'ouvir-labs', text } }));
  const track = step => window.dispatchEvent(new CustomEvent('cm:labs', { detail:{ step } }));
  const statuses = {
    draft: 'Em consulta', reserved: 'Reservado', partial: '1 de 2 pagas', late: 'Em atraso',
    paid: 'Pago', refunded: 'Estornado', released: 'Cancelado'
  };
  let sector = profile();
  let phase, quantity, summary, returnedEarly, wasLate;
  // Só a entrada define o padrão. Navegar pelas âncoras preserva a venda em andamento.
  const defaultPayment = location.hash === '#parcelas' ? 'split' : 'full';
  const splitPayment = () => $('payment').querySelector('input:checked').value === 'split';

  function installment(row, amount, status, state) {
    row.dataset.state = state;
    row.querySelector('strong').textContent = currency(amount);
    row.querySelector('small').textContent = status;
  }

  // O saldo e a disponibilidade são derivados do pedido. Cada transição tem um único efeito.
  function render(announce = true) {
    const [name, plural, price, one, two] = scenarios[business.value];
    const draft = phase === 'draft';
    const reserved = phase === 'reserved';
    const paid = phase === 'paid';
    const refunded = phase === 'refunded';
    const split = splitPayment();
    const late = phase === 'late';
    const pending = phase === 'partial' || late;
    const delivered = pending || paid;
    const unavailable = quantity > capacity;
    const item = quantity === 1 ? name.toLowerCase() : plural;
    const spoken = [null, one, two, 'três', 'quatro', 'cinco'][quantity] + ' ' + item;
    const total = quantity * price;
    // Todos os preços dos exemplos são em reais inteiros. A metade pode incluir centavos.
    const first = split ? total / 2 : total;
    const second = total - first;
    const received = pending || returnedEarly ? first : (paid || refunded ? total : 0);
    const due = pending ? second : 0;
    const physical = capacity - (delivered ? quantity : 0);
    const held = reserved ? quantity : 0;
    const available = physical - held;
    const cash = initialCash + (refunded ? 0 : received);
    const stage = draft ? 1 : reserved ? 2 : 3;
    form.dataset.phase = phase;
    $('step-name').textContent = summary ? 'Resumo do pedido' : ['','01 / Mensagem', '02 / Reserva', '03 / Fechamento'][stage];
    form.querySelectorAll('.step-track i').forEach((bar,i) => bar.classList.toggle('filled',i < stage));
    $('proposal').hidden = !draft;
    $('decision').hidden = draft;
    $('item').textContent = name;
    $('price').textContent = currency(price) + ' por unidade';
    $('quantity').value = quantity;
    $('full-price').textContent = currency(total);
    $('split-price').textContent = '2 × ' + currency(total / 2);
    $('less').disabled = quantity === 1;
    $('more').disabled = quantity === capacity + 1;
    $('incoming-order').textContent = 'Oi! Você consegue separar ' + spoken + ' para eu buscar hoje?';
    const reply = unavailable
      ? 'Oi, Luísa! Temos só quatro unidades disponíveis. Posso separar as quatro para você?'
      : 'Oi, Luísa! Posso reservar ' + spoken + ' até as 17h. O total fica em ' + currency(total)
        + (split ? '. Você paga metade na retirada e o restante em 30 dias.' : '. Você paga na retirada.');
    $('reply').textContent = reply;
    voice(draft ? reply : '');
    $('order-status').textContent = unavailable ? 'Falta 1 unidade' : statuses[phase];
    $('line-item').textContent = quantity + ' × ' + name + ' · ' + currency(price);
    $('order-total').textContent = currency(total);
    $('physical').textContent = physical;
    $('held').textContent = held;
    $('available').textContent = available;
    for (const [i, unit] of [...$('units').children].entries()) {
      unit.className = i < available ? '' : i < physical ? 'held' : 'sold';
    }
    $('payments').hidden = !split || draft || phase === 'released';
    if (!$('payments').hidden) {
      const [a, b] = $('payments').querySelectorAll('li');
      if (refunded) {
        installment(a, first, 'Estornada', 'void');
        installment(b, second, returnedEarly ? 'Cancelada' : 'Estornada', 'void');
      } else {
        installment(a, first, reserved ? 'Prevista' : 'Recebida', reserved ? 'due' : 'paid');
        if (paid) installment(b, second, wasLate ? 'Recebida em atraso' : 'Recebida', 'paid');
        else installment(b, second, late ? 'Em atraso' : reserved ? 'Prevista' : 'A vencer', late ? 'late' : 'due');
      }
    }
    $('balance-due').hidden = !split || (!delivered && !refunded);
    $('receivable').textContent = currency(due);
    $('inflow').hidden = !received;
    $('outflow').hidden = !refunded;
    $('inflow').querySelector('dd').textContent = '+ ' + currency(received);
    $('outflow').querySelector('dd').textContent = '− ' + currency(received);
    $('cash').textContent = currency(cash);

    let title, effect, detail, action, other;
    if (summary) {
      title = 'O caminho do pedido.';
      effect = 'A equipe reservou ' + spoken + '. A quantidade disponível passou de 4 para ' + (capacity - quantity) + '.';
      if (paid) {
        detail = split
          ? 'Luísa pagou ' + currency(first) + ' na retirada e ' + currency(second) + (wasLate ? ' depois do vencimento.' : ' no vencimento.')
          : 'Na retirada, a cliente pagou ' + currency(total) + '.';
        detail += ' O estoque físico caiu para ' + physical + ' e o caixa subiu para ' + currency(cash) + '.';
      } else if (refunded) {
        detail = returnedEarly
          ? 'A equipe estornou a entrada de ' + currency(first) + ' e cancelou a segunda parcela.'
          : 'A cliente recebeu de volta os ' + currency(total) + ' que pagou.';
        detail += ' O estoque voltou a quatro unidades e o caixa a ' + currency(initialCash) + '.';
      } else {
        detail = 'A cliente desistiu antes de pagar. As quatro unidades voltaram a ficar disponíveis e o caixa permaneceu em ' + currency(initialCash) + '.';
      }
      other = 'Novo pedido';
    } else if (draft) {
      action = unavailable ? 'Ajustar para 4 unidades' : 'Aprovar e reservar';
    } else if (reserved) {
      title = 'A cliente vem buscar?';
      effect = 'Você separou ' + spoken + ' para Luísa. ' + (available ? 'A loja ainda pode vender ' + available + (available === 1 ? ' unidade.' : ' unidades.') : 'Por enquanto, todas as unidades estão reservadas.');
      detail = split
        ? 'A reserva ainda não muda o caixa. Na retirada, Luísa paga ' + currency(first) + '. A segunda parcela vence 30 dias depois.'
        : 'O dinheiro só entra no caixa quando ela paga. Experimente uma das duas situações.';
      action = 'Receber ' + currency(first) + ' e entregar';
      other = 'Cancelar reserva';
    } else if (pending) {
      title = late ? 'Parcela em atraso.' : 'Metade paga.';
      effect = late
        ? 'Passaram os 30 dias e Luísa ainda deve ' + currency(due) + '. O caixa continua em ' + currency(cash) + '.'
        : 'Luísa levou ' + spoken + ' e pagou ' + currency(first) + '. O caixa passou para ' + currency(cash) + '.';
      detail = late
        ? 'Neste exemplo, a loja não cobra juros. Se Luísa devolver a compra, a loja estorna só a entrada e cancela a parcela em aberto.'
        : 'A loja já deu baixa no estoque. Os ' + currency(due) + ' restantes vencem em 30 dias e só entram no caixa quando a loja recebe.';
      action = 'Receber ' + currency(due);
      if (!late) other = 'Simular atraso';
    } else if (paid && split) {
      title = 'Pedido quitado.';
      effect = 'A loja recebeu a segunda parcela de ' + currency(second) + (wasLate ? ' em atraso, sem juros.' : ' no vencimento.');
      detail = 'O caixa agora tem ' + currency(cash) + '. O estoque continua com a mesma quantidade da retirada. Se a cliente devolver a compra, a loja estorna as duas parcelas.';
      action = 'Ver resumo';
      other = 'Devolver e estornar';
    } else if (paid) {
      title = 'Pedido entregue.';
      effect = 'Entraram ' + currency(total) + ' no caixa. A cliente levou ' + spoken + '.';
      detail = 'A quantidade disponível para venda já tinha diminuído na reserva. Agora a equipe dá baixa no estoque físico. Quer testar uma devolução completa?';
      action = 'Ver resumo';
      other = 'Devolver e estornar';
    } else if (refunded) {
      title = 'Estorno concluído.';
      effect = returnedEarly
        ? 'Luísa recebeu a entrada de ' + currency(first) + ' de volta. A loja cancelou a segunda parcela, que ainda estava em aberto.'
        : 'A cliente recebeu ' + currency(received) + ' de volta. A equipe conferiu a devolução e liberou os itens para venda.';
      detail = 'O caixa e o estoque voltaram aos valores iniciais. O comprovante mostra os dois lançamentos.';
      action = 'Ver resumo';
      other = 'Novo pedido';
    } else {
      title = 'Reserva cancelada.';
      effect = 'Luísa desistiu antes de pagar. A equipe liberou ' + spoken + ' para outros clientes.';
      detail = 'Como não houve pagamento, também não há estorno. O saldo continua em ' + currency(initialCash) + '.';
      action = 'Ver resumo';
      other = 'Novo pedido';
    }
    $('outcome').textContent = title || '';
    $('consequence').textContent = effect || '';
    $('explanation').textContent = detail || '';
    $('proceed').hidden = !action;
    $('proceed').textContent = action || '';
    $('alternative').hidden = !other;
    $('alternative').textContent = other || '';
    $('refund-partial').hidden = !pending;
    $('build-from-lab').hidden = !summary;
    $('build-from-lab').href = split ? '/monte-seu-projeto#labs-parcelas' : '/monte-seu-projeto#labs-pedido';
    $('discuss').hidden = !summary;
    $('discuss').href = split ? '/contato#parcelas' : '/contato#pedido';
    if (announce) {
      const update = draft ? reply : summary ? detail : effect;
      $('announce').textContent = update + ' ' + available + (available === 1 ? ' unidade disponível.' : ' unidades disponíveis.')
        + (phase === 'partial' ? ' A receber em 30 dias, ' + currency(due) + '.' : '')
        + (pending || summary ? '' : ' Saldo em caixa de ' + currency(cash) + '.');
    }
  }
  function reset(focus = false) {
    phase = 'draft';
    quantity = 2;
    summary = returnedEarly = wasLate = false;
    $('payment').querySelector('[value=' + defaultPayment + ']').checked = true;
    render(focus);
    if (focus) {
      $('less').focus({ preventScroll:true });
      if ($('business').getBoundingClientRect().top < 0) $('desk-title').scrollIntoView({block:'start'});
    }
  }
  function change(next) {
    if (next === 'late') wasLate = true;
    if (next === 'refunded') returnedEarly = phase === 'partial' || phase === 'late';
    if (next === 'summary') summary = true;
    else phase = next;
    render();
    const step = { reserved:1, paid:2, refunded:3, summary:4 }[next];
    if (step) track(step);
    $('outcome').focus({preventScroll:true});
    if ($('outcome').getBoundingClientRect().top < 0) $('outcome').scrollIntoView({block:'start'});
  }
  function adjust(amount) {
    quantity = Math.max(1, Math.min(quantity + amount, capacity + 1));
    render();
    if ($('less').disabled) $('more').focus({preventScroll:true});
    if ($('more').disabled) $('less').focus({preventScroll:true});
  }
  $('payment').onchange = () => render();
  $('refund-partial').onclick = () => change('refunded');
  $('less').onclick = () => adjust(-1);
  $('more').onclick = () => adjust(1);
  $('proceed').onclick = () => {
    if (phase === 'draft' && quantity > capacity) {
      adjust(-1);
      $('reply').scrollIntoView({block:'nearest'});
      return;
    }
    const next = { draft:'reserved', reserved:splitPayment() ? 'partial' : 'paid', partial:'paid', late:'paid' };
    change(next[phase] || 'summary');
  };
  $('alternative').onclick = () => {
    if (summary || phase === 'released' || phase === 'refunded') return reset(true);
    change({ reserved:'released', partial:'late', paid:'refunded' }[phase]);
  };
  $('reset-order').onclick = () => reset(true);
  business.onchange = () => {
    reset();
    $('announce').textContent = 'Novo pedido de ' + $('item').textContent.toLowerCase() + '. Você pode ajustar a quantidade.';
  };
  function applySector() {
    business.value = Object.hasOwn(scenarios, sector) ? sector : 'comercio';
    reset();
  }
  window.addEventListener('cm:perfil', () => {
    if (profile() === sector) return;
    sector = profile();
    applySector();
  });
  applySector();
  document.querySelector('.lab-fallback').hidden = true;
  $('desk-options').hidden = form.hidden = false;
})();
