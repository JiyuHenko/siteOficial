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
| `cm_labs_etapa` | Etapa realizada em `/labs` | 1 para pedido confirmado, 2 para pagamento integral, 3 para estorno e 4 para resumo pronto. Na venda parcelada, receber a entrada ou simular atraso mantém a etapa 1. Estornar a entrada pode levar da etapa 1 à 3. Cada etapa conta no máximo uma vez por carregamento. |
| `cm_agenda_etapa` | Etapa realizada em `/labs-agenda` | 1 para horário proposto, 2 para confirmação, 3 para remarcação confirmada, 4 para cancelamento e 5 para vaga ocupada por outra pessoa da lista de espera. Cada etapa conta no máximo uma vez por carregamento. |
| `cm_projeto_etapa` | Etapa realizada em `/monte-seu-projeto` | 1 para início da configuração, 2 para escolha do escopo, 3 para revisão do briefing e 4 para cópia ou download. Apenas abrir a página não conta como início. Cada etapa conta no máximo uma vez por carregamento. |
| `cm_guia_aberto` | Abertura do guia da Jade | A origem é a seção do site em que o guia abriu. As respostas intermediárias não geram eventos da Custom Mind. |
| `cm_jornada_clique` | Clique em uma sugestão identificada por `data-jornada-link` | Identifica a categoria do destino. Um clique não comprova o carregamento da página de destino. |
| `cm_desempenho` | Primeiro momento em que a página é ocultada ou deixada, nos navegadores compatíveis | Uma amostra das métricas disponíveis durante a primeira exibição. |
| `cm_portfolio_tela` | Escolha de um recorte em uma comparação das telas | O número do botão vai em `cm_etapa` de 1 a 3. |
| `cm_portfolio_percurso` | Avanço ou retorno no percurso de um projeto por botão, seta do teclado ou gesto horizontal | Cada mudança pode se repetir. |
| `cm_contato_aberto` | Montagem do formulário em `/contato` | Indica o assunto inicial. O visitante pode mudar de assunto. |
| `cm_whatsapp_intencao` | Clique num link de WhatsApp ou confirmação de um formulário válido para abrir o WhatsApp | Cada tentativa conta. Não há confirmação de abertura do aplicativo, mensagem entregue, venda ou pagamento. |

Todos os eventos têm quatro parâmetros comuns. Cada disparo redefine os valores desses parâmetros.

- `cm_origem` identifica a área do site. Os valores são `inicio`, `vitrine`, `produto`, `diagnostico`, `portfolio`, `contato`, `labs`, `configurador`, `servicos` e `institucional`. Os links do guia da Jade usam `guia`. Na home, a simulação conserva a área em que foi aberta pela primeira vez, mesmo se for concluída em outra área.
- `cm_produto` indica o contexto de produto. Pode ser `jade`, `loja-inteligente`, `zuri` ou `geral`. No contato, a intenção considera o assunto selecionado naquele momento.
- `cm_etapa` vai de 1 a 6 no diagnóstico, de 1 a 4 no configurador e no experimento de pedidos e de 1 a 5 no de agenda. Em `cm_whatsapp_intencao`, o valor 6 identifica o formulário do diagnóstico e o valor 3 identifica o do briefing. Em `cm_portfolio_tela`, indica a posição escolhida de 1 a 3. Atalhos genéricos e demais eventos usam 0.
- `cm_direcao` vale `anterior` ou `proximo` nos botões de percurso e `nenhuma` nos demais eventos.

Os campos adicionais são específicos do evento. Leia-os apenas no disparo correspondente, pois o GTM pode reter o último valor de cada variável na página.

- Apenas `cm_jornada_clique` acrescenta `cm_destino`, limitado a `servico`, `produto`, `projeto`, `contato`, `resultado`, `labs` e `configurador`. O link pode conter elementos internos, como ícones. Valores desconhecidos são ignorados. A medição não acessa o perfil do diagnóstico.
- Apenas `cm_desempenho` acrescenta `cm_lcp_ms` e `cm_cls`. Um campo sem medição recebe `null`. Descarte esses campos ao enviar dados para o destino e preserve valores observados iguais a zero.

## Como analisar

Para localizar uma possível desistência, compare quantas vezes cada etapa apareceu em relação à anterior no mesmo período e dispositivo. A maior queda sugere onde investigar. Não há evento de saída nem registro da resposta escolhida. Uma recarga inicia outra contagem.

