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

  const gold = '#ffb473', cream = '#ffe1af';
  const pitch = .246, c = cos(pitch), s = sin(pitch);
  // Perfil de revolução do vidro, em função da distância à garganta.
  const radius = h => 9+140*sin(1.93*(h/214)**1.2)**1.2;
  const project = (h, r, a) => [r*cos(a),h*c+r*sin(a)*s];
  const stars = Array.from({length:540},() => [random()*tau, random(), random()]);
  const grains = Array.from({length:light ? 170 : 280}, () => [random(),random(),random()]);
  const dust = Array.from({length:1800},() => [random()*tau,random(),random()]);
  let t=0, x=0, y=0, aimX=0, aimY=0;

  // A malha fina e os reflexos de Fresnel são estáveis na superfície do vidro.
  // Gerá-los em camadas evita recalcular milhares de pontos a cada quadro.
  function glass(front) {
    const layer = document.createElement('canvas');
    const scale = light ? 1.25 : 2;
    layer.width = 400*scale;
    layer.height = 600*scale;
    const g = layer.getContext('2d');
    g.scale(scale,scale);
    g.translate(200,300);
    const start = front ? 0 : PI;
    const shine = (a,h) => {
      const side = sin(a);
      return (1-abs(side))**9 + .85*Math.exp(-200*(side-.44-.12*sin(h*.023))**2);
    };
    for (const dir of [-1,1]) {
      for (let i=0;i<134;i++) {
        const h=214*i/134, r=radius(h);
        const n=Math.ceil(22+r*1.5);
        for (let j=0;j<n;j++) {
          const a=start+PI*(j+.45*random())/n;
          const [px,py]=project(dir*h,r,a);
          const lumen=shine(a,dir*h);
          g.fillStyle = lumen>.72 ? white : px>0 ? lavender : ice;
          g.globalAlpha = min(1,(.135+lumen*.72+.1*cos(6*a+h*.02))*(.35+random()*.97)*(front?1:.65));
          const size = .62+random()*.87;
          g.fillRect(px,py,size,size);
        }
      }
      // Estrias do cristal seguem os meridianos da superfície curva.
      for (let i=0;i<=30;i++) {
        const a=start+PI*i/30;
        const edge = !i || i===30;
        g.strokeStyle=cos(a)>0 ? '#e7d3ff' : '#d4f4ff';
        g.lineWidth=edge?1.2:.63;
        g.beginPath();
        for (let h=0;h<=214;h+=2) g.lineTo(...project(h*dir,radius(h),a));
        g.globalAlpha=(edge?.83:(.095+.2*shine(a,dir*70)))*(front?1:.5);
        g.stroke();
      }
      // Bordas laminadas com marcas das divisões de tempo.
      for (const [h,r,width,alpha] of [[207,141,.65,.54],[211,155,1.3,.9],[215,164,2.3,1],[221,164,.9,.76],[226,164,1.6,.9],[231,155,.8,.63],[233,150,1.4,.8],[233,126,1,.7],[234,92,.67,.46],[234,71,.44,.47],[16,19,.9,.65],[8,15,1,.85],[4,15,1,.85]]) {
        const tone=g.createLinearGradient(-164,0,164,0);
        tone.addColorStop(0,ice);
        tone.addColorStop(.16,white);
        tone.addColorStop(.46,'#9470ff');
        tone.addColorStop(.84,white);
        tone.addColorStop(1,'#d479ff');
        g.strokeStyle=tone;
        g.globalAlpha=alpha*(front?1:.7);
        g.lineWidth=width;
        g.beginPath();
        g.ellipse(0,h*c*dir,r,r*s,0,start,start+PI);
        g.stroke();
        if (r>130) {
          g.fillStyle=white;
          for (let i=0;i<480;i++) {
            const [px,py]=project(h*dir+random()*5-2,r+random()*4-2,start+random()*PI);
            g.globalAlpha=.7*random();
            g.fillRect(px,py,1.38,1.38);
          }
        }
      }
      for (let i=0;i<180;i++) {
        const a=start+PI*i/180;
        g.beginPath();
        g.moveTo(...project(dir*215,164,a));
        g.lineTo(...project(dir*(i%5 ? 222 : 226),164,a));
        g.lineWidth=i%5 ? .68 : 1.6;
        g.strokeStyle=i%5 ? lavender : white;
        g.globalAlpha=i%5 ? .53 : .96;
        g.stroke();
      }
      for(const side of [-1,1]) {
        glow(g,side*141,dir*166,62,side===1 ? '#b56aff' : '#548fff',.35);
        glow(g,side*159,dir*213,38,side===1 ? '#bf72ff' : '#74bbff',.41);
      }
    }
    return layer;
  }
  const back=glass(false), front=glass(true);

  // Volumes das fatias circulares. Cada unidade escoada no alto
  // reaparece no cone inferior, inclinado segundo o ângulo de repouso.
  const volumes=[0];
  for(let h=1;h<=155;h++) volumes.push(volumes[h-1]+(radius(h)-6)**2);
  const base=201, heapRadius=121, slope=.63;
  const volume=heapRadius**2*(slope*heapRadius/3+11);
  function sand(fraction, turn) {
    const left=(turn ? 1 : 1-fraction)*volume;
    const h=volumes.findIndex(v=>v>=left);
    const depth=h ? h-1+(left-volumes[h-1])/(volumes[h]-volumes[h-1]) : 0;
    const topR=radius(depth)-6;
    const mound=min(heapRadius,Math.cbrt(3*volume*fraction/slope));
    const level=base-max(0,fraction*volume/heapRadius**2-heapRadius*slope/3);
    const peak=level-mound*slope;
    const slide=sin(turn*PI);
    const flow=min(1, fraction*85, (1-fraction)*42);
    glow(ctx,0,(turn ? 1 : -1)*depth*c,topR*1.26+1,'#dc6c38',min(.3,depth/200)*(turn || 1));
    glow(ctx,0,peak*c+20,mound+3,'#cf673f',mound*.002*(1-turn));
    for (const [a,v,k] of dust) {
      const f=Math.sqrt(v);
      ctx.fillStyle=k>.7 ? '#fff2c9' : k>.28 ? gold : '#ee7944';
      const size=.85+k*1.52;
      const top=k>.45;
      const z=top ? max(0,depth-10*(1-f)**2) : depth*f;
      const r=top ? topR*f : radius(z)-5;
      const sx=r*cos(a), sy=-z*c+r*sin(a)*s;
      const bottom=mound*f;
      const bx=bottom*cos(a), by=(peak+slope*bottom)*c+bottom*sin(a)*s;
      const topAlpha=min(1,(top ? .91 : .64)*depth/110);
      const baseAlpha=min(1,(.62+.38*cos(a-.75))*mound/95);
      if (turn) {
        // Na inversão, os grãos deslizam pela parede lateral antes de se assentar.
        const px=bx*(1-turn)-sx*turn;
        const py=by*(1-turn)-sy*turn;
        ctx.globalAlpha=baseAlpha*(1-turn)+topAlpha*turn;
        const h=96+104*k;
        const side=(radius(h)-6)*(1-.52*v);
        ctx.fillRect(px*(1-slide)+side*slide,py*(1-slide)+h*c*slide,size,size);
      } else {
        ctx.globalAlpha=topAlpha;
        ctx.fillRect(sx,sy,size,size);
        ctx.globalAlpha=baseAlpha*min(1,fraction*120);
        ctx.fillRect(bx,by,size,size);
      }
    }
    ctx.globalAlpha=.96*(turn ? turn**5 : min(1,depth/28));
    ctx.strokeStyle=cream;
    ctx.lineWidth=1.18;
    if (depth>0) {
      ctx.beginPath();
      ctx.ellipse(0,(turn ? 1 : -1)*depth*c,topR,topR*s,0,0,tau);
      ctx.stroke();
    }
    if (!flow) return;
    for (const [offset,a,k] of grains) {
      const u=(offset+t*(1.6+k*.26))%1;
      const fall=peak*(u*.22+.78*u*u);
      const px=(a-.5)*(4+u*u*8);
      ctx.fillStyle=k<.6 ? gold : cream;
      ctx.globalAlpha=(.26+.69*k)*flow;
      ctx.fillRect(px,fall*c,1.24,1+2.4*u);
      if(k>.63) {
        ctx.globalAlpha=.91*(1-u)*flow;
        ctx.fillRect((a-.5)*104*u,peak*c-40*4*u*(1-u)*k+u*16,1.85,1.85);
      }
    }
    glow(ctx,0,peak*c,29,gold,.8*flow);
    glow(ctx,0,peak*c,7,cream,flow);
  }
  function render() {
    ctx.setTransform(canvas.width/760,0,0,canvas.height/620,0,0);
    ctx.clearRect(0,0,760,620);
    ctx.translate(380+9*x,310+sin(t*1.2)*6+6*y);
    glow(ctx,-62,-95,230,'#4946c9',.41);
    glow(ctx,70,85,223,'#7940be',.31);
    for (const [a,r,k] of stars) {
      const f=sin(t+k*19);
      ctx.globalAlpha=(.4+.32*f)*(1-r**3);
      ctx.fillStyle= k>.75 ? cream : k>.4 ? lavender : ice;
      ctx.fillRect((r*200+124)*cos(a)+5*f,(r*158+140)*sin(a)+7*f,.9+1.62*k,.9+1.62*k);
    }
    ctx.globalAlpha=1;
    function orbit(side) {
      ctx.save();
      ctx.rotate(-.33);
      for(let j=0;j<4;j++) {
        for(let i=0;i<420;i++) {
          const a=side+PI*i/420, r=302+8*j+3*sin(6*a+t);
          const light=max(0,cos(a+t*.53+.3*j))**18;
          const px=r*cos(a), py=(78+7*j)*sin(a)+j*9*cos(a+t*1.1);
          ctx.globalAlpha=(j===1?.45:.16)+.48*light;
          ctx.fillStyle=j<2 ? lavender : ice;
          ctx.fillRect(px,py,1+light,1+light);
        }
      }
      ctx.restore();
    }
    orbit(PI);
    ctx.save();
    // 28 segundos de escoamento e 2 para virar a peça.
    const elapsed=t+28*.43;
    const phase=elapsed%30;
    const u=max(0,(phase-28)/2);
    const turn=u*u*(3-2*u);
    const flipped=Math.floor(elapsed/30)%2;
    ctx.rotate(.095+sin(t*.58)*.026+x*.09+PI*(turn+flipped));
    ctx.drawImage(back,-200,-300,400,600);
    ctx.globalCompositeOperation='lighter';
    ctx.save();
    if (flipped) ctx.rotate(PI);
    sand(min(1,phase/28),turn);
    ctx.restore();
    ctx.drawImage(front,-200,-300,400,600);
    for(const dir of [-1,1]) {
      const a=t*.6+dir;
      const [px,py]=project(dir*219,164,a);
      glow(ctx,px,py,42,'#dbadff',.84);
      glow(ctx,px,py,7,white,1);
    }
    glow(ctx,0,0,56,'#e5a3ff',.6);
    glow(ctx,0,0,9,white,1);
    ctx.restore();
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
    canvas.classList.add("active");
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
