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
assert.equal(draft.trigger.length, 8);
assert.equal(draft.tag.length, 8);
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
for (const path of ['/clientes/joias-leopoldina','/contato?teste','/contato.html?teste','/inexistente','/configurator/']) {
  assert.equal(matching({'Page Path':path}), 0, path);
}
for (const lcp of ['ausente',0,98]) {
  for (const cls of ['ausente',0,0.148]) {
    const count = matching({_event:'cm_desempenho','CM - cm_lcp_ms':lcp,'CM - cm_cls':cls});
    assert.equal(count, lcp === 'ausente' && cls === 'ausente' ? 0 : 1);
  }
}

const flows = [
  { path:'/labs', origin:'labs', signal:'cm:labs', event:'cm_labs_etapa', steps:[1,2,3,4] },
  { path:'/labs-agenda', origin:'labs', signal:'cm:agenda', event:'cm_agenda_etapa', steps:[1,2,3,4,5] },
  { path:'/monte-seu-projeto', origin:'configurador', signal:'cm:projeto', event:'cm_projeto_etapa', steps:[1,2,3,4] },
];
for (const flow of flows) {
  const { path, origin, event, steps } = flow;
  const entry = {'Page Path':path, 'CM - cm_origem':origin, 'CM - cm_etapa':1, _event:event};
  for (const step of steps) assert.equal(matching({...entry,'CM - cm_etapa':step}), 1);
  assert.equal(matching({...entry,'Page Path':path + '.html'}), 1);
  for (const other of flows.filter(item => item !== flow)) {
    assert.equal(matching({...entry,'Page Path':other.path}), 0);
  }
  for (const invalid of [
    {'Page Path':path + '/'}, {'CM - cm_analytics_consent':undefined},
    {'CM - cm_etapa':0}, {'CM - cm_etapa':steps.length + 1},
    {'CM - cm_origem':'contato'}, {'CM - cm_analytics_consent':'denied'},
  ]) assert.equal(matching({...entry,...invalid}), 0);
  if (origin === 'configurador') {
    assert.equal(matching({...entry,'CM - cm_direcao':'anterior'}), 0);
    assert.equal(matching({...entry,'CM - cm_produto':'jade'}), 0);
    assert.equal(matching({...entry,'CM - cm_origem':'labs'}), 0);
    assert.equal(matching({...entry,_event:'cm_whatsapp_intencao','CM - cm_etapa':3}), 1);
  }
}
const click = {_event:'cm_jornada_clique', 'CM - cm_destino':'labs'};
assert.equal(matching(click), 1);
assert.equal(matching({...click, 'CM - cm_origem':'guia'}), 1);
assert.equal(matching({...click, 'CM - cm_origem':'guia', 'CM - cm_destino':'configurador'}), 1);
assert.equal(matching({_event:'cm_guia_aberto'}), 1);
assert.equal(matching({_event:'cm_guia_aberto', 'CM - cm_origem':'guia'}), 0);
assert.equal(matching({_event:'cm_guia_aberto', 'CM - cm_analytics_consent':'denied'}), 0);
assert.equal(matching({...click,'CM - cm_destino':'labs-privado'}), 0);
assert.equal(matching({...click,'CM - cm_analytics_consent':undefined}), 0);

// A medição não lê dados do formulário nem copia o conteúdo do evento.
for (const page of [...flows, null]) {
  const window = new EventTarget();
  const main = {classList:{contains: name => name === 'schedule' && page?.path === '/labs-agenda'}};
  const builder = page?.origin === 'configurador';
  const origin = page?.origin || 'institucional';
  const listeners = {};
  const document = {
    querySelector: selector => page && selector === (builder ? 'main.builder' : 'main.labs') ? main : null,
    body: {classList:{contains: () => false}},
    addEventListener(name, fn) { listeners[name] = fn; },
  };
  class Element {
    constructor(kind) { this.kind = kind; }
    closest(selector) { return this.matches(selector) ? this : null; }
    matches(selector) { return selector === this.kind; }
    get elements() { throw new Error('O formulário não deve ser lido'); }
  }
  vm.runInNewContext(readFileSync('assets/js/insights.js','utf8'), {window,document,Element});
  for (const {signal} of flows) {
    for (const step of [-1,0,1,1,2,3,3,4,5,5,6,'2',null,{},2.5]) {
      const detail = {step, text:'TEXTO_PRIVADO', slot:'15h', sector:'setor'};
      window.dispatchEvent(new CustomEvent(signal, {detail}));
    }
  }
  const events = window.dataLayer || [];
  assert.deepEqual(Array.from(events, event => event.cm_etapa), page?.steps || []);
  for (const event of events) {
    assert.deepEqual({...event}, {
      event:page.event, cm_origem:origin, cm_produto:'geral', cm_etapa:event.cm_etapa, cm_direcao:'nenhuma',
    });
  }
  const link = new Element('a[data-jornada-link]');
  // Reproduza o alvo do clique e o encaminhamento ao listener do documento.
  for (const value of ['labs', 'labs-privado', 'configurador', 'configurador-privado']) {
    link.dataset = {jornadaLink:value};
    listeners.click({target:link});
  }
  const count = (page?.steps.length || 0) + 2;
  assert.equal(window.dataLayer.length, count);
  assert.equal(window.dataLayer.at(-2).cm_destino, 'labs');
  assert.deepEqual({...window.dataLayer.at(-1)}, {
    event:'cm_jornada_clique', cm_origem:origin, cm_produto:'geral',
    cm_etapa:0, cm_direcao:'nenhuma', cm_destino:'configurador',
  });
  const form = new Element('form#orcamento-projeto');
  listeners.submit({target:form, defaultPrevented:true});
  listeners.submit({target:new Element('form#outro')});
  assert.equal(window.dataLayer.length, count);
  listeners.submit({target:form});
  assert.equal(window.dataLayer.length, count + Number(builder));
  const intent = {event:'cm_whatsapp_intencao', cm_origem:origin, cm_produto:'geral', cm_direcao:'nenhuma'};
  if (builder) assert.deepEqual({...window.dataLayer.at(-1)}, {...intent, cm_etapa:3});
  listeners.click({target:new Element('a[href^="https://wa.me/"]')});
  assert.deepEqual({...window.dataLayer.at(-1)}, {...intent, cm_etapa:0});
}
console.log('OK — acionadores, consentimento, cliques, formulários, Labs e configurador de projetos.');
