(() => {
  const get = id => document.getElementById(id);
  const desk = get('appointment');
  if (!desk) return;

  const scenarios = {
    saude: ['Consulta', 'uma consulta'],
    servicos: ['Corte de cabelo', 'um corte de cabelo'],
    comercio: ['Revisão', 'uma revisão do carro'],
    alimentos: ['Degustação', 'uma degustação de bolos'],
    industria: ['Visita técnica', 'uma visita técnica'],
  };
  const days = ['Terça', 'Quarta', 'Quinta'];
  const hours = ['09:00', '10:30', '14:00', '16:00'];
  const business = get('business');
  const times = [];
  const blocked = new Set([0, 3, 5, 10]);
  let stage, selected, booked;

  function slotLabel(index) {
    const day = Math.floor(index / hours.length);
    return days[day].toLowerCase() + ', dia ' + (12 + day) + ', às ' + hours[index % hours.length];
  }

  days.forEach((day, i) => {
    const column = document.createElement('div');
    const label = document.createElement('p');
    label.append(day, ' ');
    const date = document.createElement('strong');
    date.textContent = 12 + i;
    label.append(date);
    column.append(label);
    for (const hour of hours) {
      const index = times.length;
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = hour;
      button.addEventListener('click', () => {
        if (button.disabled || selected === index) return;
        selected = index;
        render();
        get('announce').textContent = get('reply').textContent;
      });
      times.push(button);
      column.append(button);
    }
    get('slots').append(column);
  });

  function describe() {
    const next = slotLabel(selected);
    const held = booked === null ? '' : slotLabel(booked);
    const service = scenarios[business.value][1];
    switch (stage) {
      case 'select':
        return {
          title: 'Quando a Bia pode vir?',
          help: 'Bia pediu ' + service + '. Escolha um horário livre no calendário e confira a sugestão antes de oferecer a vaga.',
          reply: 'Oi, Bia! Tenho um horário na ' + next + '. Funciona para você?',
          action: ['Propor horário', 'offered', 1],
        };
      case 'offered':
        return {
          title: '“Pode marcar!”',
          help: 'Bia aceitou a proposta. Revise o horário e confirme na agenda para que ele deixe de aparecer como livre.',
          reply: 'Combinado, Bia! Ficou para ' + next + '. Se precisar mudar, é só avisar.',
          action: ['Confirmar na agenda', 'confirmed', 2],
          other: ['Escolher outro', 'select'],
        };
      case 'confirmed':
        return {
          title: 'Horário confirmado.',
          help: 'Bia ficou com o horário de ' + held + '. Agora imagine que ela pediu para mudar de dia ou cancelar.',
          action: ['Remarcar', 'move'],
          other: ['Cancelar horário', 'cancel'],
        };
      case 'move':
        return {
          title: 'E se ela precisar trocar?',
          help: 'Escolha outra opção. A reserva de ' + held + ' continua valendo até a confirmação da troca.',
          reply: 'Bia, consigo mudar para ' + next + '. Posso fazer a troca?',
          action: ['Propor troca', 'moving'],
          other: ['Manter original', 'confirmed'],
        };
      case 'moving':
        return {
          title: '“Esse fica melhor!”',
          help: 'Bia aceitou o novo horário. Confirme a troca para liberar o de ' + held + '.',
          reply: 'Tudo certo, Bia! Seu novo horário é ' + next + '.',
          action: ['Confirmar troca', 'moved', 3],
          other: ['Voltar', 'move'],
        };
      case 'moved':
        return {
          title: 'Troca confirmada.',
          help: 'O horário anterior voltou a ficar livre. A nova reserva da Bia é para ' + held + '. Simule agora uma desistência.',
          action: ['Cancelar horário', 'cancel'],
          other: ['Remarcar', 'move'],
        };
      case 'cancel':
        return {
          title: 'Bia pediu para cancelar.',
          help: 'O horário de ' + held + ' só ficará livre depois que a equipe confirmar o cancelamento.',
          reply: 'Tudo bem, Bia. Cancelei a reserva de ' + held + '. Quando quiser voltar, é só chamar.',
          action: ['Confirmar cancelamento', 'free', 4],
          other: ['Manter reserva', 'confirmed'],
        };
      case 'free':
        return {
          title: 'Uma vaga de última hora.',
          help: 'Caio é o primeiro da lista de espera. A vaga de ' + next + ' está livre. Ofereça o encaixe e aguarde a resposta.',
          reply: 'Oi, Caio! Surgiu um horário na ' + next + '. Você ainda tem interesse?',
          action: ['Chamar Caio', 'waiting'],
          other: ['Deixar livre', 'idle'],
        };
      case 'idle':
        return {
          title: 'A vaga continua livre.',
          help: 'A reserva da Bia foi cancelada. Você pode oferecer o horário a quem está na lista de espera ou encerrar por aqui.',
          action: ['Ver lista de espera', 'free'],
          other: ['Recomeçar', 'reset'],
        };
      case 'waiting':
        return {
          title: '“Consigo ir, sim!”',
          help: 'Caio aceitou a oferta. Confira o dia e a hora antes de registrar o encaixe.',
          reply: 'Perfeito, Caio. Seu horário ficou para ' + next + '. Até lá!',
          action: ['Confirmar encaixe', 'filled', 5],
          other: ['Voltar', 'free'],
        };
      case 'filled':
        return {
          title: 'Vaga preenchida.',
          help: 'Caio ficou com o horário de ' + held + '. A equipe só registrou o encaixe depois do aceite. Como vocês fazem isso hoje?',
          other: ['Recomeçar', 'reset'],
        };
    }
  }

  function render() {
    const { title, help, reply, action, other } = describe();
    const editing = stage === 'select' || stage === 'move';
    const waiting = ['waiting', 'free', 'idle', 'filled'].includes(stage);
    const part = waiting ? 2 : booked === null ? 0 : 1;
    desk.dataset.phase = stage;
    get('step-name').textContent = ['01 / Proposta', '02 / Reserva', '03 / Lista de espera'][part];
    desk.querySelectorAll('.step-track i').forEach((el, i) => el.classList.toggle('filled', i <= part));
    get('service').textContent = scenarios[business.value][0];
    get('stage-title').textContent = title;
    get('stage-help').textContent = help;
    get('reply').textContent = reply || '';
    desk.querySelector('.jade-reply').hidden = !reply;
    window.dispatchEvent(new CustomEvent('cm:voz', { detail: { id: 'ouvir-labs', text: reply || '' } }));
    get('proceed').hidden = !action;
    get('proceed').textContent = action?.[0] || '';
    get('build-from-lab').hidden = !!action;
    get('discuss').hidden = !!action;
    get('alternative').hidden = !other;
    get('alternative').textContent = other?.[0] || '';

    const person = stage === 'filled' ? 'Caio' : 'Bia';
    const suggested = !waiting || stage === 'waiting';
    times.forEach((button, i) => {
      const state = blocked.has(i) ? 'busy' : i === booked ? 'reserved' :
        i === selected ? (suggested ? 'chosen' : 'released') : 'open';
      const status = { busy:'ocupado', reserved:'reservado para ' + person, chosen:'proposta', released:'liberado', open:'livre' };
      button.dataset.state = state;
      button.disabled = !editing || blocked.has(i) || i === booked;
      button.setAttribute('aria-label', slotLabel(i) + ', ' + status[state]);
      if (editing && !button.disabled) button.setAttribute('aria-pressed', String(i === selected));
      else button.removeAttribute('aria-pressed');
    });
    const label = selected === booked ? person + ' · ' : suggested ? 'Proposta · ' : 'Livre · ';
    get('slot-state').textContent = label + slotLabel(selected);
  }

  function change(which) {
    const choice = describe()[which];
    if (!choice) return;
    const [, nextStage, step] = choice;
    if (nextStage === 'reset') return reset(true);
    if (nextStage === 'move' && selected === booked) {
      // Prefira um dia diferente e conserve o horário antigo até o aceite.
      selected = times.findIndex((_, i) => !blocked.has(i) && Math.floor(i / hours.length) !== Math.floor(booked / hours.length));
    }
    if (nextStage === 'confirmed' && booked !== null) selected = booked;
    if (['confirmed', 'moved', 'filled'].includes(nextStage)) booked = selected;
    if (nextStage === 'free') booked = null;
    stage = nextStage;
    render();
    if (step) window.dispatchEvent(new CustomEvent('cm:agenda', {detail:{step}}));
    if (stage === 'select' || stage === 'move') {
      times[selected].focus();
      get('announce').textContent = get('stage-help').textContent;
    } else {
      get('stage-title').focus();
      get('announce').textContent = get('slot-state').textContent;
    }
  }

  function reset(focus = false) {
    stage = 'select';
    booked = null;
    selected = 1;
    render();
    get('announce').textContent = focus ? 'Simulação reiniciada.' : '';
    if (focus) times[selected].focus();
  }

  let lastSector;
  function applyScenario() {
    const sector = window.CMJornada?.perfil()?.setor;
    if (stage && lastSector === sector) return;
    lastSector = sector;
    business.value = Object.hasOwn(scenarios, sector) ? sector : 'saude';
    reset();
  }

  get('proceed').addEventListener('click', () => change('action'));
  get('alternative').addEventListener('click', () => change('other'));
  get('reset-order').addEventListener('click', () => reset(true));
  business.addEventListener('change', () => {
    reset();
    get('announce').textContent = get('stage-help').textContent;
  });
  window.addEventListener('cm:perfil', applyScenario);
  applyScenario();
  document.querySelector('.lab-fallback').hidden = true;
  get('desk-options').hidden = desk.hidden = false;
})();
