import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const check = process.argv.includes('--check');
const excludedRoots = new Set(['configurator', 'demo', '.git', 'node_modules']);
const whatsappNumber = '5511923734039';
const defaultWhatsappMessage = 'Olá! Vim pelo site da Custom Mind e quero conversar sobre um projeto.';
const clientHeaderContacts = new Map([
  ['clientes/livia-lopes.html', { label: 'Falar com a Lívia', href: 'https://wa.me/5535997238058' }],
  ['clientes/games-retro.html', { label: 'Abrir catálogo', href: 'https://gamesretro.app.br/catalogo/' }],
]);

function walk(dir='.') {
  const out=[];
  for (const ent of fs.readdirSync(path.join(root,dir), {withFileTypes:true})) {
    if (ent.isDirectory() && excludedRoots.has(ent.name) && dir === '.') continue;
    const rel=path.posix.join(dir==='.'?'':dir,ent.name);
    if (ent.isDirectory()) out.push(...walk(rel));
    else if (ent.name.endsWith('.html')) out.push(rel);
  }
  return out;
}

const solutionPages = new Set([
  'solucoes.html','diagnostico.html','monte-seu-projeto.html','tecnologia-para-comercio.html','sites-para-profissionais-de-saude.html','presenca-digital.html','software-sob-medida.html','automacao.html','inteligencia-artificial.html',
  'empresa-de-software-em-passos-mg.html','criacao-de-sites-em-passos-mg.html','automacao-empresarial-em-passos-mg.html'
]);

function activeClass(on) { return on ? ' class="active"' : ''; }

function pageContext(file) {
  const nested=file.includes('/');
  const prefix=file==='404.html'?'/':nested?'../':'';
  let active='';
  if(file==='index.html') active='home';
  else if(file.startsWith('clientes/') || file.startsWith('portfolio/')) active='projects';
  else if(file==='sobre.html') active='about';
  else if(file.startsWith('products/') || solutionPages.has(file)) active='solutions';
  return {prefix,active};
}

function extractHeaderMessage(html) {
  const m=html.match(/<a class="nav-cta"[^>]*data-wa="([^"]*)"/);
  return m ? m[1] : defaultWhatsappMessage;
}

function decodeAttribute(value) {
  const entities = {amp:'&', quot:'"', apos:"'", lt:'<', gt:'>', nbsp:'\u00a0'};
  return value.replace(/&(?:amp|AMP|quot|QUOT|apos|lt|LT|gt|GT|nbsp|#\d+|#[xX][\da-fA-F]+);/g, entity => {
    const key = entity.slice(1, -1).toLowerCase();
    if (!key.startsWith('#')) return entities[key];
    const code = key.startsWith('#x') ? Number.parseInt(key.slice(2), 16) : Number(key.slice(1));
    return code > 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff)
      ? String.fromCodePoint(code)
      : '\ufffd';
  });
}

