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

  function select(target) {
    const onSlide = stage.contains(document.activeElement);
    const onStrip = strip.contains(document.activeElement);
    index = (target + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      let offset = i - index;
      if (offset > slides.length / 2) offset -= slides.length;
      if (offset < -slides.length / 2) offset += slides.length;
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
  }

  slides.forEach((slide, i) => {
    slide.dataset.project = titles[i];
    slide.addEventListener('click', event => {
      if (i === index || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      select(i);
    });
  });

  // A roda só navega após o foco explícito. Nas pontas, a página volta a rolar.
  let wheel = 0;
  let lastWheel = 0;
  let lastChange = -Infinity;
  stage.addEventListener('wheel', event => {
    if (!desktop.matches || reduced.matches || !gallery.contains(document.activeElement)) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !event.cancelable) return;
    if (!event.target.closest('.cm-work') || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    const direction = Math.sign(event.deltaY);
    if (!direction || !slides[index + direction]) return;
    event.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 160 || Math.sign(wheel) !== direction) wheel = 0;
    lastWheel = now;
    if (now - lastChange < 320) return;
    wheel += event.deltaY * (event.deltaMode ? 32 : 1);
    if (Math.abs(wheel) >= 28) {
      wheel = 0;
      lastChange = now;
      select(index + direction);
    }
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

  // O navegador continua responsável pela rolagem vertical e pelo zoom.
  let start;
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchcancel', () => { start = null; });
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < Math.max(44, Math.abs(dy) * 1.5)) return;
    if (event.cancelable) event.preventDefault();
    select(index + (dx < 0 ? 1 : -1));
  }, { passive: false });

  count.querySelector('span').textContent = number(slides.length);
  stage.setAttribute('role', 'group');
  stage.setAttribute('aria-label', 'Use as setas para escolher um projeto e Enter para abrir.');
  select(0);
  gallery.setAttribute('aria-roledescription', 'carrossel');
  gallery.classList.add('cm-works-ready');
  controls.hidden = false;
})();
