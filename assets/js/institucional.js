(() => {
  const form = document.querySelector('.reach-compose');
  if (!form) return;

  const topics = form.querySelector('fieldset');
  const message = form.elements.text;
  const greeting = 'Olá, Custom Mind!';
  let suggestion = message.defaultValue;

  // O assunto só preenche a introdução. O texto escrito pelo visitante fica intacto.
  topics.addEventListener('change', event => {
    const text = message.value;
    let extra = text;
    if (text.startsWith(suggestion)) extra = text.slice(suggestion.length);
    else if (text.startsWith(greeting)) extra = text.slice(greeting.length);
    const intro = greeting + ' ' + event.target.value;
    const draft = extra.trim() ? intro + '\n\n' + extra.trim() : intro;
    if (draft.length <= message.maxLength) {
      suggestion = intro;
      message.value = draft;
    }
  });

  // O WhatsApp recebe apenas o texto final, nunca os controles auxiliares.
  form.addEventListener('formdata', event => {
    event.formData.delete('assunto');
  });
  topics.disabled = false;
  topics.hidden = false;
})();