function syncWhatsappLinks(html) {
  return html.replace(/<a\s(?:[^>"']|"[^"]*"|'[^']*')*>/gi, tag => {
    const attributes = [...tag.matchAll(/\s+([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)];
    const message = attributes.find(([, name]) => name.toLowerCase() === 'data-wa');
    if (!message) return tag;

    const text = decodeAttribute(message[2] ?? message[3] ?? message[4] ?? '') || defaultWhatsappMessage;
    const keep = attributes.filter(([, name]) => !['href', 'target', 'rel'].includes(name.toLowerCase()));
    const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
    return `<a${keep.map(([attr]) => attr).join('')} href="${href}" target="_blank" rel="noopener">`;
  });
}

// A abertura da home possui navegação transparente sobre a cena.
function header(file, message) {
  if (file === 'index.html') return `<!-- CM:SHARED-HEADER START -->
<header class="site-header">
 <link rel="stylesheet" href="/assets/css/jornada.css?v=2">
 <link rel="stylesheet" href="/assets/css/jade-guia.css?v=2">
 <script>document.documentElement.classList.add('interactive')</script>
 <a class="brand" href="/" aria-label="Custom Mind, início"><img src="/assets/img/custommind-symbol.png" alt="" width="40" height="42"><span>Custom Mind<small>Software Solutions</small></span></a>
 <nav id="nav" aria-label="Principal">
   <a href="/solucoes">Soluções</a>
   <a href="/#produtos">Produtos</a>
   <a href="/portfolio/">Portfólio</a>
   <a href="/sobre">Sobre</a>
   <button type="button" data-abrir-jade aria-haspopup="dialog" aria-label="Jade, guia da Custom Mind" hidden><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3Z"/><path d="M19 1v6m-3-3h6"/></svg>Jade</button>
 </nav>
 <a class="nav-cta" data-wa="${message}" href="#"><span><span class="full">Vamos conversar</span><span class="short">Conversar</span></span><svg aria-hidden="true"><use href="#out"/></svg></a>
 <button id="menuBtn" aria-controls="nav" aria-expanded="false" aria-label="Abrir menu"><svg aria-hidden="true"><use href="#menu"/></svg></button>
</header>
<!-- CM:SHARED-HEADER END -->`;

  const {prefix:p,active}=pageContext(file);
  if (!file.startsWith('clientes/') || file === 'clientes/index.html') {
    const section = file.startsWith('products/') ? 'products' : active;
    const link = (key, href, label) => `<a href="${href}"${section === key ? ' aria-current="true"' : ''}>${label}</a>`;
    return `<!-- CM:SHARED-HEADER START -->
<header class="site-header">
 <link rel="stylesheet" href="/assets/css/jornada.css?v=2">
 <link rel="stylesheet" href="/assets/css/jade-guia.css?v=2">
 <script>
  document.documentElement.classList.add('has-nav');
  try {
    if (sessionStorage.getItem('cm:diagnostico:v1')) {
      document.documentElement.classList.add('cm-pending');
      document.addEventListener('DOMContentLoaded', () => document.documentElement.classList.remove('cm-pending'));
    }
  } catch {}
 </script>
 <div class="wrap studio-bar">
  <a class="studio-brand" href="/" aria-label="Custom Mind, início"><img src="/assets/img/custommind-symbol.png" alt="" width="40" height="42"><span>Custom Mind<small>Software Solutions</small></span></a>
  <nav id="studio-nav" aria-label="Principal">
   ${link('solutions', '/solucoes', 'Soluções')}
   ${link('products', '/#produtos', 'Produtos')}
   ${link('projects', '/portfolio/', 'Portfólio')}
   ${link('about', '/sobre', 'Sobre')}
   <button type="button" data-abrir-jade aria-haspopup="dialog" aria-label="Jade, guia da Custom Mind" hidden><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3Z"/><path d="M19 1v6m-3-3h6"/></svg>Jade</button>
  </nav>
  <a class="nav-cta" data-wa="${message}" href="#"><span>Vamos conversar</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 19 19 5M5.8 5H19v13.2"/></svg></a>
  <button class="studio-menu" aria-label="Abrir menu" aria-expanded="false" aria-controls="studio-nav"><span></span><span></span></button>
 </div>
</header>
<!-- CM:SHARED-HEADER END -->`;
  }
  const clientContact = clientHeaderContacts.get(file);
  const contactLink = clientContact
    ? `<a class="nav-cta" href="${clientContact.href}" target="_blank" rel="noopener">${clientContact.label} <i>↗</i></a>`
    : `<a class="nav-cta" data-wa="${message}" href="#">Falar com a gente <i>↗</i></a>`;
  const mobileContactLink = clientContact
    ? `<a href="${clientContact.href}" target="_blank" rel="noopener">${clientContact.label}</a>`
    : `<a href="/contato">Contato</a>`;
  return `<!-- CM:SHARED-HEADER START -->\n<header class="site-header"><div class="container nav-shell">\n<a class="brand-pill" href="/" aria-label="Custom Mind — início"><img src="${p}assets/img/custommind-symbol.png" alt=""><span><strong>Custom Mind</strong><small>Software Solutions</small></span></a>\n<nav class="nav-pill" aria-label="Navegação principal"><a${activeClass(active==='home')} href="/">Início</a><a${activeClass(active==='solutions')} href="/solucoes">Soluções</a><a${activeClass(active==='projects')} href="/portfolio/">Portfólio</a><a${activeClass(active==='about')} href="/sobre">Sobre</a></nav>\n${contactLink}\n<button class="menu-toggle" aria-expanded="false" aria-label="Abrir menu">☰</button>\n<nav class="mobile-nav" aria-label="Navegação móvel"><a${activeClass(active==='home')} href="/">Início</a><a${activeClass(active==='solutions')} href="/solucoes">Soluções</a><a${activeClass(active==='projects')} href="/portfolio/">Portfólio</a><a${activeClass(active==='about')} href="/sobre">Sobre</a>${mobileContactLink}</nav>\n</div></header>\n<!-- CM:SHARED-HEADER END -->`;
}

function footer(file) {
  if (!file.startsWith('clientes/') || file === 'clientes/index.html') return `<!-- CM:SHARED-FOOTER START -->
<footer class="site-footer">
 <script src="/assets/js/insights.js?v=5" defer></script>
 <script src="/assets/js/jornada.js?v=3" defer></script>
 <script src="/assets/js/jade-guia.js?v=4" defer></script>
 <div class="container">
  <div class="footer-grid">
   <div class="footer-intro"><a class="footer-brand" href="/"><img src="/assets/img/custommind-symbol.png" width="40" height="42" alt=""><span><strong>Custom Mind</strong><small>Software Solutions</small></span></a><p class="footer-copy">Sites, sistemas, automação e inteligência artificial para o dia a dia das empresas.</p></div>
   <div class="footer-col"><h4>Soluções</h4><a href="/diagnostico">Fazer diagnóstico</a><a href="/monte-seu-projeto" data-jornada-link="configurador">Monte seu projeto</a><a href="/presenca-digital">Presença digital</a><a href="/software-sob-medida">Software sob medida</a><a href="/automacao">Automação</a><a href="/inteligencia-artificial">Inteligência artificial</a></div>
   <div class="footer-col"><h4>Produtos</h4><a href="/products/jade">Jade</a><a href="/products/loja-inteligente">Loja Inteligente</a><a href="/products/zuri">Zuri</a><a href="/labs" data-jornada-link="labs">Labs · Pedidos</a><a href="/labs-agenda" data-jornada-link="labs">Labs · Agenda</a><a href="/portfolio/produtos">Outros projetos</a></div>
   <div class="footer-col"><h4>Empresa</h4><a href="/sobre">Sobre</a><a href="/portfolio/">Portfólio</a><a href="/portfolio/clientes">Projetos de clientes</a><a href="/clientes/">Clientes e negócios</a><a href="/politica-de-privacidade">Privacidade</a></div>
   <div class="footer-col"><h4>Contato</h4><a data-wa="Olá! Vim pelo site da Custom Mind." href="#">WhatsApp <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19 19 5M5 5h14v14"/></svg></a><a href="mailto:custommind.softwaresolutions@gmail.com">E-mail <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19 19 5M5 5h14v14"/></svg></a><a href="https://www.instagram.com/custommind.solutions/" target="_blank" rel="noopener">Instagram <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 19 19 5M5 5h14v14"/></svg></a><a href="/contato">Fale com a gente</a></div>
  </div>
  <div class="footer-bottom"><span>© Custom Mind. Todos os direitos reservados.</span><span>Passos, Minas Gerais · Brasil</span></div>
 </div>
</footer>
<!-- CM:SHARED-FOOTER END -->`;
  const {prefix:p}=pageContext(file);
  return `<!-- CM:SHARED-FOOTER START -->\n<footer class="site-footer"><div class="container"><div class="footer-grid"><div><a class="footer-brand" href="/"><img src="${p}assets/img/custommind-symbol.png" alt=""><span><strong>Custom Mind</strong><small>Software Solutions</small></span></a><p class="footer-copy">Presença digital, software, automação e inteligência artificial construídos a partir da necessidade real de cada negócio.</p></div><div class="footer-col"><h4>Soluções</h4><a href="/presenca-digital">Presença Digital</a><a href="/software-sob-medida">Software sob medida</a><a href="/automacao">Automação</a><a href="/inteligencia-artificial">Inteligência Artificial</a></div><div class="footer-col"><h4>Empresa</h4><a href="/portfolio/clientes">Portfólio de clientes</a><a href="/portfolio/produtos">Portfólio de produtos</a><a href="/clientes/">Clientes e negócios</a><a href="/sobre">Sobre</a><a href="/contato">Contato</a><a href="/politica-de-privacidade">Privacidade</a></div><div class="footer-col"><h4>Contato</h4><a data-wa="Olá! Vim pelo site da Custom Mind." href="#">WhatsApp</a><a href="mailto:custommind.softwaresolutions@gmail.com">E-mail</a><a href="https://www.instagram.com/custommind.solutions/" target="_blank" rel="noopener">Instagram</a><span class="kicker">Passos–MG • Brasil</span></div></div><div class="footer-bottom"><span>© Custom Mind. Todos os direitos reservados.</span><span>Design + engenharia + operação</span></div></div></footer>\n<!-- CM:SHARED-FOOTER END -->`;
}

const headerRe=/(?:<!-- CM:SHARED-HEADER START -->\s*)?<header class="site-header">[\s\S]*?<\/header>(?:\s*<!-- CM:SHARED-HEADER END -->)?/;
const footerRe=/(?:<!-- CM:SHARED-FOOTER START -->\s*)?<footer class="site-footer">[\s\S]*?<\/footer>(?:\s*<!-- CM:SHARED-FOOTER END -->)?/;
let changed=0;
const stale=[];

for(const file of walk()) {
  const abs=path.join(root,file);
  const original=fs.readFileSync(abs,'utf8');
  if(!original.includes('<header class="site-header">') || !original.includes('<footer class="site-footer">')) continue;
  const msg=extractHeaderMessage(original);
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const chrome = original
    .replace(headerRe, () => header(file, msg).replaceAll('\n', eol))
    .replace(footerRe, () => footer(file).replaceAll('\n', eol));
  const next = syncWhatsappLinks(chrome);
  if(next===original) continue;
  changed++;
  if(check) stale.push(file); else fs.writeFileSync(abs,next);
}

if(check && stale.length) {
  console.error('Shared site chrome or WhatsApp links are out of sync:');
  stale.forEach(f=>console.error(` - ${f}`));
  process.exit(1);
}
console.log(check ? 'Shared site chrome and WhatsApp links are synchronized.' : `Synchronized shared chrome and WhatsApp links in ${changed} page(s).`);
