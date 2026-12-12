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
      const active = i === index;
      slide.inert = !active;
      slide.tabIndex = active ? 0 : -1;
      slide.classList.toggle('cm-work-current', active);
      thumbnails[i].tabIndex = active ? 0 : -1;
      thumbnails[i].setAttribute('aria-current', String(active));
    });
    count.querySelector('b').textContent = number(index + 1);
    status.textContent = `Projeto ${index + 1} de ${slides.length}. ${titles[index]}`;
    if (onSlide) slides[index].focus({ preventScroll: true });
    if (onStrip) thumbnails[index].focus({ preventScroll: true });
  }

  previous.addEventListener('click', () => select(index - 1));
  next.addEventListener('click', () => select(index + 1));
  gallery.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    select(index + (event.key === 'ArrowRight' ? 1 : -1));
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
  select(0);
  gallery.setAttribute('aria-roledescription', 'carrossel');
  gallery.classList.add('cm-works-ready');
  controls.hidden = false;
})();
