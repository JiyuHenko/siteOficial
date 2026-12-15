import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = {};
vm.runInNewContext(readFileSync('assets/js/jade-intencao.js','utf8'), {window});
const interpret = window.CMJadeInterpretar;
const examples = [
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
  assert.deepEqual([...result.hits[kind]], ids, phrase);
  if (approval !== undefined) assert.equal(result.askApproval, approval, phrase);
}
const alternatives = [
  ['Quero agendar horários', ['site','ia']],
  ['Quero WhatsApp', ['site','ia']],
  ['Site e sistema', ['sistema','site']],
  ['Não quero IA nem agendamento', []],
  ['Bom dia, tudo bem?', []],
  [' ', []],
];
for (const [phrase, options] of alternatives) {
  assert.deepEqual([...interpret(phrase).options].sort(), options.sort(), phrase);
}
assert.ok(!JSON.stringify(interpret('Exemplo privado XYZ17, controle de estoque')).includes('XYZ17'));
console.log(`OK — ${examples.length + alternatives.length} cenários da Jade e saída sem reprodução do texto digitado.`);
