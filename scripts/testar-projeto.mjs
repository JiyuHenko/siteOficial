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
  await page.route('**/*', route => {
    const request = route.request();
    const {origin:host, pathname} = new URL(request.url());
    if (request.method() !== 'GET' || /wa\.me|whatsapp\.com|TesteLocal/.test(request.url())) {
      errors.push('Requisição inesperada');
      return route.abort();
    }
    if (host !== origin || (manual && pathname.endsWith('/jade-intencao.js'))) return route.abort();
    const file = pathname === '/monte-seu-projeto' ? 'monte-seu-projeto.html' : pathname.slice(1);
    if (!/^assets\/[\w./-]+$/.test(file) && file !== 'monte-seu-projeto.html') return route.abort();
    return route.fulfill({path:fileURLToPath(new URL(file, root))});
  });
  const find = selector => page.locator(selector);
  const click = selector => mobile ? find(selector).tap() : find(selector).click();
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
    await click('#jp-goal-stages');
    await click('#jp-suggest');
    assert.equal(await stage('history', '#jp-options').inputValue(), 'first');
    assert.equal(await stage('log', '#jp-options').inputValue(), 'later');
    await click('#jp-next');
    await click('#jp-options button:first-child');
    await click('#jp-edit-goals');
    await stage('history', '#jp-options').selectOption('later');
    await click('#jp-revise');
    await click('#jp-apply');
    await click('#choose-order');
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
  assert.deepEqual(errors, []);
  await page.close();
  console.log('OK — ' + width + ' px, ' + (manual ? 'sem interpretador' : 'com a Jade') + ', etapas e rascunho');
}

try {
  for (const width of [390, 1440]) {
    for (const manual of [false, true]) await test(width, manual);
  }
} finally {
  await browser.close();
}
