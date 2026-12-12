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
    const intro = 'Olá, Custom Mind! ' + option.value;
    const contact = new URL(defaultContact);
    contact.searchParams.set('text', intro);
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
    const option = Object.hasOwn(questions, topic)
      ? topics.querySelector(`[data-product="${topic}"]`)
      : topics.querySelector('input:checked');
    option.checked = true;
    changeTopic(option);
  }

  topics.disabled = topics.hidden = false;
  fromLink();
  window.addEventListener('hashchange', fromLink);
  topics.addEventListener('change', event => {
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
