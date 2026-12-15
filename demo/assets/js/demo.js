/**
 * Loja Inteligente — Área de Teste (sem backend)
 * - Lê config do configurador (localStorage)
 * - Aplica tema por tenant (CSS variables)
 * - Simula: Dashboard, Produtos, Vendas, Registro de Vendas (tudo em cache)
 */

const CONFIG_KEY = "cm_loja_config_v1";
const DEMO_PRODUCTS = "cm_demo_products_v1";
const DEMO_SALES = "cm_demo_sales_v1";

const MODULE_LABELS = {
  dashboard: "Dashboard",
  produtos: "Produtos",
  vendas: "Vendas",
  registro_vendas: "Registro",
  financeiro: "Financeiro",
  crediario: "Crediário",
  etiquetas: "Etiquetas",
  config: "Configurações"
};

// O configurador mantém a simulação na própria página se não puder salvar a loja.
const preview = window.frameElement?.shopPreview;
const memory = preview?.data || new Map();
let temporary = false;
function useMemory() {
  temporary = true;
  const note = document.getElementById("storage-note");
  note.textContent = preview
    ? "Os dados do teste ficam disponíveis enquanto esta página do configurador estiver aberta."
    : "O navegador não conseguiu salvar os dados do teste. Eles ficam disponíveis até você sair desta página.";
  note.hidden = false;
}
function saveProducts(products, sales) {
  memory.set(DEMO_PRODUCTS, JSON.stringify(products));
  if (sales) memory.set(DEMO_SALES, JSON.stringify(sales));
  if (temporary) return;
  try {
    const previous = localStorage.getItem(DEMO_PRODUCTS);
    localStorage.setItem(DEMO_PRODUCTS, memory.get(DEMO_PRODUCTS));
    if (sales) {
      try {
        localStorage.setItem(DEMO_SALES, memory.get(DEMO_SALES));
      } catch {
        // Se a venda não couber, reverta a baixa de estoque no navegador.
        useMemory();
        if (previous === null) localStorage.removeItem(DEMO_PRODUCTS);
        else localStorage.setItem(DEMO_PRODUCTS, previous);
      }
    }
  } catch { useMemory(); }
}
function load(key, fallback){
  if (!temporary || (!preview?.data && !memory.has(key))) {
    try { memory.set(key, localStorage.getItem(key)); }
    catch { useMemory(); }
  }
  const raw = memory.get(key);
  if (!raw) return fallback;
  try { return JSON.parse(raw); }
  catch { return fallback; }
}

function money(n){
  const v = Number(n||0);
  return v.toLocaleString("pt-BR", { style:"currency", currency:"BRL" });
}

