import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = {};
vm.runInNewContext(readFileSync('assets/js/jade-intencao.js','utf8'), {window});
const interpret = window.CMJadeInterpretar;
const examples = [
  ['Só preciso controlar o caixa e o estoque. Não quero um site nem um robô.', 'sistema', ['estoque','caixa']],
  ['Quero um site sem fotos, com endereço e link para o WhatsApp. Não quero IA.', 'site', ['whats','mapa']],
  ['Quero uma página para mostrar os produtos, mas dispenso chatbot.', 'site', ['catalogo']],
  ['Quero exibir os meus serviços. Não dispenso o WhatsApp.', 'site', ['catalogo','whats']],
  ['Quero controle de estoque, dispenso caixa e relatórios.', 'sistema', ['estoque']],
  ['Preciso de uma IA para responder perguntas e, se ela não souber, passar para uma pessoa.', 'ia', ['respostas','humano'], true],
  ['Quando a Jade não conseguir, chamar a equipe.', 'ia', ['humano'], true],
  ['Se ela não souber, não encaminhar para a equipe. A IA deve responder dúvidas.', 'ia', ['respostas'], true],
  ['Quero estoque e não é para ter caixa.', 'sistema', ['estoque']],
  ['Quero estoque e não quero, por enquanto, caixa.', 'sistema', ['estoque']],
  ['Quero um site com fotos e não é pra ter WhatsApp.', 'site', ['avaliacoes']],
  ['Meu site não é para vendas, quero uma galeria.', 'site', ['avaliacoes']],
  ['Quero uma IA para responder dúvidas e passar para o gerente.', 'ia', ['respostas','humano'], true],
  ['Quando a IA não souber responder, quero passar a conversa para a minha equipe.', 'ia', ['humano'], true],
  ['Quero passar para um atendente quando o robô não souber responder uma dúvida.', 'ia', ['humano'], true],
  ['Só quero estoque, caixa não.', 'sistema', ['estoque']],
  ['Quero estoque e caixa não.', 'sistema', ['estoque']],
  ['Só caixa, estoque não e sem relatórios.', 'sistema', ['caixa']],
  ['WhatsApp sem IA.', 'site', ['whats']],
  ['Quero WhatsApp, mas não quero um site.', 'ia', [], true],
  ['Quero estoque e caixa.', 'sistema', ['estoque','caixa']],
  ['Não quero estoque, só caixa.', 'sistema', ['caixa']],
  ['Estoque não, apenas o caixa.', 'sistema', ['caixa']],
  ['Quero estoque, mas caixa não quero.', 'sistema', ['estoque']],
  ['Não só estoque, mas também caixa.', 'sistema', ['estoque','caixa']],
  ['Quero estoque e caixa, relatórios não.', 'sistema', ['estoque','caixa']],
  ['Quero um site com fotos, WhatsApp não.', 'site', ['avaliacoes']],
  ['Site sem mapa, apenas catálogo.', 'site', ['catalogo']],
  ['Quero um site com agenda, não preciso de WhatsApp.', 'site', ['agenda']],
  ['Quando alguém preencher o formulário, quero que minha equipe fique sabendo.', 'automacao', ['formulario','alerta']],
  ['Quero que o time fique sabendo de cada formulário novo.', 'automacao', ['formulario','alerta']],
  ['Quero um formulário sem que a equipe fique sabendo.', 'automacao', ['formulario']],
  ['Preciso que o robô passe a conversa para uma pessoa quando não souber responder.', 'ia', ['humano'], true],
  ['Quero um robô que responda dúvidas e passe a conversa para uma pessoa quando não souber responder.', 'ia', ['respostas','humano'], true],
  ['Quero responder dúvidas e passar a conversa para um atendente se a Jade não souber responder.', 'ia', ['respostas','humano'], true],
  ['Uma IA para responder dúvidas sem passar a conversa para outra pessoa.', 'ia', ['respostas'], true],
  ['Quero passar o atendimento pra alguém da equipe.', 'ia', ['humano'], true],
  ['Quero uma IA para encaminhar conversas, aprovação não.', 'ia', ['humano'], false],
  ['Uma IA sem aprovação.', 'ia', [], false],
  ['A Jade só deve chamar um atendente se não conseguir responder.', 'ia', ['humano'], true],
  ['Quero confirmar consultas pelo WhatsApp e passar exceções para a recepção.', 'ia', ['agenda','humano'], true],
  ['A Jade pode consultar horários sem pedir aprovação.', 'ia', ['agenda'], false],
  ['Qualificar por triagem e revisar respostas com a Jade', 'ia', ['triagem','aprovacao'], false],
  ['Responder dúvidas e chamar um atendente', 'ia', ['respostas','humano'], true],
  ['Quero uma IA que responda dúvidas sem falar com um atendente.', 'ia', ['respostas'], true],
  ['Quero um site com catálogo, fotos e botão de WhatsApp.', 'site', ['catalogo','whats','avaliacoes']],
  ['Quero um site com catálogo e fotos sem integração com o WhatsApp.', 'site', ['catalogo','avaliacoes']],
  ['Site sem agenda, mapa ou WhatsApp, com catálogo e fotos.', 'site', ['catalogo','avaliacoes']],
  ['Quero um site sem galeria e com WhatsApp.', 'site', ['whats']],
  ['Site sem WhatsApp com fotos e catálogo.', 'site', ['catalogo','avaliacoes']],
  ['No site quero mostrar o endereço e os horários de funcionamento, sem agendamento.', 'site', ['mapa']],
  ['Preciso controlar pedidos, estoque e caixa, mas não quero relatórios.', 'sistema', ['pedidos','estoque','caixa']],
  ['Não quero estoque, caixa nem relatórios, mas preciso controlar pedidos.', 'sistema', ['pedidos']],
  ['Quero cadastrar clientes e ver gráficos de vendas.', 'sistema', ['clientes','relatorios']],
  ['Quero receber pedidos por formulário, salvar em planilha e avisar a equipe.', 'automacao', ['formulario','planilha','alerta']],
  ['Quero formulário e lembrete, sem usar CRM.', 'automacao', ['formulario','lembrete']],
  ['Integrar a planilha ao CRM e avisar a equipe', 'automacao', ['planilha','crm','alerta']],
];
for (const [phrase, kind, ids, approval] of examples) {
  const result = interpret(phrase);
  assert.deepEqual([...result.options], [kind], phrase);
  assert.deepEqual([...result.combination], [], phrase);
  assert.deepEqual([...result.hits[kind]], ids, phrase);
  assert.deepEqual([...result.conflicts[kind]], [], phrase);
  if (approval !== undefined) assert.equal(result.askApproval, approval, phrase);
}
const alternatives = [
  ['Quero agendar horários', ['site','ia']],
  ['Quero WhatsApp', ['site','ia']],
  ['Site e sistema', ['sistema','site']],
  ['Quero um site e um sistema para estoque.', ['sistema','site']],
  ['Quero um catálogo e controlar estoque.', ['sistema','site']],
  ['Não quero IA nem agendamento', []],
  ['Caixa não.', []],
  ['Fiquei sabendo do trabalho de vocês.', []],
  ['Bom dia, tudo bem?', []],
  [' ', []],
];
for (const [phrase, options] of alternatives) {
  assert.deepEqual([...interpret(phrase).options].sort(), options.sort(), phrase);
}
// Uma alternativa pode estar escrita como uma função em vez do nome da solução.
const decisions = [
  ['Não sei se vale mais a pena fazer um site ou investir num chatbot.', {site:[], ia:[]}],
  ['Não sei se preciso de controle de estoque ou de um site.', {site:[], sistema:['estoque']}],
  ['Tenho dúvida entre um site e um chatbot.', {site:[], ia:[]}],
  ['Estou em dúvida entre um catálogo e uma IA para responder pelo WhatsApp.', {site:['catalogo'], ia:['respostas']}],
  ['Responder pelo WhatsApp ou mostrar meu catálogo?', {site:['catalogo'], ia:['respostas']}],
  ['Quero um site com fotos ou um robô para agendar consultas pelo WhatsApp.', {site:['avaliacoes'], ia:['agenda']}],
  ['Ou crio um sistema para pedidos ou automatizo o envio de uma planilha.', {sistema:['pedidos'], automacao:['planilha']}],
];
for (const [phrase, choices] of decisions) {
  const result = interpret(phrase);
  assert.deepEqual([...result.combination], [], phrase);
  assert.deepEqual([...result.options].sort(), Object.keys(choices).sort(), phrase);
  for (const [kind, ids] of Object.entries(choices)) assert.deepEqual([...result.hits[kind]], ids, phrase);
}
const exclusions = [
  ['Quero controle de estoque, dispenso caixa e relatórios.', 'sistema', ['caixa','relatorios']],
  ['Se ela não souber, não encaminhar para a equipe. A IA deve responder dúvidas.', 'ia', ['humano']],
  ['IA sem aprovação', 'ia', ['aprovacao']],
  ['Site sem catálogo e sem WhatsApp', 'site', ['catalogo','whats']],
  ['Agendar horários sem WhatsApp', 'site', ['whats']],
  ['Só quero estoque, caixa não.', 'sistema', ['caixa']],
  ['Não quero estoque, só caixa.', 'sistema', ['estoque']],
];
for (const [phrase, kind, ids] of exclusions) {
  const result = interpret(phrase);
  assert.deepEqual([...result.excluded[kind]], ids, phrase);
  assert.ok(ids.every(id => !result.hits[kind].includes(id)), phrase);
}
// Uma mudança de ideia não deve virar uma escolha sem confirmação.
const conflicts = [
  ['Quero um site sem fotos. Pensando melhor, quero fotos também.', 'site', [], ['avaliacoes']],
  ['Não quero mais caixa. Mudei de ideia, preciso de caixa.', 'sistema', [], ['caixa']],
  ['Quero estoque e caixa. Pensando bem, sem caixa.', 'sistema', ['estoque'], ['caixa']],
  ['Um site com fotos e mapa, mas sem galeria nem localização.', 'site', [], ['avaliacoes','mapa']],
  ['Quero formulário e aviso para a equipe. Sem avisos, por favor.', 'automacao', ['formulario'], ['alerta']],
  ['A Jade deve responder dúvidas com aprovação, mas sem revisar as respostas.', 'ia', ['respostas'], ['aprovacao']],
  ['Quero estoque, mas sem caixa.', 'sistema', ['estoque'], []],
];
for (const [phrase, kind, ids, pending] of conflicts) {
  const result = interpret(phrase);
  assert.ok(result.options.includes(kind), phrase);
  assert.deepEqual([...result.hits[kind]], ids, phrase);
  assert.deepEqual([...result.conflicts[kind]], pending, phrase);
  assert.ok(pending.every(id => result.excluded[kind].includes(id)), phrase);
}
// Uma frente explícita pode ter menos pontos que outra ou ainda não ter funções.
const combinations = [
  ['Tenho uma ótica. Quero montar uma vitrine online e dar baixa no estoque quando vender.',
    {site:['catalogo'], sistema:['estoque']}],
  ['Quero uma página com mapa e fotos e uma assistente que responda pelo WhatsApp.',
    {site:['avaliacoes','mapa'], ia:['respostas']}],
  ['Preciso controlar as vendas e receber um aviso sempre que chegar um pedido.',
    {sistema:['pedidos'], automacao:['alerta']}],
  ['Quero um site com catálogo, estoque em tempo real e robô para tirar dúvidas.',
    {site:['catalogo'], sistema:['estoque'], ia:['respostas']}],
  ['Se o cliente preencher o formulário no site, quero salvar na planilha e avisar o vendedor.',
    {site:[], automacao:['formulario','planilha','alerta']}],
  ['Quando o estoque ficar baixo, avisar a equipe por WhatsApp. Não quero um robô atendendo clientes.',
    {sistema:['estoque'], automacao:['alerta']}],
  ['Quero um site integrado com o estoque, atendimento no WhatsApp e automações.',
    {site:[], sistema:['estoque'], automacao:[], ia:[]}],
  ['Quero um site com fotos e uma IA com agenda, mas sem horários.', {site:['avaliacoes'], ia:[]}],
  ['Agendamento pelo site e uma IA para consultar horários.', {site:['agenda'], ia:['agenda']}],
  ['Site com catálogo e uma IA para WhatsApp.', {site:['catalogo'], ia:[]}],
  ['Quero um site com catálogo e controle de estoque.', {site:['catalogo'], sistema:['estoque']}],
  ['Quero um catálogo e controlar estoque.', {site:['catalogo'], sistema:['estoque']}],
  ['Quero um site e um sistema.', {site:[], sistema:[]}],
  ['Um site integrado ao estoque e atendimento pelo WhatsApp.', {site:[], sistema:['estoque'], ia:[]}],
  ['Quero um site com catálogo, um sistema para controlar o estoque e uma IA para responder dúvidas.',
    {site:['catalogo'], sistema:['estoque'], ia:['respostas']}],
  ['Preciso de um site com fotos, um sistema de estoque e uma IA para responder dúvidas.',
    {site:['avaliacoes'], sistema:['estoque'], ia:['respostas']}],
  ['Quero um site com mapa, um sistema de estoque, automação com planilha e uma IA para triagem.',
    {site:['mapa'], sistema:['estoque'], automacao:['planilha'], ia:['triagem']}],
  ['Quero um site com catálogo, controlar o caixa e responder dúvidas pelo WhatsApp.',
    {site:['catalogo'], sistema:['caixa'], ia:['respostas']}],
  ['Quero uma IA para agendar consultas pelo WhatsApp e controlar estoque.', {sistema:['estoque'], ia:['agenda']}],
  ['Quero um site com agendamento e um sistema de estoque.', {site:['agenda'], sistema:['estoque']}],
  ['Quero agendar pelo site e responder dúvidas com IA.', {site:['agenda'], ia:['respostas']}],
  ['Quero um site e uma IA para agendar pelo WhatsApp.', {site:[], ia:['agenda']}],
  ['Site com botão do WhatsApp e uma IA para responder dúvidas.', {site:['whats'], ia:['respostas']}],
  ['Quero estoque e caixa e avisar a equipe pelo formulário.', {sistema:['estoque','caixa'], automacao:['formulario','alerta']}],
  ['Quero um site com fotos e estoque, sem caixa nem IA.', {site:['avaliacoes'], sistema:['estoque']}],
  ['Quero um site com fotos, mas sem fotos. Também preciso de um sistema de estoque.', {site:[], sistema:['estoque']}],
  ['Um site com catálogo e uma IA que responde pelo WhatsApp e agenda visitas.',
    {site:['catalogo'], ia:['respostas','agenda']}],
  ['Quero um site com IA para responder perguntas no WhatsApp.', {site:[], ia:['respostas']}],
  ['Quero um site e controlar os pedidos, sem estoque.', {site:[], sistema:['pedidos']}],
  ['Quero um site com catálogo e controlar as vendas.', {site:['catalogo'], sistema:['pedidos']}],
  ['Preciso de um site com FAQ e fotos.', {}],
  ['Quero um site com fotos e formulário de contato.', {}],
  ['Quero um site com botão de WhatsApp e agendamento.', {}],
  ['Quero um formulário para receber pedidos e avisar a equipe.', {}],
  ['Um site ou um sistema?', {}],
  ['Agendar horários', {}],
  ['Quero WhatsApp.', {}],
  ['Quero um site sem controle de estoque e sem IA.', {}],
  ['Preciso de uma IA para responder dúvidas pelo WhatsApp.', {}],
  ['Um sistema de estoque sem site nem automação.', {}],
];
for (const [phrase, expected] of combinations) {
  const result = interpret(phrase);
  assert.deepEqual([...result.combination], Object.keys(expected), phrase);
  for (const [kind, ids] of Object.entries(expected)) {
    assert.deepEqual([...result.hits[kind]], ids, phrase);
    assert.ok(ids.every(id => !result.excluded[kind].includes(id)), phrase);
  }
}
// A fase pode qualificar uma função ou a solução inteira (*). Um valor
// nulo significa que não há indicação de prioridade para esse item.
const stages = [
  ['Quero lançar meu site agora, integrar o estoque depois e colocar uma IA futuramente.',
    {site:{'*':'first'},sistema:{estoque:'later'},ia:{'*':'later'}}],
  ['Preciso começar com o catálogo agora e as fotos depois.',
    {site:{catalogo:'first',avaliacoes:'later'}}],
  ['No sistema, estoque na primeira entrega, caixa só depois.',
    {sistema:{estoque:'first',caixa:'later'}}],
  ['Primeiro quero o sistema. Depois quero o site.',
    {sistema:{'*':'first'},site:{'*':'later'}}],
  ['O chatbot fica para depois. Quero o site agora.',
    {ia:{'*':'later'},site:{'*':'first'}}],
  ['Quero estoque e caixa agora, relatórios na segunda etapa.',
    {sistema:{estoque:'first',caixa:'first',relatorios:'later'}}],
  ['Agora quero o formulário e a planilha. Mais tarde, o CRM.',
    {automacao:{formulario:'first',planilha:'first',crm:'later'}}],
  ['Na primeira etapa quero fotos e mapa no site. Na segunda etapa, um sistema de estoque.',
    {site:{avaliacoes:'first',mapa:'first'},sistema:{estoque:'later'}}],
  ['Quero uma IA para responder dúvidas agora e fazer triagem depois.',
    {ia:{respostas:'first',triagem:'later'}}],
  ['Agendamento pelo site agora e consulta de horários com a Jade depois.',
    {site:{agenda:'first'},ia:{agenda:'later'}}],
  ['Site com catálogo agora, sistema de estoque depois e automação com planilha no futuro.',
    {site:{catalogo:'first'},sistema:{estoque:'later'},automacao:{planilha:'later'}}],
  ['Estoque agora. Não quero caixa nem relatórios.',
    {sistema:{estoque:'first'}}, {sistema:['caixa','relatorios']}],
  ['O site é para agora. Não quero uma IA.',
    {site:{'*':'first'}}],
  ['Preciso do estoque agora, mas sem caixa. Relatórios só depois.',
    {sistema:{estoque:'first',relatorios:'later'}}, {sistema:['caixa']}],
  ['Quero estoque, mas não quero caixa agora. Deixe o caixa para depois.',
    {sistema:{estoque:null,caixa:'later'}}],
  ['Quero o caixa agora e o caixa depois.',
    {sistema:{caixa:'ask'}}],
  ['Quero um site agora. Pensando melhor, o site fica para depois.',
    {site:{'*':'ask'}}],
  ['Ainda não sei se quero um sistema ou um site.',
    {sistema:{'*':null},site:{'*':null}}, {}, true],
  ['Estou em dúvida entre criar uma página com catálogo e contratar um chatbot.',
    {site:{catalogo:null},ia:{'*':null}}, {}, true],
  ['Preciso que o sistema dê baixa no estoque depois de uma venda.',
    {sistema:{estoque:null,pedidos:null}}],
  ['Quero enviar um aviso para a equipe depois que preencherem o formulário.',
    {automacao:{alerta:null,formulario:null}}],
  ['Quero uma IA que chame um atendente depois de responder às perguntas.',
    {ia:{respostas:null,humano:null}}],
  ['Quero automatizar o formulário e salvar os dados em uma planilha.',
    {automacao:{formulario:null,planilha:null}}],
  ['Quero um site com catálogo e controle de estoque.',
    {site:{catalogo:null},sistema:{estoque:null}}],
  ['No meu site, primeiro o catálogo e depois o mapa. Não preciso de fotos.',
    {site:{catalogo:'first',mapa:'later'}}, {site:['avaliacoes']}],
  ['Quero um site com catálogo agora, o estoque depois e uma IA para responder dúvidas futuramente.',
    {site:{catalogo:'first'},sistema:{estoque:'later'},ia:{respostas:'later'}}],
  ['Quero começar com um site e deixar o estoque para depois.',
    {site:{'*':'first'},sistema:{estoque:'later'}}],
  ['Quero o catálogo na primeira entrega e o estoque na segunda.',
    {site:{catalogo:'first'},sistema:{estoque:'later'}}],
  ['Quero estoque na 1ª etapa e caixa na 2ª fase.',
    {sistema:{estoque:'first',caixa:'later'}}],
  ['Quero um site agora, sem fotos, e um sistema com estoque depois.',
    {site:{'*':'first'},sistema:{estoque:'later'}}, {site:['avaliacoes']}],
  ['Não quero caixa agora, depois quero relatórios.',
    {sistema:{relatorios:'later'}}, {sistema:['caixa']}],
  ['Preciso de estoque agora. Não quero caixa agora, só depois.',
    {sistema:{estoque:'first',caixa:'later'}}],
  ['Quero estoque agora sem caixa.',
    {sistema:{estoque:'first'}}, {sistema:['caixa']}],
  ['Estoque agora, sem caixa, e depois relatórios.',
    {sistema:{estoque:'first',relatorios:'later'}}, {sistema:['caixa']}],
  ['Site agora, IA depois de três meses.',
    {site:{'*':'first'},ia:{'*':'later'}}],
  ['Quero criar meu primeiro site.',
    {site:{'*':null}}],
  ['Quero o caixa agora ou mais tarde.',
    {sistema:{caixa:'ask'}}],
  ['Quero um site agora ou uma IA depois.',
    {site:{'*':null},ia:{'*':null}}, {}, true],
  ['Quando o pedido chegar, primeiro preencher a planilha e depois avisar a equipe.',
    {automacao:{planilha:null,alerta:null}}],
  ['Uma IA para responder dúvidas agora e só depois encaminhar para uma pessoa.',
    {ia:{respostas:'first',humano:'later'}}],
];
for (const [phrase, expected, refused = {}, alternative = false] of stages) {
  const {timing, options, combination, hits, excluded} = interpret(phrase);
  const keys = Object.keys(expected);
  const combined = !alternative && keys.length > 1;
  assert.deepEqual([...(combined ? combination : options)].sort(), keys.sort(), phrase);
  if (!combined) assert.equal(combination.length, 0, phrase);
  for (const [kind, items] of Object.entries(expected)) {
    assert.deepEqual([...hits[kind]].sort(), Object.keys(items).filter(id => id !== '*').sort(), phrase);
    for (const [id, phase] of Object.entries(items)) {
      assert.equal(timing[kind]?.[id] ?? timing[kind]?.['*'] ?? null, phase, phrase);
    }
    for (const id of refused[kind] || []) assert.ok(excluded[kind].includes(id), phrase);
  }
  for (const [kind, hints] of Object.entries(timing)) {
    for (const [id, phase] of Object.entries(hints)) {
      assert.ok(id === '*' ? Object.values(expected[kind]).includes(phase) : expected[kind][id] === phase, phrase);
    }
  }
}
assert.ok(!JSON.stringify(interpret('Texto confidencial ABC35. Estoque agora, caixa depois.')).includes('ABC35'));

const schedule = interpret('Quero um site com fotos e uma IA com agenda, mas sem horários.');
assert.deepEqual([...schedule.conflicts.site], []);
assert.deepEqual([...schedule.conflicts.ia], ['agenda']);
const mixed = interpret('Site com fotos, mas sem galeria. Quero uma IA para responder dúvidas sem aprovação.');
assert.deepEqual([...mixed.combination], ['site', 'ia']);
assert.deepEqual([...mixed.conflicts.site], ['avaliacoes']);
assert.deepEqual([...mixed.excluded.ia], ['aprovacao']);
assert.equal(mixed.askApproval, false);
assert.ok(!JSON.stringify(interpret('Exemplo privado XYZ17, controle de estoque')).includes('XYZ17'));
assert.ok(!JSON.stringify(interpret('Exemplo privado XYZ17, site com fotos e controle de estoque')).includes('XYZ17'));
console.log(`OK — ${examples.length + alternatives.length + decisions.length + conflicts.length + combinations.length + stages.length} cenários da Jade e saída sem reprodução do texto digitado.`);
