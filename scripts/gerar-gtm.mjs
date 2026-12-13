// Rascunho WEB v2. A geração é local, sem chamadas à conta do GTM ou do GA4.
import { readFileSync } from 'node:fs';

const [, , measurementId, ...extras] = process.argv;
if (extras.length || !/^G-[A-Z0-9]{8,14}$/.test(measurementId || '')) {
  console.error('Informe o ID do fluxo da Web do GA4. Uso: node scripts/gerar-gtm.mjs "$GA4_ID"');
  process.exit(1);
}

const site = JSON.parse(readFileSync(new URL('../.harness/site/site-content.json', import.meta.url), 'utf8'));
const host = new URL(site.brand.baseUrl).hostname;
const paths = site.pages.map(item => item.path).filter(path => !/^\/clientes\/.+/.test(path));
// Aceite os endereços anteriores com extensão apenas para as rotas públicas.
const route = path => path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const directories = paths.filter(path => path.endsWith('/')).map(route);
const pages = paths.filter(path => !path.endsWith('/')).map(route);
const allowed = '(' + directories.join('|') + ')(index\\.html)?|(' + pages.join('|') + ')(\\.html)?';
const template = (key, value) => ({ type: 'TEMPLATE', key, value });
const condition = (name, value, type = 'EQUALS') => ({
  type, parameter: [template('arg0', '{{' + name + '}}'), template('arg1', value)],
});
const exact = (name, pattern) => condition(name, '^(' + pattern + ')$', 'MATCH_REGEX');
const source = key => 'CM - ' + key;
const common = ['cm_origem', 'cm_produto', 'cm_etapa', 'cm_direcao'];
const metrics = ['cm_lcp_ms', 'cm_cls'];
const variables = [...common, 'cm_destino', ...metrics, 'cm_analytics_consent'];
const variable = variables.map((key, index) => ({
  variableId: String(index + 1),
  name: source(key),
  type: 'v',
  parameter: [
    template('name', key),
    { type: 'INTEGER', key: 'dataLayerVersion', value: '2' },
    { type: 'BOOLEAN', key: 'setDefaultValue', value: 'false' },
  ],
  ...(metrics.includes(key) ? { formatValue: {
    convertNullToValue: { type: 'TEMPLATE', value: 'ausente' },
    convertUndefinedToValue: { type: 'TEMPLATE', value: 'ausente' },
  } } : {}),
}));

// Só a plataforma de consentimento pode informar "granted". O site não presume essa escolha.
const origins = 'inicio|vitrine|produto|diagnostico|portfolio|contato|servicos|institucional|labs|configurador';
const required = [
  condition('Page Hostname', host),
  exact('Page Path', allowed),
  condition(source('cm_analytics_consent'), 'granted'),
  exact(source('cm_produto'), 'geral|jade|loja-inteligente|zuri'),
  exact(source('cm_etapa'), '[0-6]'),
  exact(source('cm_direcao'), 'anterior|proximo|nenhuma'),
];
const trigger = [];
const tag = [];
function group(name, events, fields, filters = []) {
  const id = String(100 + trigger.length);
  trigger.push({
    triggerId: id,
    name: 'CM - Eventos - ' + name,
    type: 'CUSTOM_EVENT',
    customEventFilter: [exact('_event', events.join('|'))],
    filter: [
      ...required,
      exact(source('cm_origem'), events.includes('cm_jornada_clique') ? origins + '|guia' : origins),
      ...filters,
    ],
  });
  const params = fields.map(key => [key, '{{' + source(key) + '}}']);
  params.push(['page_location', site.brand.baseUrl + '{{Page Path}}'], ['page_referrer', '']);
  tag.push({
    tagId: String(200 + tag.length),
    name: 'CM - GA4 - ' + name,
    type: 'gaawe',
    paused: true,
    tagFiringOption: 'ONCE_PER_EVENT',
    firingTriggerId: [id],
    parameter: [
      template('measurementIdOverride', measurementId),
      template('eventName', '{{Event}}'),
      { type: 'BOOLEAN', key: 'sendEcommerceData', value: 'false' },
      { type: 'LIST', key: 'eventSettingsTable', list: params.map(([key, value]) => ({
        type: 'MAP',
        map: [template('parameter', key), template('parameterValue', value)],
      })) },
    ],
    consentSettings: {
      consentStatus: 'NEEDED',
      consentType: { type: 'LIST', list: [{ type: 'TEMPLATE', value: 'analytics_storage' }] },
    },
  });
}
group('Navegação e contato', [
  'cm_guia_aberto', 'cm_diagnostico_inicio', 'cm_diagnostico_etapa', 'cm_diagnostico_resultado',
  'cm_demo_inicio', 'cm_demo_conclusao', 'cm_portfolio_percurso',
  'cm_portfolio_tela', 'cm_contato_aberto', 'cm_whatsapp_intencao',
], common);
group('Labs', ['cm_labs_etapa'], common, [
  exact('Page Path', '/labs(\\.html)?'),
  condition(source('cm_origem'), 'labs'),
  exact(source('cm_etapa'), '[1-4]'),
]);
group('Sugestões', ['cm_jornada_clique'], [...common, 'cm_destino'], [
  exact(source('cm_destino'), 'servico|produto|projeto|contato|resultado|labs|configurador'),
]);
// Medições parciais são válidas. Não confundir métrica ausente com zero.
for (const present of [metrics, ['cm_lcp_ms'], ['cm_cls']]) {
  const filters = metrics.map(key => present.includes(key)
    ? exact(source(key), key === 'cm_cls' ? '[0-9]+(\\.[0-9]+)?' : '[0-9]+')
    : condition(source(key), 'ausente'));
  group('Desempenho - ' + present.join(' + '), ['cm_desempenho'], ['cm_origem', ...present], filters);
}

group('Labs - Agenda', ['cm_agenda_etapa'], common, [
  exact('Page Path', '/labs-agenda(\\.html)?'),
  condition(source('cm_origem'), 'labs'),
  condition(source('cm_produto'), 'geral'),
  condition(source('cm_direcao'), 'nenhuma'),
  exact(source('cm_etapa'), '[1-5]'),
]);
group('Configurador de projetos', ['cm_projeto_etapa'], common, [
  exact('Page Path', '/monte-seu-projeto(\\.html)?'),
  condition(source('cm_origem'), 'configurador'),
  condition(source('cm_produto'), 'geral'),
  condition(source('cm_direcao'), 'nenhuma'),
  exact(source('cm_etapa'), '[1-4]'),
]);

const builtInVariable = [
  { type: 'EVENT', name: 'Event' },
  { type: 'PAGE_HOSTNAME', name: 'Page Hostname' },
  { type: 'PAGE_PATH', name: 'Page Path' },
];
const draft = {
  exportFormatVersion: 2,
  exportTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
  containerVersion: {
    containerVersionId: '0',
    container: { name: 'Custom Mind - Revisão dos eventos GA4', usageContext: ['WEB'] },
    tag, trigger, variable, builtInVariable,
  },
};
console.log(JSON.stringify(draft, null, 2));
