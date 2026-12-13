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
  let index = -1;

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

  // Decodifica as fotos antes da primeira volta, sem disputar a abertura da página.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      if (strip.offsetWidth) {
        thumbnails.forEach(button => { button.firstElementChild.loading = 'eager'; });
        for (const slide of slides) {
          const photo = slide.querySelector('img');
          photo.loading = 'eager';
          photo.decode?.().catch(() => {});
        }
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

  function select(target) {
    const onSlide = stage.contains(document.activeElement);
    const onStrip = strip.contains(document.activeElement);
    const previousIndex = index;
    index = (target + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const offset = offsetFrom(i, index);
      const active = offset === 0;
      const level = Math.abs(offset);
      slide.dataset.offset = offset;
      slide.style.setProperty('--level', level);
      slide.style.setProperty('--step', offset);
      slide.inert = level > 2;
      if (previousIndex >= 0 && !active && i !== previousIndex) return;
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

  // A roda percorre o mesmo ciclo das setas. As margens continuam rolando a página.
  const wheelThreshold = 28;
  let distance = 0;
  let previousDelta = 0;
  let previousTime = -Infinity;
  let lastStep = -Infinity;
  let slowing = false;

  function resetWheel() {
    distance = previousDelta = 0;
    previousTime = lastStep = -Infinity;
    slowing = false;
  }

  stage.addEventListener('pointerleave', resetWheel);
  stage.addEventListener('wheel', event => {
    if (reduced.matches || !event.cancelable) return;
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    if (!desktop.matches && !horizontal) return;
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

    const delta = (horizontal ? event.deltaX : event.deltaY) * (event.deltaMode ? 32 : 1);
    if (!delta) return;
    event.preventDefault();

    const now = event.timeStamp;
    const gap = now - previousTime;
    const speed = Math.abs(delta);
    const previousSpeed = Math.abs(previousDelta);
    const direction = Math.sign(delta);
    // Um novo impulso ou uma inversão deve responder mesmo durante a transição.
    if (direction !== Math.sign(previousDelta) || gap > 260 ||
        (gap > 65 && (speed >= wheelThreshold || speed > previousSpeed))) {
      resetWheel();
    } else if (Number.isFinite(lastStep)) {
      if (speed < previousSpeed) slowing = true;
      else if (speed > previousSpeed + 1) slowing = false;
    }
    previousTime = now;
    previousDelta = delta;
    if (slowing || now - lastStep < 100) return;
    distance += speed;
    if (distance < wheelThreshold) return;
    distance = 0;
    lastStep = now;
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

  // A mesma posição circular controla foto, texto e contador. Durante o toque
  // só deslocamos os cartões, sem aguardar o fim da inércia para atualizar o índice.
  let drag;
  function endDrag() {
    drag = null;
    stage.classList.remove('dragging');
    stage.style.removeProperty('--drag');
  }

  stage.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return endDrag();
    const point = event.touches[0];
    drag = { x: point.clientX, y: point.clientY, time: event.timeStamp, width: slides[index].offsetWidth };
  }, { passive: true });
  stage.addEventListener('touchmove', event => {
    if (!drag || event.touches.length !== 1) return;
    const point = event.touches[0];
    const dx = point.clientX - drag.x;
    const dy = point.clientY - drag.y;
    if (!drag.horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      if (Math.abs(dx) <= Math.abs(dy)) return endDrag();
      drag.horizontal = true;
    }
    if (desktop.matches || reduced.matches) return;
    stage.classList.add('dragging');
    stage.style.setProperty('--drag', Math.max(-drag.width, Math.min(drag.width, dx)) + 'px');
  }, { passive: true });
  stage.addEventListener('touchcancel', endDrag, { passive: true });
  stage.addEventListener('touchend', event => {
    if (!drag) return;
    const dx = event.changedTouches[0].clientX - drag.x;
    const dy = event.changedTouches[0].clientY - drag.y;
    const flick = event.timeStamp - drag.time < 230;
    const threshold = flick ? 28 : Math.min(84, drag.width * .2);
    const horizontal = drag.horizontal || Math.abs(dx) > Math.abs(dy) * 1.5;
    endDrag();
    if (!horizontal || Math.abs(dx) < 8) return;
    if (event.cancelable) event.preventDefault();
    if (Math.abs(dx) >= threshold) select(index + (dx < 0 ? 1 : -1));
  }, { passive: false });

  desktop.addEventListener('change', () => {
    resetWheel();
    endDrag();
  });

  count.querySelector('span').textContent = number(slides.length);
  stage.setAttribute('role', 'group');
  stage.setAttribute('aria-label', 'Use as setas para escolher um projeto e Enter para abrir.');
  gallery.setAttribute('aria-roledescription', 'carrossel');
  gallery.classList.add('cm-works-ready');
  function startProject() {
    const project = window.CMJornada?.perfil()?.example[1].replace('/portfolio/', '/clientes/');
    select(Math.max(0, slides.findIndex(slide => slide.getAttribute('href') === project)));
  }
  startProject();
  let initial = window.CMJornada?.perfil()?.example[1];
  window.addEventListener('cm:perfil', () => {
    const next = window.CMJornada?.perfil()?.example[1];
    if (initial !== next) startProject();
    initial = next;
  });
  controls.hidden = false;
})();