Para avaliar as demonstrações, divida as conclusões pelos inícios do mesmo produto e origem. Separe a home, onde abrir a simulação já conta, das páginas de produto, que exigem uma interação. Para analisar a passagem do resultado ao WhatsApp, filtre as intenções por `cm_origem = diagnostico` e `cm_etapa = 6`. Como cliques podem se repetir, use um funil de etapas ordenadas por sessão na ferramenta de análise se quiser medir a proporção de sessões que avançaram.

Os dois experimentos usam `cm_origem = labs`. Separe os relatórios por nome de evento. Uma confirmação na agenda pode terminar sem remarcação ou cancelamento. A etapa 5 mede a ocupação de uma vaga na simulação. Nenhum evento envia data, horário, setor ou dados de uma pessoa.

No configurador, compare a revisão do briefing com o início da configuração. Depois da revisão, acompanhe separadamente as cópias ou downloads e as tentativas de abrir o WhatsApp pelo formulário de orçamento. Para estas últimas, filtre `cm_whatsapp_intencao` por `cm_origem = configurador` e `cm_etapa = 3`. A mesma pessoa pode fazer as duas coisas ou abrir o WhatsApp sem copiar o briefing. A medição ignora o texto e as opções escolhidas.

Para avaliar o guia da Jade, compare os cliques de saída em `cm_jornada_clique` com `cm_origem = guia` e as aberturas em `cm_guia_aberto`. Esse valor de origem é exclusivo dos links do guia. A relação indica uso dos atalhos, sem identificar visitantes únicos ou vendas.

Compare os cliques em sugestões por `cm_origem` e `cm_destino` para ver quais caminhos as pessoas escolhem. Aberturas e cliques podem se repetir. O evento de sugestão não inclui setor, respostas, URL ou nome de cliente.

### Desempenho durante a visita

O navegador fornece as amostras por `PerformanceObserver`. A observação ocorre na página principal, começa em carregamentos visíveis e usa entradas já disponíveis. Os observadores param no primeiro `visibilitychange` para oculto ou `pagehide`. Voltar à mesma página pelo cache do navegador não gera outra amostra. Páginas iniciadas em segundo plano, pré-renderizadas, sem pintura confirmada ou sem APIs compatíveis podem ficar sem amostra. Não há garantia de entrega quando uma aba é fechada.

- `cm_lcp_ms` é o instante, em milissegundos desde o início da navegação, da última entrada de maior conteúdo exibido (LCP).
- `cm_cls` mede a instabilidade visual (CLS), sem unidade. Soma os deslocamentos inesperados em grupos de até cinco segundos com intervalos menores que um segundo e registra o maior grupo. Exclui deslocamentos com interação recente identificada pelo navegador.