function escapeHtml(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function todayKey(){
  const d=new Date();
  const pad = (x)=> String(x).padStart(2,"0");
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}

function applyTheme(theme){
  const r = document.documentElement.style;
  if(theme?.accent) r.setProperty("--accent", theme.accent);
  if(theme?.accent2) r.setProperty("--accent-2", theme.accent2);
  if(theme?.bg) r.setProperty("--bg", theme.bg);
  if(theme?.text) r.setProperty("--text", theme.text);
}

function pickTenant(cfg, id){
  return (cfg.tenants||[]).find(t=>t.id===id) || cfg.tenants?.[0];
}

function enabledModules(cfg){
  return (cfg.modules && cfg.modules.default) ? cfg.modules.default : {};
}

function route(){
  const h = (location.hash || "#dashboard").replace("#","");
  return h || "dashboard";
}

function setActiveNav(routeId){
  document.querySelectorAll("#nav a").forEach(a=>{
    const active = a.dataset.route === routeId;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const badge = document.getElementById("routeBadge");
  badge.textContent = MODULE_LABELS[routeId] || routeId;
}

function renderNav(mods){
  const nav = document.getElementById("nav");
  nav.innerHTML = "";

  const items = [
    ["dashboard","dashboard"],
    ["produtos","produtos"],
    ["vendas","vendas"],
    ["registro_vendas","registro_vendas"]
  ];

  const icons = {
    dashboard: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    produtos: "M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5",
    vendas: "M2 3h3l3 13h11l3-9H6 M11 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0 M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
    registro_vendas: "M5 3h14v18l-3-2-4 2-4-2-3 2z M9 9h6 M9 13h4"
  };
  items.forEach(([key, routeId])=>{
    if(!mods[key]) return;
    const a = document.createElement("a");
    a.href = `#${routeId}`;
    a.innerHTML = `<svg width="19" height="19" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[key]}"/></svg>`;
    a.append(MODULE_LABELS[key] || key);
    a.dataset.route = routeId;
    nav.appendChild(a);
  });

  if (preview) return; // O diálogo já oferece a volta ao configurador.
  const b = document.createElement("a");
  b.href = "/configurator/#configArea";
  b.textContent = "← Voltar ao configurador";
  b.dataset.route = "__back";
  nav.appendChild(b);
}

function viewDashboard(cfg){
  const mods = enabledModules(cfg);
  const products = load(DEMO_PRODUCTS, []);
  const sales = load(DEMO_SALES, []);
  const today = todayKey();
  const salesToday = sales.filter(s=>s.date===today);
  const totalToday = salesToday.reduce((acc,s)=>acc + (s.total||0), 0);

  const lowStock = products.filter(p=>Number(p.stock||0) <= 3).length;

  return `
    <h1 class="h1">Dashboard</h1>
    <p class="p">Acompanhe as vendas e o estoque da sua loja de teste.</p>

    <div class="kpi">
      <div class="k"><strong>${products.length}</strong><span>Produtos cadastrados</span></div>
      <div class="k"><strong>${salesToday.length}</strong><span>Vendas hoje</span></div>
      <div class="k"><strong>${money(totalToday)}</strong><span>Faturamento hoje</span></div>
    </div>

    <div class="hr"></div>

    <div class="grid2">
      <div class="card section">
        <div class="row" style="justify-content:space-between">
          <div><b>Alertas</b><div class="p" style="margin:4px 0 0">Estoque mínimo</div></div>
          <div class="badge">Estoque</div>
        </div>
        <div class="p" style="margin-top:10px"><b>${lowStock}</b> ${lowStock === 1 ? "produto" : "produtos"} com até 3 unidades em estoque.</div>
        ${mods.produtos ? '<div class="note">Você controla o estoque na aba “Produtos”.</div>' : ""}
      </div>

      <div class="card section">
        <div class="row" style="justify-content:space-between">
          <div><b>Módulos ativos</b><div class="p" style="margin:4px 0 0">Escolhidos no configurador</div></div>
        </div>
        <div class="modules">
          ${Object.keys(mods).filter(k=>mods[k]).map(k=>`<span class="badge">${escapeHtml(MODULE_LABELS[k]||k)}</span>`).join("") || "—"}
        </div>
      </div>
    </div>
  `;
}

function productsSeed(){
  CART = [];
  saveProducts([
    { id: "P001", name: "Café especial 250g", price: 29.90, stock: 12 },
    { id: "P002", name: "Pão de queijo (un)", price: 3.50, stock: 25 },
    { id: "P003", name: "Açaí 500ml", price: 18.00, stock: 4 },
  ], []);
}

function viewProdutos(){
  const products = load(DEMO_PRODUCTS, []);
  const rows = products.map((p,i)=>`
    <tr>
      <td>${escapeHtml(p.id||"")}</td>
      <td>${escapeHtml(p.name||"")}</td>
      <td>${money(p.price||0)}</td>
      <td>${escapeHtml(p.stock ?? "")}</td>
      <td>
        <button class="btn" data-act="edit" data-i="${i}">Editar</button>
        <button class="btn" data-act="del" data-i="${i}">Excluir</button>
      </td>
    </tr>
  `).join("");

  return `
    <h1 class="h1">Produtos</h1>
    <p class="p">Cadastre produtos e ajuste o estoque da loja de teste.</p>

    <div class="card section">
      <div class="row product-form">
        <div class="row product-fields">
          <div class="field">
            <label for="p_id">Código</label>
            <input id="p_id" type="text" placeholder="P001"/>
          </div>
          <div class="field">
            <label for="p_name">Nome</label>
            <input id="p_name" type="text" placeholder="Nome do produto"/>
          </div>
          <div class="field">
            <label for="p_price">Preço</label>
            <input id="p_price" type="number" step="0.01" placeholder="0,00"/>
          </div>
          <div class="field">
            <label for="p_stock">Estoque</label>
            <input id="p_stock" type="number" step="1" placeholder="0"/>
          </div>
        </div>
        <div class="row">
          <button class="cta" id="p_add">Salvar</button>
          <button class="btn" id="p_clear">Limpar</button>
        </div>
      </div>
      ${enabledModules(CFG).vendas ? '<div class="note" style="margin-top:10px">Acesse Vendas para simular um pedido com os produtos cadastrados.</div>' : ""}
    </div>

    <div class="card section">
      <table class="table">
        <thead><tr><th>Código</th><th>Produto</th><th>Preço</th><th>Estoque</th><th>Ações</th></tr></thead>
        <tbody>${rows || `<tr><td colspan="5" class="note">Nenhum produto cadastrado.</td></tr>`}</tbody>
      </table>
    </div>
  `;
}

function viewVendas(){
  const products = load(DEMO_PRODUCTS, []);
  const opts = products.map(p=>`<option value="${escapeHtml(p.id)}">${escapeHtml(p.id)} — ${escapeHtml(p.name)} (${money(p.price)})</option>`).join("");
  return `
    <h1 class="h1">Vendas</h1>
    <p class="p">Escolha o produto e a quantidade. Confira o carrinho antes de finalizar.</p>

    <div class="grid2">
      <div class="card section">
        <div class="row" style="justify-content:space-between">
          <b>Adicionar item</b>
          <span class="badge">Carrinho</span>
        </div>

        <div class="row" style="margin-top:10px">
          <div class="field wide">
            <label for="s_prod">Produto</label>
            <select id="s_prod">${opts}</select>
          </div>
          <div class="field">
            <label for="s_qtd">Quantidade</label>
            <input id="s_qtd" type="number" value="1" min="1" step="1"/>
          </div>
          <button class="cta" id="s_add" style="margin-top:22px">Adicionar</button>
        </div>

        ${!products.length ? '<div class="note" style="margin-top:10px">Use “Gerar exemplos” para testar uma venda sem cadastrar produtos.</div>' : ""}
      </div>

      <div class="card section">
        <div class="row" style="justify-content:space-between">
          <b>Resumo</b>
          <span class="badge" id="cartTotal">Total: R$ 0,00</span>
        </div>
        <div id="cart" style="margin-top:10px" class="note">Carrinho vazio.</div>

        <div class="row" style="margin-top:12px">
          <button class="btn" id="s_clear">Limpar</button>
          <button class="cta" id="s_finish">Finalizar venda</button>
        </div>
      </div>
    </div>
  `;
}

function viewRegistro(){
  const sales = load(DEMO_SALES, []);
  const rows = sales.slice().reverse().map(s=>`
    <tr>
      <td>${escapeHtml(s.date)}</td>
      <td>${escapeHtml(s.id)}</td>
      <td>${s.items?.length || 0}</td>
      <td>${money(s.total||0)}</td>
      <td><button class="btn" data-act="detail" data-id="${escapeHtml(s.id)}">Ver</button></td>
    </tr>
  `).join("");

  return `
    <h1 class="h1">Registro de vendas</h1>
    <p class="p">Histórico das vendas finalizadas na área de teste.</p>

    <div class="card section">
      <table class="table">
        <thead><tr><th>Data</th><th>ID</th><th>Itens</th><th>Total</th><th></th></tr></thead>
        <tbody>${rows || `<tr><td colspan="5" class="note">Nenhuma venda registrada.</td></tr>`}</tbody>
      </table>
      <div class="note" style="margin-top:10px">Ao finalizar uma venda de teste, o estoque dos produtos é atualizado.</div>
    </div>
  `;
}

function mount(viewHtml){
  const el = document.getElementById("view");
  el.innerHTML = viewHtml;
  const labels = [...el.querySelectorAll("th")].map(th => th.textContent);
  el.querySelectorAll("td:not([colspan])").forEach(td => {
    if (labels[td.cellIndex]) td.dataset.label = labels[td.cellIndex];
  });
}

function wireProdutos(){
  const products = load(DEMO_PRODUCTS, []);
  let editingIndex = null;

  const setForm = (p)=>{
    document.getElementById("p_id").value = p?.id || "";
    document.getElementById("p_name").value = p?.name || "";
    document.getElementById("p_price").value = p?.price ?? "";
    document.getElementById("p_stock").value = p?.stock ?? "";
  };

  document.getElementById("p_add").addEventListener("click", ()=>{
    const id = document.getElementById("p_id").value.trim() || `P${String(products.length+1).padStart(3,"0")}`;
    const name = document.getElementById("p_name").value.trim();
    const price = Number(document.getElementById("p_price").value || 0);
    const stock = Number(document.getElementById("p_stock").value || 0);
    if(!name){ alert("Preencha o nome do produto."); return; }

    const item = { id, name, price, stock };
    if(editingIndex !== null){
      products[editingIndex] = item;
      editingIndex = null;
    }else{
      // avoid duplicates by id: overwrite if exists
      const found = products.findIndex(p=>p.id===id);
      if(found>=0) products[found] = item;
      else products.push(item);
    }
    saveProducts(products);
    renderCurrent();
  });

  document.getElementById("p_clear").addEventListener("click", ()=>{
    editingIndex = null;
    setForm(null);
  });

  document.querySelectorAll("button[data-act='edit']").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      editingIndex = Number(btn.dataset.i);
      setForm(products[editingIndex]);
      window.scrollTo({ top: 0, behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
  });

  document.querySelectorAll("button[data-act='del']").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const i = Number(btn.dataset.i);
      if(!confirm("Excluir produto?")) return;
      products.splice(i,1);
      saveProducts(products);
      renderCurrent();
    });
  });
}

