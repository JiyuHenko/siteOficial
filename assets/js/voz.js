(() => {
  const button = document.querySelector('#ouvir-jade, #ouvir-labs');
  if (!button || !window.SpeechSynthesisUtterance || !window.speechSynthesis) return;

  const synth = window.speechSynthesis;
  let suggestion = '';
  let active = null;

  // Sem voz local explícita, não recorrer à voz padrão ou a um serviço de rede.
  function localVoice() {
    try {
      return synth.getVoices().find(voice =>
        voice.localService === true && /^pt[-_]BR$/i.test(voice.lang)
      );
    } catch {
      return null;
    }
  }

  button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M2 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-9v4"/>
    <rect x="5" y="5" width="14" height="14" rx="3"/>
  </svg><span>Ouvir sugestão</span>`;
  const label = button.querySelector('span');

  function stop(cancel = true) {
    if (!active) return;
    active = null;
    button.classList.remove('reading');
    label.textContent = 'Ouvir sugestão';
    if (cancel) synth.cancel();
  }

  function refresh() {
    button.hidden = !suggestion || !localVoice();
    if (button.hidden) stop();
  }

  // O simulador fornece a frase original ou uma string vazia. Não consultar o formulário.
  window.addEventListener('cm:voz', ({ detail }) => {
    if (detail?.id !== button.id) return;
    stop();
    suggestion = typeof detail.text === 'string' ? detail.text.trim() : '';
    refresh();
  });

  button.addEventListener('click', () => {
    if (active) return stop();
    if (!suggestion || document.hidden) return;
    const voice = localVoice();
    if (!voice) return refresh();

    try {
      const utterance = new SpeechSynthesisUtterance(suggestion);
      utterance.lang = 'pt-BR';
      utterance.voice = voice;
      // Um cancelamento pode chegar depois do início da próxima leitura.
      utterance.onend = utterance.onerror = () => {
        if (active === utterance) stop(false);
      };
      active = utterance;
      button.classList.add('reading');
      label.textContent = 'Parar leitura';
      synth.speak(utterance);
    } catch {
      stop(false);
      button.hidden = true;
    }
  });

  synth.addEventListener?.('voiceschanged', refresh);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
  window.addEventListener('pagehide', () => stop());
  window.addEventListener('pageshow', refresh);
})();
