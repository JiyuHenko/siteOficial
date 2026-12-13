# Interesse, contato e desempenho do site

O script `assets/js/insights.js` publica eventos na fila `window.dataLayer` das páginas que usam o rodapé institucional. Ele não instala tags, envia requisições ou cria identificadores. A fila em memória, sozinha, não produz um histórico de visitas. A coleta depende das configurações e do consentimento aplicáveis ao Google Tag Manager (GTM) e ao destino escolhido.

## Situação verificada

Em 13 de dezembro de 2026, o contêiner público `GTM-MF32WD9H` mostrava uma tag do Google Ads e uma conversão acionada por `gtm.formSubmit`. O script público consultado não mostrava um destino GA4 direto nem acionadores dos eventos `cm_*`. Destinos vinculados e o recebimento de eventos só podem ser confirmados nas contas correspondentes. A configuração pode mudar independentemente do site.

O envio de um formulário para abrir o WhatsApp pode acionar a conversão de formulário já existente. Não some essa conversão às intenções de clique para estimar vendas.

## O que cada evento conta

| Evento | Quando ocorre | Como interpretar |
| --- | --- | --- |
| `cm_diagnostico_inicio` | Primeira pergunta exibida | Etapa 1. Inclui quem abre a página sem responder. |
| `cm_diagnostico_etapa` | Pergunta 2, 3, 4 ou 5 exibida | Uma vez por etapa a cada carregamento da página. |
| `cm_diagnostico_resultado` | Recomendação exibida | Etapa 6. Revisar e repetir não soma outro resultado na mesma página. |
| `cm_demo_inicio` | Abertura da simulação na home ou primeira interação no simulador da página do produto | Uma vez por produto a cada carregamento. Inclui abertura por link direto na home. |
| `cm_demo_conclusao` | Primeira resposta aprovada ou escrita e confirmada, venda simulada ou seleção da Zuri aprovada | Conta a primeira conclusão por produto na página. Desfazer, reiniciar ou trocar de exemplo não gera nova conclusão. |
| `cm_jornada_clique` | Clique em uma sugestão identificada por `data-jornada-link` | Identifica a categoria do destino. Um clique não comprova o carregamento da página de destino. |
| `cm_desempenho` | Primeiro momento em que a página é ocultada ou deixada, nos navegadores compatíveis | Uma amostra das métricas disponíveis durante a primeira exibição. |
| `cm_portfolio_tela` | Escolha de um recorte em uma comparação das telas | O número do botão vai em `cm_etapa` de 1 a 3. |
| `cm_portfolio_percurso` | Avanço ou retorno no percurso de um projeto por botão, seta do teclado ou gesto horizontal | Cada mudança pode se repetir. |
| `cm_contato_aberto` | Montagem do formulário em `/contato` | Indica o assunto inicial. O visitante pode mudar de assunto. |
| `cm_whatsapp_intencao` | Clique num link de WhatsApp ou confirmação de um formulário válido para abrir o WhatsApp | Cada tentativa conta. Não há confirmação de abertura do aplicativo, mensagem entregue, venda ou pagamento. |

Todos os eventos têm quatro parâmetros comuns. Cada disparo redefine os valores desses parâmetros.

- `cm_origem` identifica a área do site. Os valores são `inicio`, `vitrine`, `produto`, `diagnostico`, `portfolio`, `contato`, `servicos` e `institucional`. Na home, a simulação conserva a área em que foi aberta pela primeira vez, mesmo se for concluída em outra área.
- `cm_produto` indica o contexto de produto. Pode ser `jade`, `loja-inteligente`, `zuri` ou `geral`. No contato, a intenção considera o assunto selecionado naquele momento.
- `cm_etapa` vai de 1 a 6 no diagnóstico. Em `cm_whatsapp_intencao`, o valor 6 identifica o formulário com o resumo do resultado. Em `cm_portfolio_tela`, indica a posição escolhida de 1 a 3. Atalhos genéricos e demais eventos usam 0.
- `cm_direcao` vale `anterior` ou `proximo` nos botões de percurso e `nenhuma` nos demais eventos.

Os campos adicionais são específicos do evento. Leia-os apenas no disparo correspondente, pois o GTM pode reter o último valor de cada variável na página.

- Apenas `cm_jornada_clique` acrescenta `cm_destino`, limitado a `servico`, `produto`, `projeto`, `contato` e `resultado`. O link pode conter elementos internos, como ícones. Valores desconhecidos são ignorados. A medição não acessa o perfil do diagnóstico.
- Apenas `cm_desempenho` acrescenta `cm_lcp_ms` e `cm_cls`. Um campo sem medição recebe `null`. Descarte esses campos ao enviar dados para o destino e preserve valores observados iguais a zero.

