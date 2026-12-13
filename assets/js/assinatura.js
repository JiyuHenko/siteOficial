(() => {
  'use strict';
  const map = document.querySelector('.origin-stage svg');
  const message = document.querySelector('#mensagem');
  const canvas = document.querySelector('.origin-stage canvas, .reach-flight');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const width = canvas.width, height = canvas.height;
  let seed = 374;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = x => Math.min(1, Math.max(0, x));
  const smooth = t => t * t * (3 - 2 * t);

  // Desenha somente durante a transição. A imagem final não tem ciclo contínuo.
  let draw, frame, visible = false, began, length, position = 0, target = 0, start;
  function clear() {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
  }
  function paint() {
    if (!draw || !visible || document.hidden) return;
    clear();
    draw(position);
  }
  function render(now) {
    const t = clamp((now - began) / length);
    position = mix(start, target, smooth(t));
    paint();
    if (t < 1) frame = requestAnimationFrame(render);
  }
  function change(to, duration) {
    cancelAnimationFrame(frame);
    start = position;
    target = to;
    began = performance.now();
    length = duration;
    if (!visible || document.hidden || still.matches || !duration || start === to) {
      position = target;
      paint();
    } else frame = requestAnimationFrame(render);
  }
  function resize() {
    if (!canvas.clientWidth) return;
    const ratio = Math.min(2, canvas.clientWidth * (devicePixelRatio || 1) / width);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    paint();
  }
  function glow(x, y, radius, color, alpha) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, radius);
    halo.addColorStop(0, color);
    halo.addColorStop(1, 'transparent');
    ctx.fillStyle = halo;
    ctx.globalAlpha = alpha;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }

  let timer;
  function suspend() {
    clearTimeout(timer);
    change(target, 0);
  }

  // Os pontos partem do contorno SVG e terminam exatamente nos pixels da marca.
  function prepareMark(image) {
    const mask = document.createElement('canvas');
    mask.width = width;
    mask.height = height;
    const sample = mask.getContext('2d', { willReadFrequently:true });
    const path = map.querySelector('path[mask]');
    sample.fill(new Path2D(path.getAttribute('d')));
    const bitmap = sample.getImageData(0, 0, width, height).data;
    const source = [];
    for (let y = 3; y < height; y += 6) {
      for (let x = 3; x < width; x += 6) {
        if (bitmap[(width * y + x) * 4 + 3] > 127) source.push([x, y]);
      }
    }
    sample.clearRect(0, 0, width, height);
    const w = image.naturalWidth, h = image.naturalHeight;
    sample.drawImage(image, 0, 0);
    const symbol = sample.getImageData(0, 0, w, h).data;
    const end = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (symbol[(w * y + x) * 4 + 3] > 96) end.push([x, y]);
      }
    }
    if (!source.length || !end.length) return;
    // Cada fileira troca de lugar com as vizinhas ao girar em profundidade.
    const points = source.map(([x, y], i) => {
      const [u, v] = end[Math.floor(i * end.length / source.length)];
      const light = random();
      return {x, y, u:290+(u-w/2)*2.03, v:261+(v-h/2)*2.03,
        depth:(random() - .5)*300, size:1.3 + light * 1.9, lag:random()*.18,
        color:light > .87 ? '#fff' : light > .46 ? '#bd99ff' : v < 90 ? '#6dbaff' : '#a65dff'};
    });
    draw = progress => {
      map.style.opacity = String(1-clamp(progress * 8));
      if (progress === 0) return;
      ctx.globalCompositeOperation = 'lighter';
      const reveal = clamp(progress * 8);
      const lit = clamp((progress - .74) * 4);
      if (lit) {
        glow(266,232,222,'#7834ef',lit*.22);
        for (const [x,y] of [[39,84],[58,54],[93,39],[129,55],[146,86]]) {
          glow(290+(x-w/2)*2.03,261+(y-h/2)*2.03,30,'#61c6ff',lit*.44);
        }
      }
      for (const p of points) {
        const t = clamp((progress - p.lag) / .82);
        const orbit = Math.sin(Math.PI*t);
        const scale = 720 / (720 + p.depth * orbit);
        const size = scale*p.size;
        const x = mix(p.x,p.u,t) + p.depth * orbit;
        const y = mix(p.y,p.v,t) + 24 * orbit * Math.sin(t*6+p.x*.02);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = reveal * (.46 + .46 * t) * (1 - .35*orbit);
        ctx.fillRect(290+(x-290)*scale-size/2,261+(y-261)*scale-size/2,size,size);
      }
    };
    const controls = document.querySelector('.origin-view');
    const buttons = controls.querySelectorAll('button');
    const show = index => {
      clearTimeout(timer);
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      change(index, 1450);
    };
    buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
    controls.addEventListener('focusin', () => clearTimeout(timer));
    controls.hidden = false;
    if (visible && !document.hidden && !still.matches) timer = setTimeout(() => show(1), 2050);
  }

  function prepareFlight() {
    const intro = document.querySelector('.reach-intro');
    const label = document.querySelector('label[for="mensagem"]');
    const small = matchMedia('(max-width:960px)');
    function place() {
      (small.matches ? label : intro).append(canvas);
      resize();
    }
    small.addEventListener('change', place);
    place();
    // Dobras do avião e trilhas luminosas em coordenadas do canvas.
    const folds = [[275,59,401,10], [401,10,366,117], [366,117,325,82],
      [325,82,401,10], [401,10,313,71], [313,71,275,59], [313,71,315,103],
      [315,103,325,82], [315,103,337,93]];
    const particles = [];
    for (const [a, b, c, d] of folds) {
      const count = Math.ceil(Math.hypot(a-c,b-d) * 2.3);
      for (let i = 0; i < count; i++) {
        const t = i / count;
        particles.push({x:mix(a,c,t), y:mix(b,d,t), t:random(), depth:random()-.5,
          size:.75 + random() * 1.65, lag:random()*.75});
      }
    }
    let tint;
    draw = progress => {
      ctx.globalCompositeOperation = 'lighter';
      glow(343,63,86,tint,.14 + progress*.09);
      for (const p of particles) {
        const t = smooth(clamp((progress - p.lag)*4));
        const u = p.t;
        const x = mix(8+300*u, p.x, t);
        const y = mix(72+Math.sin(u*7 + p.depth*2)*29*(1-u)+p.depth*31, p.y+p.depth*2.5, t);
        ctx.fillStyle = p.size > 1.98 ? '#ecddff' : tint;
        ctx.globalAlpha = mix(.08 + .68*u*u,.28 + p.t*.59,t);
        ctx.fillRect(x, y, p.size, p.size);
      }
    };
    function update(animate = true) {
      tint = getComputedStyle(intro).getPropertyValue('--topic').trim() || '#b08bff';
      // Único indicador do formulário para o desenho, sem acessar o texto.
      const count = message.textLength;
      change(.43 + .57 * (1 - Math.exp(-count/118)), animate ? 280 : 0);
    }
    message.addEventListener('input', () => update());
    message.form.addEventListener('change', () => update());
    window.addEventListener('hashchange', () => update());
    update(false);
  }

  if (message) prepareFlight();
  let ready = false;
  function load() {
    if (!visible || ready) return;
    ready = true;
    if (message) return;
    if (map) {
      const logo = document.querySelector('.studio-brand img');
      // O mapa SVG continua acessível caso a imagem não possa ser amostrada.
      logo.decode().then(() => prepareMark(logo)).catch(() => {});
    }
    resize();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { load(); paint(); } else suspend();
    }).observe(canvas);
  } else {
    visible = true;
    load();
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  still.addEventListener('change', suspend);
  document.addEventListener('visibilitychange', suspend);
})();
