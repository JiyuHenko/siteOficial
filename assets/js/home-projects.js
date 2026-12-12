(() => {
  const gallery = document.querySelector('.cm-works');
  if (!gallery) return;

  const stage = gallery.querySelector('.cm-works-stage');
  const slides = [...stage.querySelectorAll('.cm-work')];
  if (slides.length < 2) return;

  const controls = gallery.querySelector('.cm-works-nav');
  const [previous, next] = controls.querySelectorAll('.cm-works-arrows button');
  const strip = controls.querySelector('.cm-works-strip');
  const status = controls.querySelector('.cm-works-status');
  const count = controls.querySelector('.cm-works-counter');
  const number = n => String(n).padStart(2, '0');
  const titles = slides.map(slide => slide.querySelector('h3').textContent);
  const desktop = matchMedia('(min-width: 761px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;

  const thumbnails = slides.map((slide, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Mostrar ' + titles[i]);
    button.setAttribute('aria-controls', stage.id);
    const image = slide.querySelector('img').cloneNode();
    image.alt = '';
    image.sizes = '96px';
    button.append(image);
    button.addEventListener('click', () => select(i));
    strip.append(button);
    return button;
  });

  // Miniaturas visíveis e próximas ficam prontas antes de o visitante navegar.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      if (strip.offsetWidth) {
        thumbnails.forEach(button => { button.firstElementChild.loading = 'eager'; });
      }
      observer.disconnect();
    }, { rootMargin: '360px' });
    observer.observe(gallery);
  }

  function offsetFrom(i, center) {
    let offset = i - center;
    if (offset > slides.length / 2) offset -= slides.length;
    if (offset < -slides.length / 2) offset += slides.length;
    return offset;
  }

  function select(target, fromScroll = false) {
    const onSlide = stage.contains(document.activeElement);
    const onStrip = strip.contains(document.activeElement);
    index = (target + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const offset = offsetFrom(i, index);
      const active = offset === 0;
      // Só os dois vizinhos de cada lado participam da pilha em perspectiva.
      const level = Math.abs(offset);
      slide.dataset.offset = offset;
      slide.style.setProperty('--level', level);
      slide.style.setProperty('--step', offset);
      slide.inert = level > 2;
      slide.tabIndex = active ? 0 : -1;
      slide.setAttribute('aria-label', (active ? 'Abrir projeto ' : 'Selecionar projeto ') + titles[i]);
      slide.classList.toggle('cm-work-current', active);
      thumbnails[i].tabIndex = active ? 0 : -1;
      thumbnails[i].setAttribute('aria-current', String(active));
    });
    count.querySelector('b').textContent = number(index + 1);
    status.textContent = `Projeto ${index + 1} de ${slides.length}. ${titles[index]}`;
    if (onSlide) slides[index].focus({ preventScroll: true });
    if (onStrip) thumbnails[index].focus({ preventScroll: true });
    if (!desktop.matches && !fromScroll) scrollToProject(!reduced.matches);
  }

  slides.forEach((slide, i) => {
    slide.dataset.project = titles[i];
    slide.addEventListener('click', event => {
      if (i === index || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(i);
    });
  });

  // A área central fica estável mesmo enquanto um cartão passa por cima do outro.
  const wheelThreshold = 28;
  let wheel = 0;
  let lastWheel = -Infinity;
  let lastChange = -Infinity;
  let lastDelta = 0;
  let decelerating = false;
  function resetWheel() {
    wheel = 0;
    lastWheel = lastChange = -Infinity;
    lastDelta = 0;
    decelerating = false;
  }
  stage.addEventListener('pointerleave', resetWheel);
  stage.addEventListener('wheel', event => {
    if (!desktop.matches || reduced.matches || !event.cancelable) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;

    const rect = stage.getBoundingClientRect();
    const height = slides[index].offsetHeight;
    const top = rect.top + (rect.height - height) / 2;
    const bottom = top + height;
    const visible = Math.min(innerHeight, bottom) - Math.max(0, top);
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < top || event.clientY > bottom || visible < Math.min(height, innerHeight) * .8) {
      resetWheel();
      return;
    }

    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const delta = (horizontal ? event.deltaX : event.deltaY) * (event.deltaMode ? 32 : 1);
    if (!delta) return;
    const direction = Math.sign(delta);
    // Use o instante do gesto, mesmo se a renderização atrasar a entrega do evento.
    const now = event.timeStamp;
    const gap = now - lastWheel;
    const speed = Math.abs(delta);
    const previousSpeed = Math.abs(lastDelta);
    const newImpulse = gap > 140 && (speed >= wheelThreshold || speed >= previousSpeed);
    if (gap > 300 || direction !== Math.sign(lastDelta) || newImpulse) {
      resetWheel();
    }
    if (lastChange > -Infinity) {
      // A inércia pode repetir valores arredondados até o fim do gesto.
      if (speed < previousSpeed) decelerating = true;
      else if (speed > previousSpeed) decelerating = false;
    }
    lastWheel = now;
    lastDelta = delta;
    if (now - lastChange < 220 || decelerating) {
      event.preventDefault();
      return;
    }
    // Nas pontas, a roda segue pela página. O gesto horizontal dá a volta.
    if (!horizontal && !slides[index + direction]) return;
    event.preventDefault();
    wheel += delta;
    if (Math.abs(wheel) < wheelThreshold) return;
    wheel = 0;
    lastChange = now;
    select(index + direction);
  }, { passive: false });

  previous.addEventListener('click', () => select(index - 1));
  next.addEventListener('click', () => select(index + 1));
  gallery.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const vertical = desktop.matches && (event.key === 'ArrowUp' || event.key === 'ArrowDown');
    if (!vertical && event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    select(index + (event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1));
  });

  // Telas de toque largas usam a pilha vertical, sem uma faixa horizontal nativa.
  let start;
  stage.addEventListener('touchstart', event => {
    start = desktop.matches && event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchcancel', () => { start = null; });
  stage.addEventListener('touchend', event => {
    if (!start || !desktop.matches) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < Math.max(44, Math.abs(dy) * 1.5)) return;
    if (event.cancelable) event.preventDefault();
    select(index + (dx < 0 ? 1 : -1));
  }, { passive: false });

  // No celular, o navegador acompanha o dedo e encaixa o projeto ao soltar.
  // A ordem circular só muda em repouso. Cada projeto mantém um único link.
  function scrollToProject(animate) {
    const current = slides[index];
    const left = current.offsetLeft - (stage.clientWidth - current.offsetWidth) / 2;
    stage.scrollTo({ left, behavior: animate ? 'smooth' : 'instant' });
  }
  function centerProjects() {
    if (desktop.matches) return;
    slides.forEach((slide, i) => { slide.style.order = offsetFrom(i, index); });
    scrollToProject(false);
  }
  function settle() {
    // Na rotação da tela, o navegador pode emitir scrollend antes de atualizar a ordem.
    if (desktop.matches || !slides[index].style.order) return;
    const center = stage.scrollLeft + stage.clientWidth / 2;
    const target = slides.findIndex(slide =>
      Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - center) < 2);
    if (target < 0) return;
    if (index !== target) select(target, true);
    if (slides[index].style.order !== '0') centerProjects();
  }
  if ('onscrollend' in stage) stage.addEventListener('scrollend', settle);
  else {
    let timer;
    stage.addEventListener('scroll', () => {
      clearTimeout(timer);
      timer = setTimeout(settle, 140);
    }, { passive: true });
  }
  desktop.addEventListener('change', () => {
    resetWheel();
    slides.forEach(slide => slide.style.removeProperty('order'));
    centerProjects();
  });

  count.querySelector('span').textContent = number(slides.length);
  stage.setAttribute('role', 'group');
  stage.setAttribute('aria-label', 'Use as setas para escolher um projeto e Enter para abrir.');
  gallery.setAttribute('aria-roledescription', 'carrossel');
  gallery.classList.add('cm-works-ready');
  select(0, true);
  centerProjects();
  controls.hidden = false;
})();