let CART = [];

function wireVendas(){
  const products = load(DEMO_PRODUCTS, []);
  const sel = document.getElementById("s_prod");
  const qtd = document.getElementById("s_qtd");
  const cartEl = document.getElementById("cart");
  const totalEl = document.getElementById("cartTotal");

  const renderCart = ()=>{
    if(CART.length===0){
      cartEl.innerHTML = "Carrinho vazio.";
      totalEl.textContent = "Total: R$ 0,00";
      return;
    }
    const total = CART.reduce((acc,it)=>acc + it.subtotal, 0);
    totalEl.textContent = `Total: ${money(total)}`;
    cartEl.innerHTML = CART.map((it,idx)=>`
      <div class="row" style="justify-content:space-between">
        <div>
          <b>${escapeHtml(it.name)}</b><div class="note">${escapeHtml(it.id)} • ${it.qtd}x • ${money(it.price)}</div>
        </div>
        <div class="row">
          <span class="badge">${money(it.subtotal)}</span>
          <button class="btn" data-act="rm" data-i="${idx}">Remover</button>
        </div>
      </div>
    `).join("");

    cartEl.querySelectorAll("button[data-act='rm']").forEach(b=>{
      b.addEventListener("click", ()=>{
        CART.splice(Number(b.dataset.i), 1);
        renderCart();
      });
    });
  };

  document.getElementById("s_add").addEventListener("click", ()=>{
    const id = sel.value;
    const p = products.find(x=>x.id===id);
    if(!p){ alert("Cadastre produtos primeiro."); return; }
    const q = Math.max(1, Number(qtd.value||1));
    CART.push({ id: p.id, name: p.name, price: Number(p.price||0), qtd: q, subtotal: q*Number(p.price||0) });
    renderCart();
  });

  document.getElementById("s_clear").addEventListener("click", ()=>{ CART = []; renderCart(); });

  document.getElementById("s_finish").addEventListener("click", ()=>{
    if(CART.length===0){ alert("Carrinho vazio."); return; }
    // reduce stock
    const prod = load(DEMO_PRODUCTS, []);
    CART.forEach(it=>{
      const p = prod.find(x=>x.id===it.id);
      if(p) p.stock = Math.max(0, Number(p.stock||0) - it.qtd);
    });
    const sales = load(DEMO_SALES, []);
    const id = "V" + Date.now().toString().slice(-6);
    const total = CART.reduce((acc,it)=>acc+it.subtotal,0);
    sales.push({ id, date: todayKey(), total, items: CART });
    saveProducts(prod, sales);

    CART = [];
    alert("Venda registrada!");
    if (enabledModules(CFG).registro_vendas) location.hash = "#registro_vendas";
    renderCurrent();
  });

  renderCart();
}

