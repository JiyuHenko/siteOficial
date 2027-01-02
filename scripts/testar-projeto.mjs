// Teste opcional com Playwright. O navegador lê só os arquivos do checkout.
// A rota não permite envios, nem carrega scripts de terceiros.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const origin = 'https://projeto.test';
const root = new URL('../', import.meta.url);
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});

async function test(width, manual) {
  const errors = [];
  const mobile = width < 700;
  const page = await browser.newPage({
    viewport:{width, height:820}, isMobile:mobile, hasTouch:mobile,
    reducedMotion:'reduce', serviceWorkers:'block',
  });
  page.setDefaultTimeout(6000);
  page.on('pageerror', error => errors.push(error.message));
  await page.context().route('**/*', route => {
    const request = route.request();
    const {origin:host, pathname} = new URL(request.url());
    if (request.method() !== 'GET' || /wa\.me|whatsapp\.com|TesteLocal/.test(request.url())) {
      errors.push('Requisição inesperada');
      return route.abort();
    }
    if (host !== origin || (manual && pathname.endsWith('/jade-intencao.js'))) return route.abort();
    const html = ['/contato', '/monte-seu-projeto', '/labs', '/labs-agenda', '/diagnostico', '/tecnologia-para-comercio',
      '/products/jade', '/products/loja-inteligente', '/portfolio/joias-leopoldina', '/portfolio/fernanda-lemos'].includes(pathname);
    if (!html && !/^\/assets\/[\w./-]+$/.test(pathname)) return route.abort();
    const file = pathname.slice(1) + (html ? '.html' : '');
    return route.fulfill({path:fileURLToPath(new URL(file, root))});
  });
  const find = selector => page.locator(selector);
  const click = selector => mobile ? find(selector).tap() : find(selector).click();
  const activate = selector => mobile ? find(selector).tap() : find(selector).press('Enter');
  async function sample(id) {
    const group = '#jp-samples details:has(' + id + ')';
    if (!await find(id).isVisible()) await click(group + ' summary');
    await click(id);
  }
  const stage = (id, container = '#integration-goals') => find(container + ' [data-goal-phase][data-id=' + id + ']');
  const load = hash => page.goto(origin + '/monte-seu-projeto#' + hash);
  if (manual) {
    await load('ia');
    assert.equal(await find('.jp-open:visible').count(), 0);
    await click('#choose-order');
    await click('[data-connect=crm]');
    await click('#integration-goals [value=history]');
    await click('#integration-goals [value=log]');
    await click('#integration-goals summary');
    await stage('history').selectOption('first');
    await stage('log').selectOption('later');
  } else {
    await load('jade');
    await sample('#jp-goal-stages');
    await click('#jp-suggest');
    assert.equal(await stage('history', '#jp-options').inputValue(), 'first');
    assert.equal(await stage('log', '#jp-options').inputValue(), 'later');
    await click('#jp-next');
    await click('#jp-options button:first-child');
    await click('#jp-edit-goals');
    await stage('history', '#jp-options').selectOption('later');
    await click('#jp-revise');
    await click('#jp-apply');

    // Preservar uma tarefa e recuperar uma etapa são decisões independentes.
    const task = id => '#jp-tasks [data-task=' + id + ']';
    const change = id => find(task(id)).getAttribute('data-change');
    async function compareTasks() {
      await click('#jp-next');
      await click('#jp-options button:first-child');
      if (!await find('#jp-tasks').evaluate(el => el.open)) await activate('#jp-tasks > summary');
    }
    await click('.jp-line .jp-open');
    await sample('#jp-integrate');
    await click('#jp-suggest');
    await click('#jp-options [data-goal=crm][value=history]');
    await stage('log', '#jp-options').selectOption('first');
    await compareTasks();
    assert.equal(await change('history'), 'remove');
    assert.equal(await change('log'), 'move');
    await activate(task('history') + ' button');
    assert.equal(await change('history'), 'keep');
    assert.equal(await change('log'), 'move');
    await activate(task('log') + ' button');
    assert.equal(await change('log'), 'keep');
    await click('#jp-apply');
    await click('#choose-order');
    assert.equal(await stage('history').inputValue(), 'first');
    assert.equal(await stage('log').inputValue(), 'later');
    await click('#edit-features');

    // Uma tarefa sem etapa definida também entra na comparação. Desfazer
    // a nova integração deve restaurar o pedido anterior, inclusive o CRM.
    await click('.jp-line .jp-open');
    await sample('#jp-site-stages');
    await click('#jp-suggest');
    await stage('capture', '#jp-options').selectOption('');
    await compareTasks();
    assert.equal(await change('capture'), 'add');
    assert.equal(await change('history'), 'keep');
    await click('#jp-apply');
    await click('#jp-undo');
    await click('#choose-order');
    assert.equal(await stage('capture').count(), 0);
    assert.equal(await find('#existing-tools [data-tool=site]').count(), 0);
  }
  assert.equal(await stage('history').inputValue(), 'first');
  assert.equal(await stage('log').inputValue(), 'later');
  await click('#review-build');
  const message = find('#request-text');
  const initial = await message.inputValue();
  assert.match(initial, /Primeira entrega · IA no CRM — consultar o histórico\./);
  assert.match(initial, /Para depois · IA no CRM — registrar a conversa\./);
  assert.ok(initial.length <= 1600);
  await message.fill('TesteLocal');
  await click('#edit-order');
  await stage('log').selectOption('first');
  await click('#review-build');
  assert.equal(await message.inputValue(), 'TesteLocal');
  assert.equal(await find('#draft-conflict').isVisible(), true);
  assert.equal(await find('#copy-request').isDisabled(), true);
  await click('#regenerate');
  assert.match(await message.inputValue(), /Primeira entrega · IA no CRM — consultar o histórico e registrar a conversa\./);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  const storage = await page.evaluate(() => JSON.stringify([location.href, localStorage, sessionStorage, window.dataLayer]));
  assert.doesNotMatch(storage, /TesteLocal|Já uso um CRM/);

  // O guia oferece a prévia junto com o Labs. Na revisão, o pedido fica na aba atual.
  const guide = 'dialog.cm-jade[open] .jg-actions';
  const simulations = [
    ['pedidos', 'aviso-estoque', '/labs#pedido', '.pv-stock'],
    ['agenda', 'agenda-compartilhada', '/labs-agenda#agenda', '.pv-calendar'],
  ];
  async function openGuide(section, topic) {
    if (mobile) await click('.studio-menu');
    await activate('#studio-nav [data-abrir-jade]');
    await activate(guide + ' [data-step=' + section + ']');
    if (topic) await activate(guide + ' [data-step=' + topic + ']');
  }
  const guideClicks = () => page.evaluate(() => window.dataLayer
    .filter(item => item.event === 'cm_jornada_clique' && item.cm_origem === 'guia')
    .map(item => item.cm_destino));
  async function checkDraft(topic, demo, url, panel, destination) {
    const original = page.url();
    await message.fill('TesteLocal');
    await openGuide('organizar', topic);
    assert.equal(await find(demo).getAttribute('target'), '_blank');
    assert.match(await find(demo).getAttribute('rel'), /\bnoopener\b/);
    const [preview] = await Promise.all([page.waitForEvent('popup'), activate(demo)]);
    await preview.locator(panel).waitFor({timeout:6000});
    assert.equal(preview.url(), origin + url);
    assert.ok(await preview.evaluate(() => window.opener === null && !document.body.textContent.includes('TesteLocal')));
    await preview.close();
    await page.bringToFront();
    await activate(guide + ' a[href="/monte-seu-projeto#montar"]');
    await find('#montar:focus').waitFor();
    assert.deepEqual(await guideClicks(), [destination]);
    assert.equal(page.url(), original);
    assert.equal(await find('dialog.cm-jade[open]').count(), 0);
    assert.ok(await message.isVisible());
    assert.equal(await message.inputValue(), 'TesteLocal');
  }
  const installmentsUrl = '/labs#parcelas';
  const installmentsDemo = guide + ' .jg-example[data-jornada-link=labs][href="' + installmentsUrl + '"]';
  const splitDraft = '#order[data-phase=draft] #payment [value=split]:checked';
  await checkDraft('contas', installmentsDemo, installmentsUrl, splitDraft, 'labs');
  await page.goto(origin + '/tecnologia-para-comercio');
  await openGuide('organizar', 'contas');
  const saleAction = async (next, cash, due) => {
    await activate('.jg-choices [data-sale=' + next + ']');
    assert.equal(await find('.jg-sale').getAttribute('data-phase'), next);
    const values = await find('#jg-balance dd').allTextContents();
    assert.deepEqual(values.map(text => Number(text.replace(/\D/g, ''))), [cash, due]);
    assert.ok(await find(next === 'start' ? 'dialog.cm-jade h2:focus' : '.jg-result:focus').isVisible());
  };
  await saleAction('partial', 80, 80);
  await saleAction('late', 80, 80);
  await activate('.jg-bottom [data-step=orcamento]');
  assert.ok(await find(guide + ' a[href="/monte-seu-projeto#labs-parcelas"]').isVisible());
  await activate('.jg-back');
  await saleAction('returned', 0, 0);
  assert.match(await find('.jg-parts').innerText(), /Cancelada/);
  await saleAction('start', 0, 160);
  await saleAction('partial', 80, 80);
  await saleAction('late', 80, 80);
  await saleAction('paidLate', 160, 0);
  await saleAction('refunded', 0, 0);
  assert.equal(await find('.jg-parts span:has-text("Estornada")').count(), 2);
  assert.deepEqual(await guideClicks(), []);
  await activate(installmentsDemo);
  await find(splitDraft).waitFor();
  assert.equal(page.url(), origin + installmentsUrl);
  await find('#business').selectOption('saude');
  assert.ok(await find(splitDraft).isVisible());
  await click('#payment label:has([value=full])');
  await click('#reset-order');
  assert.ok(await find(splitDraft).isVisible());
  await page.goto(origin + '/contato#parcelas');
  const contact = find('#mensagem');
  assert.match(await contact.inputValue(), /vendas parceladas/);
  assert.doesNotMatch(await contact.inputValue(), /R\$|Luísa/);
  await contact.fill('TesteLocal');
  await openGuide('organizar', 'contas');
  await activate('.jg-bottom [data-step=orcamento]');
  for (const href of ['/monte-seu-projeto#labs-parcelas', '/contato#parcelas']) {
    const link = find(guide + ' a[href="' + href + '"]');
    assert.equal(await link.getAttribute('target'), '_blank');
    assert.match(await link.innerText(), /nova aba/i);
  }
  await activate('.jg-close');
  await click('.reach-compose label:has([data-product=jade])');
  assert.equal(await contact.inputValue(), 'TesteLocal');
  for (const [topic, hash, lab, panel] of simulations) {
    const url = '/monte-seu-projeto#' + hash;
    const demo = guide + ' a[data-jornada-link=configurador][href="' + url + '"]';
    await page.goto(origin + '/tecnologia-para-comercio');
    await openGuide('atender', topic);
    assert.ok(await find(guide + ' a[data-jornada-link=labs][href="' + lab + '"]').isVisible());
    await activate(demo);
    await find(panel).waitFor();
    assert.equal(page.url(), origin + url);
    await click('#choose-order');
    await click('#review-build');
    await checkDraft(topic, demo, url, panel, 'configurador');
  }
  // O diagnóstico só orienta o guia por adesão. Fechar contas não implica vender peças.
  await page.goto(origin + '/tecnologia-para-comercio');
  for (const [sector, task, goal, url] of [
    ['comercio', 'pedidos', 'aberto', '/monte-seu-projeto#aviso-estoque'],
    ['comercio', 'contas', 'vendas', installmentsUrl],
    ['servicos', 'contas', 'aberto', installmentsUrl],
    ['comercio', 'contas', 'atrair', null],
    ['servicos', 'pedidos', 'vendas', null],
    ['comercio', 'pedidos', 'atrair', null],
    ['saude', 'agenda', 'aberto', '/monte-seu-projeto#agenda-compartilhada'],
  ]) {
    await page.evaluate(([s, t, g]) => window.CMJornada.salvar([[s], ['whats'], [t], ['nenhuma'], [g]]), [sector, task, goal]);
    await openGuide('perfil');
    const card = find(guide + ' .jg-example');
    if (url) assert.equal(await card.getAttribute('href'), url);
    else assert.equal(await card.count(), 0);
    await activate('.jg-close');
  }
  await page.evaluate(() => window.CMJornada.esquecer());
  await openGuide('organizar');
  await activate('.jg-back');
  assert.equal(await find(guide + ' [data-step=perfil]').count(), 0);
  await activate('.jg-close');

  async function installments() {
    const cents = async selector => parseInt((await find(selector).innerText()).replace(/\D/g, ''), 10);
    const receipt = async (phase, stock, cash, due) => {
      assert.equal(await find('#order').getAttribute('data-phase'), phase);
      assert.equal(await find('#physical').innerText(), String(stock));
      assert.equal(await cents('#cash'), cash);
      if (due) assert.equal(await find('#receivable').isVisible(), true);
      assert.equal(await cents('#receivable'), due);
    };
    await find('#business').selectOption('saude');
    for (const refund of [true, false]) {
      assert.equal(await find('#payment [value=full]').isChecked(), true);
      await click('#less');
      await click('#payment label:has([value=split])');
      assert.equal(await cents('#order-total'), 4500);
      await click('#proceed');
      assert.equal(await find('#held').innerText(), '1');
      assert.equal(await cents('#cash'), 24000);
      await click('#proceed');
      await receipt('partial', 3, 26250, 2250);
      await click('#alternative');
      await receipt('late', 3, 26250, 2250);
      assert.match(await find('#payments').innerText(), /em atraso/i);
      if (refund) {
        await click('#refund-partial');
        await receipt('refunded', 4, 24000, 0);
        assert.equal(await cents('#outflow dd'), 2250);
        assert.match(await find('#payments').innerText(), /cancelada/i);
        await click('#alternative');
      } else {
        await click('#proceed');
        await receipt('paid', 3, 28500, 0);
      }
    }
  }
  async function comparePayments(panel) {
    const check = async (stage, cash, due) => {
      const method = due === undefined ? 'full' : 'split';
      assert.equal(await panel.getAttribute('data-stage'), stage);
      assert.equal(await panel.locator('[data-payment][aria-pressed=true]').getAttribute('data-payment'), method);
      const available = ['ask', 'approved', 'returned'].includes(stage) ? '18' : '17';
      const values = [available, 'R$ ' + cash];
      if (method === 'split') values.push('R$ ' + due);
      assert.deepEqual(await panel.locator('dl dd').allTextContents(), values);
    };
    const change = async method => {
      const selector = '.pv-linked [data-payment=' + method + ']';
      await activate(selector);
      assert.ok(await find(selector + ':focus').isVisible());
      assert.ok((await find('#preview-screen [role=status]').textContent()).trim());
    };
    const advance = () => activate('.pv-linked [data-pv=advance]');
    async function refund(selector, amount, cancel = false) {
      const sale = find(selector);
      const stage = await sale.getAttribute('data-stage');
      const balances = sale.locator('dl dd');
      const before = await balances.allTextContents();
      const receipt = sale.locator('.pv-refund');
      const value = new RegExp('R\\$\\s*' + amount + '\\b');
      await activate(selector + ' [data-pv=return]');
      assert.equal(await sale.getAttribute('data-stage'), 'review');
      assert.deepEqual(await balances.allTextContents(), before);
      assert.match(await receipt.innerText(), value);
      await activate(selector + (cancel ? ' [data-pv=back]' : ' [data-pv=confirm]'));
      if (cancel) {
        assert.equal(await sale.getAttribute('data-stage'), stage);
        assert.deepEqual(await balances.allTextContents(), before);
        return;
      }
      assert.equal(await sale.getAttribute('data-stage'), 'returned');
      assert.match(await receipt.innerText(), value);
      if (amount === 45) assert.match(await receipt.innerText(), /cancel/i);
      assert.equal(await sale.locator('[data-pv=return], [data-pv=confirm], [data-pv=advance]').count(), 0);
      assert.ok((await find('#preview-screen [role=status]').textContent()).trim());
    }
    await check('ask', 250, 0);
    await advance();
    await check('approved', 250, 0);
    await advance();
    await check('reserved', 250, 0);
    assert.equal(await panel.locator('[data-pv=return]').count(), 0);
    // A reserva é compartilhada. Cada forma de pagamento conserva seu próprio saldo.
    await change('full');
    await check('reserved', 250);
    await advance();
    await check('paid', 340);
    await change('split');
    await check('reserved', 250, 0);
    await advance();
    await check('partial', 295, 45);
    await refund('.pv-linked', 45, true);
    await activate('.pv-linked [data-pv=late]');
    await check('late', 295, 45);
    assert.match(await panel.innerText(), /atras/i);
    // O balcão tem uma demonstração própria. A venda não substitui a conversa.
    await click('#preview-single');
    const counter = find('.pv-shop');
    assert.equal(await counter.getAttribute('data-stage'), 'ask');
    await activate('.pv-shop [data-pv=advance]');
    assert.deepEqual(await counter.locator('dd').allTextContents(), ['Pagamento parcial','17 un.','R$ 295','R$ 45']);
    await refund('.pv-shop', 45);
    assert.deepEqual(await counter.locator('dd').allTextContents(), ['Devolvido','18 un.','R$ 250','R$ 0']);
    await activate('.pv-shop [data-payment=full]');
    assert.deepEqual(await counter.locator('dd').allTextContents(), ['Reservado','17 un.','R$ 250']);
    assert.equal(await find('#payment-hint').isVisible(), false);
    await click('#preview-together');
    assert.equal(await find('#payment-hint').isVisible(), true);
    await check('late', 295, 45);
    // Devolver em um cenário não altera o caixa nem o estoque do outro.
    await refund('.pv-linked', 45);
    await check('returned', 250, 0);
    await change('full');
    await check('paid', 340);
    await refund('.pv-linked', 90);
    await check('returned', 250);
    await activate('.pv-linked [data-pv=undo]');
    await check('paid', 340);
    await change('split');
    await check('returned', 250, 0);
    await activate('.pv-linked [data-pv=undo]');
    await check('late', 295, 45);
    await advance();
    await check('paid', 340, 0);
    assert.ok(await panel.locator('[data-pv=return]:focus').isVisible());
    assert.ok(await panel.locator('[data-pv=reset]').isVisible());
    assert.equal(await panel.locator('[data-pv=advance]').count(), 0);
    await refund('.pv-linked', 90);
    await check('returned', 250, 0);
    assert.doesNotMatch(await page.evaluate(() => JSON.stringify([location.href, localStorage, sessionStorage, window.dataLayer])),
      /R\$|bolsa|#281|estorn|devolu|\b(split|full|partial|late|paid|returned|refund)\b/i);
    // Nem a venda nem a devolução incluem sugestões no orçamento sem permissão.
    await click('#choose-order');
    assert.equal(await find('#project-need').inputValue(), '');
    await click('#review-build');
    assert.doesNotMatch(await message.inputValue(), /parcelas|estorn|devolu|R\$|bolsa|#281/i);
    await click('#edit-order');
    await click('#edit-features');
    await check('returned', 250, 0);
    await activate('.pv-linked [data-pv=undo]');
    await check('paid', 340, 0);
    const cash = '#features label:has([value=caixa])';
    await click(cash);
    assert.deepEqual(await panel.locator('dd').allTextContents(), ['17']);
    assert.equal(await panel.locator('[data-payment]').count(), 0);
    await click(cash);
    await check('reserved', 250, 0);
    await activate('.pv-linked [data-pv=reset]');
    await check('ask', 250, 0);
  }
  for (const lab of ['pedido', 'parcelas', 'agenda']) {
    const order = lab !== 'agenda';
    await page.goto(origin + (order ? '/labs#pedido' : '/labs-agenda#agenda'));
    assert.equal(await find('#build-from-lab').isVisible(), false);
    if (lab === 'parcelas') {
      await installments();
    } else {
      await click('#proceed');
      await click('#proceed');
      if (!order) {
        await click('#alternative');
        await click('#proceed');
        await click('#proceed');
      }
    }
    await click('#proceed');
    const stored = await page.evaluate(() => JSON.stringify([location.href, localStorage, sessionStorage, window.dataLayer]));
    assert.doesNotMatch(stored, /R\$|Garrafa|Luísa|22,50|262,50|285,00/i);
    assert.equal(await find('#discuss').getAttribute('href'), '/contato#' + lab);
    await click('#build-from-lab');
    await find('#lab-start').waitFor();
    const panel = find('.pv-linked');
    if (lab === 'pedido') {
      const next = '.pv-linked [data-pv=advance]';
      assert.equal(await panel.getAttribute('data-stage'), 'ask');
      assert.ok(await panel.locator('[data-payment=full][aria-pressed=true]').isVisible());
      await click(next);
      await click('#kind label:has([value=ia])');
      assert.equal(await panel.getAttribute('data-stage'), 'approved');
      assert.deepEqual(await panel.locator('dd').allTextContents(), ['18','R$ 250']);
      await click(next);
      assert.deepEqual(await panel.locator('dd').allTextContents(), ['17','R$ 250']);
      await click(next);
      assert.deepEqual(await panel.locator('dd').allTextContents(), ['17','R$ 340']);
      await click('.pv-linked [data-pv=reset]');
      assert.equal(await panel.getAttribute('data-stage'), 'ask');
      await click('#preview-single');
      assert.equal(await find('.pv-jade').isVisible(), true);
      await click('#preview-together');
      await click('#features label:has([value=aprovacao])');
      assert.equal(await find('#preview-together').isVisible(), false);
      assert.equal(await find('#preview-stock').isVisible(), true);
      assert.equal(await find('.pv-jade').isVisible(), true);
      await click('#features label:has([value=aprovacao])');
      await click('#kind label:has([value=sistema])');
      await click('#features label:has([value=caixa])');
      await click(next);
      await click(next);
      assert.deepEqual(await panel.locator('dd').allTextContents(), ['17']);
      assert.equal(await find(next).count(), 0);
      assert.equal(await panel.locator('[data-payment]').count(), 0);
      await click('#features label:has([value=caixa])');
    } else if (lab === 'parcelas') {
      await comparePayments(panel);
      await click('#features label:has([value=caixa])');
      await click('#choose-order');
      assert.equal(await find('#lab-need').isVisible(), false);
      await click('#edit-features');
      await click('#features label:has([value=caixa])');
    } else {
      assert.equal(await find('#preview-modes').isVisible(), false);
    }
    assert.equal(page.url(), origin + '/monte-seu-projeto#labs-' + lab);
    await click('#choose-order');
    const ids = await find('#priorities input').evaluateAll(inputs => inputs.map(i => i.value).sort());
    assert.deepEqual(ids, order
      ? ['aprovacao','caixa','estoque','humano','pedidos','respostas']
      : ['agenda','aprovacao','humano']);
    const need = find('#project-need');
    assert.equal(await need.inputValue(), '');
    const example = await find('#lab-need').innerText();
    if (lab === 'parcelas') {
      assert.match(example, /parcelas em atraso/i);
      await click('#review-build');
      assert.doesNotMatch(await message.inputValue(), /parcelas|estornar/i);
      await click('#edit-order');
    } else {
      assert.match(example, order ? /reservar os itens/i : /lista de espera/i);
    }
    await click('#lab-need');
    assert.equal(await need.inputValue(), example);
    assert.equal(await find('#lab-need').isVisible(), false);
    await click('#review-build');
    const request = await message.inputValue();
    assert.equal(request.split(example).length, 2);
    assert.doesNotMatch(request, /R\$|camiseta|garrafa|bolsa|#281|Caio|Luísa|22,50|262,50|285,00|\d{1,2}:\d{2}|TesteLocal/i);
    await page.reload();
    await click('#lab-clear');
    assert.equal(page.url(), origin + '/monte-seu-projeto#montar');
    await click('#choose-order');
    assert.equal(await find('#lab-need').isVisible(), false);
    assert.equal(await need.inputValue(), '');
  }
  // O atalho da loja começa com o pedido aceito e sem nenhuma tarefa de CRM.
  await page.goto(origin + '/products/loja-inteligente');
  const pickupFaq = '.questions details:has(a[href="/monte-seu-projeto#retirada"])';
  await click(pickupFaq + ' summary');
  await click(pickupFaq + ' a');
  const pickupAction = key => activate('.pv-tools-demo [data-pv=' + key + ']');
  await pickupAction('reserve');
  await pickupAction('pay');
  await pickupAction('collect');
  assert.equal(await find('.pv-tools-demo').getAttribute('data-stage'), 'collected');
  assert.equal(await find('.pv-writes').count(), 0);
  await pickupAction('restart');
  assert.equal(await find('[data-stock=available]').innerText(), '18');
  assert.equal(await find('[data-stock=cash]').innerText(), 'R$ 250');
  await click('#choose-order');
  const pickupNeed = await find('#lab-need').innerText();
  assert.match(pickupNeed, /reserva.*pagamento.*retirada/);
  assert.equal(await find('#project-need').inputValue(), '');
  await click('#lab-need');
  await click('#review-build');
  assert.equal((await message.inputValue()).split(pickupNeed).length, 2);
  assert.doesNotMatch(await message.inputValue(), /Lia |15h|bolsas|R\$|#042/);

  await page.goto(origin + '/tecnologia-para-comercio');
  const returnFaq = '.sv-options details:has(a[href="/monte-seu-projeto#devolucao"])';
  await click('[aria-controls=devolucao]');
  assert.match(await find('#devolucao').innerText(), /Valor estornado/);
  await click(returnFaq + ' summary');
  await click(returnFaq + ' a');
  const shop = find('.pv-shop');
  await shop.waitFor();
  assert.equal(await shop.getAttribute('data-stage'), 'partial');
  assert.match(await shop.locator('.pv-product').innerText(), /Bolsa lilás[\s\S]+R\$ 90/);
  const shopAction = key => activate('.pv-shop [data-pv=' + key + ']');
  await shopAction('return');
  await activate('.pv-shop [data-dest=held]');
  await shopAction('confirm');
  assert.deepEqual(await shop.locator('dd').allTextContents(), ['Devolvido','17 un.','R$ 250','R$ 0']);
  assert.match(await shop.locator('dl').innerText(), /Bolsas à venda/);
  await shopAction('release');
  assert.deepEqual(await shop.locator('dd').allTextContents(), ['Devolvido','18 un.','R$ 250','R$ 0']);
  assert.equal(await shop.locator('[data-pv=release]').count(), 0);
  await shopAction('undo');
  await click('#features label:has([value=estoque])');
  await shopAction('return');
  assert.equal(await shop.locator('[data-dest]').count(), 0);
  await shopAction('confirm');
  await click('#choose-order');
  const returns = await find('#lab-need').innerText();
  assert.match(returns, /estornar.*parcelas/i);
  assert.doesNotMatch(returns, /estoque/i);
  await click('#lab-need');
  await click('#review-build');
  assert.equal((await message.inputValue()).split(returns).length, 2);
  assert.doesNotMatch(await message.inputValue(), /R\$|bolsa|#281/i);
  if (!manual) {
    await page.goto('about:blank');
    await load('jade');
    const draft = 'Quero um site para TesteLocal';
    await find('#jp-text').fill(draft);
    await sample('#jp-refund');
    await sample('#jp-installments');
    await click('#jp-restore');
    assert.equal(await find('#jp-text').inputValue(), draft);
    await sample('#jp-refund');
    await click('#jp-suggest');
    await click('#jp-apply');
    await activate('#jp-preview');
    assert.equal(await shop.getAttribute('data-stage'), 'partial');
    assert.ok(await shop.locator('[data-payment=split]:focus').isVisible());
    await click('.jp-line .jp-open');
    assert.equal(await find('#jp-text').inputValue(), draft);
    await click('#jp-close');
    assert.doesNotMatch(await page.evaluate(() => JSON.stringify([location.href, localStorage, sessionStorage, window.dataLayer])), /TesteLocal/);

    // A comparação acompanha as escolhas sem alterar o projeto antes de aplicar.
    const diff = find('#jp-diff');
    const changes = async key => (await find('#jp-diff-list [data-change=' + key + ']').allTextContents()).join(' ');
    const toggle = id => click('#jp-options label:has([value=' + id + '])');
    const chosen = () => find('#features input:checked').evaluateAll(inputs => inputs.map(i => i.value).sort());
    async function compare(hash, example) {
      await page.goto('about:blank');
      await load(hash);
      await click('.jp-line .jp-open');
      assert.equal(await diff.isVisible(), false);
      await sample(example);
      await click('#jp-suggest');
      if (!await diff.evaluate(el => el.open)) await activate('#jp-diff > summary');
      assert.ok(await find('#jp-diff-list').isVisible());
    }
    await compare('sistema', '#jp-refund');
    assert.match(await changes('remove'), /Relatórios/i);
    assert.doesNotMatch(await changes('remove'), /pedidos|estoque|caixa/i);
    await activate('#jp-diff [aria-label="Manter Relatórios"]');
    assert.ok(await find('#jp-diff summary:focus').isVisible());
    assert.ok(await find('#jp-options input[value=relatorios]').isChecked());
    assert.equal(await changes('remove'), '');
    assert.match(await changes('keep'), /Relatórios/i);
    for (const id of ['pedidos','estoque','caixa','relatorios']) await toggle(id);
    assert.equal(await diff.isVisible(), false);
    await click('#jp-revise');
    await find('#jp-text').fill('No sistema, estoque na primeira entrega, caixa só depois.');
    await click('#jp-suggest');
    await click('#jp-plan');
    assert.match(await changes('move'), /Caixa/i);
    await find('#jp-options select[data-id=caixa]').selectOption('first');
    assert.equal(await changes('move'), '');
    assert.match(await changes('keep'), /Caixa/i);

    await compare('labs-parcelas', '#jp-shop');
    assert.match(await changes('keep'), /Atendimento com IA/i);
    assert.match(await changes('add'), /Relatórios/i);
    assert.match(await changes('remove'), /Controle de pedidos/i);
    assert.deepEqual(await chosen(), ['caixa','estoque','pedidos']);
    await click('#jp-apply');
    assert.deepEqual(await chosen(), ['caixa','estoque','relatorios']);
    assert.ok(await find('#kind label:has([value=ia])').isVisible());
    await click('#jp-undo');
    assert.deepEqual(await chosen(), ['caixa','estoque','pedidos']);
    assert.ok(await find('.pv-linked').isVisible());
  }
  // A simulação funciona mesmo sem o interpretador. Consultar a cotação
  // não registra a conversa nem altera o conteúdo do orçamento.
  await page.goto(origin + '/products/jade');
  // A caixa de entrada mantém os dois rascunhos separados. Um exemplo
  // só pode preencher um campo vazio e a resposta manual não vai para a voz.
  const inboxAnswer = find('#answer');
  await find('#inbox').selectOption({index:2});
  await inboxAnswer.fill('TesteLocal Jade');
  await activate('#take');
  assert.match(await find('#team-next').innerText(), /desconto/);
  assert.equal(await inboxAnswer.inputValue(), '');
  assert.ok(await find('#approve').isDisabled());
  await activate('#team-draft');
  assert.ok(await find('#answer:focus').isVisible());
  assert.match(await inboxAnswer.inputValue(), /três peças/);
  await inboxAnswer.fill('TesteLocal Equipe');
  assert.ok(await find('#team-draft').isHidden());
  await activate('#take');
  assert.equal(await inboxAnswer.inputValue(), 'TesteLocal Jade');
  await activate('#take');
  await find('#inbox').selectOption({index:1});
  assert.ok(await find('#team-note').isHidden());
  await find('#inbox').selectOption({index:2});
  assert.equal(await inboxAnswer.inputValue(), 'TesteLocal Equipe');
  assert.ok(await find('#ouvir-jade').isHidden());
  await activate('#approve');
  assert.ok(await find('#team-note').isHidden());
  assert.ok(!await inboxAnswer.isEditable());
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify([location.href, localStorage, sessionStorage, window.dataLayer])), /TesteLocal/);
  await activate('.workbench [data-reset]');
  assert.match(await inboxAnswer.inputValue(), /Luísa/);
  assert.equal(await find('#produto a[data-jornada-link=configurador]').getAttribute('href'), '/monte-seu-projeto#jade-crm');
  const jadeFaq = '.questions details:has(a[href="/monte-seu-projeto#jade-crm"])';
  await click(jadeFaq + ' summary');
  await click(jadeFaq + ' a');
  const integrationDemo = find('.pv-tools-demo');
  const advance = '.pv-tools-demo [data-pv=continue]';
  await activate(advance);
  assert.match(await integrationDemo.innerText(), /Cotação anterior · 8 bolsas/);
  assert.match(await integrationDemo.innerText(), /12 bolsas ficam em R\$ 1\.080/);
  assert.equal(await integrationDemo.locator('.pv-writes').count(), 0);
  const teamAction = key => activate('.pv-tools-demo [data-pv=' + key + ']');
  await teamAction('handoff');
  const teamBrief = find('.pv-handoff');
  assert.match(await teamBrief.innerText(), /12 bolsas lilás até sexta/);
  assert.match(await teamBrief.innerText(), /8 bolsas/);
  assert.match(await teamBrief.innerText(), /Estoque e prazo/);
  assert.match(await teamBrief.innerText(), /R\$ 1\.080/);
  assert.equal(await integrationDemo.locator('input,textarea,a').count(), 0);
  await activate('[data-route=pickup]');
  await teamAction('back');
  assert.ok(await find('[data-pv=handoff]:focus').isVisible());
  await teamAction('handoff');
  assert.equal(await find('[data-route=pickup]').getAttribute('aria-pressed'), 'true');
  await activate('[data-delivery=all]');
  assert.equal(await integrationDemo.getAttribute('data-stage'), 'start');
  await activate(advance);
  assert.match(await find(advance).innerText(), /Aprovar resposta/);
  await teamAction('handoff');
  assert.match(await find('.pv-human').innerText(), /CEP/);
  assert.equal(await integrationDemo.locator('.pv-finished').count(), 0);
  await teamAction('reply');
  assert.equal(await integrationDemo.locator('.pv-finished').count(), 2);
  assert.ok(await find('[data-pv=reply]').isHidden());
  assert.match(await find('.pv-writes').innerText(), /equipe pediu o CEP/);
  await activate('[data-delivery=first]');
  assert.equal(await integrationDemo.getAttribute('data-stage'), 'handoff');
  assert.match(await find('.pv-human').innerText(), /retirar/);
  await teamAction('reply');
  assert.equal(await integrationDemo.locator('.pv-writes').count(), 0);
  await teamAction('customer');
  assert.match(await integrationDemo.locator('.pv-message').innerText(), /15h/);
  await teamAction('check');
  assert.equal(await integrationDemo.locator('[data-offer]').count(), 0);
  await teamAction('offer');
  await teamAction('decision');
  assert.equal(await integrationDemo.getAttribute('data-stage'), 'won');
  assert.equal(await integrationDemo.locator('.pv-writes').count(), 0);
  await teamAction('store');
  await teamAction('reserve');
  await checkPickup('reserved', false);
  await activate('[data-delivery=all]');

  // O prazo recusado e a nova proposta pertencem à mesma cotação.
  async function checkQuote(expectedStage) {
    assert.equal(await integrationDemo.getAttribute('data-stage'), expectedStage);
    assert.equal(await integrationDemo.locator('.pv-finished').count(), 2);
    const records = await integrationDemo.locator('.pv-writes').innerText();
    assert.equal(records.match(/#042/g)?.length, 1);
    if (expectedStage === 'lost') assert.match(records, /Prazo recusado/);
    if (expectedStage === 'won') assert.match(records, /Venda ganha/);
  }
  // Disponíveis, separadas e saldo de caixa em cada etapa da mesma compra.
  async function checkPickup(step, crm = true) {
    const [available, held, cash, actions] = {
      store:     [18,  0, 'R$ 250',   ['reserve']],
      reserved:  [ 6, 12, 'R$ 250',   ['cancel', 'pay']],
      released:  [18,  0, 'R$ 250',   ['reserve']],
      paid:      [ 6, 12, 'R$ 1.330', ['collect']],
      collected: [ 6,  0, 'R$ 1.330', []],
    }[step];
    if (crm) await checkQuote(step);
    else {
      assert.equal(await integrationDemo.getAttribute('data-stage'), step);
      assert.equal(await integrationDemo.locator('.pv-writes').count(), 0);
    }
    const counter = integrationDemo.locator('.pv-fulfillment');
    for (const [id, value] of Object.entries({available, held, cash})) {
      const text = await counter.locator('[data-stock=' + id + ']').innerText();
      assert.equal(text.trim().replace(/\s+/g, ' '), String(value), step + ' · ' + id);
    }
    const buttons = integrationDemo.locator('[data-pv]:enabled:visible');
    const active = await buttons.evaluateAll(els => els.map(el => el.dataset.pv));
    assert.deepEqual(active.sort(), [...actions, 'restart'].sort(), step);
  }
  await checkQuote('replied');
  await teamAction('customer');
  await checkQuote('customer');
  const liaReply = await integrationDemo.locator('.pv-message').innerText();
  assert.match(liaReply, /CEP/);
  assert.match(liaReply, /sexta/i);
  assert.equal(await integrationDemo.locator('input,textarea,a,[data-pv=offer]').count(), 0);
  await teamAction('check');
  await checkQuote('checked');
  assert.equal(await find('[data-offer=pickup]').getAttribute('aria-pressed'), 'true');
  await activate('[data-offer=delivery]');
  await teamAction('offer');
  await checkQuote('offered');
  assert.match(await find('.pv-human').innerText(), /segunda/i);
  await teamAction('decision');
  await checkQuote('lost');
  assert.equal(await integrationDemo.locator('[data-pv=store]').count(), 0);
  await teamAction('retry');
  await checkQuote('checked');
  assert.equal(await find('[data-offer=pickup]').getAttribute('aria-pressed'), 'true');
  assert.ok(await find('[data-offer=delivery]').isDisabled());
  await teamAction('offer');
  assert.match(await find('.pv-human').innerText(), /sexta/i);
  await teamAction('decision');
  await checkQuote('won');
  await teamAction('store');
  await checkPickup('store');
  await teamAction('reserve');
  await checkPickup('reserved');
  await teamAction('cancel');
  await checkPickup('released');
  await activate('[data-delivery=first]');
  await checkPickup('reserved', false);
  await teamAction('restart');
  assert.equal(await integrationDemo.getAttribute('data-stage'), 'start');
  await activate('[data-delivery=all]');
  await checkPickup('released');
  await teamAction('reserve');
  await checkPickup('reserved');
  await teamAction('pay');
  await checkPickup('paid');
  await teamAction('collect');
  await checkPickup('collected');
  await teamAction('restart');
  assert.equal(await integrationDemo.getAttribute('data-stage'), 'start');
  assert.equal(await integrationDemo.locator('.pv-fulfillment').count(), 0);
  assert.doesNotMatch(await integrationDemo.innerText(), /#042/);
  await activate(advance);
  await activate(advance);
  assert.equal(await integrationDemo.getAttribute('data-stage'), 'done');
  assert.equal(await integrationDemo.locator('[data-pv=store]').count(), 0);
  assert.equal(await integrationDemo.locator('.pv-finished').count(), 2);
  assert.doesNotMatch(await find('.pv-writes').innerText(), /retirada|CEP/);
  await teamAction('restart');
  await activate(advance);
  await teamAction('handoff');
  await activate('[data-route=pickup]');
  await teamAction('reply');
  assert.match(await find('.pv-writes').innerText(), /equipe sugeriu a retirada/);
  assert.doesNotMatch(await find('.pv-writes').innerText(), /CEP/);
  await checkQuote('replied');
  await teamAction('customer');
  await teamAction('check');
  await teamAction('offer');
  await teamAction('decision');
  await checkQuote('won');
  for (const key of ['store', 'reserve', 'pay', 'collect']) await teamAction(key);
  await checkPickup('collected');

  // A revisão da loja não altera o pedido até a confirmação, mesmo sem o interpretador.
  const storeFeature = id => '#store-options input[value=' + id + ']';
  const activeKinds = () => find('#kind input:enabled').evaluateAll(inputs => inputs.map(el => el.value).sort());
  const initialKinds = await activeKinds();
  await activate('#review-store');
  assert.ok(await find('#store-dialog').isVisible());
  for (const id of ['pedidos','estoque','caixa']) await click(storeFeature(id));
  assert.ok(await find('#store-apply').isDisabled());
  await activate('#store-cancel');
  assert.ok(await find('#store-dialog').isHidden());
  assert.deepEqual(await activeKinds(), initialKinds);
  await checkPickup('collected');

  await activate('#review-store');
  await click(storeFeature('estoque'));
  await find('#store-options select[data-id=caixa]').selectOption('later');
  const storeSummary = await find('#store-summary').innerText();
  assert.match(storeSummary, /pedidos/i);
  assert.match(storeSummary, /caixa/i);
  assert.doesNotMatch(storeSummary, /estoque/i);
  await activate('#store-apply');
  assert.deepEqual(await activeKinds(), ['ia','sistema']);
  await checkPickup('collected');
  await activate('#review-store');
  for (const id of ['pedidos','caixa']) {
    assert.ok(await find(storeFeature(id)).isChecked());
    assert.ok(await find(storeFeature(id)).isDisabled());
  }
  assert.ok(await find(storeFeature('estoque')).isEnabled());
  await activate('#store-cancel');
  await click('#choose-order');
  assert.ok(await find('#priorities input[value=pedidos]').isChecked());
  assert.ok(!await find('#priorities input[value=caixa]').isChecked());
  assert.equal(await find('#priorities input[value=estoque]').count(), 0);
  assert.equal(await find('#connection-text').inputValue(), '');
  await click('#review-build');
  assert.match(await message.inputValue(), /Controle de pedidos[\s\S]+Para depois[\s\S]+Caixa/);
  assert.doesNotMatch(await message.inputValue(), /estoque|retirada|pagamento|CRM|Lia |R\$|bolsa|#042/i);
  await click('#edit-order');
  await click('#edit-features');
  await activate('#store-undo');
  assert.deepEqual(await activeKinds(), initialKinds);
  await checkPickup('collected');
  await click('#choose-order');
  await click('#review-build');
  assert.doesNotMatch(await message.inputValue(), /CRM|chat|cotação|R\$|bolsa|histórico|catálogo|oportunidade|#042|\bLia\b|retirada|sexta|15h|reserva|estoque|caixa|pagamento|controle de pedidos/i);

  // A sugestão acompanha as funções da loja e exige uma escolha explícita.
  await click('#edit-order');
  await click('#edit-features');
  await activate('#review-store');
  await click(storeFeature('estoque'));
  await activate('#store-apply');
  await click('#choose-order');
  await click('#priorities label:has([value=caixa])');
  await click('#connection-choices button:first-child');
  const storeNote = await find('#connection-text').inputValue();
  assert.match(storeNote, /retirada.*pagamento no caixa/);
  assert.doesNotMatch(storeNote, /estoque|Lia |R\$|bolsa/i);
  await click('#review-build');
  assert.equal((await message.inputValue()).split(storeNote).length, 2);
  await click('#edit-order');
  await click('#edit-features');
  await checkPickup('collected');
  assert.ok(await find('#store-undo').isHidden());
  await click('#kind label:has([value=sistema])');
  await click('#features label:has([value=caixa])');
  await click('#choose-order');
  assert.equal(await find('#connection-text').inputValue(), '');
  await click('#edit-features');
  await click('#features label:has([value=pedidos])');
  await click('#kind label:has([value=ia])');
  await checkPickup('collected');
  assert.ok(await find('#use-tasks').isDisabled());

  await page.goto('about:blank');
  await load('jade-crm');
  await click('#features label:has([value=aprovacao])');
  await activate(advance);
  assert.match(await find(advance).innerText(), /Simular resposta/);
  await teamAction('handoff');
  await teamAction('reply');
  await activate('#use-tasks');
  for (const id of ['catalog','chat','history']) assert.equal(await stage(id).inputValue(), 'first');
  for (const id of ['log','lead']) assert.equal(await stage(id).inputValue(), 'later');
  await click('#review-build');
  assert.match(await message.inputValue(), /registrar a conversa e criar uma oportunidade/);
  assert.match(await message.inputValue(), /atender pelo chat e consultar o catálogo/);
  assert.doesNotMatch(await message.inputValue(), /cotação|Lia |R\$|bolsa|aprovação|CEP|sexta|retirada/i);

  // Sem catálogo na primeira entrega e com atendimento humano adiado.
  await click('#edit-order');
  await stage('catalog').selectOption('later');
  await click('#priorities label:has([value=humano])');
  await click('#edit-features');
  await activate(advance);
  assert.ok(await find('[data-pv=handoff]').isHidden());
  assert.doesNotMatch(await integrationDemo.innerText(), /R\$/);
  await activate('[data-delivery=all]');
  await activate(advance);
  await teamAction('handoff');
  assert.match(await teamBrief.innerText(), /R\$ 1\.080/);
  await click('#features label:has([value=humano])');
  await activate('[data-delivery=all]');
  await activate(advance);
  assert.ok(await find('[data-pv=handoff]').isHidden());

  await page.goto('about:blank');
  await load('agenda');
  await activate('.pv-jade [data-pv=run]');
  assert.match(await find('.pv-jade').innerText(), /Resposta aprovada/);
  assert.ok(await teamBrief.isHidden());
  await activate('.pv-jade [data-pv=restart]');
  await activate('.pv-jade [data-pv=handoff]');
  assert.match(await teamBrief.innerText(), /10h e 15h/);
  assert.match(await teamBrief.innerText(), /encaixe depois das 17h/);
  await activate('.pv-jade [data-pv=reply]');
  assert.match(await find('.pv-human').innerText(), /Resposta da equipe/);

  await page.goto(origin + '/tecnologia-para-comercio');
  const faq = '.sv-options details:has(a[href="/monte-seu-projeto#catalogo-estoque"])';
  await click(faq + ' summary');
  await click(faq + ' a');
  const stock = find('.pv-stock');
  const notify = '.pv-stock [data-pv=notify]';
  const notice = stock.locator('.pv-restock');
  const alternative = stock.locator('button[data-pv=alternative]');
  const returnToOriginal = stock.locator('button[data-pv=return]');
  const originalNotice = stock.locator('.pv-compare button[data-pv=original-notice]');
  await stock.waitFor();
  const checkStock = async reserved => {
    assert.equal(await find('#preview-stock').getAttribute('aria-pressed'), 'true');
    assert.equal(await stock.getAttribute('data-stage'), reserved ? 'reserved' : 'available');
    assert.deepEqual(await stock.locator('dl dd').allTextContents(), reserved ? ['1','1','0'] : ['1','0','1']);
    assert.match(await stock.locator('.pv-cover').innerText(), reserved ? /indisponível/i : /última unidade/i);
  };
  const selectVariant = async (axis, value) => {
    const button = stock.locator(`button[data-${axis}="${value}"]`);
    if (mobile) await button.tap();
    else await button.press('Enter');
    assert.ok(await button.evaluate(el => el === document.activeElement));
    assert.ok((await find('#preview-screen [role=status]').textContent()).trim());
  };
  const checkVariant = async (color, size, reply) => {
    for (const [axis, selected] of [['color',color], ['size',String(size)]]) {
      const selector = `button[data-${axis}]`;
      assert.equal(await stock.locator(selector + '[aria-pressed=false]').count(), 1);
      assert.equal(await stock.locator(selector + '[aria-pressed=true]').getAttribute('data-' + axis), selected);
    }
    if (reply) {
      const text = await reply.innerText();
      assert.match(text, new RegExp(color, 'i'));
      assert.match(text, new RegExp('\\b' + size + '\\b'));
    }
  };
  await checkStock(false);
  await checkVariant('violeta', 16);
  await click('.pv-stock [data-pv=reserve]');
  await checkStock(true);
  assert.equal(await find(notify).count(), 0);
  assert.equal(await alternative.count(), 0);
  await click('#kind label:has([value=sistema])');
  await click('.pv-stock [data-pv=retry]');
  await checkStock(true);
  assert.match(await stock.locator('.pv-stock-note').innerText(), /bloqueada/i);
  assert.equal(await stock.locator('[data-pv=retry]').isDisabled(), true);
  await click('.pv-stock [data-pv=release]');
  await checkStock(false);
  assert.equal(await find('#stock-include').isChecked(), false);
  const stockText = await find('#stock-brief small').innerText();
  await click('#choose-order');
  assert.deepEqual(await find('#priorities input').evaluateAll(inputs => inputs.map(i => i.value)), ['catalogo','estoque']);
  assert.equal(await find('#connection-text').inputValue(), '');
  await click('#edit-features');
  await click('#stock-brief');
  await selectVariant('color', 'azul');
  await selectVariant('size', 18);
  await checkVariant('azul', 18);
  await click('.pv-stock [data-pv=reserve]');
  await click('#choose-order');
  assert.equal(await find('#connection-text').inputValue(), stockText);
  await click('#review-build');
  const stockRequest = await message.inputValue();
  assert.equal(stockRequest.split(stockText).length, 2);
  assert.doesNotMatch(stockRequest, /ametista|anel|indisponível|azul|violeta|\d/i);
  await click('#edit-order');
  await click('#edit-features');
  await click('#features label:has([value=pedidos])');
  await click('#features label:has([value=estoque])');
  assert.equal(await stock.isVisible(), false);
  assert.equal(await find('#stock-brief').isVisible(), false);
  await click('#choose-order');
  assert.equal(await find('#connection-text').inputValue(), '');
  await page.reload();
  await click('#lab-clear');
  assert.equal(page.url(), origin + '/monte-seu-projeto#montar');
  assert.equal(await stock.isVisible(), false);
  if (!manual) {
    await click('.jp-line .jp-open');
    await sample('#jp-stock');
    await click('#jp-suggest');
    await click('#jp-combine');
    await click('#jp-apply');
    await checkStock(false);
    await click('#jp-undo');
    assert.equal(await stock.isVisible(), false);
  }
  await page.goto(origin + '/products/jade');
  await click('a[href="/monte-seu-projeto#catalogo-jade"]');
  await stock.waitFor();
  const stockJade = find('.pv-stock-jade');
  const approveStock = '.pv-stock-jade [data-pv=approve]';
  const checkReply = async (reserved, approved = false) => {
    await checkStock(reserved);
    assert.match(await stockJade.locator('p').innerText(), reserved ? /reservad/i : /\bdisponível/i);
    assert.equal(await stockJade.getAttribute('data-approved'), String(approved));
    if (!reserved) assert.equal(await alternative.count(), 0);
  };
  const viewAlternative = async (color, size) => {
    assert.match(await stockJade.locator('p').innerText(), new RegExp(color, 'i'));
    assert.ok(await alternative.isVisible());
    if (mobile) await alternative.tap();
    else await alternative.press('Enter');
    await checkVariant(color, size);
    await checkStock(false);
    assert.ok(await stock.locator('[data-color][aria-pressed=true]').evaluate(el => el === document.activeElement));
    assert.match(await find('#preview-screen [role=status]').textContent(), new RegExp(color, 'i'));
    assert.ok(await returnToOriginal.isVisible());
    assert.equal(await alternative.count(), 0);
    assert.equal(await originalNotice.count(), 0);
  };
  const goBackToOriginal = async (color, size) => {
    if (mobile) await returnToOriginal.tap();
    else await returnToOriginal.press('Space');
    await checkVariant(color, size, stockJade.locator('p'));
    await checkStock(true);
    assert.equal(await returnToOriginal.count(), 0);
    assert.equal(await originalNotice.count(), 0);
  };
  await checkReply(false);
  assert.equal(await find(notify).count(), 0);
  await click(approveStock);
  await checkReply(false, true);
  // A resposta sobre uma peça livre não depende do saldo da outra cor.
  await selectVariant('color', 'azul');
  await click('.pv-stock [data-pv=reserve]');
  await checkVariant('azul', 16, stockJade.locator('p'));
  await viewAlternative('violeta', 16);
  await checkReply(false, true);
  await selectVariant('color', 'azul');
  assert.equal(await returnToOriginal.count(), 0);
  await click('.pv-stock [data-pv=release]');
  await selectVariant('color', 'violeta');
  await checkReply(false, true);
  await click('.pv-stock [data-pv=reserve]');
  await checkReply(true);
  await click(approveStock);
  await checkReply(true, true);
  await click('.pv-stock [data-pv=retry]');
  await checkReply(true, true);
  await click('#preview-single');
  await click('#preview-stock');
  await checkReply(true, true);
  await click('.pv-stock [data-pv=release]');
  await checkReply(false);
  assert.equal(await notice.count(), 0);
  await click('.pv-stock [data-pv=reserve]');
  await click(notify);
  await click('.pv-stock [data-pv=unnotify]');
  await click('.pv-stock [data-pv=release]');
  assert.equal(await notice.count(), 0);
  await click('.pv-stock [data-pv=reserve]');
  await click(notify);
  assert.equal(await stock.locator('input, textarea').count(), 0);
  await click('.pv-stock [data-pv=retry]');
  assert.equal(await notice.count(), 0);
  await click('#preview-single');
  await click('#preview-stock');
  await click('.pv-stock [data-pv=release]');
  await checkStock(false);
  assert.equal(await notice.count(), 1);
  assert.match(await notice.innerText(), /\bdisponível/i);
  assert.equal(await notice.getAttribute('data-approved'), 'false');
  await click('.pv-restock [data-pv=approve-notice]');
  assert.equal(await notice.getAttribute('data-approved'), 'true');
  await click('#choose-order');
  assert.equal(await find('#connection-text').inputValue(), '');
  await click('#review-build');
  assert.doesNotMatch(await message.inputValue(), /ametista|anel|me avise|disponível|\d/i);
  await click('#edit-order');
  await click('#edit-features');
  await click('.pv-stock [data-pv=reserve]');
  assert.equal(await notice.count(), 0);
  assert.equal(await find(notify).isVisible(), true);
  await click('#kind label:has([value=ia])');
  await click('#features label:has([value=aprovacao])');
  assert.equal(await find(approveStock).count(), 0);
  await checkReply(true);
  await viewAlternative('azul', 16);
  // Sem um pedido prévio para o violeta, não há aviso original a gerenciar.
  await click('.pv-stock [data-pv=reserve]');
  assert.equal(await originalNotice.count(), 0);
  await click('.pv-stock [data-pv=release]');
  await goBackToOriginal('violeta', 16);
  assert.ok(await find(notify).isVisible());
  assert.equal(await find(approveStock).count(), 0);
  await click('#features label:has([value=aprovacao])');
  assert.equal(await find('#stock-include').isChecked(), false);
  await click('#stock-brief');
  await click('#choose-order');
  const stockConnection = await find('#connection-text').inputValue();
  assert.match(stockConnection, /Jade/i);
  assert.ok(stockConnection.length <= 180);
  await page.goto(origin + '/tecnologia-para-comercio');
  const restockFaq = '.sv-options details:has(a[href="/monte-seu-projeto#aviso-estoque"])';
  await click(restockFaq + ' summary');
  await click(restockFaq + ' a');
  await stock.waitFor();
  // Os dois anéis podem ter avisos. O controle da cor original só afeta
  // o aviso dela, mesmo quando a resposta da Jade já foi aprovada.
  for (const [first, second, size, reactivate] of [
    ['violeta', 'azul', 16, false],
    ['azul', 'violeta', 18, true],
  ]) {
    if (size === 18) {
      await selectVariant('size', 18);
      await click('.pv-stock [data-pv=reserve]');
    }
    await checkVariant(first, size);
    await click(notify);
    await viewAlternative(second, size);
    await click('.pv-stock [data-pv=reserve]');
    const checkSwitch = async enabled => {
      const name = new RegExp(first + '.*' + size, 'i');
      assert.ok(await originalNotice.and(stock.getByRole('switch', {name})).isVisible());
      assert.equal(await originalNotice.getAttribute('aria-checked'), String(enabled));
      assert.ok(await originalNotice.evaluate(el => el === document.activeElement));
    };
    await checkSwitch(true);
    await click(notify);
    await click(approveStock);
    for (const enabled of reactivate ? [false, true] : [false]) {
      if (mobile) await originalNotice.tap();
      else await originalNotice.press(enabled ? 'Enter' : 'Space');
      await checkSwitch(enabled);
      await checkVariant(second, size, stockJade);
      await checkReply(true, true);
      assert.ok(await stock.locator('[data-pv=unnotify]').isVisible());
    }
    await click('#preview-single');
    await click('#preview-stock');
    assert.equal(await originalNotice.getAttribute('aria-checked'), String(reactivate));
    await goBackToOriginal(first, size);
    assert.equal(await stock.locator('[data-pv=unnotify]').isVisible(), reactivate);
    await click('.pv-stock [data-pv=release]');
    await checkStock(false);
    assert.equal(await notice.count(), reactivate ? 1 : 0);
    if (reactivate) await checkVariant(first, size, notice);
    await selectVariant('color', second);
    await click('.pv-stock [data-pv=release]');
    await checkVariant(second, size, notice);
  }
  await page.reload();
  await stock.waitFor();
  // Ver outra cor não cria uma reserva nem substitui o pedido de aviso.
  await checkVariant('violeta', 16, stockJade.locator('p'));
  await checkReply(true);
  await click(approveStock);
  await click(notify);
  await click('.pv-stock [data-pv=retry]');
  await viewAlternative('azul', 16);
  await goBackToOriginal('violeta', 16);
  await checkReply(true, true);
  assert.ok(await stock.locator('[data-pv=unnotify]').isVisible());
  await selectVariant('size', 18);
  await checkVariant('violeta', 18, stockJade);
  await checkReply(false);
  await click('.pv-stock [data-pv=reserve]');
  await checkReply(true);
  assert.ok(await find(notify).isVisible());
  assert.ok(await stock.locator('[data-pv=retry]').isEnabled());
  await click(notify);
  await click(approveStock);
  await viewAlternative('azul', 18);
  await checkVariant('azul', 18, stockJade);
  await checkReply(false);
  await click('.pv-stock [data-pv=reserve]');
  // O azul 16 está livre, mas o pedido era para o aro 18. A Jade só
  // pode oferecer o aviso e a resposta anterior precisa de nova revisão.
  assert.equal(await alternative.count(), 0);
  assert.ok(await find(notify).isVisible());
  await selectVariant('color', 'violeta');
  await checkReply(true);
  assert.equal(await alternative.count(), 0);
  assert.doesNotMatch(await stockJade.locator('p').innerText(), /\b16\b/);
  assert.ok(await stock.locator('[data-pv=unnotify]').isVisible());
  await click(approveStock);
  await selectVariant('color', 'azul');
  await click(notify);
  await click('.pv-stock [data-pv=release]');
  await checkVariant('azul', 18, notice);
  await click('.pv-restock [data-pv=approve-notice]');
  await click('#preview-single');
  await click('#preview-stock');
  await checkVariant('azul', 18, notice);
  assert.equal(await notice.getAttribute('data-approved'), 'true');
  // A liberação também altera a resposta da outra cor no mesmo aro.
  await selectVariant('color', 'violeta');
  await checkReply(true);
  await viewAlternative('azul', 18);
  assert.equal(await notice.getAttribute('data-approved'), 'true');
  await selectVariant('size', 16);
  assert.equal(await returnToOriginal.count(), 0);
  await checkVariant('azul', 16, stockJade);
  await checkReply(false);
  // As reservas do 18 não invalidam a resposta do 16.
  await selectVariant('color', 'violeta');
  await checkReply(true, true);
  await viewAlternative('azul', 16);
  await click('.pv-stock [data-pv=reserve]');
  await click(notify);
  await click('.pv-stock [data-pv=unnotify]');
  await click('.pv-stock [data-pv=release]');
  assert.equal(await notice.count(), 0);
  await selectVariant('color', 'violeta');
  // O saldo do azul 16 mudou duas vezes antes de rever o violeta 16.
  // Voltar ao saldo inicial não recupera a aprovação antiga.
  await checkReply(true);
  assert.ok(await alternative.isVisible());
  assert.ok(await stock.locator('[data-pv=retry]').isDisabled());
  assert.ok(await stock.locator('[data-pv=unnotify]').isVisible());
  await click('.pv-stock [data-pv=release]');
  assert.equal(await notice.count(), 1);
  await checkVariant('violeta', 16, notice);
  assert.equal(await notice.getAttribute('data-approved'), 'false');
  await selectVariant('size', 18);
  await checkReply(true);
  await click('.pv-stock [data-pv=release]');
  await checkVariant('violeta', 18, notice);
  await click('.pv-stock [data-pv=reserve]');
  assert.equal(await notice.count(), 0);
  await selectVariant('color', 'azul');
  await checkVariant('azul', 18, notice);
  assert.equal(await notice.getAttribute('data-approved'), 'true');
  await selectVariant('color', 'violeta');
  await selectVariant('size', 16);
  await checkVariant('violeta', 16, notice);
  assert.equal(await notice.getAttribute('data-approved'), 'false');
  assert.equal(await find('#notice-include').isChecked(), false);
  const noticeText = await find('#notice-brief small').innerText();
  await click('#notice-brief');
  await click('#stock-brief');
  await click('#choose-order');
  const integration = find('#connection-text');
  assert.equal(await integration.inputValue(), stockConnection + ' ' + noticeText);
  await click('#review-build');
  const noticeRequest = await message.inputValue();
  for (const text of [stockConnection, noticeText]) assert.equal(noticeRequest.split(text).length, 2);
  assert.doesNotMatch(noticeRequest, /ametista|anel|me avise|disponível|azul|violeta|\d/i);
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify([location.href, localStorage, sessionStorage, window.dataLayer])),
    /ametista|violeta|azul|aro\s*(16|18)/i);
  await click('#edit-order');
  await integration.fill('TesteLocal');
  await click('#edit-features');
  await click('#preview-single');
  await click('#preview-stock');
  assert.equal(await find('#notice-brief').isVisible(), false);
  await click('#choose-order');
  assert.equal(await integration.inputValue(), 'TesteLocal');
  await click('#build-reset');
  await click('#confirm-clear');
  assert.equal(page.url(), origin + '/monte-seu-projeto#montar');
  assert.equal(await stock.isVisible(), false);
  await click('#combine-project');
  await click('#combine-options label:has([value=site])');
  await click('#combine-options label:has([value=ia])');
  await click('#combine-apply');
  await click('#preview-stock');
  await checkVariant('violeta', 16, stockJade);
  await checkReply(false);
  await click('#combine-project');
  await click('#combine-options label:has([value=site])');
  await click('#combine-apply');
  await click('#kind label:has([value=sistema])');
  await click('#features label:has([value=pedidos])');
  await click('.pv-stock [data-pv=reserve]');
  await click(notify);
  await click('#features label:has([value=pedidos])');
  await click('#preview-together');
  await click('#preview-stock');
  await checkReply(true);
  assert.ok(await stock.locator('[data-pv=unnotify]').isVisible());
  await selectVariant('size', 18);
  await checkReply(false);
  await selectVariant('color', 'azul');
  await checkReply(false);
  if (!manual) {
    await page.goto('about:blank');
    await load('jade');
    await sample('#jp-alternative');
    await click('#jp-suggest');
    await click('#jp-combine');
    await click('#jp-options button:first-child');
    await click('#jp-apply');
    await checkReply(false);
    await click('.pv-stock [data-pv=reserve]');
    await viewAlternative('azul', 16);
    await click('#choose-order');
    assert.equal(await find('#project-need').inputValue(), '');
    const suggestion = await find('#lab-need').innerText();
    assert.match(suggestion, /outra cor.*mesmo tamanho/);
    await click('#lab-need');
    await click('#review-build');
    assert.equal((await message.inputValue()).split(suggestion).length, 2);
    await page.goto('about:blank');
    await load('jade');
    await find('#jp-text').fill('Quero um aviso de reposição.');
    await click('#jp-suggest');
    await click('#jp-options button:last-child');
    assert.deepEqual(await find('#jp-options input:checked').evaluateAll(inputs => inputs.map(i => i.value)), ['alerta','reposicao']);
    await click('#jp-revise');
    await find('#jp-text').fill('Me avise quando voltar!');
    await click('#jp-suggest');
    assert.match(await find('#jp-title').innerText(), /voltar/);
    await click('#jp-options button:last-child');
    assert.equal(await find('#jp-text').inputValue(), 'Me avise quando voltar!');
    await sample('#jp-restock');
    await click('#jp-suggest');
    await click('#jp-combine');
    await click('#jp-apply');
    await checkStock(false);
    assert.equal(await stockJade.count(), 0);
    await selectVariant('size', 18);
    await selectVariant('color', 'azul');
    await click('.pv-stock [data-pv=reserve]');
    assert.equal(await alternative.count(), 0);
    await click(notify);
    await click('.pv-stock [data-pv=release]');
    assert.match(await notice.innerText(), /Automação/);
    await checkVariant('azul', 18, notice);
    // Desfazer precisa recuperar o estado anterior de todas as opções,
    // mesmo depois de testar a simulação com a sugestão aplicada.
    await click('.jp-line .jp-open');
    await find('#jp-text').fill('Quero controlar estoque e avisar quem pediu quando o produto voltar ao estoque.');
    await click('#jp-suggest');
    await click('#jp-combine');
    await click('#jp-apply');
    await click('.pv-stock [data-pv=reserve]');
    await selectVariant('size', 16);
    await click('.pv-stock [data-pv=reserve]');
    await click('#jp-undo');
    await checkVariant('azul', 18, notice);
    await checkStock(false);
    await selectVariant('size', 16);
    await checkStock(false);
    await click('#choose-order');
    assert.deepEqual(await find('#priorities input').evaluateAll(inputs => inputs.map(i => i.value)), ['estoque','reposicao']);
  }
  // As ideias do portfólio abrem exemplos editáveis, sem levar dados do cliente.
  for (const [slug, example, panel] of [
    ['joias-leopoldina','aviso-estoque','.pv-stock'],
    ['fernanda-lemos','agenda-compartilhada','.pv-calendar'],
  ]) {
    const route = origin + '/portfolio/' + slug;
    await page.goto(route);
    await click('.fp-chapters [href="#simulacao"]');
    assert.equal(page.url(), route + '#simulacao');
    await click('#simulacao a[data-jornada-link=configurador]');
    await find(panel).waitFor();
    assert.equal(page.url(), origin + '/monte-seu-projeto#' + example);
    if (example === 'agenda-compartilhada') {
      await click('.pv-calendar [data-time="11:30"]');
      assert.equal(await find('.pv-calendar').getAttribute('data-current'), '09:00');
      await click('.pv-calendar [data-pv=confirm]');
      assert.equal(await find('.pv-calendar').getAttribute('data-current'), '11:30');
      assert.equal(await find('#calendar-include').isChecked(), false);
    } else {
      await checkReply(true);
      assert.ok(await alternative.isVisible());
    }
    await click('#choose-order');
    assert.equal(await find('#connection-text').inputValue(), '');
    await click('#review-build');
    assert.doesNotMatch(await message.inputValue(), /09:00|11:30|15:00|aro 16|azul|violeta|Leopoldina|Fernanda/i);
    await page.goBack();
    assert.equal(page.url(), route + '#simulacao');
  }
  await page.goto(origin + '/diagnostico');
  for (const answer of ['saude','whats','agenda','agenda','aberto']) {
    await click('#answers label:has([value=' + answer + '])');
    await click('#next');
  }
  const project = find('#build-project');
  assert.equal(await project.getAttribute('href'), '/monte-seu-projeto#agenda');
  assert.equal(await project.getAttribute('target'), '_blank');
  assert.equal(await page.evaluate(() => sessionStorage.getItem('cm:diagnostico:v1')), null);
  await click('#personalize');
  assert.equal(await project.getAttribute('href'), '/monte-seu-projeto');
  assert.equal(await project.getAttribute('target'), null);
  await click('#build-project');
  await find('#prefill').waitFor();
  const calendar = find('.pv-calendar');
  assert.equal(await calendar.isVisible(), false);
  await click('#lab-add-site');
  await click('#lab-remove-site');
  assert.equal(await calendar.isVisible(), false);
  if (manual) {
    await click('#lab-add-site');
  } else {
    await click('.jp-line .jp-open');
    await click('#jp-profile');
    await click('#jp-both-channels');
    await click('#jp-options button:first-child');
    await click('#jp-apply');
    assert.equal(await calendar.isVisible(), true);
    await click('#jp-undo');
    assert.equal(await calendar.isVisible(), false);
    await click('.jp-line .jp-open');
    await find('#jp-text').fill('Agendar pelo site ou pela Jade');
    await click('#jp-suggest');
    assert.equal(await find('#jp-options button').count(), 2);
    assert.equal(await find('#jp-both-channels').count(), 0);
    await click('#jp-revise');
    await sample('#jp-shared');
    await click('#jp-suggest');
    await click('#jp-combine');
    await click('#jp-options button:first-child');
    await click('#jp-apply');
  }
  const slot = time => '.pv-calendar button[data-time="' + time + '"]';
  const booked = calendar.locator('.pv-held');
  assert.equal(await booked.getAttribute('data-time'), '09:00');
  await click(slot('11:30'));
  await click('#kind label:has([value=ia])');
  assert.equal(await calendar.getAttribute('data-proposed'), '11:30');
  assert.equal(await booked.getAttribute('data-time'), '09:00');
  await click('.pv-calendar [data-pv=cancel]');
  assert.equal(await calendar.getAttribute('data-proposed'), '');
  await click(slot('15:00'));
  await click('.pv-calendar [data-pv=confirm]');
  assert.equal(await booked.getAttribute('data-time'), '15:00');
  assert.match(await calendar.locator('[data-time="09:00"]').innerText(), /Livre/);
  await click('.pv-calendar [data-pv=reset]');
  assert.equal(await booked.getAttribute('data-time'), '09:00');
  assert.equal(await find('#calendar-include').isChecked(), false);
  await click('#calendar-brief');
  await click('#choose-order');
  assert.match(await find('#connection-text').inputValue(), /mesma agenda/);
  await click('#review-build');
  const brief = await message.inputValue();
  assert.equal(brief.split('mesma agenda').length, 2);
  assert.doesNotMatch(brief, /09:00|11:30|15:00/);
  await click('#edit-order');
  await find('#connection-text').fill('TesteLocal');
  await click('#edit-features');
  assert.equal(await find('#calendar-brief').isVisible(), false);
  await click('#choose-order');
  assert.equal(await find('#connection-text').inputValue(), 'TesteLocal');
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify([location.href, localStorage, sessionStorage, window.dataLayer])), /TesteLocal/);
  assert.deepEqual(errors, []);
  await page.close();
  console.log('OK — ' + width + ' px, ' + (manual ? 'sem interpretador' : 'com a Jade') + ', etapas, tarefas, integração com site e CRM, transferência para a equipe, negociação, reserva, pagamento e retirada, caixa de entrada, rascunho, guia da Jade, Labs, diagnóstico, pedidos, parcelas, devoluções, catálogo, variações de estoque, sugestão de cor, avisos independentes, portfólio e agenda');
}

try {
  for (const width of [390, 1440]) {
    for (const manual of [false, true]) await test(width, manual);
  }
} finally {
  await browser.close();
}
