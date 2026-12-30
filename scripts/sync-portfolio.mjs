async function syncPortfolio() {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const root = process.cwd();
  const check = process.argv.includes('--check');
  const data = JSON.parse(fs.readFileSync(path.join(root,'.harness/site/portfolio-content.json'),'utf8'));
  const sitePath = path.join(root,'.harness/site/site-content.json');
  const siteRaw = fs.readFileSync(sitePath,'utf8');
  const site = JSON.parse(siteRaw);
  const base = site.brand.baseUrl;
  const source = fs.readFileSync(path.join(root,'clientes/index.html'),'utf8');
  const header = source.match(/<!-- CM:SHARED-HEADER START -->[\s\S]*?<!-- CM:SHARED-HEADER END -->/)?.[0];
  const footer = source.match(/<!-- CM:SHARED-FOOTER START -->[\s\S]*?<!-- CM:SHARED-FOOTER END -->/)?.[0];
  const analytics = source.match(/<script>if\(location\.protocol[\s\S]*?<\/script>/)?.[0];
  if(!header || !footer || !analytics) throw new Error('Shared chrome or analytics source is missing.');
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const json = x=>JSON.stringify(x).replaceAll('<','\\u003c');
  const caseUrl = p=>`/portfolio/${p.slug}`;
  const org = {'@type':'Organization',name:'Custom Mind',url:base+'/'};
  const date = d=>new Intl.DateTimeFormat('pt-BR',{timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
  const categories = {
    clientes:{name:'Clientes',title:'Projetos que partem de cada negócio.',intro:'Sites, identidades digitais e sistemas desenvolvidos para contextos específicos. Conheça nossa participação e o que foi construído em cada trabalho.'},
    produtos:{name:'Produtos',title:'Produtos e ferramentas com uma ideia própria.',intro:'Jade, Zuri, Loja Inteligente e outros projetos da Custom Mind. Conheça também as ferramentas e frentes experimentais, com seu estágio identificado.'}
  };
  const seen = new Set(['clientes','produtos','index']);
  const publicUrl = raw=>{
    const u=new URL(raw,base);
    if(u.protocol!=='https:' || u.username || u.password) throw new Error('Only public HTTPS links are allowed: '+raw);
    return u;
  };
  for(const p of data.projects) {
    if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug) || seen.has(p.slug)) throw new Error('Invalid, reserved or duplicate slug: '+p.slug);
    seen.add(p.slug);
    if(!categories[p.category]) throw new Error('Invalid project category: '+p.slug);
    if(!p.deliveries?.length || !p.outcomes?.length || !p.services?.length) throw new Error('Missing project content: '+p.slug);
    for(const metric of p.metrics || []) if(!metric.source || !metric.asOf) throw new Error('Metric needs source and date: '+p.slug);
    for(const u of [p.officialUrl,...(p.evidence||[]).map(x=>x.url)].filter(Boolean)) publicUrl(u);
    for(const img of [p.image,p.secondaryImage,p.collageImage].filter(Boolean)) {
      if(!img.src.startsWith('/assets/') || !fs.existsSync(path.join(root,img.src.slice(1)))) throw new Error('Missing local project image: '+p.slug);
      if(!img.alt || !img.width || !img.height) throw new Error('Image needs alt and dimensions: '+p.slug);
    }
  }
  const arrow = '<svg class="fp-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17 17 3M4 3h13v13"/></svg>';
  const link = (href, label, cls = 'fp-link', outside = false) =>
    `<a class="${cls}" href="${esc(href)}"${outside ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}${arrow}</a>`;
  const talk = p=>`https://wa.me/5511923734039?text=${encodeURIComponent(p?'Olá! Conheci o projeto '+p.name+' no portfólio da Custom Mind e quero conversar sobre uma solução semelhante.':'Olá! Conheci o portfólio da Custom Mind e quero conversar sobre um projeto.')}`;
  const number = n=>String(n).padStart(2,'0');
  const photo = (img, priority = false, decorative = false)=>
    `<img src="${esc(img.src)}" width="${img.width}" height="${img.height}" alt="${decorative ? '' : esc(img.alt)}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${img.position ? ` style="--position:${esc(img.position)}"` : ''}>`;
  const hasDemo = p => !!p.officialUrl && p.officialUrl.startsWith(base + '/products/');
  const visual = p=>hasDemo(p) ? p.collageImage : p.image;
  const fpKind = p=> esc(p.kind.split(' · ')[0]);
  const tag = p=>p.stage ? `<span class="fp-tag">${esc(p.stage)}</span>` : '';
  const stageInfo = p=>`<div class="fp-type"><span class="eyebrow">${fpKind(p)}</span>${tag(p)}</div>`;

  // Projetos sem fotografia pública recebem uma gravura ligada ao seu uso.
  // A mesma matriz desenha a vinheta do índice e o relevo da capa.
  const plates = {
    'jp-mix-crm': ['#76e6c3', 'M34 32H78Q88 32 88 42V83Q88 92 78 92H34Q22 92 22 81V31Q22 23 31 22L72 15V31 M88 52H69Q59 52 59 62T69 72H88 M70 62H71 M33 42H48'],
    'caligulas-poker-manager': ['#efc984', 'M33 20H79V40C79 81 33 81 33 40Z M33 28H16Q16 56 38 56 M79 28H96Q96 56 74 56 M56 71V88 M36 91H76 M56 30Q50 34 46 40C40 49 50 54 56 48C62 54 72 49 66 40Q62 34 56 30Z M56 47V54'],
    'avaliacao-de-materiais': ['#ffbbab', 'M30 20H90V80H30Z M30 52L46 38L64 56L75 45L90 60 M62 32A5 5 0 1 1 62 42A5 5 0 1 1 62 32 M20 31V91H78 M52 66L60 73L75 58'],
    'macro-studio': ['#b3a0ff', 'M26 22L84 55L59 60L73 86L59 93L45 66L26 83Z M57 21V10 M74 29L84 19 M83 43H96 M14 49H6'],
    'transcritor-wpp': ['#8dd0ff', 'M13 53V61 M24 38V75 M35 29V85 M46 43V70 M57 14V98 M68 29V85 M79 42V72 M90 35V79 M101 50V65'],
    'gerenciamento-de-empresa': ['#e8b083', 'M18 33H94V87H18Z M40 32V20H72V32 M18 48L46 62H66L94 48 M48 54H64V69H48Z'],
    'project-fit': ['#83ea99', 'M25 32L80 87L91 76L36 21Z M14 47L46 15L55 24L23 56Z M57 88L89 56L98 65L66 97Z M23 24L30 31 M82 82L91 91'],
    violet: ['#dd90ff', 'M56 56C-35 25 31-18 56 56C82-18 147 25 56 56C147 87 82 130 56 56C31 130-35 87 56 56Z M56 46A10 10 0 1 1 56 66A10 10 0 1 1 56 46'],
    'dnd-manager': ['#ff977f', 'M56 10L95 32V78L56 100L17 78V32Z M56 10L27 69H85Z M27 69L56 100L85 69L95 32H17L27 69 M17 32L56 100L95 32 M17 78L27 69 M95 78L85 69'],
    'editor-violet': ['#c291ff', 'M35 33L12 56L35 79 M77 33L100 56L77 79 M66 19L46 93'],
    siga: ['#9ae4a3', 'M32 78Q9 31 92 17Q93 94 32 78Z M18 96L79 32 M41 68L41 51 M41 68H61 M54 55V39 M54 55H73'],
    'restaurant-system': ['#ffc789', 'M18 71A38 38 0 0 1 94 71Z M33 60Q37 50 47 48 M56 33V21 M49 21H63 M10 81H102L91 90H21Z'],
    'bluepen-imoveis': ['#8eb4ff', 'M15 51L56 16L97 51 M25 43V92H87V43 M45 91V60H67V91 M71 27V19H83V39'],
    followcheck: ['#f09bc6', 'M49 32A14 14 0 1 1 21 32A14 14 0 0 1 49 32 M90 32A14 14 0 1 1 62 32A14 14 0 0 1 90 32 M12 80Q12 55 36 55Q48 55 55 66Q62 55 77 55Q100 55 100 80 M41 81L51 91L70 72'],
    'hytale-automator': ['#91d4db', 'M14 36L56 12L98 36L56 60Z M14 36V80L56 103L98 80V36 M56 60V103 M28 43L42 35L56 43L77 31 M21 56L42 68V85 M73 50V73L90 64'],
    'agentic-sdlc': ['#83c1ff', 'M28 19A9 9 0 1 1 28 37A9 9 0 1 1 28 19 M84 19A9 9 0 1 1 84 37A9 9 0 1 1 84 19 M56 76A9 9 0 1 1 56 94A9 9 0 0 1 56 76 M28 37V46Q28 56 39 56H73Q84 56 84 46V37 M56 57V76'],
    'painel-de-ganhos': ['#a6e8ce', 'M16 17V91H98 M26 62L48 41L65 56L94 23 M75 23H94V42 M35 75V68 M54 75V59 M73 75V64 M92 75V55'],
    'bolao-copa-2026': ['#c8ef84', 'M56 13A43 43 0 1 1 56 99A43 43 0 0 1 56 13 M56 34L77 50L69 73H43L35 50Z M56 34V13 M77 50L97 44 M69 73L82 90 M43 73L30 90 M35 50L15 44'],
    'portal-de-servicos': ['#e3bbfa', 'M18 25H94V89H18Z M18 42H94 M27 34H30 M39 34H42 M51 34H54 M30 57H44V73H30Z M56 57H82 M56 71H70']
  };
  function engraving(p, large = false) {
    const plate = plates[p.slug];
    if (!plate) return '';
    const [tone, outline] = plate;
    const id = 'trace-' + p.slug;
    if (!large) return `<svg viewBox="0 0 112 112" aria-hidden="true" style="--tone:${tone}"><path d="${outline}"/></svg>`;
    return `<svg class="fp-plate" aria-hidden="true" viewBox="0 0 176 136" style="--tone:${tone}">
      <defs>
        <path id="${id}" d="${outline}"/>
        <linearGradient id="foil" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${tone}"/><stop offset=".39" stop-color="white"/><stop offset=".67" stop-color="${tone}"/><stop offset="1" stop-color="#7159dd"/></linearGradient>
      </defs>
      <g transform="translate(27 10) rotate(-9 56 56)">
        ${Array.from({length:16}, (_,i)=>`<use href="#${id}" transform="translate(${(16-i)*.66} ${(16-i)*.35})" stroke="${tone}" stroke-width=".24" stroke-dasharray=".7 1.35" opacity="${(.12+i*.04).toFixed(2)}"/>`).join('')}
        <use href="#${id}" stroke="url(#foil)" stroke-width="1.3"/>
      </g>
    </svg>`;
  }
  function page({title, description, url, ogImage='/assets/img/custommind-og.jpg', body, schema, project}) {
    return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#08090d">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${base}${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Custom Mind">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${base}${url}">
<meta property="og:image" content="${base}${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${base}${ogImage}">
<link rel="icon" href="/assets/img/favicon-32.png" type="image/png">
<link rel="stylesheet" href="/assets/css/studio.css">
<link rel="stylesheet" href="/assets/css/portfolio-v1.css?v=4">${project?.simulation ? '\n<link rel="stylesheet" href="/assets/css/portfolio-simulacao.css?v=1">' : ''}
<script type="application/ld+json">${json({'@context':'https://schema.org','@graph':schema})}</script>
${analytics}
</head>
<body class="portfolio-page">
<a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
${header}
<main id="conteudo">${body}</main>
<section class="fp-cta wrap">
  <h2>O que você quer <em>construir?</em></h2>
  <div class="fp-actions">${link(talk(project), 'Conversar sobre meu projeto', 'studio-btn', true)}${link('/diagnostico','Fazer diagnóstico')}</div>
</section>
${footer}
<script src="/assets/js/studio.js" defer></script>
<script src="/assets/js/portfolio.js?v=3" defer></script>
</body>
</html>
`;
  }
  const breadcrumbSchema = (category,p)=>({'@type':'BreadcrumbList',itemListElement:[
    {'@type':'ListItem',position:1,name:'Início',item:base+'/'},
    {'@type':'ListItem',position:2,name:'Portfólio',item:base+'/portfolio/'},
    ...(category?[{'@type':'ListItem',position:3,name:categories[category].name,item:base+'/portfolio/'+category}]:[]),
    ...(p?[{'@type':'ListItem',position:4,name:p.name,item:base+caseUrl(p)}]:[])
  ]});
  const collectionSchema = (name,url,projects)=>({'@type':'CollectionPage',name,url:base+url,publisher:org,mainEntity:{'@type':'ItemList',itemListElement:projects.map((p,i)=>({'@type':'ListItem',position:i+1,url:base+caseUrl(p),name:p.name}))}});
  const links = services=>services.map(s=>link(s.url, s.label || s.name)).join('');
  const collection = key => key==='all'? data.projects : data.projects.filter(p=>p.category===key);
  function portfolioHero(key, heading, description) {
    const tiles = data.collages[key].map((slug,i) => {
      const project=data.projects.find(p=>p.slug===slug);
      if (!project?.collageImage || (key!=='all' && key!==project.category)) throw new Error('Invalid collage selection '+slug);
      return `<a class="fp-tile" href="${caseUrl(project)}">${photo(project.collageImage,true,true)}<span>${esc(project.name)}${arrow}</span></a>`;
    });
    const choices = [['all','Tudo'],['clientes','Clientes'],['produtos','Produtos']];
    const nav = choices.map(([id,label])=>`<a href="/portfolio/${id==='all'?'':id}"${key===id?' aria-current="page"':''}>${label}<sup>${collection(id).length}</sup></a>`).join('');
    return `<section class="fp-hero fp-hero--${key} wrap">
      <div class="fp-hero-copy">
        <p class="eyebrow">Portfólio${key==='all'?' Custom Mind':' / '+categories[key].name}</p>
        <h1>${heading}</h1>
        <p class="fp-intro">${esc(description)}</p>
        <nav class="fp-switch" aria-label="Coleções do portfólio">${nav}</nav>
      </div>
      <nav class="fp-collage" aria-label="Seleção de projetos">${tiles.join('\n')}</nav>
    </section>`;
  }
  // Aberturas com fotografias do próprio projeto ou uma demonstração identificada.
  const tours = {
    'livia-lopes': p=>[
      [p.image, 'Noivas', 'O retrato em destaque permite ver o acabamento da maquiagem de noiva, dos olhos aos lábios.'],
      [{src:'/assets/img/clients/livia/momento.webp',alt:'Noiva fotografada em preto e branco durante a cerimônia',width:1200,height:800}, 'Cada ocasião', 'O site separa os serviços por ocasião. Ao abrir o WhatsApp, a mensagem já indica o interesse da cliente.'],
      [p.secondaryImage, 'Quem assina', 'O retrato da Lívia apresenta a profissional por trás dos trabalhos da galeria.']
    ],
    'joias-leopoldina': p=>[
      [{...p.image,position:'92% 50%'}, 'A marca', 'A fotografia editorial apresenta as peças em uso e dá o tom da loja.'],
      [{src:'/assets/img/clients/leopoldina/anel-ametista.webp',alt:'Anel de coração com pedra fusion ametista e zircônias brancas',width:680,height:593}, 'A coleção', 'Na loja, a peça ganha o primeiro plano. A luz revela as pedras e o acabamento do anel.'],
      [p.secondaryImage, 'A descoberta', 'Além da loja, trabalhamos a presença das peças no Google Shopping.']
    ],
    'auto-eletrica-avelar': p=>[
      [{...p.image,position:'50% 25%'}, 'Na rua', 'O amarelo da fachada é o ponto de partida para reconhecer a oficina no site.'],
      [{src:'/assets/img/clients/avelar/diagnostico.webp',alt:'Equipamento de diagnóstico eletrônico conectado ao veículo',width:720,height:960}, 'No veículo', 'O equipamento conectado ao carro ajuda a explicar o diagnóstico eletrônico.'],
      [{src:'/assets/img/clients/avelar/modulos.webp',alt:'Módulo eletrônico em análise na bancada da Avelar',width:720,height:960}, 'Na bancada', 'Uma foto da bancada mostra o trabalho com módulos eletrônicos que o motorista raramente vê.']
    ],
    'games-retro': p=>[
      [{...p.image,position:'97% 50%'}, 'Faísca Arcade', 'Além de organizar o catálogo, a Custom Mind criou Faísca Arcade, um jogo original para navegador.'],
      [{...p.secondaryImage,position:'3% 50%'}, 'A paisagem', 'As montanhas e as cores do cenário enquadram os dois robôs na arte original do jogo.']
    ],
    'jp-mix-crm': ()=>[
      [null, 'Cadastros', 'O aplicativo reúne clientes e fornecedores. Avance para acompanhar os dois lados da operação.'],
      [null, 'Contas a receber', 'Aqui entram os valores que os clientes devem à empresa.'],
      [null, 'Contas a pagar', 'Do outro lado ficam os compromissos da empresa com os fornecedores.']
    ]
  };
  const tourImage = (img, first)=>{
    if (!img.src.startsWith('/assets/') || !fs.existsSync(path.join(root,img.src.slice(1)))) throw new Error('Missing tour image: '+img.src);
    return photo(img,first);
  };
  function ledger(index, title) {
    // Valores apenas para ilustrar as duas rotinas, sem vínculo com dados do cliente.
    const groups = [
      ['Cliente', 840, 340],
      ['Fornecedor', 420, 200]
    ];
    const cash = amount=>amount.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
    const [kind, a, b] = groups[index-1] || [];
    const rows = index
      ? [[kind+' 01',cash(a)], [kind+' 02',cash(b)]]
      : [['Clientes','2 cadastros'],['Fornecedores','2 cadastros']];
    return `<div class="fp-ledger">
      <p>${esc(title)}</p><strong>${index ? cash(a+b) : '4 registros'}</strong>
      <dl>${rows.map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>
    </div>`;
  }
  function tour(p) {
    const frames = tours[p.slug](p);
    const isCrm = p.slug==='jp-mix-crm';
    const prevNext = (dir,label)=>`<button type="button" data-percurso="${dir}" aria-label="${label}" aria-controls="cenas"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></button>`;
    return `<section id="percurso" class="fp-tour${isCrm?' fp-crm':''}" aria-label="${esc(p.name)} em ${frames.length} etapas" aria-roledescription="carrossel">${isCrm ? `
        <div class="fp-ledger-bar"><span>Simulação · Dados fictícios</span><button type="button" hidden aria-pressed="false">Tema claro</button></div>` : ''}
        <div class="fp-scenes" id="cenas" aria-live="polite" aria-atomic="true">
          ${frames.map(([img,title,caption],i)=>`<figure${i?' aria-hidden="true"':''}>
            ${isCrm ? ledger(i,title) : `<div class="fp-shot">${tourImage(img,!i)}</div>`}
            <figcaption><b>${number(i+1)} / ${number(frames.length)}</b><strong>${esc(title)}</strong><span>${esc(caption)}</span></figcaption>
          </figure>`).join('\n')}
        </div>
        <div class="fp-controls" hidden>
          ${prevNext('anterior','Etapa anterior')}${prevNext('proximo','Próxima etapa')}
        </div>
      </section>`;
  }
  function projectIndex(key, projects) {
    const services = site.solutions.filter(s=>projects.some(p=>p.services.some(item=>item.url===s.url)));
    const filters = services.map(s=>`<option value="${esc(s.url)}">${esc(s.name)}</option>`).join('');
    const entries = projects.map((p,i)=>{
      const asset = visual(p);
      const badge = tours[p.slug]
        ? `<span class="fp-tag">${p.slug==='jp-mix-crm'?'Simulação interativa':'Galeria comentada'}</span>`
        : tag(p);
      return `<li data-services="${esc(p.services.map(s=>s.url).join(' '))}" data-kind="${esc(p.kind)}">
        <a class="fp-item" href="${caseUrl(p)}">
          <span class="fp-number">${number(i+1)}</span>
          <span class="fp-thumb">${asset ? photo(asset,false,true) : engraving(p)}</span>
          <span class="fp-name"><strong>${esc(p.name)}</strong>${badge}</span>
          <span class="fp-detail">${esc(p.summary)}</span>${arrow}
        </a>
      </li>`;
    }).join('\n');
    return `<section class="fp-index wrap" id="projetos" aria-labelledby="fp-index-title">
      <div class="fp-index-top">
        <h2 id="fp-index-title">${key==='all'?'Todos os projetos':key==='clientes'?'Projetos para clientes':'Produtos e ferramentas'}</h2>
        <div class="fp-filters" hidden>
          <label><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="m13 13 5 5"/></svg><input type="search" placeholder="Buscar projeto" autocomplete="off" aria-label="Buscar projeto"></label>
          <select aria-label="Filtrar por solução"><option value="">Todas as soluções</option>${filters}</select>
        </div>
      </div>
      <p class="fp-results" aria-live="polite"></p>
      <button type="button" class="fp-link" hidden>Limpar filtros</button>
      <ol>${entries}</ol>
    </section>`;
  }
  function showcase(projects) {
    return `<section class="fp-feature wrap" aria-label="Projetos em destaque">${projects.map(p=>
      `<a href="${caseUrl(p)}" class="fp-feature-item">
        <div>${photo(visual(p),false,true)}</div>
        <p class="eyebrow">${fpKind(p)}</p>
        <h2>${esc(p.name)} ${arrow}</h2><p>${esc(p.summary)}</p>
      </a>`).join('')}</section>`;
  }
  const outputs = new Map();
  const featured = data.featured.map(slug=>data.projects.find(p=>p.slug===slug));
  const listBody = `${portfolioHero('all', 'Por dentro<br><em>dos projetos.</em>', 'Do site de uma maquiadora a uma plataforma de jogos, veja o que cada negócio precisava e como construímos a solução.')}
    ${showcase(featured)}
    ${projectIndex('all',data.projects)}
    <section class="fp-cross wrap">
      <h2>Conheça as soluções</h2>
      <div>${links(site.solutions)}${link('/clientes/', 'Clientes e canais oficiais')}</div>
    </section>`;
  outputs.set('portfolio/index.html', page({
    title:'Portfólio de clientes e produtos | Custom Mind',
    description:'Conheça os trabalhos da Custom Mind: projetos para clientes, produtos próprios e ferramentas, com contexto, entregas e evidências.',
    url:'/portfolio/', body:listBody,
    schema:[collectionSchema('Portfólio Custom Mind','/portfolio/',data.projects),breadcrumbSchema()]
  }));
  for (const [key,c] of Object.entries(categories)) {
    const projects=collection(key);
    const clients=key==='clientes';
    const heading=clients?'Trabalho a<br><em>quatro mãos.</em>':'Produtos<br><em>da casa.</em>';
    const description=clients?'Um catálogo de joias, um site para uma oficina, um aplicativo para organizar torneios. Cada projeto começa com uma rotina diferente.':'Da primeira resposta no WhatsApp à venda no caixa, conheça os produtos da Custom Mind e os protótipos que estamos explorando.';
    const body = `${portfolioHero(key,heading,description)}
      ${projectIndex(key,projects)}
      <div class="fp-cross wrap">${link(clients?'/clientes/':'/portfolio/clientes',clients?'Visitar os perfis e canais oficiais':'Conhecer os projetos para clientes')}</div>`;
    outputs.set(`portfolio/${key}.html`,page({
      title:`Portfólio ${c.name}: ${clients?'sites e sistemas sob medida':'soluções e ferramentas próprias'} | Custom Mind`,
      description:c.intro,url:'/portfolio/'+key,body,
      schema:[collectionSchema('Portfólio '+c.name,'/portfolio/'+key,projects),breadcrumbSchema(key)]
    }));
  }
  // Recortes dos perfis públicos em /clientes/. Posições verticais em pixels
  // nas capturas originais de 1280 × 800 e 390 × 844, respectivamente.
  const screens = {
    'livia-lopes':          ['#e8cfac', 'A artista', 'Serviços', [80,948,1660], [52,1060,1995]],
    'joias-leopoldina':     ['#edb583', 'Coleções', 'Detalhes', [10,840,2601], [116,1164,3256]],
    'auto-eletrica-avelar': ['#ffce38', 'Oficina', 'Serviços', [111,980,1845], [100,1310,2420]],
    'lb-fit':               ['#ff9fca', 'Coleções', 'A marca', [73,1135,1750], [88,1180,2410]],
    'patricia-biagioni':    ['#fc8fa4', 'História', 'Treino', [15,743,1250], [114,1085,1760]],
    'lara-biagioni':        ['#ffa9d0', 'Marcas', 'Canais', [12,865,1630], [90,1070,2455]],
    'caligulas-poker-live': ['#f7d574', 'História', 'A casa', [0,815,1700], [120,1540,2190]],
    'fernanda-lemos':       ['#e9a28c', 'Nutrição', 'Consulta', [168,1155,1877], [207,1497,2710]],
    'games-retro':          ['#57f3fc', 'Catálogo', 'Faísca', [0,605,1190], [0,708,1340]],
  };
  function preview(p) {
    const [accent,second,third,wide,small] = screens[p.slug];
    const device = (kind, positions, width, height)=>{
      const src = '/assets/img/portfolio/telas/'+p.slug+'-'+kind+'.webp';
      if(!fs.existsSync(path.join(root,src.slice(1)))) throw new Error('Missing profile capture '+src);
      const total = positions[2]+height;
      const steps = positions.map(pos=>(-100*pos/total).toFixed(3)+'%');
      return `<div class="fp-${kind}"><div class="fp-glass">
            <img src="${src}" alt="" width="${width}" height="${total}" loading="lazy" decoding="async" style="--offset:${steps[0]}" data-offsets="${steps.join(' ')}">
          </div></div>`;
    };
    return `<section class="fp-preview" id="telas" style="--tone:${accent}" aria-labelledby="fp-screen-title">
      <div class="wrap">
        <div class="fp-present">
          <p class="eyebrow">Página de ${esc(p.name)}</p>
          <h2 id="fp-screen-title">Do computador <em>ao celular.</em></h2>
        </div>
        <div id="fp-devices" class="fp-devices" role="img" aria-label="Abertura da página de ${esc(p.name)} no computador e no celular">
          ${device('desktop',wide,1280,800)}
          ${device('celular',small,390,844)}
        </div>
        <div class="fp-selection">
          <div class="fp-stops" role="group" aria-label="Comparar trechos da página" hidden>
            ${['Início',second,third].map((name,i)=>`<button type="button" data-tela="${i+1}" aria-controls="fp-devices" aria-pressed="${!i}"><span aria-hidden="true">${number(i+1)}</span>${esc(name)}</button>`).join('\n            ')}
          </div>
          ${link(p.profileUrl,'Abrir página completa')}
        </div>
      </div>
    </section>`;
  }
  // Exemplos do configurador ficam fora da história e das entregas do cliente.
  const simulations = {
    'aviso-estoque': {
      title:'E se a peça <em>esgotar?</em>',
      text:'O último anel violeta já está reservado. Peça um aviso para quando ele voltar e veja se a Jade encontra outra cor no mesmo tamanho.',
      chapter:'Simular estoque', action:'Simular uma reserva',
      visual:`<div class="fp-rings" aria-hidden="true">
          <div><img src="/assets/img/clients/leopoldina/anel-ametista.webp" width="680" height="593" loading="lazy" alt=""><span>Reservado</span></div>
          <div><img src="/assets/img/projeto-anel-azul.webp" width="680" height="592" loading="lazy" alt=""><span>Disponível</span></div>
        </div>`,
    },
    'agenda-compartilhada': {
      title:'Dá para trocar <em>o horário?</em>',
      text:'Quem marcou às 9h quer vir mais tarde. Escolha um novo horário no site e veja como a Jade mantém a reserva até a confirmação da troca.',
      chapter:'Simular agenda', action:'Simular uma remarcação',
      visual:`<div class="fp-times" aria-hidden="true">
          <div><span>Reservado</span><strong>09:00</strong></div>
          <div><span>Proposta</span><strong>11:30</strong></div>
        </div>`,
    },
  };
  function simulation(id) {
    if(!id) return '';
    const example = simulations[id];
    return `
      <section class="fp-simulation wrap" id="simulacao" aria-labelledby="fp-question">
        <div>
          <span class="eyebrow">Simulação da Custom Mind</span>
          <h2 id="fp-question">${example.title}</h2>
          <p>${esc(example.text)}</p>
          <a class="studio-btn" href="/monte-seu-projeto#${id}" data-jornada-link="configurador">${esc(example.action)}${arrow}</a>
          <small>Dados fictícios. Sem envio de mensagens.</small>
        </div>
        ${example.visual}
      </section>`;
  }
  function story(p) {
    const details = items=>`<ul class="fp-details">${items.map(x=>`<li><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></li>`).join('')}</ul>`;
    const metrics = p.metrics?.length ? `<dl class="fp-metrics">${p.metrics.map(m=>`<div><dt>${esc(m.label)}</dt><dd>${esc(m.value)}</dd></div>`).join('')}</dl>` : '';
    const notes = p.metrics?.length ? `<p class="fp-notes">${p.metrics.map(m=>`${esc(m.value)} ${esc(m.label)} — ${esc(m.source)}. Conferência em ${date(m.asOf)}.`).join('<br>')}</p>` : '';
    const evidence = (p.evidence||[]).map(e=>`<div>${link(e.url,e.label,'fp-link',true)}<p>${esc(e.text)}</p></div>`).join('');
    const profile = p.profileUrl ? `<div>${link(p.profileUrl,p.profileLabel)}<p>Perfil e canais oficiais na nossa área de clientes e projetos.</p></div>` : '';
    const extra = p.secondaryImage && !tours[p.slug] ? `<figure class="fp-extra">${photo(p.secondaryImage)}<figcaption>${esc(p.secondaryImage.caption||'')}</figcaption></figure>` : '';
    const sections = [
      ['contexto','O contexto',`<p>${esc(p.context)}</p>`],
      ['participacao','Nossa participação',`<p>${esc(p.approach)}</p>`],
      ['entregas',/protótipo|desenvolvimento|pesquisa/i.test(p.stage)?'A proposta':'O que construímos',details(p.deliveries),extra],
      ['resultado','Na prática',metrics+details(p.outcomes)+notes]
    ];
    if(evidence || profile) sections.push(['publicado','Confira o projeto',`<div class="fp-sources">${evidence}${profile}</div>`]);
    if(p.simulation && !Object.hasOwn(simulations,p.simulation)) throw new Error('Unknown portfolio simulation: '+p.slug);
    const shortcut = p.simulation ? `<a href="#simulacao">${esc(simulations[p.simulation].chapter)} <span aria-hidden="true">↓</span></a>` : '';
    return `<nav class="fp-chapters wrap" aria-label="Nesta história">${sections.map(([id,title])=>`<a href="#${id}">${title}</a>`).join('')}${shortcut}</nav>
      <div class="fp-paper"><div class="wrap"><p class="fp-statement">${esc(p.title)}</p>
        ${sections.map(([id,title,copy,figure],i)=>`<section class="fp-chapter" id="${id}">
          <div><h2><span class="fp-number">${number(i+1)}</span>${title}</h2>${figure||''}</div><div>${copy}</div>
        </section>`).join('\n')}
      </div></div>`;
  }
  function caseHero(p) {
    const primary = p.officialUrl ? link(p.officialUrl,p.officialLabel||'Conhecer o projeto','studio-btn',true) : link(talk(p),'Conversar sobre esta solução','studio-btn',true);
    const secondary = hasDemo(p) ? link(p.officialUrl+'#produto','Ver demonstração') : screens[p.slug] ? link('#telas','Explorar as telas') : link('#participacao','Nossa participação');
    const aspect = !p.image ? 'art' : p.image.width < p.image.height ? 'portrait' : 'photo';
    const media = tours[p.slug] ? tour(p) : `<figure>${p.image
      ? photo(p.image,true)+(p.image.caption?`<figcaption>${esc(p.image.caption)}</figcaption>`:'')
      : engraving(p,true)}</figure>`;
    return `<div class="wrap">
      <nav class="fp-path" aria-label="Indicadores de localização"><a href="/">Início</a><a href="/portfolio/">Portfólio</a><a href="/portfolio/${p.category}">${categories[p.category].name}</a><span aria-current="page">${esc(p.name)}</span></nav>
      <section class="fp-case fp-case--${aspect}">
        <div>${stageInfo(p)}<h1${p.name.length>18?' class="fp-long"':''}><em>${esc(p.name)}</em></h1><p class="fp-intro">${esc(p.summary)}</p>
          <div class="fp-actions">${primary}${secondary}</div>
        </div>
        ${media}
      </section>
    </div>`;
  }
  for(const p of data.projects) {
    const family=collection(p.category);
    const next=family[(family.indexOf(p)+1)%family.length];
    const asset=visual(next);
    const body = `${caseHero(p)}
      ${screens[p.slug] ? preview(p)+'\n      ' : ''}${story(p)}${simulation(p.simulation)}
      <section class="fp-cross wrap"><h2>Soluções relacionadas</h2><div>${links(p.services)}</div></section>
      <section class="fp-next wrap">
        <a href="${caseUrl(next)}">
          <span class="eyebrow">Próximo projeto</span>
          <span class="fp-thumb">${asset ? photo(asset,false,true) : engraving(next)}</span>
          <h2><em>${esc(next.name)}</em></h2>${arrow}
        </a>
        ${link('/portfolio/'+p.category,'Ver todos os projetos da coleção')}
      </section>`;
    const work = {'@type':'CreativeWork',name:p.name,description:p.description,url:base+caseUrl(p),creator:org,...(p.image?{image:base+p.image.src}:{})};
    outputs.set(`portfolio/${p.slug}.html`,page({title:p.seoTitle||`${p.name} | Portfólio Custom Mind`,description:p.description,url:caseUrl(p),ogImage:p.image?.src,body,project:p,schema:[{'@type':'WebPage',name:p.name,url:base+caseUrl(p),description:p.description,dateModified:p.updatedAt||data.updatedAt,mainEntity:work},breadcrumbSchema(p.category,p)]}));
  }
  const portfolioDir=path.join(root,'portfolio');
  const extra=fs.existsSync(portfolioDir)?fs.readdirSync(portfolioDir).filter(file=>file.endsWith('.html')&&!outputs.has('portfolio/'+file)):[];
  if(extra.length) throw new Error('Unlisted portfolio HTML needs explicit review (remove or redirect): '+extra.join(', '));
  const expectedRoutes = [
    {path:'/portfolio/',lastmod:data.updatedAt,priority:'0.9'},
    ...Object.keys(categories).map(key=>({path:'/portfolio/'+key,lastmod:data.updatedAt,priority:'0.9'})),
    ...data.projects.map(p=>({path:caseUrl(p),lastmod:p.updatedAt||data.updatedAt,priority:'0.8'}))
  ];
  const stale=[];
  if(JSON.stringify(site.pages.filter(p=>p.path.startsWith('/portfolio/')))!==JSON.stringify(expectedRoutes)) {
    if(check) stale.push('.harness/site/site-content.json (portfolio routes)');
    else {
      const pages=[...site.pages.filter(p=>!p.path.startsWith('/portfolio/')),...expectedRoutes];
      const block='"pages": [\n'+pages.map(p=>'    '+JSON.stringify(p).replaceAll('":','": ').replaceAll(',"',', "')+',').join('\n').replace(/,$/,'')+'\n  ],';
      fs.writeFileSync(sitePath,siteRaw.replace(/"pages": \[[\s\S]*?\n  \],/,block).replace(/"updatedAt": "[^"]+"/,`"updatedAt": "${data.updatedAt}"`));
    }
  }
  for(const [file,html] of outputs) {
    const target=path.join(root,file);
    const current=fs.existsSync(target)?fs.readFileSync(target,'utf8').replaceAll('\r\n','\n'):'';
    if(current===html.replaceAll('\r\n','\n')) continue;
    if(check) stale.push(file);
    else {fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html);}
  }
  if(stale.length) {console.error('Portfolio out of sync:\n'+stale.join('\n'));process.exitCode=1;}
  else console.log(check?'Portfolio pages and routes are synchronized.':`Generated ${outputs.size} portfolio page(s).`);
}
await syncPortfolio();