function wireRegistro(){
  const sales = load(DEMO_SALES, []);
  document.querySelectorAll("button[data-act='detail']").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const id = btn.dataset.id;
      const s = sales.find(x=>x.id===id);
      if(!s) return;
      const lines = (s.items||[]).map(it=>`${it.qtd}x ${it.name} (${money(it.subtotal)})`).join("\n");
      alert(`Venda ${s.id}\nData: ${s.date}\nTotal: ${money(s.total)}\n\nItens:\n${lines}`);
    });
  });
}

let CFG = null;

function renderCurrent(){
  if(!CFG){
    mount(`
      <div class="welcome">
        <div>
          <div class="eyebrow">Área de teste</div>
          <h1 class="h1">Prepare sua <em>Loja Inteligente.</em></h1>
          <p class="p">${temporary
            ? "O navegador não conseguiu acessar a loja salva. Abra o configurador, escolha as cores e os módulos e use “Testar loja grátis” para experimentar a loja na mesma página."
            : "Abra o configurador neste navegador para escolher as cores e os módulos. Depois, volte aqui para testar sua loja com dados de exemplo."}</p>
          <a class="cta" href="/configurator/#configArea">Abrir configurador →</a>
        </div>
        <img src="/assets/img/products/loja-inteligente/small.webp" srcset="/assets/img/products/loja-inteligente/small.webp 720w, /assets/img/products/loja-inteligente/cover.webp 1440w" sizes="(max-width: 730px) 320px, (max-width: 1440px) 41vw, 620px" width="720" height="480" alt="">
      </div>
    `);
    return;
  }

  const mods = enabledModules(CFG);
  // badge modules
  const enabled = Object.keys(mods).filter(k=>mods[k]).map(k=>MODULE_LABELS[k]||k);
  document.getElementById("modulesBadge").textContent = `Módulos: ${enabled.join(", ") || "—"}`;

  const available = ["dashboard", "produtos", "vendas", "registro_vendas"].filter(id => mods[id]);
  if (!available.length) {
    setActiveNav("Área de teste");
    mount(`<h1 class="h1">Escolha o que testar</h1>
      <p class="p">Ative Dashboard, Produtos, Vendas ou Registro de vendas no configurador para experimentar a loja.</p>
      <a class="cta" href="/configurator/#configArea">Abrir configurador →</a>`);
    return;
  }
  const r = available.includes(route()) ? route() : available[0];
  setActiveNav(r);

  if(r==="dashboard") mount(viewDashboard(CFG));
  else if(r==="produtos") mount(viewProdutos());
  else if(r==="vendas") mount(viewVendas());
  else if(r==="registro_vendas") mount(viewRegistro());
  else mount(viewDashboard(CFG));

  // wire
  if(r==="produtos") wireProdutos();
  if(r==="vendas") wireVendas();
  if(r==="registro_vendas") wireRegistro();
}

