// Testes locais com um ID fictício. Não criam um arquivo de importação nem enviam eventos.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

const generate = (...args) => spawnSync(process.execPath, ['scripts/gerar-gtm.mjs', ...args], {encoding:'utf8'});
for (const id of ['', 'G-XXXX', 'abc', 'GTM-ABCDE', 'G-0000000000?=x']) {
  const result = generate(id);
  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, '');
}
const { containerVersion: draft } = JSON.parse(generate('G-0000000000').stdout);
assert.equal(draft.trigger.length, 6);
assert.equal(draft.tag.length, 6);
for (const tag of draft.tag) {
  assert.ok(tag.paused);
  assert.equal(tag.consentSettings.consentType.list[0].value, 'analytics_storage');
  assert.equal(tag.consentSettings.consentStatus, 'NEEDED');
  assert.ok(draft.trigger.some(t => t.triggerId === tag.firingTriggerId[0]));
}

// Simule os dois operadores de filtro usados no rascunho.
const sample = {
  _event:'cm_demo_inicio', 'Page Hostname':'www.custommind.com.br', 'Page Path':'/',
  'CM - cm_analytics_consent':'granted', 'CM - cm_origem':'inicio', 'CM - cm_produto':'geral',
  'CM - cm_etapa':0, 'CM - cm_direcao':'nenhuma', 'CM - cm_cls':'ausente', 'CM - cm_lcp_ms':'ausente',
};
function matching(overrides) {
  const values = {...sample, ...overrides};
  return draft.trigger.filter(trigger => [...trigger.customEventFilter, ...trigger.filter].every(filter => {
    const [{value: variable}, {value: target}] = filter.parameter;
    const value = values[variable.slice(2,-2)];
    if (filter.type === 'EQUALS') return value === target;
    assert.equal(filter.type, 'MATCH_REGEX');
    return new RegExp(target).test(value);
  })).length;
}
for (const key of Object.keys(sample).filter(k => !k.endsWith('_cls') && !k.endsWith('_ms'))) {
  assert.equal(matching({[key]:'desconhecido'}), 0, key);
}
for (const consent of ['denied', undefined]) assert.equal(matching({'CM - cm_analytics_consent':consent}), 0);
for (const path of ['/','/index.html','/portfolio/','/portfolio/jade','/products/jade.html']) {
  assert.equal(matching({'Page Path':path}), 1, path);
}
for (const path of ['/clientes/joias-leopoldina','/contato?teste','/contato.html?teste','/inexistente']) {
  assert.equal(matching({'Page Path':path}), 0, path);
}
for (const lcp of ['ausente',0,98]) {
  for (const cls of ['ausente',0,0.148]) {
    const count = matching({_event:'cm_desempenho','CM - cm_lcp_ms':lcp,'CM - cm_cls':cls});
    assert.equal(count, lcp === 'ausente' && cls === 'ausente' ? 0 : 1);
  }
}
const labs = {'Page Path':'/labs', 'CM - cm_origem':'labs', 'CM - cm_etapa':1, _event:'cm_labs_etapa'};
assert.equal(matching(labs), 1);
assert.equal(matching({...labs,'CM - cm_etapa':5}), 0);
assert.equal(matching({...labs,'CM - cm_origem':'contato'}), 0);

for (const onLabs of [true,false]) {
  const window = new EventTarget();
  const document = {
    querySelector: selector => selector === 'main.labs' && onLabs ? {} : null,
    body: { classList: {contains: () => false} },
    addEventListener() {},
  };
  vm.runInNewContext(readFileSync('assets/js/insights.js','utf8'), {window,document});
  for (const step of [-1,0,1,1,2,3,3,4,5,'2',null,{},2.5]) {
    window.dispatchEvent(new CustomEvent('cm:labs', { detail:{ step, text:'TEXTO_PRIVADO' } }));
  }
  const events = window.dataLayer || [];
  assert.deepEqual(Array.from(events, event => event.cm_etapa), onLabs ? [1,2,3,4] : []);
  assert.ok(events.every(event => event.event === 'cm_labs_etapa' && event.cm_origem === 'labs'
    && !JSON.stringify(event).includes('TEXTO_PRIVADO')));
}
console.log('OK — acionadores, consentimento e etapas do Labs.');