Analise o percentil 75 de cada métrica por tipo de página e dispositivo, acompanhando também o número de amostras disponíveis. Como referência, [o guia Web Vitals](https://web.dev/articles/vitals?hl=pt-br) considera bons LCP de até 2.500 ms e CLS de até 0,1. A medição feita pelo site é parcial e pode divergir dos dados de campo do Chrome. O script não calcula INP.

## Rascunho de importação para o GTM

O gerador cria um JSON no formato de exportação v2 de contêiner Web. Não acessa as contas, não publica tags e não cria um fluxo GA4. É um rascunho para revisão. A aceitação pelo importador, a configuração de consentimento e o recebimento em um fluxo real precisam de validação na conta.

Na raiz do repositório, forneça em `GA4_ID` o ID de medição do fluxo da Web de teste, com prefixo `G-`. Salve o arquivo fora da pasta publicada. Use o identificador de medição, nunca um segredo de API.

```bash
read -r -p 'ID de medição do fluxo de teste do GA4: ' GA4_ID
node scripts/gerar-gtm.mjs "$GA4_ID" > ../custom-mind-gtm.json
```

O arquivo contém oito tags de evento GA4 pausadas, cada uma com seu acionador. Há um grupo para navegação e contato, um para pedidos no Labs, um para a agenda no Labs, um para o configurador de projetos, um para sugestões e três mutuamente exclusivos para desempenho. Eles separam LCP e CLS disponíveis em conjunto ou isoladamente. O valor zero é válido. Os filtros aceitam nomes de eventos e categorias conhecidos, o domínio oficial e as rotas de `.harness/site/site-content.json`, exceto perfis individuais de clientes. Gere outra versão ao adicionar páginas ou eventos. Para testar em outro domínio, revise os filtros e o valor de `page_location` em uma cópia de teste.

### Preparação e consentimento

1. Confira se a página carrega o contêiner e se a tag do Google para o fluxo correto já existe. O rascunho inclui apenas eventos. Nas páginas sem contêiner a fila fica local. As páginas individuais dos clientes, o configurador da Loja Inteligente em `/configurator/` e o checkout não usam o script de eventos.
2. Configure a plataforma de consentimento antes das tags de medição. Comece com `analytics_storage` negado e a variável da camada de dados `cm_analytics_consent` ausente ou igual a `denied`. Só depois de consentimento expresso, a plataforma deve conceder `analytics_storage` e informar `granted` em `cm_analytics_consent`. Ao revogar, volte ambos a negado. Atualize os dois sinais em cada carregamento. A opção de personalização do diagnóstico não concede consentimento para medição.
3. Sem esses sinais, mantenha as tags pausadas. Os eventos anteriores ao consentimento não são reenviados pelo script. Revise também o consentimento da tag do Google e das tags preexistentes. O rascunho não as altera.
4. Exporte uma cópia do contêiner e abra um espaço de trabalho de teste. Em **Administrador → Importar contêiner**, selecione o arquivo, escolha **Mesclar** e revise as diferenças. Evite substituir o contêiner existente. Verifique conflitos de nomes, variáveis integradas traduzidas, acionadores sobrepostos e conversões duplicadas.
5. Confira cada tag. Verifique o ID de medição, o nome dinâmico `{{Event}}`, os parâmetros, os filtros e a exigência adicional de `analytics_storage`. Mantenha o ID de produção fora do repositório.

### Prévia antes de publicar

Despause as novas tags somente no espaço de teste, sem publicar. Abra **Visualizar** no GTM com o Tag Assistant. Confirme em nova sessão que nenhuma dessas tags dispara antes da escolha, com recusa ou após revogação. Depois, com consentimento e dados fictícios, use a depuração do GA4 e verifique os casos seguintes.

- Complete uma demonstração e reinicie. Deve haver um início e uma conclusão.
- Avance e volte no diagnóstico, confira as etapas de 1 a 6 e abra uma sugestão. Só o evento de sugestão deve incluir `cm_destino`.
- Abra uma sugestão marcada com `data-jornada-link="labs"`. Confira se o evento `cm_jornada_clique` registra `cm_destino = labs`.
- Em `/labs`, registre uma venda, faça um estorno e gere o resumo. Só `cm_labs_etapa` deve registrar o avanço desse experimento.
- Em `/labs-agenda`, proponha um horário, confirme, remarque, cancele e ocupe a vaga com a lista de espera. Confira as cinco etapas em `cm_agenda_etapa`. Em ambos os experimentos, cada etapa realizada deve aparecer uma única vez por carregamento, sem detalhes das simulações.
- Abra um atalho do configurador e confirme `cm_destino = configurador`. Em `/monte-seu-projeto`, escolha o escopo, revise o briefing e teste a cópia e o download. Confira se cada etapa de `cm_projeto_etapa` aparece uma única vez. No formulário de orçamento, confirme que a intenção de abrir o WhatsApp usa a etapa 3 e que o atalho do cabeçalho usa 0.
- Troque de aba após carregar a página. Deve disparar no máximo uma tag de desempenho, com as métricas disponíveis.
- Confira os parâmetros das requisições. O rascunho define `page_location` apenas com o domínio e o caminho permitido e define `page_referrer` vazio. Verifique se nenhuma outra tag ou recurso automático envia parâmetros de consulta, fragmentos, URLs de WhatsApp ou campos digitados.

Para relatórios no GA4, registre categorias como dimensões personalizadas e métricas numéricas como métricas personalizadas com escopo de evento. Antes de publicar, revise novamente os IDs, o consentimento e os resultados da prévia com o responsável pela conta.

## Privacidade

Esta instrumentação só registra categorias predefinidas e números de desempenho. Não inclui respostas, texto de formulários, perfis, nomes, e-mails, telefones ou URLs. Ao abrir o WhatsApp por um formulário, a mensagem passa a compor o endereço enviado à plataforma. Revise as tags externas e a medição automática de cliques e formulários para evitar transmitir endereços com mensagens, parâmetros de consulta ou conteúdo digitado. Verifique os controles de consentimento antes de ativar qualquer destino.
