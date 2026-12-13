(() => {
  const page = document.querySelector('.sv');
  if (!page) return;

  // A mudança de cenário é local. Cada etapa continua legível sem JavaScript.
  for (const group of page.querySelectorAll('[data-scenarios]')) {
    const panels = [...group.querySelectorAll('[data-title]')];
    const buttons = group.querySelector('.sv-buttons');
    const choices = panels.map((panel, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = panel.dataset.title;
      button.setAttribute('aria-controls', panel.id);
      button.addEventListener('click', () => show(i));
      buttons.append(button);
      return button;
    });
    function show(index) {
      panels.forEach((panel, i) => {
        choices[i].setAttribute('aria-pressed', String(i === index));
        panel.hidden = i !== index;
      });
    }
    show(0);
    buttons.hidden = false;
  }

  const scene = page.querySelector('canvas');
  const context = scene?.getContext('2d');
  if (!context) return;
  const kind = scene.dataset.scene;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  const { sin, cos, abs } = Math;
  const points = [];
  let seed = 971;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function dot(x, y, z, opacity, hue = 0, size = 1.3, level = -1, bridge = 0) {
    points.push({ x, y, z, opacity, hue, size, level, bridge });
  }
  // Traça a seção tubular de uma curva 3D no plano perpendicular à tangente.
  function tube(curve, radius, rows, sides) {
    for (let i = 0; i < rows; i++) {
      const t = i / rows * tau;
      const p = curve(t);
      const q = curve(t + .001);
      let u = q[0] - p[0], v = q[1] - p[1], w = q[2] - p[2];
      const len = Math.hypot(u, v, w);
      u /= len; v /= len; w /= len;
      const r = Math.hypot(u, v);
      for (let j = 0; j < sides; j++) {
        const a = (j / sides * tau) + .48 * sin(t * 3);
        const c = cos(a), s = sin(a);
        const x = (v * c + u * w * s) / r;
        const y = (-u * c + v * w * s) / r;
        const z = -r * s;
        const light = Math.max(0, .4 * x - .68 * y + .54 * z);
        const rim = (1 - abs(z)) ** 4;
        const power = (.19 + light ** 5 * .84 + rim * .5) * (.5 + random() * .7);
        dot(p[0] + radius * x, p[1] + radius * y, p[2] + radius * z,
          power, .5 + .5 * sin(t * 2 - a * .12), 1.2 + light * .48 + rim * .47);
      }
    }
  }

  function globe() {
    const radius = 190;
    for (let j = 1; j < 78; j++) {
      const phi = (j / 78 - .5) * Math.PI;
      const steps = Math.round(cos(phi) * 230);
      for (let i = 0; i < steps; i++) {
        const t = i / steps * tau;
        const x = radius * cos(phi) * sin(t);
        const y = radius * sin(phi);
        const z = radius * cos(phi) * cos(t);
        const grain = sin(6 * t + 2 * sin(7 * phi)) + .65 * cos(11 * phi + sin(8 * t));
        const light = .32 + .1 * grain + .25 * random() + .4 * (1 - abs(z / radius)) ** 3;
        dot(.92 * x - .392 * y, .392 * x + .92 * y, z, light, .5 + .4 * cos(t - phi), 1.66);
      }
    }
    for (let j = 0; j < 3; j++) {
      for (let i = 0; i < 910; i++) {
        const t = i / 910 * tau + .92 * j;
        const x = (258 + 10 * j) * cos(t);
        const y = (39 + 18 * j) * sin(t);
        const z = 230 * sin(t);
        if (z < 0 && x * x + y * y < radius ** 2) continue;
        const burst = Math.exp(-(((t - 1.05 - .97 * j) * 10) ** 2));
        dot(.934 * x + .357 * y, -.357 * x + .934 * y, z, .37 + burst, j / 2, 1.1 + burst);
      }
    }
  }

  function layers() {
    for (let k = -1; k <= 1; k++) {
      for (let i = -47; i <= 47; i++) {
        for (let j = -47; j <= 47; j++) {
          const a = i / 47, b = j / 47;
          const x = (a - b) * 116;
          const z = (a + b) * 116;
          const y = (a + b) * 52;
          const edge = Math.max(abs(a), abs(b));
          if (edge < .98 && i % 2 && j % 2) continue;
          const trace = ((i % 8 === 0 && j < 0) || (j % 12 === 0 && i >= 0));
          const wave = .5 + .5 * cos((i + j) / 12 + k * 4);
          const light = edge === 1 ? 1.5 : (trace ? .63 : .11 + .36 * wave);
          dot(x, y, z, light * (.72 + .46 * random()), .5 + .5 * k, edge === 1 ? 2.5 : 1.55, k+1);
        }
      }
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 630; i++) {
          const t = i / 630;
          dot(sign * t * 232, (1 - t) * 104 + 7, 232 * (1 - t),
            .4 + random() * .25, .5 + k / 2, 1.3, k+1);
        }
      }
    }
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 69, z = 167 - abs(x);
      for (let i = 0; i < 125; i++) {
        dot(x, z * .45, z, .14 + .59 * random(), j / 4, 1.3, 0, i / 125);
      }
      for (let k = -1; k <= 1; k++) dot(x, z * .45, z, 1, j / 4, 5, k+1);
    }
  }

  function map() {
    // Contorno simplificado da malha estadual de Minas Gerais, IBGE, UF 31.
    // https://servicodados.ibge.gov.br/api/v3/malhas/estados/31
    const outline = new Path2D('M214,239 210,242 205,243 205,244 201,246 197,243 188,239 186,238 183,240 168,238 161,239 155,237 153,238 149,241 142,242 140,247 138,250 134,253 128,248 126,248 117,252 116,252 114,254 103,251 100,255 91,256 87,259 82,267 79,276 74,278 69,281 69,282 65,287 63,292 65,295 60,295 60,301 55,306 55,311 57,326 62,321 64,320 72,317 75,314 78,312 83,311 88,315 96,315 99,315 102,317 109,318 116,318 122,317 130,320 140,320 137,327 139,333 139,334 143,337 146,335 148,329 152,330 153,341 157,343 158,341 157,335 160,329 164,329 168,330 173,328 177,328 188,328 189,324 195,329 200,323 203,328 205,325 206,321 210,321 216,324 220,321 223,320 230,327 235,332 235,333 233,336 232,342 235,346 239,348 239,349 239,350 241,355 237,358 235,364 235,364 237,369 239,373 240,379 240,381 244,385 246,389 245,392 251,392 256,390 257,389 263,390 264,393 269,396 269,400 267,404 264,405 263,410 261,413 264,421 263,422 259,426 265,428 263,430 262,430 261,432 259,437 262,440 264,443 267,445 272,447 273,451 275,454 271,457 278,460 276,462 277,467 284,465 291,466 295,464 299,465 304,463 307,460 303,458 308,454 306,452 309,450 309,454 313,451 313,454 318,451 321,452 322,454 328,452 333,448 335,446 336,446 342,445 348,443 350,442 350,442 350,441 356,440 357,440 362,438 366,434 371,434 376,435 379,433 379,433 389,429 399,424 402,425 404,426 407,424 415,424 419,422 420,422 424,423 429,423 429,423 428,427 435,423 439,421 451,415 454,414 461,411 461,411 465,409 470,407 466,401 466,400 470,396 469,393 471,388 472,388 473,382 473,379 474,378 477,375 479,373 478,372 475,370 484,368 486,364 486,361 488,360 490,356 491,346 492,345 492,342 490,342 489,340 491,337 493,334 494,332 498,332 510,332 510,332 516,318 517,318 521,316 522,310 522,305 531,297 531,293 533,284 533,282 531,277 527,274 527,269 523,266 518,264 519,261 523,261 529,263 534,262 533,256 527,253 529,248 529,244 521,243 523,242 522,237 527,230 541,227 534,221 539,219 546,222 552,216 560,217 567,220 567,216 567,208 566,208 561,202 558,202 554,196 553,194 549,189 551,186 550,179 554,166 557,166 558,166 558,166 564,166 563,156 562,155 564,150 570,150 572,144 576,139 581,136 584,127 581,121 577,121 571,117 566,112 557,112 556,109 553,111 547,108 544,105 541,107 538,104 523,110 514,109 514,103 513,96 513,96 508,92 494,78 492,76 491,76 485,80 480,80 474,76 470,78 469,77 460,72 458,70 453,68 441,60 438,57 427,54 420,55 412,61 410,62 410,62 402,57 393,54 394,49 396,41 398,38 389,35 386,36 374,34 368,35 362,38 353,45 348,46 346,51 339,55 336,59 331,59 326,63 311,72 306,77 295,79 290,85 295,70 292,65 291,65 285,69 278,66 278,62 269,57 267,62 270,74 268,74 264,76 253,72 250,74 249,82 252,86 253,90 249,93 249,100 252,102 255,115 248,117 240,118 231,123 231,124 231,132 225,145 226,150 232,153 235,157 236,165 240,170 237,175 229,180 223,189 222,188 221,192 221,194 224,198 231,199 233,202 228,213 233,223 227,228 226,230 217,234 217,237 214,239Z');
    for (let y = 20; y < 482; y += 4.1) {
      for (let x = 30; x < 610; x += 4.1) {
        if (!context.isPointInPath(outline, x, y)) continue;
        const r = Math.hypot(x - 263, y - 357);
        const wave = .5 + .5 * Math.cos(r * .065);
        const color = .5 + .5 * sin(.012 * x + .023 * y);
        dot(x - 320, y - 250, 0, .36 + .24 * wave + .41 * random(), color, 2.15);
      }
    }
    for (let i = 0; i < 470; i++) {
      const a = i * tau / 470;
      for (const r of [15, 32, 57]) {
        dot(-57 + r * cos(a), 107 + r * sin(a), 0, 8 / r, .25, 1.2);
      }
    }
  }

  switch (kind) {
    case 'globe':
      globe();
      break;
    case 'layers':
      layers();
      break;
    case 'loop':
      tube(t => [207 * cos(t), 107 * sin(2 * t), 114 * sin(t)], 58, 364, 61);
      break;
    case 'mind':
      tube(t => [67 * (sin(t) + 2 * sin(2 * t)), 63 * (cos(t) - 2 * cos(2 * t)), -100 * sin(3 * t)], 43, 387, 60);
      break;
    case 'passos':
      map();
      break;
    default:
      tube(t => [173 * cos(t), 142 * sin(t), 99 * sin(3 * t + 1)], 60, 342, 64);
  }

  // Pequenas partículas de luz também dão profundidade ao espaço entre as formas.
  for (let i = 0; i < 550; i++) {
    const a = random() * tau, r = random() ** .6;
    const x = 320 * r * cos(a), y = 250 * r * sin(a);
    dot(x, y, (random() - .5) * 400, .6 * random() * (1 - r), random(), .6 + random() * 1.4);
  }
  const palette = ['#8ecfff', '#83aaff', '#a18bff', '#c494ff', '#e7c9ff', '#fff6ff'];
  // Agrupa por luminosidade para evitar milhares de trocas de estado por quadro.
  const groups = Array.from({ length: 36 }, () => []);
  for (const p of points) {
    const hue = p.opacity > .93 ? 5 : Math.round(p.hue * 4);
    const brightness = Math.max(0, Math.min(5, Math.floor(p.opacity * (1 + p.z * .0017) * 5.7)));
    groups[hue * 6 + brightness].push(p);
  }
  // A malha só muda ao inclinar o objeto ou encaixar as peças. A camada
  // transparente fica livre para animar apenas as conexões e os impulsos.
  const hero = page.querySelector('.sv-hero');
  const motion = hero.querySelector('.sv-motion');
  const signal = motion && document.createElement('canvas');
  const ink = signal?.getContext('2d');
  const buttons = [...hero.querySelectorAll('.sv-stages button')];
  const still = () => reduce.matches || Boolean(navigator.connection?.saveData);
  const mapScene = kind === 'passos';
  let paused = still(), visible = true;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let ca = 1, sa = 0, cb = 1, sb = 0;
  let frame, previous, elapsed = paused ? 2 : 0;
  let stage = 0, phase = .28, dirty = true;
  const lift = [0, 0, 0];
  const lerp = (a, b, u) => a + (b - a) * u;
  const limit = u => Math.min(1, Math.max(0, u));
  const hues = ['#84ddff', '#bda0ff', '#efbeff'];
  const routes = [];
  function route(index, curve, weight = 1) {
    // Uma coleção pequena de pontos fixos, projetada com a mesma câmera.
    const samples = Array.from({length:81}, (_, i) => curve(i / 80));
    routes.push({ index, samples, weight, screen:new Float32Array(samples.length * 2) });
  }

  function connections() {
    if (kind === 'globe') {
      // Os destinos ficam sobre a esfera. O arco sobe acima da superfície.
      const sites = [[-146, 46], [3, -127], [132, 67], [-97, -72], [98, -72], [-22, 135]];
      const anchors = sites.map(([a,b]) => [a, b, Math.sqrt(190 ** 2 - a*a - b*b)]);
      for (let i = 0; i < 3; i++) {
        const [a,b,c] = anchors[i];
        for (const j of [(i+1)%3, i+3, (i+2)%3+3]) {
          const [d,e,f] = anchors[j];
          route(i, u => {
            const px = lerp(a,d,u), py = lerp(b,e,u), pz = lerp(c,f,u);
            const stretch = (190 + 35 * sin(Math.PI*u)) / Math.hypot(px,py,pz);
            return [px*stretch,py*stretch,pz*stretch];
          }, j < 3 ? 1 : .48);
        }
      }
    } else if (kind === 'layers') {
      for (let i = 0; i < 3; i++) {
        // Trilhas no plano de cada módulo, com ligação aos outros dois.
        for (const offset of [-1, 0, 1]) {
          route(i, u => {
            const a = limit(u*1.55) * 1.15 - .65 + offset * .17;
            const b = limit((u-.645)*2.82) * .8 - .45 - offset * .24;
            return [(a-b)*116,(a+b)*52,(a+b)*116,i];
          }, offset ? .55 : 1);
        }
        if (i < 2) route(i,u => [69,44,98,i,u],.68);
      }
    } else if (kind === 'loop') {
      for (let i = 0; i < 3; i++) {
        for (const offset of [-1, 0, 1]) {
          route(i, u => {
            const t = Math.PI + tau * (i+u) / 3;
            return [207*cos(t),107*sin(2*t)+offset*19,114*sin(t)+32];
          }, offset ? .48 : 1);
        }
      }
    } else if (kind === 'mind') {
      const nodes = [[-175,74,74],[0,-181,34],[175,74,64]];
      // Ramificações no centro do nó, da pergunta até a revisão.
      for (let i = 0; i < 3; i++) {
        const [a,b,c] = nodes[i];
        const [d,e,f] = nodes[(i+1)%3];
        for (let j = -2; j <= 2; j++) {
          const t = j * 1.35 + i;
          const hub = [61*cos(t), 56*sin(t), 70*sin(2*t)];
          const start = [a+27*sin(t),b+25*cos(t),c];
          const end = [d+27*cos(t),e+27*sin(t),f];
          const connect = (p,q,u) => p.map((v,k) => lerp(v,q[k],u));
          const weight = j ? .34 : 1;
          route(i,u => connect(j ? start : nodes[i],hub,u),weight);
          route(i,u => connect(hub,j ? end : nodes[(i+1)%3],u),weight*.64);
        }
      }
    }
  }

  function projectRoutes() {
    for (const {samples,screen} of routes) {
      for (let j = 0; j < samples.length; j++) {
        const [px,py,pz,layer,bridge] = samples[j];
        let height = py;
        if (layer !== undefined) {
          height += lift[layer];
          if (bridge) height += (lift[layer+1]-lift[layer])*bridge;
        }
        screen[2*j] = 320 + px * ca - sa * pz;
        screen[2*j+1] = 250 + (pz * ca + sa * px) * sb + height * cb;
      }
    }
  }
  function redraw() {
    const start = (1-limit(elapsed/1.9)) ** 3;
    const a = mapScene ? 0 : .14*x - .33*start;
    const b = mapScene ? 0 : .13*y + .18*start;
    ca = cos(a); sa = sin(a); cb = cos(b); sb = sin(b);
    context.clearRect(0, 0, 640, 500);
    context.globalCompositeOperation = 'lighter';
    groups.forEach((group, i) => {
      context.fillStyle = palette[Math.floor(i / 6)];
      context.globalAlpha = [.083, .17, .32, .54, .77, 1][i % 6] * (1 - start * .7);
      for (const p of group) {
        let height = p.y;
        if (p.level >= 0) {
          height += lift[p.level];
          if (p.bridge) height += p.bridge * (lift[2]-lift[0]);
        }
        const px = p.x * ca - sa * p.z;
        const py = (p.z * ca + sa * p.x) * sb + height * cb;
        context.fillRect(320 + px, 250 + py, p.size, p.size);
      }
    });
    projectRoutes();
  }

  // Refletor localizado no terminal, sem filtros de tela inteira.
  const lights = hues.map(color => {
    if (!ink) return;
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 80;
    const ctx = sprite.getContext('2d');
    const radial = ctx.createRadialGradient(40,40,0,40,40,40);
    radial.addColorStop(0, '#ffffff');
    radial.addColorStop(.095, '#ffffff');
    radial.addColorStop(.15, color);
    radial.addColorStop(.37, color+'60');
    radial.addColorStop(1, color+'00');
    ctx.fillStyle = radial;
    ctx.fillRect(0,0,80,80);
    return sprite;
  });
  function signals() {
    ink.clearRect(0,0,640,500);
    ink.globalCompositeOperation = 'lighter';
    ink.lineCap = 'round';
    const reveal = .4 + .6*limit(elapsed);
    for (const {index,screen,weight} of routes) {
      const active = index === stage;
      const color = hues[index];
      const power = (active ? 1 : .46)*weight*reveal;
      ink.globalAlpha = .67*power;
      ink.strokeStyle = color;
      ink.lineWidth = active ? 1.8 : 1.2;
      ink.beginPath();
      for (let j = 0; j < screen.length; j += 2) ink.lineTo(screen[j],screen[j+1]);
      ink.stroke();
      const radius = active ? 4.3 : 2.7;
      for (const j of [0, screen.length-2]) {
        const size = radius * (3+9*weight);
        ink.globalAlpha = Math.min(1,power+.2);
        ink.drawImage(lights[index],screen[j]-size,screen[j+1]-size,size*2,size*2);
      }
      if (!active) continue;
      const u = (phase + .22*(1-weight)) % 1;
      const pos = 2 * Math.floor(u*(screen.length/2-1));
      const blend = u*(screen.length/2-1) - pos/2;
      const px = lerp(screen[pos],screen[pos+2],blend);
      const py = lerp(screen[pos+1],screen[pos+3],blend);
      ink.fillStyle = '#effaff';
      for (let j = 0; j < 18 && pos-2*j >= 0; j++) {
        ink.globalAlpha = power*(1-j/18);
        ink.fillRect(screen[pos-2*j]-1,screen[pos-2*j+1]-1,2.8,2.8);
      }
      ink.globalAlpha = power;
      const size = 30*weight;
      ink.drawImage(lights[index],px-size,py-size,2*size,2*size);
    }
  }

  function schedule() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(time) {
    frame = null;
    if (!visible || document.hidden) return;
    if (previous && time-previous < 32 && !dirty) return schedule();
    const dt = paused || !previous ? 0 : Math.min(.065,(time-previous)/1000);
    previous = time;
    elapsed += dt;
    phase = (phase+dt*.48)%1;
    if (!paused && (elapsed < 1.96 || abs(x - targetX) > .003 || abs(y - targetY) > .003)) {
      x += (targetX-x)*.23;
      y += (targetY-y)*.23;
      dirty = true;
    }
    if (kind === 'layers') {
      for (let i=0; i<3; i++) {
        const progress = limit((elapsed - (2-i)*.23)/1.18);
        const target = (i-1)*(102-68*(1-progress)**3) + (i===stage ? -8 : 0);
        if (paused || !elapsed || abs(target-lift[i]) < .1) lift[i] = target;
        else {
          lift[i] += (target-lift[i])*.28;
          dirty = true;
        }
      }
    }
    if (dirty) redraw();
    dirty = false;
    if (ink) signals();
    if (!paused && (ink || elapsed < 1.96 || abs(x-targetX) > .003 || abs(y-targetY) > .003)) schedule();
  }

  function resize() {
    const scale = Math.min(2, (scene.clientWidth || 640) / 640 * devicePixelRatio);
    for (const target of [context, ink]) {
      if (!target) continue;
      target.canvas.width = Math.round(640 * scale);
      target.canvas.height = Math.round(500 * scale);
      target.setTransform(scale, 0, 0, scale, 0, 0);
    }
    dirty = true;
    schedule();
  }
  function select(i) {
    stage = i;
    phase = paused ? .48 : 0;
    buttons.forEach((button,j) => button.setAttribute('aria-pressed',String(i===j)));
    hero.querySelector('#sv-caption').textContent = buttons[i].dataset.caption;
    if (kind === 'layers') dirty = true;
    schedule();
  }
  function play(value) {
    paused = !value;
    previous = null;
    if (motion) {
      motion.classList.toggle('paused',paused);
      motion.setAttribute('aria-label', paused ? 'Reproduzir animação' : 'Pausar animação');
    }
    if (paused) elapsed = Math.max(2,elapsed);
    dirty = true;
    schedule();
  }
  if (ink) {
    connections();
    signal.setAttribute('aria-hidden','true');
    scene.after(signal);
    hero.querySelector('.sv-legend').hidden = motion.hidden = false;
    buttons.forEach((button,i) => button.addEventListener('click', () => select(i)));
    motion.addEventListener('click', () => play(paused));
    play(!paused);
  }
  if (!mapScene) {
    hero.addEventListener('pointermove', event => {
      if (paused || event.pointerType !== 'mouse') return;
      const box = hero.getBoundingClientRect();
      targetX = 2 * (event.clientX - box.left) / box.width - 1;
      targetY = 2 * (event.clientY - box.top) / box.height - 1;
      schedule();
    });
    hero.addEventListener('pointerleave', () => {
      targetX = targetY = 0;
      schedule();
    });
  }
  reduce.addEventListener('change', () => {
    x = y = targetX = targetY = 0;
    play(!still());
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = null;
      if (visible) schedule();
    }).observe(scene);
  }
  document.addEventListener('visibilitychange', () => {
    previous = null;
    schedule();
  });
  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(scene);
  else window.addEventListener('resize', resize, { passive: true });
})();
