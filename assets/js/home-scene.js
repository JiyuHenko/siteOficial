// Posição e normais do rosto derivadas de MediaPipe. Ver assets/scene/NOTICE.txt.
(() => {
  const canvas = document.querySelector('.page canvas');
  const motion = document.getElementById('motion');
  if (!canvas || !motion) return;

  const vertex = `
 precision highp float;
 attribute vec3 pos;
 attribute vec3 normal;
 attribute vec2 info;
 uniform float time,scale,unit,turn,mode,choice,travel,answered,flash;
 uniform vec2 mouse,center,viewport;
 varying vec3 rgb;
 varying float halo;
 #define PI 3.14159265359
 mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 float hash(float x){return fract(sin(x*542.73)*2741.5209);}
 // Mesmo espaço de projeção para a superfície e as extremidades da silhueta.
 vec3 surface(vec3 p, float pitch, float yaw) {
    p.yz=R(-pitch)*p.yz;
    p.xz=R(yaw)*p.xz;
    p.x=2.65-p.x-.85*travel-.34*mouse.x-turn*1.9;
    p.y-=1.25;
    p.y+=.6+.78*smoothstep(.0,8.,-p.y)+.16*mouse.y;
    return p;
 }
 vec2 arc(vec2 a, vec2 b, vec2 c, vec2 d, float t){
    float u=1.-t;
    return u*u*u*a+3.*u*u*t*b+3.*u*t*t*c+t*t*t*d;
 }
 void main(){
    float r=info.x, r2=hash(r*8.+pos.y),r3=hash(r2+pos.x),r4=hash(r3+pos.z);
    float T=time;
    vec3 p=pos, n=normal;

    vec3 lavender=vec3(.63,.35,1.);
    vec3 ice=vec3(.32,.68,1.);
    vec3 lilac=vec3(.94,.83,1.);
    float motion=sin(T*.83+p.y*.91+.48*p.x+p.z*.48);
    float fade=(1.-smoothstep(-4.6,2.5,p.z));
    float intensity=1.;
    halo=0.;
    float size=1.;
    vec3 col=lavender;
    float pitch=.072+mouse.y*.067+.020*cos(T*.42);
    float yaw=clamp(1.31+mouse.x*.12+.045*sin(T*.46)-turn+.08*travel,.98,1.565);
    if(info.y<.5){
       float light=clamp(.20+.82*dot(n,normalize(vec3(.43,.72,.58))),.05,1.);
       p+=n*(.017*motion+.05*r3*r3);
       p=surface(p,pitch,yaw);
       n.yz=R(-pitch)*n.yz;
       n.xz=R(yaw)*n.xz;
       float fres=pow(1.-abs(clamp(n.z,-1.,1.)),5.);
       float front=smoothstep(-.14,.18,n.z);
       float ca=smoothstep(-1.,2.35,pos.x);
       float orbit=length((pos.xy-vec2(3.,2.55))*vec2(.64,1.4));

       float scatter=fade*(.085+.13*r4+r3*r3*r3*.85);
       p.x-=scatter*(4.8+2.1*travel);
       p.z+=scatter*(r-.5)*4.;
       p.y+=scatter*(sin(-T*.84+.4*pos.x+.5*pos.y)*.91+(r2-.5)*2.);
       p.y+=fade*.45*sin((4.1-p.x)*.67+T*.81+p.y*.4);
       float beam=pow(max(0.,cos(p.y*.47-(4.1-p.x)*.2-T*.77)),9.);
       col=mix(ice,lavender,smoothstep(-10.,2.,4.1-p.x+.29*p.y+2.6*motion));
       col=mix(col,lilac,clamp(.34*light+.52*fres+beam*.17,0.,1.));
       intensity=(.14+.75*light+fres*1.1+.14*beam) * (.75+.47*r2)*(.008+.992*front)*mix(ca,1.,smoothstep(0.,2.0,n.z*2.))* (1.-fade*.59);
       intensity*=smoothstep(-12.6,-8.,p.y+fade*2.)*1.09;
       intensity*=.17+.83*smoothstep(.55,1.52,orbit);
       float eyebrow=pos.y-3.56-.38*cos((pos.x-2.9)*1.5);
       float lid=pos.y-2.51+.16*cos((pos.x-2.85)*1.72);
       intensity+=(4.2*exp(-125.*lid*lid)+.38*exp(-6.*eyebrow*eyebrow))*(1.-smoothstep(.88,1.91,abs(pos.x-3.18)));
       intensity+=.84*front*exp(-pos.x*pos.x*.53)*smoothstep(1.,4.,pos.z);intensity+=.21*max(0.,n.x)*smoothstep(1.,5.,pos.z);
       intensity*=.14+.86*smoothstep(.12,.34,abs(pos.y+4.17)+.30*smoothstep(1.25,2.3,pos.x));
       size=(.88+r*.56+fres*.32);
       if(r>.991){size*=1.65;intensity*=1.8;}
    }else if(info.y<1.5){
       // Trace bundles of light from the temples out into the space beyond the model.
       float u=pos.x, b=pos.y, d=pos.z;
       float h=normal.x, offset=normal.y, k=normal.z;
       float a=sin(T*.63+b+u*4.5);
       p.x=1.18+u*30.-d*1.45;
       p.y=h+u*offset+u*3.*a+1.4*sin(u*7.+b+T*.4)+k*(.4+sin(b+u*4.)*.38)*clamp(3.8*u,0.,2.);
       p.z=d*4.+cos(u*9.+b)*3.;
       p.x+=mouse.x*p.z*.25;
       p.y+=mouse.y*p.z*.19;
       // Open up the strands as the desktop hero leaves the viewport.
       p.y+=travel*smoothstep(.0,.4,u)*(h*.34+1.4*(r2-.5));
       float pulse=pow(max(0.,cos(u*11.-T*1.42-b)),16.);
       col=mix(lavender,ice,smoothstep(-.9,1.,sin(b+p.x*.07)));
       col=mix(col,lilac,.4*pulse);
       intensity=(.36+pulse*.91)*smoothstep(.0,.19,u)*(.5+r2*.8)*(1.-.73*smoothstep(.26,.82,u));
       size=1.07+r*.84;
       if(r>.982){size*=1.9;intensity*=2.1;}
       if(r>.995){halo=1.;size*=6.;}
    }else if(info.y>2.5){
       // Circuitos e contorno na mesma escala do símbolo da marca.
       float glow=pow(max(0.,cos(T*1.6-p.y*.52)),7.);
       float wave=sin(p.y*.57+T*.6);
       vec2 drift=vec2(-.24*mouse.x-turn*1.7-.55*travel,.16*mouse.y+.13*sin(T*.42));
       p.xy+=drift;
       col=mix(lavender,lilac,.16+.62*glow);
       size=1.06+r*.75;
       intensity=.42+r*.43;
       if(info.y<3.5){
         // O parâmetro do arco fica no eixo z. As duas curvas terminam na malha,
         // inclusive durante o arraste, a inclinação vertical e a rolagem.
         if (pos.z>=0.) {
           float t=pos.z;
           vec2 crown=vec2(-1.456,11.024)+drift;
           vec2 temple=surface(vec3(.15,9.,4.2),pitch,yaw).xy;
           p.xy=arc(crown,crown+vec2(3.15,0.),temple+vec2(-1.55,1.34),temple,t);
           intensity*=1.-smoothstep(.52,1.,t);
         } else if (pos.z>=-1.){
           float t=-pos.z;
           vec2 neck=vec2(2.08,-11.336)+drift;
           vec2 chin=surface(vec3(0.,-9.03,4.53),pitch,yaw).xy;
           p.xy=arc(neck,neck+vec2(.46,3.78),chin+vec2(-1.14,-1.32),chin,t);
           intensity*=1.-smoothstep(.66,1.,t);
         }
         p.xy+=normal.xy*(.26+.25*wave);
         intensity*=.68+.71*glow;
         col=mix(lavender,ice,.21+.25*wave);
       }else if(info.y>4.5){
         col=mix(ice,lilac,glow*.74);
         intensity=.85+.4*glow;
         if(info.y>5.5){halo=1.;size=26.+glow*13.;intensity=.64+.55*glow;}
       }else{
         p.xy+=normal.xy*(.21+.05*wave);
         intensity*=.88+glow*.4;
         col=mix(lavender,lilac,.14+.52*glow+.15*r2);
       }
       // No diagnóstico, os cinco terminais seguem a ordem das perguntas.
       if (answered >= 0. && info.y > 3.5) {
         float lit = step(pos.z,answered);
         float pulse = (1.-step(.5,abs(pos.z-answered))) * flash;
         col=mix(col,vec3(.43,.91,1.),lit * .86);
         intensity*=.39 + lit*.85 + pulse;
         if(info.y>5.5) {
           size *= .45 + lit*.97 + pulse*.48;
           intensity *= .23 + lit*1.74;
         } else {
           size *= .92 + lit*.24 + pulse*.3;
         }
       }
    }else{
       p.y+=sin(T*.26+p.z)*.82;
       p.x+=cos(T*.32+p.z)*1.27;
       p.xy+=vec2(mouse.x,mouse.y)*p.z*.19;
       col=mix(ice,lavender,r2);
       intensity=(.1+.9*r3*r3)*(.75+.46*sin(r*7.+T*.9+pos.y));
       size=.62+pow(r,6.)*2.5;
       if(r2>.95){size*=5.4;halo=1.;}
    }
    if(info.y<1.5){
       if(info.y<.5){
         float side=smoothstep(1.2,7.2,p.x);
         intensity*=.24+.76*side;
         intensity*=smoothstep(-9.39,-9.14,pos.y)*smoothstep(-10.,-6.8,p.y+side*2.);
       }else{
         p.x=.65-p.x;
         p.y*=.88;
         intensity*=.53*(1.-smoothstep(8.,20.,-p.x));
       }
    }
    float m=smoothstep(0.,1.,mode);
    if(mode>.0){
       float a=6.283185*r3+T*.13+mode*3.3;
       float f=r2*2.-1.;
       float b=12.6+1.35*sin(a*3.+T*.35)+f*(1.+.68*sin(4.*a-T*.5))+5.*r*r*r;
       vec3 orb=vec3(b*cos(a),.88*b*sin(a),sin(a*3.+f+T)*4.);
       orb.x+=mouse.x*orb.z*.24;
       orb.y+=mouse.y*orb.z*.19;
       p.xy=R(m*.8)*p.xy;
       p=mix(p,orb,m);
       float e=sin(PI*m);
       p.xy+=e*vec2(cos(a),sin(a))*r4*6.;
       col=mix(col,choice>2.5?ice:(choice>1.5?vec3(.2,1.,.85):lavender),m*.56);
       intensity=mix(intensity,.042+r*r*.15,m)*(1.-.51*e);
    }
    p.y+=sin(T*.64)*.24;
    if(info.y>5.5)size*=1.-m;
    vec2 P=center+p.xy*scale;
    gl_Position=vec4(P/viewport*2.-1.,0.,1.);
    gl_PointSize=max(1.,size*unit);
    rgb=col*clamp(intensity,0.,1.5)*.91;
 }
 `;
  const fragment = `
 precision mediump float;
 varying vec3 rgb;
 varying float halo;
 void main() {
   vec2 delta=gl_PointCoord*2.-1.;
   float k=dot(delta,delta);
   float a=mix(1.-smoothstep(.02,1.,k),.68*exp(-k*24.)+.2*exp(-k*4.),halo);
   gl_FragColor=vec4(rgb*a,1.);
 }
 `;

  // Ponto do rosto em 10 bytes: XYZ int16, normal int8 e semente uint8.
  // Os feixes e a poeira são gerados uma única vez, com a mesma sequência a cada visita.
  const stride = 8;

  // Traços vetoriais em coordenadas do símbolo oficial de 207 × 218.
  // Cada percurso vira uma sequência de pontos no mesmo espaço 3D do rosto.
  function brandPoints(random) {
    const brand = [];
    function dot(x, y, type, spread = 0, arcPosition = -2) {
      const angle = random() * 2 * Math.PI;
      const radius = random() ** 3 * spread;
      brand.push(
        (x - 105) * 0.104,
        (109 - y) * 0.104,
        arcPosition,
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        0,
        random(),
        type,
      );
    }
    function trace(path, type, density, spread, terminal) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      line.setAttribute('d', path);
      const length = line.getTotalLength();
      for (let d = 0; d < length; d += 1 / density) {
        const { x, y } = line.getPointAtLength(d);
        dot(x, y, type, spread, terminal);
      }
    }
    trace('M18 217 C32 183 31 166 17 142 C-23 77 23 1 91 3', 3, 8, 1.4);
    // No contorno, z codifica o trecho da curva que acompanha a malha.
    for (let i = 0; i < 630; i++) dot(91, 3, 3, 1.23, i / 630);
    for (let i = 1; i <= 405; i++) dot(125, 218, 3, .82, -i / 405);
    const branches = [
      'M83 185 V82 Q83 76 79 73 L64 59',
      'M83 126 L71 115 Q68 112 68 102 V100 Q68 94 62 91 L48 87',
      'M83 105 L93 97 V47',
      'M98 185 V120 Q98 115 103 111 L109 106 V81 Q109 73 116 69 L125 61',
      'M98 137 L120 115 Q124 111 124 106 V99 Q124 92 130 90 L137 88',
    ];
    const order = [2, 1, 3, 4, 5];
    branches.forEach((path, i) => trace(path, 4, 7, 0.86, order[i]));
    let terminal = 0;
    for (const [x, y] of [
      [39, 84],
      [58, 54],
      [93, 39],
      [129, 55],
      [146, 86],
    ]) {
      terminal++;
      for (let i = 0; i < 188; i++) {
        const angle = (i / 188) * Math.PI * 2;
        const radius = 7.4 + (random() - 0.5) * 1.4;
        dot(x + radius * Math.cos(angle), y + radius * Math.sin(angle), 5, 0, terminal);
      }
      dot(x, y, 6, 0, terminal);
    }
    return brand;
  }
  function makePoints(buffer) {
    const input = new DataView(buffer);
    const faceCount = input.byteLength / 10;
    if (!Number.isInteger(faceCount) || !faceCount) throw new Error('Malha inválida');

    // Menos amostras nos fios em retratos compactos. O contorno não muda.
    const compact = canvas.clientHeight < 480;
    const bundles = 12,
      strands = compact ? 6 : 9,
      samples = compact ? 210 : 350,
      dust = compact ? 800 : 1650;

    let seed = 9138;
    let cursor = 0;
    function random() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }

    const brand = brandPoints(random);
    seed = 9138;
    const points = new Float32Array((faceCount + bundles * strands * samples + dust) * stride + brand.length);
    for (let i = 0; i < input.byteLength; i += 10) {
      for (let j = 0; j < 6; j += 2) points[cursor++] = input.getInt16(i + j, true) / 2000;
      for (let j = 6; j < 9; j++) points[cursor++] = input.getInt8(i + j) / 127;
      points[cursor++] = input.getUint8(i + 9) / 255;
      points[cursor++] = 0;
    }
    for (let i = 0; i < bundles; i++) {
      const phase = random() * 10;
      const height = -7 + i * 1.34 + 2 * (random() - 0.5);
      const offset = 23 * (random() - 0.5);
      const depth = 2 * random() - 1;
      for (let j = 0; j < strands; j++) {
        const spread = (random() - 0.5) * 4;
        for (let k = 0; k < samples; k++) {
          points.set([(k + random()) / samples, phase, depth, height, offset, spread, random(), 1], cursor);
          cursor += stride;
        }
      }
    }
    for (let i = 0; i < dust; i++) {
      points.set(
        [-25 + 56 * random(), 44 * (random() - 0.5), random() * 22 - 11, 0, 0, 0, random(), 2],
        cursor,
      );
      cursor += stride;
    }
    points.set(brand, cursor);
    return points;
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 901px)');
  let paused = reduced.matches || Boolean(navigator.connection?.saveData);
  let visible = !('IntersectionObserver' in window);
  let loading = false;
  let failed = false;
  let render;
  let answered = -1;
  let pulseTime = -1;
  let frame = 0,
    last = 0,
    time = 4.7;
  let choice = 0,
    morph = 0;
  let pointerX = 0,
    pointerY = 0,
    x = 0,
    y = 0,
    turn = 0,
    drag;

  function createRenderer(gl, points) {
    const program = gl.createProgram();
    function attach(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, vertex);
    attach(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);
    const count = points.length / stride;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    const bytes = Float32Array.BYTES_PER_ELEMENT;
    ['pos', 'normal', 'info'].forEach((name, i) => {
      const slot = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, i === 2 ? 2 : 3, gl.FLOAT, false, stride * bytes, i * 3 * bytes);
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 1);
    const names = [
      'center',
      'time',
      'viewport',
      'unit',
      'mode',
      'choice',
      'scale',
      'mouse',
      'turn',
      'travel',
      'answered',
      'flash',
    ];
    const loc = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)]));

    function resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      const ratio = Math.min(2, devicePixelRatio || 1, Math.sqrt(2400000 / (width * height)));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(loc.viewport, canvas.width, canvas.height);
      gl.uniform2f(loc.center, canvas.width * 0.52, canvas.height * 0.51);
      const scale = canvas.height / 32;
      gl.uniform1f(loc.scale, scale);
      gl.uniform1f(loc.unit, Math.pow(scale / 20, 0.74) * 1.54);
    }
    resize();
    return function draw(resized) {
      if (resized) resize();
      const travel =
        desktop.matches && !reduced.matches && !choice
          ? Math.min(1, Math.max(0, window.scrollY / window.innerHeight))
          : 0;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(loc.time, time);
      gl.uniform1f(loc.mode, morph);
      gl.uniform1f(loc.choice, choice);
      gl.uniform1f(loc.turn, turn);
      gl.uniform1f(loc.travel, travel);
      gl.uniform1f(loc.answered, answered);
      gl.uniform1f(loc.flash, paused ? 0 : Math.max(0, 1 - (time - pulseTime) * 1.5));
      gl.uniform2f(loc.mouse, x, y);
      gl.drawArrays(gl.POINTS, 0, count);
    };
  }

  function fallback() {
    failed = true;
    cancelAnimationFrame(frame);
    document.documentElement.classList.remove('gpu');
    motion.hidden = true;
    canvas.hidden = true;
    render = null;
  }

  async function load() {
    loading = true;
    try {
      const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
      if (!gl) return fallback();
      const response = await fetch('/assets/scene/sculpture.bin');
      if (!response.ok) return fallback();
      const data = await response.arrayBuffer();
      // Espere uma folga do navegador antes de decodificar a malha.
      if ('requestIdleCallback' in window) {
        await new Promise(resolve => requestIdleCallback(resolve, { timeout: 350 }));
      }
      if (failed || paused || !visible || document.hidden) return;
      render = createRenderer(gl, makePoints(data));
      if ('ResizeObserver' in window) {
        new ResizeObserver(() => refresh(true)).observe(canvas);
      } else {
        window.addEventListener('resize', () => refresh(true));
      }
      refresh();
    } catch {
      fallback();
    } finally {
      loading = false;
    }
  }

  function animate(now) {
    const dt = Math.min(0.08, (now - last) / 1000);
    if (dt >= 0.022) {
      last = now;
      time += dt;
      morph = Math.min(1, Math.max(0, morph + (choice ? 1 : -1) * dt * 1.52));
      x += (pointerX - x) * dt * 4;
      y += (pointerY - y) * dt * 4;
      if (!drag) turn *= Math.pow(0.07, dt);
      render();
    }
    // A simulação fica estática quando o anel termina de se formar.
    if (!choice || morph < 1) frame = requestAnimationFrame(animate);
  }

  function refresh(resized = false) {
    cancelAnimationFrame(frame);
    if (failed || !visible || document.hidden) return;
    if (!render) {
      if (!paused && !loading && !choice) load();
      return;
    }
    if (paused) morph = choice ? 1 : 0;
    render(resized);
    document.documentElement.classList.add('gpu');
    if (paused || (choice && morph === 1)) return;
    last = performance.now();
    frame = requestAnimationFrame(animate);
  }

  function setPaused(value) {
    paused = value;
    motion.setAttribute('aria-label', paused ? 'Reproduzir animação' : 'Pausar animação');
    motion.classList.toggle('paused', paused);
    refresh();
  }

  motion.addEventListener('click', () => setPaused(!paused));
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  document.addEventListener('visibilitychange', () => refresh(true));
  window.addEventListener('cm:circuitos', ({detail}) => {
    if (!Number.isInteger(detail) || detail < 0 || detail > 5) return;
    if (detail > answered) pulseTime = time;
    answered = detail;
    if (paused && render) refresh();
  });
  window.addEventListener('scene', (event) => {
    choice = event.detail;
    refresh();
  });
  canvas.addEventListener('webglcontextlost', fallback);
  if (!visible) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh(visible);
    }).observe(canvas);
  }
  window.addEventListener('pointermove', (event) => {
    if (paused || !visible || !render || choice || (event.pointerType === 'touch' && !drag)) return;
    pointerX = (event.clientX / innerWidth) * 2 - 1;
    pointerY = 1 - (event.clientY / innerHeight) * 2;
    if (drag) turn = Math.max(-0.24, Math.min(0.32, drag.turn + (drag.x - event.clientX) * 0.003));
  });
  canvas.addEventListener('pointerdown', (event) => {
    if (paused || choice || !render || !event.isPrimary) return;
    drag = { x: event.clientX, turn };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('lostpointercapture', () => {
    drag = null;
  });

  motion.hidden = false;
  setPaused(paused);
})();
