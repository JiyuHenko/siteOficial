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
  function dot(x, y, z, opacity, hue = 0, size = 1.3) {
    points.push({ x, y, z, opacity, hue, size });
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
          const y = (a + b) * 52 + k * 102;
          const edge = Math.max(abs(a), abs(b));
          if (edge < .98 && i % 2 && j % 2) continue;
          const trace = ((i % 8 === 0 && j < 0) || (j % 12 === 0 && i >= 0));
          const wave = .5 + .5 * cos((i + j) / 12 + k * 4);
          const light = edge === 1 ? 1.5 : (trace ? .63 : .11 + .36 * wave);
          dot(x, y, z, light * (.72 + .46 * random()), .5 + .5 * k, edge === 1 ? 2.5 : 1.55);
        }
      }
      for (const sign of [-1, 1]) {
        for (let i = 0; i < 630; i++) {
          const t = i / 630;
          dot(sign * t * 232, (1 - t) * 104 + 7 + k * 102, 232 * (1 - t),
            .4 + random() * .25, .5 + k / 2, 1.3);
        }
      }
    }
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 69, z = 167 - abs(x);
      for (let i = 0; i < 125; i++) {
        dot(x, z * .45 - 102 + 204 * i / 125, z, .14 + .59 * random(), j / 4);
      }
      for (let k = -1; k <= 1; k++) dot(x, z * .45 + 102 * k, z, 1, j / 4, 5);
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
  let x = 0, y = 0, targetX = 0, targetY = 0, frame;
  const mapScene = kind === 'passos';
  const begin = performance.now();
  function draw(time) {
    frame = null;
    const t = reduce.matches ? 1 : Math.min(1, Math.max(0, time - begin) / 1900);
    const ease = (1 - t) ** 3;
    x += (targetX - x) * .115;
    y += (targetY - y) * .115;
    const a = mapScene ? 0 : .11 * x - .33 * ease;
    const b = mapScene ? 0 : .1 * y + .18 * ease;
    const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
    context.clearRect(0, 0, 640, 500);
    context.globalCompositeOperation = 'lighter';
    groups.forEach((group, i) => {
      context.fillStyle = palette[Math.floor(i / 6)];
      context.globalAlpha = [.083, .17, .32, .54, .77, 1][i % 6] * (1 - ease * .7);
      for (const p of group) {
        const px = p.x * ca - sa * p.z;
        const py = (p.z * ca + sa * p.x) * sb + p.y * cb;
        context.fillRect(320 + px, 250 + py, p.size, p.size);
      }
    });
    if (t < 1 || abs(x - targetX) > .004 || abs(y - targetY) > .004) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const scale = Math.min(2, (scene.clientWidth || 640) / 640 * devicePixelRatio);
    scene.width = Math.round(640 * scale);
    scene.height = Math.round(500 * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    schedule();
  }
  if (!mapScene) {
    const hero = page.querySelector('.sv-hero');
    hero.addEventListener('pointermove', event => {
      if (reduce.matches || event.pointerType !== 'mouse') return;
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
    schedule();
  });
  resize();
  window.addEventListener('resize', resize, { passive: true });
})();
