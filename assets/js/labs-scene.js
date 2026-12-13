(() => {
  const canvas = document.getElementById('parcel');
  const ctx = canvas?.getContext('2d');
  const button = document.getElementById('parcel-motion');
  if (!ctx || !button) return;

  const {sin, cos, PI, min, max, abs} = Math;
  const tau = PI * 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const light = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
  const data = navigator.connection;
  const still = () => reduce.matches || data?.saveData;
  const width = 358, depth = 275, height = 240;
  const ice = '#95e4ff', lavender = '#cab0ff', white = '#f6f4ff';
  let seed = 2026;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }
  function glow(c, x, y, r, color, alpha) {
    const pigment = c.createRadialGradient(x,y,0,x,y,r);
    pigment.addColorStop(0,color);
    if (r<80) {
      pigment.addColorStop(.2,color+'7a');
      pigment.addColorStop(.48,color+'2b');
    }
    pigment.addColorStop(1,color+'00');
    c.globalAlpha = alpha;
    c.fillStyle = pigment;
    c.fillRect(x-r,y-r,2*r,2*r);
    c.globalAlpha = 1;
  }

  // As três faces visíveis mantêm as partículas e os detalhes impressos.
  // A cada quadro, projetamos as texturas já prontas na orientação da caixa.
  function texture(w,h,face) {
    const layer = document.createElement('canvas');
    const resolution = light ? 2 : 3;
    layer.width = w*resolution;
    layer.height = h*resolution;
    const c = layer.getContext('2d');
    c.scale(resolution,resolution);
    c.fillStyle = ['#101123','#231839','#1a1731'][face];
    c.fillRect(0,0,w,h);
    c.globalCompositeOperation = 'lighter';
    const color = [ice,lavender,'#bfb6ff'][face];
    glow(c,0,h,w*.86,face ? '#aa6cff' : '#7054ff',.22);
    glow(c,w,0,w*.85,face ? '#ca8bff' : '#7d9dff',.2);
    const pixel = (x,y,r) => c.fillRect(x-r/2,y-r/2,r,r);
    function thread(x,y,u,v,tint = white,opacity = .8) {
      const n = Math.ceil(Math.hypot(u-x,v-y)/1.5);
      c.fillStyle = tint;
      for (let j=0;j<n;j++) {
        c.globalAlpha = (.4+random()*.6)*opacity;
        pixel(x+(u-x)*j/n,y+(v-y)*j/n,1+random()*1.7);
      }
    }
    function frame(x,y,a,b,tint) {
      thread(x,y,x+a,y,tint);
      thread(x+a,y,x+a,y+b,tint);
      thread(x+a,y+b,x,y+b,tint);
      thread(x,y+b,x,y,tint);
    }
    for (let y=0;y<h;y+=3.5) {
      c.fillStyle = color;
      c.globalAlpha = face === 2 ? .15 : .07;
      c.fillRect(0,y,w,.65);
      for (let x=0;x<w;x+=3.5) {
        const rim = max(0,1-min(x,y,w-x,h-y)/34)**3;
        const highlight = (.5+.5*sin((x+y*.43)/54+face*3))**3;
        c.globalAlpha = min(1,(.32+highlight*.35+rim*.72)*(random()**2+.22));
        c.fillStyle = random() > .83 ? white : color;
        pixel(x+random()*.55,y+random()*.55,.9+random()*1.28);
      }
    }
    frame(2,2,w-4,h-4,color);
    if (face !== 1) {
      // A fita atravessa a tampa e dobra sobre a frente.
      const end = face === 2 ? h : 66;
      for (let x=w/2-34;x<=w/2+34;x+=2) {
        const cut = face === 2 ? end : end+(x%4 ? 3 : -1);
        thread(x,0,x,cut,x%6 ? '#a6c4ff' : white,.43);
      }
      for (const x of [-36,-32,32,36]) thread(w/2+x,0,w/2+x,end,white);
      thread(w/2-35,end,w/2+35,end,white);
      if (face === 2) {
        c.fillStyle = '#0d0a1c';
        c.globalCompositeOperation = 'source-over';
        c.globalAlpha = .9;
        c.fillRect(0,h/2-2,w,4);
        c.globalCompositeOperation = 'lighter';
        thread(0,h/2+3,w,h/2+3,white);
      }
    }
    if (face === 0) {
      // Etiqueta, campos e código de barras.
      c.save();
      c.translate(38,85);
      c.rotate(-.055);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#121634';
      c.globalAlpha = .94;
      c.fillRect(0,0,175,124);
      c.globalCompositeOperation = 'lighter';
      frame(0,0,175,124,ice);
      for (let y=3;y<124;y+=3) thread(2,y,172,y,ice,.25);
      for (let i=0;i<4;i++) {
        c.fillStyle = i ? ice : white;
        c.globalAlpha = .95;
        c.fillRect(13,13+i*10,[66,85,52,42][i],i ? 2.6 : 5);
      }
      for (let j=0;j<9;j++) for (let k=0;k<9;k++) {
        if (random()>.52) pixel(130+j*3.8,14+k*3.8,3.5);
      }
      thread(0,57,175,57,ice);
      for (let i=13;i<162;) {
        const r = random()>.65 ? 4 : 1.65;
        c.globalAlpha = .95;
        c.fillStyle = white;
        c.fillRect(i,70,r,34+(r===4 ? 7 : 0));
        i+=r+1.7+random()*2;
      }
      c.restore();
      for (const x of [266,302]) {
        for (let i=-2;i<=2;i+=2) {
          thread(x+i,191,x+i,146,white);
          thread(x-12,160+i,x,146+i,white);
          thread(x,146+i,x+12,160+i,white);
        }
      }
      thread(246,199,322,199,white);
    } else if (face === 1) {
      // Cinco vias de luz, como no símbolo da Custom Mind.
      for (let j=0;j<5;j++) {
        const a = j*1.05-2.1;
        const x = w/2+76*sin(a), y = 93-58*cos(a);
        const base = w/2+(j-2)*12;
        const route = y+(j===2 ? 100 : 30);
        for (let i=-1;i<=1;i++) {
          thread(base+i,h,base+i,route+abs(x-base),lavender);
          thread(base+i,route+abs(x-base),x+i,route,white);
          thread(x+i,route,x+i,y+10,lavender);
        }
        glow(c,x,y,35,'#b998ff',.66);
        for (let b=0;b<tau;b+=.09) {
          c.fillStyle = white;
          pixel(x+10*cos(b),y+10*sin(b),2.5);
        }
      }
    }
    return layer;
  }
  const front = texture(width,height,0);
  const side = texture(depth,height,1);
  const lid = texture(width,depth,2);
  const stars = Array.from({length:560},() => [random()*tau, random(), random()]);
  let t=0, x=0, y=0, aimX=0, aimY=0;
  function render() {
    const yaw = .64+.105*sin(t*.47)+x*.13;
    const pitch = .447+.04*sin(t*.8)+y*.07;
    const u = cos(yaw), v = sin(yaw), a = cos(pitch), b = sin(pitch);
    ctx.setTransform(canvas.width/760,0,0,canvas.height/620,0,0);
    ctx.imageSmoothingQuality = 'medium';
    ctx.clearRect(0,0,760,620);
    ctx.translate(380,303+sin(t*1.18)*8);
    glow(ctx,-98,-75,260,'#5853dc',.34);
    glow(ctx,112,65,240,'#884bd9',.28);
    for (const [p,r,k] of stars) {
      const radius = 184+168*r;
      const f = sin(k*16+t*1.2);
      ctx.fillStyle = k>.6 ? ice : lavender;
      ctx.globalAlpha = (.34+.3*f)*(1-r**3);
      const s = .55+k*2;
      ctx.fillRect(radius*cos(p)+f*6,.81*radius*sin(p)+f*9,s,s);
    }
    ctx.globalAlpha=1;
    // Lados afastado e próximo da órbita, separados para respeitar a oclusão.
    function orbit(start) {
      ctx.save();
      ctx.rotate(-.32);
      ctx.globalCompositeOperation = 'lighter';
      for (let j=0;j<6;j++) {
        ctx.fillStyle = j<3 ? ice : lavender;
        for (let i=0;i<320;i++) {
          const angle = start+i/320*PI;
          const r = 322+4*j;
          const wave = j*sin(angle*3+t)*3.8;
          const flare = max(0,cos(angle+t*.67+j*.065))**24;
          ctx.globalAlpha = (j===1 ? .42 : .12) + flare*.52;
          const s = 1+flare*1.4;
          ctx.fillRect(r*cos(angle),132*sin(angle)+wave+39,s,s);
        }
      }
      for (const angle of [-t*.67+.87,-t*.67+3.77]) {
        if ((sin(angle)<0)!==(start===PI)) continue;
        const px = cos(angle)*326, py = sin(angle)*132+39;
        glow(ctx,px,py,25,ice,.54);
        glow(ctx,px,py,8,white,1);
      }
      ctx.restore();
    }
    orbit(PI);
    const fx = -width*u/2-depth*v/2, fy = (-width*v/2+depth*u/2)*b-height*a/2;
    const bx = fx+width*u, by = fy+width*v*b;
    function face(layer,xx,xy,yx,yy,dx,dy,w,h) {
      ctx.save();
      ctx.transform(xx,xy,yx,yy,dx,dy);
      ctx.drawImage(layer,0,0,w,h);
      ctx.restore();
    }
    face(lid,u,v*b,-v,u*b,fx+depth*v,fy-depth*u*b,width,depth);
    face(side,v,-u*b,0,a,bx,by,depth,height);
    face(front,u,v*b,0,a,fx,fy,width,height);
    const corners = [[fx,fy],[bx,by],[bx+depth*v,by-depth*u*b],[fx+depth*v,fy-depth*u*b]];
    ctx.globalCompositeOperation='lighter';
    for (const i of [0,1,2]) corners.push([corners[i][0],corners[i][1]+height*a]);
    for (const [i,j] of [[0,1],[1,2],[2,3],[3,0],[0,4],[1,5],[2,6],[4,5],[5,6]]) {
      const [sx,sy] = corners[i], [ex,ey] = corners[j];
      const r = .5+.5*sin(i*2.3+j*1.9+t*.65);
      ctx.globalAlpha=.68;
      ctx.strokeStyle=white;
      ctx.lineWidth=1.3;
      ctx.beginPath();
      ctx.moveTo(sx,sy);
      ctx.lineTo(ex,ey);
      ctx.stroke();
      glow(ctx,sx+(ex-sx)*r,sy+(ey-sy)*r,43,i<2 ? ice : lavender,.48);
      glow(ctx,sx+(ex-sx)*r,sy+(ey-sy)*r,6,white,.92);
    }
    for (const [px,py] of corners) glow(ctx,px,py,46,lavender,.56);
    ctx.globalCompositeOperation='source-over';
    orbit(0);
  }

  let visible=true, paused=still(), manualPause=false, frame=0, last=0;
  function schedule() {
    if (!frame && visible && !document.hidden && !paused) frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if (paused || !visible || document.hidden) return;
    if (now-last>=1000/(light ? 20 : 32)) {
      const dt = last ? min(.08,(now-last)/1000) : 0;
      last=now;
      t+=dt;
      x+=(aimX-x)*dt*5;
      y+=(aimY-y)*dt*5;
      render();
    }
    schedule();
  }
  let rasterWidth;
  function resize() {
    const ratio=min(devicePixelRatio || 1, light ? 1.5 : 2);
    const next=min(1520,Math.round(canvas.clientWidth*ratio));
    if (!next || next === rasterWidth) return;
    rasterWidth = next;
    canvas.width=next;
    canvas.height=Math.round(next*620/760);
    render();
    schedule();
  }
  function play(value) {
    paused=!value;
    button.classList.toggle('paused',paused);
    button.setAttribute('aria-label',paused ? 'Reproduzir animação' : 'Pausar animação');
    last=0;
    schedule();
  }
  canvas.addEventListener('pointermove',event => {
    if (paused || event.pointerType!=='mouse') return;
    const box = canvas.getBoundingClientRect();
    aimX=(event.clientX-box.left)/box.width*2-1;
    aimY=(event.clientY-box.top)/box.height*2-1;
  });
  canvas.addEventListener('pointerleave',() => { aimX=aimY=0; });
  button.addEventListener('click',() => {
    manualPause = !paused;
    play(paused);
  });
  button.hidden=false;
  canvas.classList.add("active");
  function preference() {
    if (still()) play(false);
    else if (!manualPause) play(true);
  }
  reduce.addEventListener('change',preference);
  let previousSaveData = data?.saveData;
  data?.addEventListener?.('change',() => {
    if (previousSaveData === data.saveData) return;
    previousSaveData = data.saveData;
    preference();
  });
  document.addEventListener('visibilitychange',schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible=entry.isIntersecting;
      last=0;
      schedule();
    }).observe(canvas);
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  play(!paused);
  resize();
})();
