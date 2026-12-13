# Interesse em produtos e intenção de contato

O script `assets/js/insights.js` publica eventos na fila `window.dataLayer` das páginas que usam o rodapé institucional. Ele não instala tags, envia requisições ou cria identificadores. A fila em memória, sozinha, não produz um histórico de visitas. A coleta depende das configurações e do consentimento aplicáveis ao Google Tag Manager (GTM) e ao destino escolhido.

## O que cada evento conta

| Evento | Quando ocorre | Como interpretar |
| --- | --- | --- |
| `cm_diagnostico_inicio` | Primeira pergunta exibida | Etapa 1. Inclui quem abre a página sem responder. |
| `cm_diagnostico_etapa` | Pergunta 2, 3, 4 ou 5 exibida | Uma vez por etapa a cada carregamento da página. |
| `cm_diagnostico_resultado` | Recomendação exibida | Etapa 6. Revisar e repetir não soma outro resultado na mesma página. |
| `cm_demo_inicio` | Abertura da simulação na home ou primeira interação no simulador da página do produto | Uma vez por produto a cada carregamento. Inclui abertura por link direto na home. |
| `cm_demo_conclusao` | Primeira resposta aprovada ou escrita e confirmada, venda simulada ou seleção da Zuri aprovada | Conta a primeira conclusão por produto na página. Desfazer, reiniciar ou trocar de exemplo não gera nova conclusão. |
| `cm_portfolio_percurso` | Avanço ou retorno no percurso de um projeto por botão, seta do teclado ou gesto horizontal | Cada mudança pode se repetir. |
| `cm_contato_aberto` | Montagem do formulário em `/contato` | Indica o assunto inicial. O visitante pode mudar de assunto. |
| `cm_whatsapp_intencao` | Clique num link de WhatsApp ou confirmação de um formulário válido para abrir o WhatsApp | Cada tentativa conta. Não há confirmação de abertura do aplicativo, mensagem entregue, venda ou pagamento. |

Os eventos sempre incluem quatro parâmetros. Cada disparo redefine os valores para evitar herdar dados do evento anterior.

- `cm_origem` identifica a área do site. Os valores são `inicio`, `vitrine`, `produto`, `diagnostico`, `portfolio`, `contato`, `servicos` e `institucional`. Na home, a simulação conserva a área em que foi aberta pela primeira vez, mesmo se for concluída em outra área.
- `cm_produto` indica o contexto de produto. Pode ser `jade`, `loja-inteligente`, `zuri` ou `geral`. No contato, a intenção considera o assunto selecionado naquele momento.
- `cm_etapa` vai de 1 a 6 no diagnóstico. Em `cm_whatsapp_intencao`, o valor 6 identifica o formulário com o resumo do resultado. Atalhos genéricos e demais eventos usam 0.
- `cm_direcao` vale `anterior` ou `proximo` nos botões de percurso e `nenhuma` nos demais eventos.

## Como analisar

Para localizar uma possível desistência, compare quantas vezes cada etapa apareceu em relação à anterior no mesmo período e dispositivo. A maior queda sugere onde investigar. Não há evento de saída nem registro da resposta escolhida. Uma recarga inicia outra contagem.

Para avaliar as demonstrações, divida as conclusões pelos inícios do mesmo produto e origem. Separe a home, onde abrir a simulação já conta, das páginas de produto, que exigem uma interação. Para analisar a passagem do resultado ao WhatsApp, filtre as intenções por `cm_origem = diagnostico` e `cm_etapa = 6`. Como cliques podem se repetir, use um funil de etapas ordenadas por sessão na ferramenta de análise se quiser medir a proporção de sessões que avançaram.

## Como ligar ao GTM e conferir

1. Confira se a página já carrega o contêiner `GTM-MF32WD9H` e se existe uma tag de destino configurada, como o GA4. Em páginas sem o contêiner, como `/solucoes` e os guias de comércio e saúde, a fila permanece local. As páginas individuais dos clientes, o configurador e o checkout ficaram fora deste script.
2. Crie no GTM quatro variáveis da camada de dados com os nomes dos parâmetros acima. Crie um acionador de evento personalizado com a opção de expressão regular e a lista fechada `^cm_(diagnostico_inicio|diagnostico_etapa|diagnostico_resultado|demo_inicio|demo_conclusao|portfolio_percurso|contato_aberto|whatsapp_intencao)$`.
3. Se o destino for o GA4, use uma tag de evento com o nome da variável integrada `{{Event}}` e mapeie os quatro parâmetros para as variáveis criadas. Confira se já há uma tag enviando os mesmos eventos para evitar duplicação. Para analisar os parâmetros em relatórios, cadastre as dimensões personalizadas com escopo de evento.
4. No modo de visualização, complete uma simulação, reinicie e confirme que há um início e uma conclusão. Avance e volte no diagnóstico e confira as etapas de 1 a 6. Use apenas dados fictícios. Confira se o destino recebe os eventos no modo de depuração antes de publicar alterações no contêiner.

## Privacidade

Esta instrumentação só registra categorias predefinidas. Não inclui respostas, texto de formulários, perfis, nomes, e-mails, telefones ou URLs. Ao abrir o WhatsApp por um formulário, a mensagem passa a compor o endereço enviado à plataforma. Revise as tags externas e a medição automática de cliques e formulários para evitar transmitir endereços com mensagens, parâmetros de consulta ou conteúdo digitado. Verifique os controles de consentimento antes de ativar qualquer destino.
