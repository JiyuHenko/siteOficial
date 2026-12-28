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
    draft: 'Em consulta', reserved: 'Reservado', paid: 'Pago', refunded: 'Estornado', released: 'Cancelado'
  };
  let sector = profile();
  let phase, quantity, summary;

  // O saldo e a disponibilidade são derivados do pedido. Cada transição tem um único efeito.
  function render(announce = true) {
    const [name, plural, price, one, two] = scenarios[business.value];
    const draft = phase === 'draft';
    const reserved = phase === 'reserved';
    const paid = phase === 'paid';
    const refunded = phase === 'refunded';
    const unavailable = quantity > capacity;
    const item = quantity === 1 ? name.toLowerCase() : plural;
    const spoken = [null, one, two, 'três', 'quatro', 'cinco'][quantity] + ' ' + item;
    const total = quantity * price;
    const physical = capacity - (paid ? quantity : 0);
    const held = reserved ? quantity : 0;
    const available = physical - held;
    const cash = initialCash + (paid ? total : 0);
    const stage = draft ? 1 : reserved ? 2 : 3;
    form.dataset.phase = phase;
    $('step-name').textContent = summary ? 'Resumo do pedido' : ['','01 / Mensagem', '02 / Reserva', '03 / Fechamento'][stage];
    form.querySelectorAll('.step-track i').forEach((bar,i) => bar.classList.toggle('filled',i < stage));
    $('proposal').hidden = !draft;
    $('decision').hidden = draft;
    $('item').textContent = name;
    $('price').textContent = currency(price) + ' por unidade';
    $('quantity').value = quantity;
    $('less').disabled = quantity === 1;
    $('more').disabled = quantity === capacity + 1;
    $('incoming-order').textContent = 'Oi! Você consegue separar ' + spoken + ' para eu buscar hoje?';
    const reply = unavailable
      ? 'Oi, Luísa! Temos só quatro unidades disponíveis. Posso separar as quatro para você?'
      : 'Oi, Luísa! Posso reservar ' + spoken + ' até as 17h. O total fica em ' + currency(total) + '. Você paga na retirada.';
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
    $('inflow').hidden = !paid && !refunded;
    $('outflow').hidden = !refunded;
    $('inflow').querySelector('dd').textContent = '+ ' + currency(total);
    $('outflow').querySelector('dd').textContent = '− ' + currency(total);
    $('cash').textContent = currency(cash);

    let title, effect, detail, action, other;
    if (summary) {
      title = 'O caminho do pedido.';
      effect = 'A equipe reservou ' + spoken + '. A quantidade disponível passou de 4 para ' + (capacity - quantity) + '.';
      detail = paid ? 'Na retirada, a cliente pagou ' + currency(total) + '. O estoque físico caiu para ' + physical + ' e o caixa subiu para ' + currency(cash) + '.'
        : refunded ? 'A venda e o estorno de ' + currency(total) + ' se compensaram. Os produtos voltaram ao estoque e o caixa terminou em ' + currency(initialCash) + '.'
        : 'A cliente desistiu antes de pagar. As quatro unidades voltaram a ficar disponíveis e o caixa permaneceu em ' + currency(initialCash) + '.';
      other = 'Novo pedido';
    } else if (draft) {
      action = unavailable ? 'Ajustar para 4 unidades' : 'Aprovar e reservar';
    } else if (reserved) {
      title = 'A cliente vem buscar?';
      effect = 'Você separou ' + spoken + ' para Luísa. ' + (available ? 'A loja ainda pode vender ' + available + (available === 1 ? ' unidade.' : ' unidades.') : 'Por enquanto, todas as unidades estão reservadas.');
      detail = 'O dinheiro só entra no caixa quando ela paga. Experimente uma das duas situações.';
      action = 'Receber ' + currency(total) + ' e entregar';
      other = 'Cancelar reserva';
    } else if (paid) {
      title = 'Pedido entregue.';
      effect = 'Entraram ' + currency(total) + ' no caixa. A cliente levou ' + spoken + '.';
      detail = 'A quantidade disponível para venda já tinha diminuído na reserva. Agora a equipe dá baixa no estoque físico. Quer testar uma devolução completa?';
      action = 'Ver resumo';
      other = 'Devolver e estornar';
    } else if (refunded) {
      title = 'Estorno concluído.';
      effect = 'A cliente recebeu ' + currency(total) + ' de volta. A equipe conferiu a devolução e liberou os itens para venda.';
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
    $('build-from-lab').hidden = !summary;
    $('discuss').hidden = !summary;
    if (announce) {
      $('announce').textContent = (draft ? reply : effect) + ' ' + available + (available === 1 ? ' unidade disponível.' : ' unidades disponíveis.') + ' Saldo em caixa de ' + currency(cash) + '.';
    }
  }
  function reset(focus = false) {
    phase = 'draft';
    quantity = 2;
    summary = false;
    render(focus);
    if (focus) {
      $('less').focus({ preventScroll:true });
      if ($('business').getBoundingClientRect().top < 0) $('desk-title').scrollIntoView({block:'start'});
    }
  }
  function change(next) {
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
  $('less').onclick = () => adjust(-1);
  $('more').onclick = () => adjust(1);
  $('proceed').onclick = () => {
    if (phase === 'draft' && quantity > capacity) {
      adjust(-1);
      $('reply').scrollIntoView({block:'nearest'});
      return;
    }
    change(phase === 'draft' ? 'reserved' : phase === 'reserved' ? 'paid' : 'summary');
  };
  $('alternative').onclick = () => {
    if (summary || phase === 'released' || phase === 'refunded') return reset(true);
    change(phase === 'reserved' ? 'released' : 'refunded');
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
