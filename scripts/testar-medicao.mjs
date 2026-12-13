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
assert.equal(draft.trigger.length, 7);
assert.equal(draft.tag.length, 7);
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

const experiments = [
  { path:'/labs', signal:'cm:labs', event:'cm_labs_etapa', steps:[1,2,3,4] },
  { path:'/labs-agenda', signal:'cm:agenda', event:'cm_agenda_etapa', steps:[1,2,3,4,5] },
];
for (const experiment of experiments) {
  const { path, event, steps } = experiment;
  const entry = {'Page Path':path, 'CM - cm_origem':'labs', 'CM - cm_etapa':1, _event:event};
  for (const step of steps) assert.equal(matching({...entry,'CM - cm_etapa':step}), 1);
  assert.equal(matching({...entry,'Page Path':path + '.html'}), 1);
  const other = experiments.find(item => item !== experiment);
  for (const invalid of [
    {'Page Path':other.path}, {'Page Path':path + '/'},
    {'CM - cm_etapa':0}, {'CM - cm_etapa':steps.length + 1},
    {'CM - cm_origem':'contato'}, {'CM - cm_analytics_consent':'denied'},
  ]) assert.equal(matching({...entry,...invalid}), 0);
}
const click = {_event:'cm_jornada_clique', 'CM - cm_destino':'labs'};
assert.equal(matching(click), 1);
assert.equal(matching({...click, 'CM - cm_origem':'guia'}), 1);
assert.equal(matching({_event:'cm_guia_aberto'}), 1);
assert.equal(matching({_event:'cm_guia_aberto', 'CM - cm_origem':'guia'}), 0);
assert.equal(matching({_event:'cm_guia_aberto', 'CM - cm_analytics_consent':'denied'}), 0);
assert.equal(matching({...click,'CM - cm_destino':'labs-privado'}), 0);
assert.equal(matching({...click,'CM - cm_analytics_consent':undefined}), 0);

// Cada página deve ignorar as etapas da outra e nunca copiar a mensagem ou o horário.
for (const page of [...experiments, null]) {
  const window = new EventTarget();
  const main = {classList:{contains: name => name === 'schedule' && page?.path === '/labs-agenda'}};
  const listeners = {};
  const document = {
    querySelector: selector => selector === 'main.labs' && page ? main : null,
    body: {classList:{contains: () => false}},
    addEventListener(name, fn) { listeners[name] = fn; },
  };
  class Element {
    closest(selector) { return selector === 'a[data-jornada-link]' ? this : null; }
  }
  vm.runInNewContext(readFileSync('assets/js/insights.js','utf8'), {window,document,Element});
  for (const {signal} of experiments) {
    for (const step of [-1,0,1,1,2,3,3,4,5,5,6,'2',null,{},2.5]) {
      const detail = {step, text:'TEXTO_PRIVADO', slot:'15h', sector:'setor'};
      window.dispatchEvent(new CustomEvent(signal, {detail}));
    }
  }
  const events = window.dataLayer || [];
  assert.deepEqual(Array.from(events, event => event.cm_etapa), page?.steps || []);
  for (const event of events) {
    assert.deepEqual({...event}, {
      event:page.event, cm_origem:'labs', cm_produto:'geral', cm_etapa:event.cm_etapa, cm_direcao:'nenhuma',
    });
  }
  const link = new Element();
  // Reproduza o alvo do clique e o encaminhamento ao listener do documento.
  for (const value of ['labs', 'labs-privado']) {
    link.dataset = {jornadaLink:value};
    listeners.click({target:link});
  }
  assert.equal(window.dataLayer.length, (page?.steps.length || 0) + 1);
  assert.deepEqual({...window.dataLayer.at(-1)}, {
    event:'cm_jornada_clique', cm_origem:page ? 'labs' : 'institucional', cm_produto:'geral',
    cm_etapa:0, cm_direcao:'nenhuma', cm_destino:'labs',
  });
}
console.log('OK — acionadores, consentimento, cliques e etapas dos dois experimentos do Labs.');
