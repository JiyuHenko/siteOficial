(() => {
  const canvas = document.getElementById('layers');
  const ctx = canvas?.getContext('2d');
  const button = document.getElementById('layers-motion');
  if (!ctx || !button) return;

  const {sin, cos, PI, min, max, abs} = Math;
  const tau = 2 * PI;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const data = navigator.connection;
  const light = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;
  const still = () => reduce.matches || data?.saveData;
  const white = '#f9f8ff', ice = '#a3ecff', mint = '#84ffdc', lilac = '#e6bbff';
  const blue = '#6bb6ff', violet = '#bd83ff';
  let seed = 32867;
  function random() {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  }

  // Projeção ortográfica. Cada lâmina tem 440 x 300 unidades e os mesmos
  // pontos de contato. Sua altura no eixo vertical varia durante a montagem.
  const u = .82, v = Math.sqrt(1-u*u), pitch = .55;
  const point = (a,b) => [a*u+b*v,(b*u-a*v)*pitch];
  const pin = [[-201,89],[-201,-92],[-92,131],[74,131],[197,63],[197,-87]];
  function glow(c,x,y,r,color,opacity) {
    const gradient = c.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0, color);
    gradient.addColorStop(.26, color+'7c');
    gradient.addColorStop(.65, color+'20');
    gradient.addColorStop(1, color+'00');
    c.save();
    c.fillStyle = gradient;
    c.globalAlpha = opacity;
    c.fillRect(x-r,y-r,2*r,2*r);
    c.restore();
  }
  function rim(c,x,y,r,color,weight) {
    c.beginPath();
    c.arc(x,y,r,0,tau);
    if (weight) {
      c.strokeStyle=color;
      c.lineWidth=weight;
      c.stroke();
    } else {
      c.fillStyle=color;
      c.fill();
    }
  }
  function box(c,x,y,w,h,r,color,weight) {
    c.beginPath();
    c.roundRect(x,y,w,h,r);
    if (weight) {
      c.strokeStyle=color;
      c.lineWidth=weight;
      c.stroke();
    } else {
      c.fillStyle=color;
      c.fill();
    }
  }
  function trace(c,route,color,width) {
    c.beginPath();
    for(const p of route) c.lineTo(...p);
    c.strokeStyle=color;
    c.lineWidth=width;
    c.stroke();
  }
  function tint(c,colors,x1=-220,y1=0,x2=220,y2=0) {
    const paint=c.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((value,i) => paint.addColorStop(i/(colors.length-1),value));
    return paint;
  }

  // Interface da aplicação. Os minigráficos são formas ilustrativas sem métricas.
  function dashboard(c) {
    trace(c,[[-220,-95],[220,-95]],'#d3cbffa0',1.4);
    trace(c,[[-141,-94],[-141,149]],'#ada8ff8c',1.45);
    for(const [i,color] of [lilac,ice,mint].entries()) {
      const px=-190+i*21;
      glow(c,px,-122,20,color,.48);
      rim(c,px,-122,6.2,color);
    }
    box(c,-79,-129,191,14,7,'#d2d9ff22');
    box(c,-79,-129,191,14,7,'#d2d9ff88',1.4);
    for(let i=0;i<3;i++) box(c,168,-131+8*i,26,2.8,1.4,ice);
    for(let i=0;i<5;i++) {
      const y=-52+i*40;
      if (!i) box(c,-205,y-18,50,36,8,'#8f87ed7a');
      for (const k of [-1,1]) for (const j of [-1,1]) {
        box(c,-180+k*5-3,y+j*5-3,6,6,1.4,i ? '#bbbfffaa' : white);
      }
    }
    const graph = [[-107,63],[-79,39],[-56,49],[-20,9],[8,30],[49,-30],[67,-20],[89,-46]];
    for(let i=0;i<4;i++) trace(c,[[-109,-42+i*42],[90,-42+i*42]],'#efeaff3b',1.1);
    const chartFill=tint(c,['#9dfffe91','#5aa2fc00'],0,-38,0,83);
    c.beginPath();
    for (const p of graph) c.lineTo(...p);
    c.lineTo(89,85); c.lineTo(-107,85);
    c.fillStyle=chartFill;
    c.fill();
    trace(c,graph,'#69bfff3c',14);
    trace(c,graph,tint(c,[lilac,ice,mint],-107,0,89,0),4);
    for(const [a,b] of graph.filter((_,i) => [0,3,5,7].includes(i))) {
      glow(c,a,b,17,ice,.66);
      rim(c,a,b,5.4,white);
    }
    box(c,-109,-69,66,8,4,'#f1f1ffce');
    box(c,-109,107,122,5,2.5,'#cad6ff9f');
    box(c,28,107,61,5,2.5,'#cad6ff4f');
    for (const [start,end,color] of [[0,2.35,lilac],[2.56,4.02,ice],[4.23,6.07,mint]]) {
      c.beginPath();
      c.arc(153,-17,34,start,end);
      c.lineCap='butt';
      c.lineWidth=13;
      c.strokeStyle=color;
      c.stroke();
    }
    for (const [i,color] of [lilac,ice,mint].entries()) {
      rim(c,122,52+i*26,4,color);
      box(c,138,49+i*26,51-i*7,6,3,'#ded2ffd4');
    }
  }

  function processor(c) {
    c.translate(-13,21);
    for(const side of [1,-1]) {
      c.save();
      c.scale(side,side);
      for (let i=0;i<7;i++) {
        const y=(i-3)*15;
        const end=(i-3)*34;
        const stop=196+13*side;
        const turn=85+abs(i-3)*14;
        const route=[[65,y],[turn,y],[turn+abs(y-end),end],[stop,end]];
        trace(c,route,'#708bff6a',6);
        trace(c,route,i%2 ? ice : lilac,1.6);
        rim(c,stop,end,5.6,i%2 ? ice : lilac,1.9);
        rim(c,stop,end,2.1,white);
        box(c,60,y-2,14,4,1,white);
        const x=(i-3)*15;
        trace(c,[[x,58],[x,80],[x*1.7,80+abs(x)*.7],[x*1.7,129-21*side]],'#a8cfffbd',2.1);
        box(c,x-2,56,4,13,1,lilac);
        rim(c,x*1.7,129-21*side,4,ice,1.8);
      }
      c.restore();
    }
    glow(c,0,0,145,'#8361ff',.84);
    box(c,-62,-60,124,120,12,'#1e1754');
    box(c,-62,-60,124,120,12,lilac,3.3);
    box(c,-51,-49,102,98,7,'#a89eff8c',1.7);
    // Os cinco terminais da marca gravados no processador.
    for (const [x,y,end] of [[-35,-2,-10],[-23,-24,-10],[0,-35,-10],[23,-24,10],[35,-2,10]]) {
      trace(c,[[x,y+4],[x,y+12],[end,abs(x)===35?25:y+23],[end,36]],white,2.8);
      rim(c,x,y,5.5,ice,2.9);
    }
  }

  function base(c) {
    for (let i=0;i<4;i++) {
      const y=-96+i*56;
      box(c,-167,y,334,42,10,'#191b4db8');
      box(c,-167,y,334,42,10,'#b5caffb5',1.8);
      rim(c,-142,y+21,5,mint);
      rim(c,-122,y+21,5,ice);
      box(c,-101,y+18,126-i*15,6,3,'#bcdcff9c');
      for (let j=0;j<11;j++) box(c,58+j*8,y+12,3,18,1,j%3 ? '#d8c6ffc2' : '#9485dd96');
    }
  }

  // As partículas e os reflexos de cada superfície são gerados uma única vez.
  function layer(level) {
    const sheet = document.createElement('canvas');
    const scale = light ? 1.25 : 2;
    sheet.width=640*scale;
    sheet.height=400*scale;
    const c=sheet.getContext('2d');
    c.scale(scale,scale);
    c.translate(320,196);
    c.lineJoin='round';
    c.lineCap='round';
    const depth=[24,11,13][level];
    const edge=tint(c,[white,'#6d90ff','#abcaff',white,'#ac86ff','#edafff',white],-264,0,264,0);
    const wall=tint(c,['#86e1ff','#284da6','#392496','#c6ccff','#614dc3','#5734aa','#ce95ff'],-265,0,265,0);
    const panel=tint(c,[
      ['#193d72fc','#142854fd','#372067ff'],
      ['#265599ed','#1d174df7','#442169f5'],
      ['#356497ee','#1b2051f5','#402769fb'],
    ][level],-200,70,224,-124);
    for(const d of [depth,depth*.58,3,0]) {
      c.save();
      c.translate(0,d);
      c.transform(u,-v*pitch,v,u*pitch,0,0);
      box(c,-220,-150,440,300,25,d===depth ? wall : d===0 ? panel : '#130f483b');
      box(c,-220,-150,440,300,25,edge,d===0 ? 3.2 : 1.7);
      c.restore();
    }
    c.save();
    c.transform(u,-v*pitch,v,u*pitch,0,0);
    box(c,-214,-144,428,288,21,'#d4d2ff80',1.5);
    for (let a=-208;a<=208;a+=5) {
      for (let b=-138;b<=138;b+=5) {
        const sheen=.5+.5*cos(a*.031+b*.009);
        c.globalAlpha=(.055+sheen*.25)*random();
        c.fillStyle=a>0 ? lilac : ice;
        c.fillRect(a,b,1.7,2.5);
      }
    }
    c.globalAlpha=1;
    [base,processor,dashboard][level](c);
    c.restore();

    // Pontos de luz nas bordas frontais e no contorno de vidro.
    c.globalCompositeOperation='lighter';
    for (let i=0;i<6500;i++) {
      const side=i%4;
      const a=side<2 ? (random()-.5)*403 : (side===2 ? -220 : 220);
      const b=side>=2 ? (random()-.5)*259 : (side===0 ? 150 : -150);
      const [x,y]=point(a,b);
      const spread=random()**6*19+2;
      const offset=(side===0 || side===2) && random()<.51 ? random()*depth : 0;
      const size=.34+1.35*random();
      c.fillStyle=random()<.29 ? white : x>0 ? violet : blue;
      c.globalAlpha=(.11+random()*.74)*min(1,8/spread);
      c.fillRect(x+(random()-.5)*spread,y+(random()-.5)*spread+offset,size,size);
    }
    for (const [a,b] of [[-214,-144],[-214,144],[214,144],[103,146],[-207,13]]) {
      const [x,y]=point(a,b);
      glow(c,x,y,53,x>0 ? violet : blue,.59);
      glow(c,x,y,11,white,.74);
    }
    return sheet;
  }
  if (!ctx.roundRect) return;
  const panes=[0,1,2].map(layer);
  const stars=Array.from({length:640}, () => [random()*tau,random(),random()]);
  let t=0, x=0, y=0, aimX=0, aimY=0;

  function render() {
    ctx.setTransform(canvas.width/760,0,0,canvas.height/620,0,0);
    ctx.clearRect(0,0,760,620);
    ctx.translate(380+5*x,304+4*sin(t*.95)+4*y);
    glow(ctx,-85,-38,253,'#2857bc',.35);
    glow(ctx,73,51,249,'#7927c4',.45);
    for (const [a,r,k] of stars) {
      const f=sin(t*1.25+11*k);
      ctx.fillStyle=k>.36 ? lilac : ice;
      ctx.globalAlpha=(.4+.37*f)*(1-r**3);
      ctx.fillRect((160+r*189)*cos(a)+f*4,(140+r*150)*sin(a)+f*8,.6+1.43*k,.6+1.43*k);
    }
    ctx.globalAlpha=1;
    const gap=131-60*((1-cos(t*.72))/2)**4;
    const height=i => (1-i)*(gap+y*5)+4*sin(t*.95-i*.6);
    const offset=i => (i-1)*(x*16+sin(t*.58)*5);
    for(let i=0;i<3;i++) {
      const dx=offset(i), dy=height(i);
      ctx.drawImage(panes[i],dx-320,dy-196,640,400);
      ctx.save();
      ctx.globalCompositeOperation='lighter';
      if (i<2) for (const [j,[a,b]] of pin.entries()) {
        const [px,py]=point(a,b);
        const x0=px+dx, y0=py+dy;
        const color=px>0 ? violet : ice;
        const x1=px+offset(i+1), y1=py+height(i+1)+11;
        trace(ctx,[[x0,y0],[x1,y1]],color+'46',1.4);
        const phase=(t*.47+j*.348+i*.32)%1;
        for(let k=0;k<42;k++) {
          const s=k/42;
          const intensity=max(0,1-abs(s-phase)*8);
          ctx.fillStyle=k%3 ? color : white;
          ctx.globalAlpha=.18+.76*intensity;
          const halo=1+2*intensity;
          ctx.fillRect(x0+(x1-x0)*s-1+2*sin(k*4),y0+(y1-y0)*s,halo,halo);
        }
        ctx.globalAlpha=1;
        glow(ctx,x0+(x1-x0)*phase,y0+(y1-y0)*phase,12,color,.82);
        glow(ctx,x0,y0,24,color,.5);
        rim(ctx,x0,y0,2,white);
      }
      const p=(t*.08+i*.45)%1;
      const [px,py]=p<.4 ? point(-219,-126+630*p) : point(-194+(p-.4)*646,149);
      const shine=min(1,p*12,(1-p)*12,abs(p-.4)*20);
      glow(ctx,dx+px,dy+py,51,i===1 ? mint : ice,.53*shine);
      glow(ctx,dx+px,dy+py,12,white,.95*shine);
      ctx.restore();
    }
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