function init(){
  CFG = preview?.config || load(CONFIG_KEY, null);
  document.body.classList.toggle("unconfigured", !CFG);
  if (preview) {
    if (preview.data) useMemory();
    document.querySelectorAll('.aside-links a').forEach(link => {
      link.target = "_blank";
      link.rel = "noopener";
    });
    document.addEventListener("click", event => {
      if (!event.target.closest('a[href^="/configurator/"]')) return;
      event.preventDefault();
      window.frameElement.closest("dialog").close();
    });
  }

  // tenant select
  const sel = document.getElementById("tenantSelect");
  if(CFG?.tenants?.length){
    CFG.tenants.forEach(t=>{
      const o=document.createElement("option");
      o.value=t.id; o.textContent=t.name||t.id;
      sel.appendChild(o);
    });
  }

  let selected = preview?.unit;
  if (!preview) {
    try { selected = sessionStorage.getItem("cm_loja_unidade"); }
    catch { /* A primeira unidade continua disponível na lista. */ }
  }
  if (selected && CFG?.tenants?.some(t => t.id === selected)) sel.value = selected;

  const applyCurrentTenant = ()=>{
    if(!CFG) return;
    const t = pickTenant(CFG, sel.value);
    // apply theme from tenant
    applyTheme(t?.theme || CFG.theme);
    // brand
    document.getElementById("company").textContent = t?.name || CFG.app?.company_name || "Loja";
    document.getElementById("logo").src = t?.logo || "/assets/img/products/loja-inteligente/small.webp";
    // nav
    renderNav(enabledModules(CFG));
  };

  sel.addEventListener("change", ()=>{
    if (!preview) {
      try { sessionStorage.setItem("cm_loja_unidade", sel.value); }
      catch { /* A escolha permanece no seletor desta página. */ }
    }
    applyCurrentTenant();
    renderCurrent();
  });

  document.getElementById("seed").addEventListener("click", ()=>{
    productsSeed();
    alert("Dados de exemplo gerados!");
    renderCurrent();
  });

  document.getElementById("resetDemo").addEventListener("click", ()=>{
    CART = [];
    memory.set(DEMO_PRODUCTS, "[]");
    memory.set(DEMO_SALES, "[]");
    let cleared = true;
    if (!preview?.data) {
      try {
        localStorage.removeItem(DEMO_PRODUCTS);
        localStorage.removeItem(DEMO_SALES);
      } catch {
        cleared = false;
        useMemory();
      }
    }
    alert(cleared ? "Dados do teste apagados." : "Teste limpo nesta página. O navegador não permitiu apagar os dados salvos.");
    renderCurrent();
  });

  window.addEventListener("hashchange", ()=>{
    renderCurrent();
    window.scrollTo({top: 0, behavior: "instant"});
  });

  applyCurrentTenant();
  renderCurrent();
}

init();