## Como analisar

Para localizar uma possível desistência, compare quantas vezes cada etapa apareceu em relação à anterior no mesmo período e dispositivo. A maior queda sugere onde investigar. Não há evento de saída nem registro da resposta escolhida. Uma recarga inicia outra contagem.

Para avaliar as demonstrações, divida as conclusões pelos inícios do mesmo produto e origem. Separe a home, onde abrir a simulação já conta, das páginas de produto, que exigem uma interação. Para analisar a passagem do resultado ao WhatsApp, filtre as intenções por `cm_origem = diagnostico` e `cm_etapa = 6`. Como cliques podem se repetir, use um funil de etapas ordenadas por sessão na ferramenta de análise se quiser medir a proporção de sessões que avançaram.

Compare os cliques em sugestões por `cm_origem` e `cm_destino` para ver quais caminhos as pessoas escolhem. Aberturas e cliques podem se repetir. O evento de sugestão não inclui setor, respostas, URL ou nome de cliente.

### Desempenho durante a visita

O navegador fornece as amostras por `PerformanceObserver`. A observação ocorre na página principal, começa em carregamentos visíveis e usa entradas já disponíveis. Os observadores param no primeiro `visibilitychange` para oculto ou `pagehide`. Voltar à mesma página pelo cache do navegador não gera outra amostra. Páginas iniciadas em segundo plano, pré-renderizadas, sem pintura confirmada ou sem APIs compatíveis podem ficar sem amostra. Não há garantia de entrega quando uma aba é fechada.

- `cm_lcp_ms` é o instante, em milissegundos desde o início da navegação, da última entrada de maior conteúdo exibido (LCP).
- `cm_cls` mede a instabilidade visual (CLS), sem unidade. Soma os deslocamentos inesperados em grupos de até cinco segundos com intervalos menores que um segundo e registra o maior grupo. Exclui deslocamentos com interação recente identificada pelo navegador.

Analise o percentil 75 de cada métrica por tipo de página e dispositivo, acompanhando também o número de amostras disponíveis. Como referência, [o guia Web Vitals](https://web.dev/articles/vitals?hl=pt-br) considera bons LCP de até 2.500 ms e CLS de até 0,1. A medição feita pelo site é parcial e pode divergir dos dados de campo do Chrome. O script não calcula INP.

## Como ligar ao GTM e conferir

1. Confira se a página já carrega o contêiner `GTM-MF32WD9H` e se existe uma tag de destino configurada, como o GA4. Em páginas sem o contêiner, como `/solucoes` e os guias de comércio e saúde, a fila permanece local. As páginas individuais dos clientes, o configurador e o checkout ficaram fora deste script.
2. Crie quatro variáveis da camada de dados com os nomes dos parâmetros comuns. Para os eventos de navegação e contato, use o acionador de evento personalizado com expressão regular `^cm_(diagnostico_inicio|diagnostico_etapa|diagnostico_resultado|demo_inicio|demo_conclusao|portfolio_percurso|portfolio_tela|contato_aberto|whatsapp_intencao)$`.
3. Use outro acionador para o nome exato `cm_jornada_clique` e inclua a variável `cm_destino` apenas nessa tag. Para `cm_desempenho`, use um terceiro acionador e inclua apenas as métricas disponíveis, além da origem. Mantenha os dois eventos fora do acionador geral para evitar duplicação.
4. No GA4, use a variável integrada `{{Event}}` como nome de evento. Mapeie os parâmetros e confira se já existe uma tag enviando os mesmos eventos. Para relatórios, registre as categorias como dimensões personalizadas e as métricas numéricas como métricas personalizadas com escopo de evento.
5. No modo de visualização, complete uma simulação, reinicie e confirme que há um início e uma conclusão. Avance e volte no diagnóstico, confira as etapas de 1 a 6 e siga uma sugestão. Troque de aba após carregar a página para conferir a amostra de desempenho. Use exemplos fictícios. Antes de publicar alterações no contêiner, confirme o recebimento em modo de depuração e confira os controles de consentimento.

## Privacidade

Esta instrumentação só registra categorias predefinidas e números de desempenho. Não inclui respostas, texto de formulários, perfis, nomes, e-mails, telefones ou URLs. Ao abrir o WhatsApp por um formulário, a mensagem passa a compor o endereço enviado à plataforma. Revise as tags externas e a medição automática de cliques e formulários para evitar transmitir endereços com mensagens, parâmetros de consulta ou conteúdo digitado. Verifique os controles de consentimento antes de ativar qualquer destino.
