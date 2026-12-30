(() => {
  const form = document.querySelector('.reach-compose');
  if (!form) return;

  const topics = form.querySelector('fieldset');
  const message = form.elements.text;
  const product = document.querySelector('.reach-product');
  const productName = product.querySelector('span');
  const prompt = document.querySelector('.reach-intro .inst-lead');
  const initialPrompt = prompt.textContent;
  const feedback = form.querySelector('.reach-feedback');
  const copy = form.querySelector('.copy-text');
  const headerContact = document.querySelector('.nav-cta');
  const defaultContact = headerContact.href;
  const questions = {
    jade: 'Qual pergunta sua equipe mais recebe pelo WhatsApp? Um exemplo já ajuda a planejar o atendimento com a Jade.',
    'loja-inteligente': 'Como você registra as vendas hoje? Conte em que momento fica difícil conferir o caixa ou o estoque.',
    zuri: 'Que público você quer encontrar no Instagram? Conte em que região atua e quem costuma comprar de você.',
  };
  let suggestion = message.defaultValue;
  let manualTopic = false;

  function changeTopic(option) {
    const slug = option.dataset.product || '';
    const named = Object.hasOwn(questions, slug);
    if (named) {
      product.querySelector('img').src = '/assets/img/products/' + slug + '/small.webp';
      product.querySelector('a').href = '/products/' + slug;
      productName.textContent = option.labels[0].textContent;
    }
    product.hidden = !named;
    prompt.textContent = named ? questions[slug] : initialPrompt;
    form.closest('.reach').dataset.topic = slug;
    // Troca só a parte sugerida. Um texto reescrito livremente continua como o visitante deixou.
    const text = message.value;
    const profile = window.CMJornada?.perfil();
    const labOrder = !manualTopic && location.hash === '#pedido';
    const labAgenda = !manualTopic && (location.hash === '#agenda' ||
      (!location.hash && profile?.prioridade === 'agenda'));
    let generic = 'Olá, Custom Mind! ' + option.value;
    if (!manualTopic && location.hash === '#parcelas') {
      generic = 'Olá, Custom Mind! Quero organizar as vendas parceladas e acompanhar o que já recebi, o que está em aberto e os estornos.';
      prompt.textContent = 'Como você confere as parcelas hoje? Conte o que acontece quando um pagamento atrasa ou uma compra é devolvida.';
    } else if (labOrder) {
      generic = 'Olá, Custom Mind! Testei a simulação do Labs e quero conectar o atendimento, as reservas e o caixa do meu negócio.';
      prompt.textContent = 'Como um pedido chega à sua equipe? Conte como vocês reservam os produtos e conferem o pagamento.';
    } else if (labAgenda) {
      generic = 'Olá, Custom Mind! Quero organizar as confirmações, remarcações e a lista de espera da minha agenda.';
      prompt.textContent = 'Quem confirma os horários hoje? Conte como a equipe lida com remarcações, sem incluir dados de clientes.';
    }
    let intro = generic;
    if (profile) {
      const area = profile.setor === 'outro' ? '' : ' Trabalho com ' + profile.area.toLowerCase() + '.';
      intro += area + ' Atendemos principalmente ' + window.CMJornada.sources[profile.canal] +
        (manualTopic || location.hash || labAgenda ? '.' : ' e nossa prioridade é ' + profile.foco.toLowerCase() + '.');
    }
    const contact = new URL(defaultContact);
    contact.searchParams.set('text', generic);
    headerContact.href = contact.href;
    if (!text.trim() || text.startsWith(suggestion)) {
      const extra = text.slice(suggestion.length);
      if (intro.length + extra.length <= message.maxLength) {
        message.value = intro + extra;
        suggestion = intro;
      }
    }
    validate();
    feedback.textContent = '';
  }
  function validate() {
    const empty = !message.value.trim();
    message.setCustomValidity(empty ? 'Escreva uma mensagem antes de continuar.' : '');
    copy.disabled = empty;
  }
  function fromLink() {
    const topic = location.hash.slice(1);
    const profile = window.CMJornada?.perfil();
    const slug = ['pedido', 'parcelas'].includes(topic) ? 'loja-inteligente' : topic;
    const priority = { atrair:0, vendas:1, integrar:2, agenda:2, atender:3 };
    let option = topics.querySelector('input:default');
    if (topic === 'agenda') option = topics.querySelectorAll('input')[priority.agenda];
    else if (Object.hasOwn(questions, slug)) option = topics.querySelector(`[data-product="${slug}"]`);
    else if (profile) option = topics.querySelectorAll('input')[priority[profile.prioridade]];
    option.checked = true;
    changeTopic(option);
  }

  topics.disabled = topics.hidden = false;
  fromLink();
  window.addEventListener('hashchange', () => {
    manualTopic = false;
    fromLink();
  });
  window.addEventListener('cm:perfil', () => {
    if (manualTopic) changeTopic(topics.querySelector('input:checked'));
    else fromLink();
  });
  topics.addEventListener('change', event => {
    manualTopic = true;
    changeTopic(event.target);
    history.replaceState(history.state, '', location.pathname + location.search +
      (event.target.dataset.product ? '#' + event.target.dataset.product : ''));
  });
  message.addEventListener('input', () => {
    validate();
    feedback.textContent = '';
  });
  form.addEventListener('formdata', event => event.formData.delete('assunto'));

  if (navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(message.value);
        feedback.textContent = 'Mensagem copiada.';
      } catch {
        message.focus();
        message.select();
        feedback.textContent = 'Texto selecionado. Use a opção Copiar do seu dispositivo.';
      }
    });
  }
})();
