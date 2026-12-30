# Custom Mind · Site oficial e roadmap

**Atualizado em 30 de dezembro de 2026** · [Site oficial](https://www.custommind.com.br/) · [Repositório](https://github.com/JiyuHenko/siteOficial) · [Versão de referência após a PR #53](https://github.com/JiyuHenko/siteOficial/commit/d327ebfa8d1e9bfe9b3216be27a7fc1403199ca1)

## Onde paramos

Agora dá para testar uma operação e transformar o exemplo em um pedido de orçamento. Os dados da demonstração ficam de fora. A pessoa escolhe as funções, define a primeira entrega e revisa a mensagem antes de compartilhar.

1. **[Jade e prioridades](https://www.custommind.com.br/monte-seu-projeto#jade)** · A [PR #39](https://github.com/JiyuHenko/siteOficial/pull/39) separou as etapas por tarefa de integração. Teste “Etapas no CRM” e “Etapas no site”. Experimente consultar o histórico na primeira entrega e registrar conversas depois. Também dá para deixar a etapa em aberto. Em Prioridades, use “Integrar meu CRM” ou “Integrar meu site” para começar manualmente com o atendimento por IA.
2. **[Pedidos](https://www.custommind.com.br/labs#pedido) e [Agenda](https://www.custommind.com.br/labs-agenda#agenda)** · A [PR #40](https://github.com/JiyuHenko/siteOficial/pull/40) acrescentou “Montar projeto” ao final das duas simulações. O contato direto permanece disponível. O configurador explica quais funções selecionou. “Começar sem o exemplo” retorna ao diagnóstico ativo ou ao padrão da página. Em Prioridades, a pessoa pode aproveitar e editar uma frase sobre reserva ou remarcação.
3. **[Jade + sistema](https://www.custommind.com.br/monte-seu-projeto#labs-pedido)** · A [PR #41](https://github.com/JiyuHenko/siteOficial/pull/41) acrescentou a primeira prévia conjunta. Aprove a resposta e reserve a bolsa. A quantidade disponível passa de 18 para 17. Simule o pagamento de R$ 90 e confira a entrada no caixa, de R$ 250 para R$ 340. Desmarque “Caixa” e teste de novo. Desta vez, a demonstração se encerra na reserva. Alternar entre as abas de IA e sistema conserva a etapa enquanto a prévia conjunta está aberta.
4. **[Jade + site](https://www.custommind.com.br/monte-seu-projeto#labs-agenda)** · A [PR #42](https://github.com/JiyuHenko/siteOficial/pull/42) acrescentou a prévia da agenda compartilhada. Clique em “Incluir site com agendamento”. Proponha a troca das 09:00 para 11:30 ou 15:00 e confira os dois canais. As 09:00 só ficam livres depois da confirmação. “Incluir no orçamento” acrescenta uma frase editável sobre usar a mesma agenda, sem os horários do exemplo.
5. **[Vendas parceladas](https://www.custommind.com.br/labs#pedido)** · A [PR #43](https://github.com/JiyuHenko/siteOficial/pull/43) ampliou o pedido do Labs. Escolha “Em 2 vezes”, reservando duas camisetas. Na retirada, o estoque passa de quatro a duas peças, o caixa passa de R$ 240 a R$ 320 e ficam R$ 80 a receber. “Simular atraso” mantém esses valores. Devolver agora estorna a entrada e cancela a segunda parcela. Se a cliente pagar o restante, o caixa chega a R$ 400. O [atalho do resumo](https://www.custommind.com.br/monte-seu-projeto#labs-parcelas) oferece uma sugestão de controle de parcelas em Prioridades, quando o projeto inclui pedidos e caixa. Só a escolha explícita acrescenta a frase.
6. **[Catálogo e estoque](https://www.custommind.com.br/monte-seu-projeto#catalogo-estoque)** · Na [PR #44](https://github.com/JiyuHenko/siteOficial/pull/44), a prévia “Site + sistema” liga a vitrine e o saldo de uma loja fictícia. Reserve a última peça e tente reservar outra vez. A vitrine indica “Indisponível” e a segunda tentativa é bloqueada. Cancele a reserva para liberar a peça. O atalho também aparece na [página de comércio](https://www.custommind.com.br/tecnologia-para-comercio) e entre os exemplos da Jade. A sugestão de integração só entra no orçamento se a pessoa escolher.
7. **Desempenho dos perfis de clientes** · A [PR #45](https://github.com/JiyuHenko/siteOficial/pull/45) reuniu as 23 folhas da base v3 no arquivo que os nove perfis já carregavam. Em uma visita sem cache, cada página faz 23 requisições de CSS a menos. O HTML, as imagens e as folhas individuais dos clientes não mudaram. A verificação do site confere a sincronização do arquivo publicado.
8. **[A Jade e a última peça](https://www.custommind.com.br/monte-seu-projeto#catalogo-jade)** · A [PR #46](https://github.com/JiyuHenko/siteOficial/pull/46) ligou a resposta da Jade ao saldo que aparece na vitrine e no sistema. Aprove a resposta e reserve a última unidade. A Jade oferece outros modelos e a equipe precisa revisar o novo texto. Uma tentativa de reserva bloqueada mantém a aprovação. Ao cancelar a reserva, o anel volta a ficar disponível. O exemplo também abre pela [página da Jade](https://www.custommind.com.br/products/jade).
9. **[Me avise quando voltar](https://www.custommind.com.br/monte-seu-projeto#aviso-estoque)** · A [PR #47](https://github.com/JiyuHenko/siteOficial/pull/47) começa com o último anel Ametista reservado. Peça o aviso, cancele a reserva da loja e aprove o rascunho da Jade. Se a pessoa desistir do aviso, liberar o anel não gera texto. Uma nova reserva invalida até um aviso aprovado. A [página de comércio](https://www.custommind.com.br/tecnologia-para-comercio) também leva ao exemplo. A simulação usa dados fictícios, sem coleta de contato ou envio de mensagens.
10. **[Estoque por cor e tamanho](https://www.custommind.com.br/monte-seu-projeto#aviso-estoque)** · Na [PR #48](https://github.com/JiyuHenko/siteOficial/pull/48), o mesmo anel aparece em violeta e azul, nos aros 16 e 18. Peça o aviso para o violeta 16. Mude para o azul do mesmo tamanho, reserve a peça e libere-a. O aviso continua pendente no violeta. Selecione violeta de novo e cancele a reserva para ver a Jade preparar o texto com a cor e o aro corretos. A foto original da cliente permanece intacta. A versão azul é uma ilustração gerada para o exemplo.
11. **[Outra cor no mesmo tamanho](https://www.custommind.com.br/monte-seu-projeto#aviso-estoque)** · Na [PR #49](https://github.com/JiyuHenko/siteOficial/pull/49), a Jade passa a sugerir outra cor quando há uma peça livre no mesmo aro. Escolha “Me avise quando voltar”, “Ver o azul” e “Voltar ao violeta”. A foto muda e o aviso do violeta continua ativo. Ver a outra cor mantém o saldo. Reservar ou cancelar a reserva altera a disponibilidade daquela peça. Se as duas cores estiverem reservadas, a Jade oferece o aviso de reposição.
12. **[Avisos independentes](https://www.custommind.com.br/monte-seu-projeto#aviso-estoque)** · Com a [PR #50](https://github.com/JiyuHenko/siteOficial/pull/50), dá para administrar o aviso de uma cor sem sair da outra. Peça o aviso do violeta, escolha “Ver o azul” e reserve a última peça. O aviso do violeta continua ativo. Desative ou reative o controle ao lado da foto sem sair do azul. Volte ao violeta e cancele a reserva. A Jade prepara um único rascunho se o aviso estiver ativo.
13. **Do portfólio à simulação** · A mesma PR acrescentou dois caminhos. Vá de [comércio](https://www.custommind.com.br/tecnologia-para-comercio) ao [exemplo de estoque](https://www.custommind.com.br/portfolio/joias-leopoldina#simulacao) ou de [saúde](https://www.custommind.com.br/sites-para-profissionais-de-saude) ao [exemplo de remarcação](https://www.custommind.com.br/portfolio/fernanda-lemos#simulacao). A [agenda compartilhada](https://www.custommind.com.br/monte-seu-projeto#agenda-compartilhada) abre com o agendamento do site e a consulta de horários da Jade. Os dois exemplos usam dados fictícios e aparecem separados das entregas documentadas.
14. **[Guia da Jade](https://www.custommind.com.br/)** · A [PR #51](https://github.com/JiyuHenko/siteOficial/pull/51) liga o menu e as perguntas frequentes aos dois exemplos. Escolha “Agilizar o atendimento” e depois “Pedidos de compra” para [testar o aviso de estoque](https://www.custommind.com.br/monte-seu-projeto#aviso-estoque) ou “Pedidos de horário” para [simular uma remarcação](https://www.custommind.com.br/monte-seu-projeto#agenda-compartilhada). Os dois também aparecem em “Organizar a operação”. Os atalhos do Labs continuam disponíveis.
15. **Minha prioridade** · Quem ativa “Personalizar minha visita” no [diagnóstico](https://www.custommind.com.br/diagnostico) encontra a remarcação no guia se a prioridade for agenda. Para o aviso de estoque, a combinação é comércio, conferência de pedidos e prioridade de vendas. A sugestão também vale quando a prioridade vem da opção “Quero uma sugestão”. O exemplo abre em outra aba ao montar um projeto, no diagnóstico, no contato e ao editar uma resposta da Jade. “Voltar ao meu projeto” preserva a etapa e o pedido na aba original. Os textos continuam só na página em edição.
16. **[Fechar as contas](https://www.custommind.com.br/)** · Na [PR #52](https://github.com/JiyuHenko/siteOficial/pull/52), abra Jade → Organizar a operação → Fechar as contas. A venda fictícia de R$ 160 começa com duas parcelas de R$ 80. A entrada deixa R$ 80 no caixa e R$ 80 a receber. Simular o atraso mantém esses saldos. Se a cliente devolver a compra, o guia estorna apenas o que foi pago e cancela o que estava em aberto. A simulação termina ao fechar o guia. “Minha prioridade” também oferece o exemplo quando a pessoa ativa a personalização e combina “Fechar as contas” com “Controlar vendas” ou “Quero uma sugestão”.
17. **[Outros valores no Labs](https://www.custommind.com.br/labs#parcelas)** · O atalho inicia um novo pedido em duas vezes. O comprovante do Labs inclui o saldo inicial da loja de R$ 240. O guia mostra só o dinheiro daquela venda. As rotas /labs e /labs#pedido continuam à vista. É possível ajustar quantidade e cenário, [preparar um orçamento](https://www.custommind.com.br/monte-seu-projeto#labs-parcelas) ou [conversar sobre parcelas](https://www.custommind.com.br/contato#parcelas). Só o assunto passa pelo link. No guia, os atalhos financeiros indicam quando abrem em outra aba para preservar uma edição ou uma venda em andamento.
18. **[Comparar pagamentos no configurador](https://www.custommind.com.br/monte-seu-projeto#labs-parcelas)** · Na [PR #53](https://github.com/JiyuHenko/siteOficial/pull/53), a pessoa aprova a resposta da Jade e reserva uma bolsa lilás de R$ 90. Há 17 unidades disponíveis nos dois cenários. À vista, o caixa passa de R$ 250 para R$ 340. Em duas vezes, a primeira parcela deixa R$ 295 no caixa e R$ 45 a receber. O atraso mantém os saldos. A quitação leva o caixa aos mesmos R$ 340. “Só sistema” também permite comparar pagamentos, com uma venda de balcão independente. O requisito de controlar parcelas é opcional em Prioridades.

**Próximo experimento sugerido** — permitir devolver a bolsa depois da primeira parcela ou depois da quitação. Mostrar quanto a loja estorna, o que acontece com o saldo a receber e quando a peça volta ao estoque. Aproveitar a lógica já demonstrada no Labs. Preservar a comparação, a reserva em cada cenário e o texto do orçamento.

## As seis prioridades originais

| Frente | O que já está no ar | Próxima oportunidade |
|---|---|---|
| Personalização | O diagnóstico adapta a visita na aba com adesão opcional. A Jade oferece dois caminhos por prioridade e um terceiro em Agenda, para combinar site e IA. | Verificar com exemplos fictícios se a pergunta de cada prioridade ajuda a escolher um primeiro escopo. |
| Visual e animações | Perfil de partículas voltado à direita, circuitos da marca, faixa de empresas, cenas próprias nas páginas internas e alternativas com movimento reduzido. | Revisar a fluidez em celulares mais simples e refinar transições onde houver ganho de leitura. |
| Portfólio cinematográfico | Carrossel infinito com roda do mouse, trackpad e toque. Nove projetos com recortes para computador e celular. Dois percursos levam do portfólio ao configurador. [Exemplo da Joias Leopoldina](https://www.custommind.com.br/portfolio/joias-leopoldina#telas). | Contar a história de projetos selecionados com problema, decisões, telas e evidências aprovadas. |
| Analytics e conversão | Eventos do diagnóstico, demonstrações, portfólio, guia, Labs, orçamento e contato na fila local de medição. Rascunho do GTM com oito tags pausadas. | Confirmar consentimento, destino e recebimento no GA4 antes de interpretar conversões. |
| Custom Mind Labs | [Pedidos](https://www.custommind.com.br/labs) simula reserva, estoque, venda à vista ou em duas vezes, caixa, atraso e estorno. [Agenda](https://www.custommind.com.br/labs-agenda) simula confirmação, remarcação, cancelamento e lista de espera. Cinco cenários em cada experimento e atalhos para montar um projeto. | Escolher o terceiro experimento com base nas dúvidas comerciais mais frequentes. |
| Jade no site | Guia com simulações de estoque, remarcação e vendas parceladas, comparação de pagamentos no configurador, catorze exemplos, onze caminhos de diagnóstico e pedidos combinados. A Jade reconhece ferramentas atuais e permite rever etapas e objetivos da IA no site e no CRM. | Conferir mudanças de ideia e condições de atendimento em uma amostra nova. Comparar regras locais com uma eventual API usando as mesmas frases fictícias. |

### O que o configurador acrescentou

- **Quatro prévias individuais** — [site](https://www.custommind.com.br/monte-seu-projeto#site), [sistema](https://www.custommind.com.br/monte-seu-projeto#sistema), [automação](https://www.custommind.com.br/monte-seu-projeto#automacao) e [atendimento com IA](https://www.custommind.com.br/monte-seu-projeto#ia). A pessoa pode alternar entre os tipos e recuperar suas escolhas durante a visita.
- **Um só pedido** — “Combinar soluções” define o que vai para o pedido. Uma sugestão da Jade pode atualizar uma parte sem remover as demais de um pedido já combinado.
- **Como as partes trabalham juntas** — os exemplos de integração dependem das funções selecionadas. A descrição é opcional e fica em memória por combinação até a página ser recarregada ou o visitante recomeçar. Pedidos e estoque no sistema, com respostas frequentes e aprovação no atendimento por IA, habilitam a prévia de pedidos. Agendamento no site e consulta de horários com IA habilitam a prévia de agenda. Catálogo no site e estoque no sistema habilitam a prévia da vitrine. Ao selecionar respostas frequentes, a Jade passa a consultar o mesmo saldo fictício. A pessoa pode testar a revisão humana ou a resposta automática. Cada combinação de cor e tamanho conserva sua reserva, aviso e aprovação ao alternar entre as prévias. Se o estoque da outra cor mudar a resposta sobre uma peça reservada, a equipe precisa aprová-la de novo. Retirar o estoque limpa a simulação. Desfazer uma sugestão da Jade recupera o estado anterior das quatro combinações. As três prévias podem coexistir no mesmo projeto. As sugestões de agenda, catálogo e aviso de reposição são independentes. Juntas, ocupam 171 dos 180 caracteres do campo de integração. A edição manual tem precedência. A pessoa também pode testar cada solução isoladamente. A equipe avalia a viabilidade da integração.
- **Aviso de reposição** — na [assistente de projetos](https://www.custommind.com.br/monte-seu-projeto#jade), experimente “Quero um aviso de reposição”. A Jade pergunta se o aviso é para quem pediu, para a equipe ou para ambos. Estoque e automação permitem simular o aviso ao cliente mesmo sem site ou IA. Com estoque e respostas da Jade, também dá para demonstrar a consulta de saldo sem vitrine. Mesmo sem site, é possível alternar entre “Estoque + Jade” e “Jade + sistema” quando pedidos e aprovação de respostas também estão ativos. Testar o aviso e incluí-lo no orçamento são escolhas independentes.
- **Sugestão de outra cor** — o exemplo “Outra cor no mesmo tamanho” em [Monte seu projeto](https://www.custommind.com.br/monte-seu-projeto#jade) combina estoque e respostas da Jade. A pessoa pode incluir essa condição no orçamento na etapa de Prioridades. A frase é opcional e não substitui o texto já digitado. Ao reservar a outra cor, a pessoa pode mudar o aviso da opção inicial. O controle só aparece para quem já tinha solicitado esse aviso.
- **Ferramentas atuais** — site, sistema, automação, IA, planilha, CRM e WhatsApp. A pessoa decide como cada ferramenta participa e pode mudar de ideia na etapa de prioridades. O campo livre de 110 caracteres continua separado. O resumo editável agora comporta 1.600 caracteres.
- **Objetivos da IA** — a pessoa pode confirmar até três tarefas no CRM e três no site. A Jade distingue “e” de “ou” e apresenta as alternativas na mesma tela. Cada tarefa aceita “Primeira entrega”, “Para depois” ou “A definir”. A seleção pode ser alterada em Prioridades. O texto livre do pedido combinado é preservado. Ao retirar a IA ou desfazer a integração, as tarefas correspondentes saem do resumo gerado.
- **Prioridades** — o visitante pode deixar uma função ou uma solução inteira para a segunda etapa. Uma função, no mínimo, precisa ficar na primeira entrega. Necessidades adicionais, ferramentas, prazo desejado e investimento são opcionais.
- **Pedido editável** — copiar, baixar em TXT ou abrir o WhatsApp. A pessoa escolhe a versão do texto e confirma o envio. A equipe avalia preço, prazo e viabilidade.
- **Atalhos contextuais** — o caminho de agendamento da Jade usa [#agenda](https://www.custommind.com.br/monte-seu-projeto#agenda), que já seleciona a consulta de horários. Um atalho explícito tem precedência sobre o diagnóstico. As cinco prioridades do diagnóstico abrem a solução correspondente mesmo sem personalização, inclusive em outra aba. Sem personalização, o link usa só a âncora da solução e mantém o resumo aberto na aba de origem. Com personalização, o configurador usa a prioridade da aba.

## Roadmap proposto

A ordem abaixo é uma recomendação de trabalho. Não há datas, contratação de serviços ou investimentos definidos.

### 1. Jade conversacional integrada ao configurador

**Percurso de referência implementado.** Abra [a Jade](https://www.custommind.com.br/monte-seu-projeto#jade) e escolha “Consultas”. A frase “Quero confirmar consultas pelo WhatsApp e passar exceções para a recepção” sugere consulta de horários e encaminhamento humano. A Jade pergunta se a equipe precisa aprovar cada resposta. Confira a edição das funções, a confirmação, a prévia e o botão Desfazer.

- [ ] Inventariar os serviços, produtos e cases já aprovados. Confirmar se existe uma API da Jade que possa ser reutilizada e quem administra o serviço.
- [x] Corrigir as três lacunas da versão inicial, respeitar funções recusadas nas perguntas de esclarecimento e incluir a suíte da Jade na verificação do GitHub.
- [x] Confirmar funções contraditórias uma a uma antes da revisão. Testar “Quero um site sem fotos. Pensando melhor, quero fotos também”. A Jade pergunta se deve incluir a galeria. Uma recusa isolada continua excluída.
- [x] Oferecer “Usar meu diagnóstico” apenas com perfil ativo. A pergunta usa a prioridade da aba. A frase já escrita permanece disponível e as escolhas só mudam após confirmação.
- [x] Fazer o primeiro protótipo com exemplos locais. Separar a interpretação da frase da aplicação das escolhas, para testar o configurador sem consumir uma API.
- [x] Usar os tipos e identificadores existentes em `assets/js/projeto.js`. Validar os valores, mostrar o que vai mudar e aplicar somente após confirmação. Preservar o rascunho e oferecer a volta ao modo manual.
- [x] Distinguir alternativas de pedidos conjuntos. “Site ou sistema” oferece caminhos separados. “Site e sistema” sugere combinar e pede detalhes das funções antes de aplicar.
- [x] Testar uma nova amostra de 12 frases fictícias e corrigir as três falhas reproduzidas. As 12 frases agora fazem parte da suíte de regressão.
- [x] Testar prioridades explícitas por solução e por função, por exemplo “site agora, estoque depois” e “estoque na primeira entrega, caixa só depois”. Distinguir adiamento de recusa e perguntar em caso de dúvida. Preservar a revisão e a opção de desfazer.
- [x] Avaliar frases com ferramentas existentes e necessidades novas. Testar “já tenho”, “hoje uso”, “quero trocar” e “quero manter”. Preservar o campo de ferramentas atuais, o rascunho e a opção de desfazer.
- [x] Testar uma pergunta opcional sobre o objetivo de uma integração. Começar por site com IA e CRM com IA. Verificar se a resposta melhora o resumo sem repetir perguntas nem sobrescrever o texto livre de quem já descreveu uma conexão.
- [x] Comparar tarefas cumulativas e alternativas no mesmo CRM ou site. Validar a leitura do orçamento em tela pequena, a edição de prioridades e o limite do texto antes de ampliar as escolhas.
- [x] Testar “consultar o histórico agora e registrar a conversa depois” e “só criar oportunidades na segunda etapa”. Conferir como editar e resumir cada tarefa sem repetir dados nem ultrapassar o limite do pedido.
- [x] Oferecer atalhos manuais para integrar site ou CRM ao atendimento por IA, inclusive com o interpretador indisponível.
- [x] Ligar as duas simulações do Labs ao pedido, com sugestões opcionais e sem transferir nomes, horários, valores ou mensagens.
- [x] Testar pedidos com Jade e sistema juntos, com e sem caixa. Comparar o orçamento antes e depois de simular a operação.
- [x] Testar uma agenda compartilhada entre site e IA. Preservar as prévias individuais e o caminho atual de agenda só com IA.
- [x] Corrigir os atalhos das cinco prioridades do diagnóstico e diferenciar um pedido de agenda conjunta de uma escolha entre site ou IA.
- [x] Testar uma prévia de catálogo e estoque. Comparar o que o cliente vê no site com o que a equipe vê no sistema ao reservar e liberar a última unidade.
- [x] Experimentar o atendimento da Jade sobre a disponibilidade do catálogo. Conferir o saldo na vitrine, no sistema e na resposta, inclusive depois de uma segunda tentativa e de um cancelamento.
- [x] Testar um aviso opcional de disponibilidade, com desistência, bloqueio de duplicatas e aprovação do texto.
- [x] Simular dois tamanhos e duas cores da mesma peça e conferir que cada aviso depende do estoque da combinação escolhida.
- [x] Oferecer uma cor alternativa no mesmo tamanho, se houver estoque, sem fazer uma reserva automática nem perder o aviso da cor original.
- [x] Depois da reserva da alternativa, permitir cancelar e reativar o aviso da cor original sem trocar a seleção.
- [x] No guia da Jade, oferecer estoque e agenda compartilhada nos assuntos correspondentes. Proteger o rascunho de quem já estiver no configurador.
- [x] Antecipar a sugestão em “Minha prioridade” com a personalização ativa e retirar o atalho ao desativá-la.
- [x] Ligar o guia ao exemplo de uma venda parcelada no Labs. Distinguir dinheiro em caixa, valor a receber e parcela em atraso, preservando o rascunho na volta.
- [x] Na prévia de pedidos do configurador, comparar pagamento à vista e em duas vezes, preservar a aprovação e a reserva e mostrar o saldo a receber. Manter a inclusão desse requisito no orçamento opcional.
- [ ] Simular a devolução no configurador antes e depois da quitação. Estornar só o valor recebido, cancelar o saldo em aberto e devolver a peça uma única vez no cenário escolhido.
- [ ] Antes de enviar texto a um serviço externo, definir provedor, orçamento de uso, retenção, aviso de privacidade e limites por requisição. O GitHub Pages é estático. Credenciais e chamadas autenticadas precisam ficar em um serviço de servidor.
- [x] Validar frases claras, ambíguas e sem correspondência, negações simples, preservação do pedido e modo manual com o interpretador indisponível. A interpretação por palavras-chave ainda pode errar em frases complexas.

A lógica está em `assets/js/jade-intencao.js`, a interface em `assets/js/jade-projeto.js` e a aplicação em `assets/js/projeto.js`. A frase não entra no pedido nem nos eventos da Custom Mind. A revisão da versão `c04ea44` e a busca por repositórios da Jade no GitHub não identificaram uma API documentada para interpretar pedidos do configurador. Ainda é preciso confirmar com a equipe se há um serviço interno disponível.

#### Como comparar as sugestões da Jade

A PR #29 cobria 17 cenários. A [PR #30](https://github.com/JiyuHenko/siteOficial/pull/30) ampliou a suíte para 23, inclusive listas de exclusões. A PR #31 chegou a 57, a PR #32 a 66, a PR #33 a 100, a PR #34 a 121, a PR #35 a 161, a PR #36 a 233, a PR #37 a 287, a PR #38 a 332, a PR #39 a 385, a PR #42 a 444, a PR #44 a 495, a PR #47 a 551, a PR #48 a 586 e a PR #49 a 604 cenários. O comando `node scripts/testar-jade.mjs` verifica também os códigos de funções recusadas. Os três exemplos abaixo fazem parte da suíte.

| Frase | Resultado local em `c04ea44` | Resultado verificado na PR #31 |
| --- | --- | --- |
| Só quero estoque, caixa não. | Estoque e caixa | Apenas estoque |
| Quando alguém preencher o formulário, quero que minha equipe fique sabendo. | Formulário | Formulário e aviso à equipe |
| Preciso que o robô passe a conversa para uma pessoa quando não souber responder. | IA sem função selecionada | IA com encaminhamento humano |

A avaliação adicional usou 12 frases fictícias com o resultado esperado registrado antes do teste. Na versão da PR #33, nove atenderam ao conjunto de critérios de solução, escolha entre caminhos e funções. Na PR #34, as 12 passaram. Isso confirma as correções na amostra conhecida. Ainda não há uma medida de acerto com visitantes reais.

| Trecho testado | Antes | Depois |
| --- | --- | --- |
| Não sei se vale mais a pena fazer um site ou investir num chatbot. | Nenhuma opção | Escolha entre site e atendimento com IA |
| Quero uma página para mostrar os produtos, mas dispenso chatbot. | Site e IA, sem catálogo | Site com catálogo |
| Preciso de uma IA para responder perguntas e, se ela não souber, passar para uma pessoa. | Apenas respostas | Respostas e atendimento humano |

Para a [PR #35](https://github.com/JiyuHenko/siteOficial/pull/35), registramos o resultado esperado de 25 frases fictícias antes da implementação. A versão anterior passou nos sete controles sem indicação de etapa. A nova interpretação passou nas 25 frases. Elas integram os 40 cenários adicionados à suíte. O teste verifica a solução, as funções e as etapas esperadas. A cobertura ainda é limitada para frases complexas, cronogramas com três entregas e condições específicas.

Para a [PR #36](https://github.com/JiyuHenko/siteOficial/pull/36), fixamos 25 novas frases fictícias antes de alterar o código. Na versão anterior, 9 das 25 levavam às soluções e funções esperadas, com as etapas e recusas indicadas. Depois do ajuste, as 25 passaram, inclusive na identificação das ferramentas atuais. A suíte ganhou 72 cenários ao todo. Essa amostra de desenvolvimento não mede acerto com visitantes reais.

Para a [PR #37](https://github.com/JiyuHenko/siteOficial/pull/37), definimos os resultados esperados de 25 frases fictícias antes da implementação. A versão anterior encaminhou 14 delas para as soluções e funções esperadas. Após o ajuste, 25 passaram em todos os critérios, incluindo as ferramentas e os objetivos. Em 15 havia uma tarefa clara por ferramenta. Nas dez restantes o teste esperava que nenhuma tarefa fosse sugerida. A suíte ganhou 54 cenários ao todo. A amostra mede o comportamento nesses exemplos conhecidos.

Para a [PR #38](https://github.com/JiyuHenko/siteOficial/pull/38), registramos primeiro as respostas esperadas para 26 frases fictícias. Na versão anterior, cinco atendiam a todos os critérios de solução, funções, ferramentas, sugestões e alternativas. Após o ajuste, as 26 passaram. A amostra inclui 11 pedidos de tarefas em conjunto, nove com alternativas e seis controles. A suíte ganhou 45 cenários, incluindo a amostra. Esses resultados descrevem os casos testados e não estimam a precisão com clientes reais.

Para a [PR #39](https://github.com/JiyuHenko/siteOficial/pull/39), definimos antes da mudança o resultado esperado de 32 frases fictícias. A versão anterior atendia a todos os critérios em 8 das 32 e em nenhuma das 23 frases com etapas explícitas por tarefa. A nova versão passou nas 32, incluindo os nove controles. Essas frases fazem parte dos 53 cenários acrescentados à suíte. O resultado mede a regressão nessa amostra e não prevê a taxa de acerto com visitantes.

Para a [PR #42](https://github.com/JiyuHenko/siteOficial/pull/42), fixamos o resultado esperado de duas amostras com 52 frases fictícias no total. Eram 23 casos de agenda compartilhada, quatro de alternativas e 25 controles. A versão anterior passou em 22 dos 52 e a nova passou nos 52. A suíte permanente ganhou 59 cenários. A comparação vale para essas frases e não mede a precisão em atendimentos reais.

Para a [PR #44](https://github.com/JiyuHenko/siteOficial/pull/44), definimos antes da mudança 72 frases fictícias em duas amostras. A versão anterior acertou 43 delas e a nova acertou 72. Eram 29 pedidos conjuntos de catálogo e estoque, três alternativas e 40 controles. A suíte permanente ganhou 51 cenários. Teste “ocultar itens sem estoque”, “catálogo sem controle de estoque” e “reserva de produtos”. As regras locais ainda podem pedir detalhes ou interpretar incorretamente frases abertas.

1. Preparar frases novas sobre correções e condições, por exemplo “registrar a conversa quando o cliente confirmar” e “ia deixar o registro para depois, mas preciso dele na primeira entrega”. Separar a ordem do atendimento da prioridade de desenvolvimento e registrar a expectativa antes de ajustar regras.
2. Se houver um serviço candidato, comparar as duas versões com as mesmas frases fictícias, incluindo casos ambíguos e fora do escopo. Contar acertos de tipo, funções e perguntas de esclarecimento. Registrar separadamente cada função sugerida apesar de uma recusa explícita.
3. Medir o tempo de resposta no percentil 95 e o custo por sugestão. Só propor um piloto se houver ganho de precisão sem regressões nos cenários anteriores e se o modo manual continuar funcionando durante falhas.

**Considerar pronto quando** o visitante puder sair de uma frase em português para uma prévia correta, corrigir a sugestão, recuperar suas edições e terminar o pedido mesmo se a IA ficar indisponível.

### 2. Medição e painel de conversão

Pode avançar em paralelo à Jade. O site já prepara os eventos. O recebimento no GA4 continua sem confirmação.

- [ ] Conferir o acesso administrativo ao GTM e ao GA4, o ID do fluxo web, as tags existentes e a origem do consentimento. Seguir o [guia de medição](https://github.com/JiyuHenko/siteOficial/blob/main/docs/medicao.md).
- [ ] Validar em prévia do GTM e no DebugView do GA4 com consentimento concedido e recusado. Conferir duplicidade com a conversão de formulário do Google Ads.
- [ ] Criar um painel com três perguntas. Quantas pessoas chegam ao resultado do diagnóstico? Quantas revisam o pedido? Quantas decidem abrir o WhatsApp?

| Indicador inicial | Eventos para comparar |
|---|---|
| Conclusão do diagnóstico | `cm_diagnostico_resultado` e `cm_diagnostico_inicio` |
| Do Labs ao projeto | `cm_jornada_clique` com origem `labs` e destino `configurador`. O clique indica intenção de começar. A revisão usa o evento de etapa. |
| Uso do guia da Jade | `cm_jornada_clique` com origem `guia` e `cm_guia_aberto` |
| Revisão do orçamento | `cm_projeto_etapa` 3 e 1. A etapa 2 indica escolha do escopo e a 4 indica cópia ou solicitação de download. |
| Intenção de contato pelo pedido | `cm_whatsapp_intencao` com origem `configurador` e etapa 3, em relação às revisões. |

Abrir o WhatsApp indica intenção. Confirmar mensagem recebida, orçamento fechado ou venda exige conciliação com o atendimento. Comparações de eventos podem incluir repetições. As taxas reais ainda precisam de dados validados.

### 3. Portfólio, novos experimentos e desempenho

- [ ] **Cases.** Escolher dois projetos com materiais aprovados. Mostrar o desafio, uma decisão de design ou engenharia e o resultado comprovado. Preservar o tema da página individual de cada cliente.
- [x] **Labs.** Ampliar o pedido com vendas em duas vezes. Separar caixa e contas a receber. Testar atraso, quitação, devolução antes ou depois do segundo pagamento e o orçamento opcional.
- [x] **CSS compartilhado.** Eliminar as 23 importações e comparar os nove temas nas mesmas condições de tela. Preservar a URL pública, os caminhos de imagens e fontes, a ordem dos estilos e as páginas dos clientes.
- [ ] **Desempenho.** Acompanhar carregamento e estabilidade em celulares reais com rede limitada. Medir a home e as páginas de orçamento e portfólio. Manter rolagem nativa, teclado, foco, pausa e movimento reduzido.
- [x] **Navegação.** Testar o percurso do serviço ao portfólio e ao orçamento em comércio e saúde. Conferir a volta ao exemplo, o foco, a leitura no celular e o acesso com teclado.

## Decisões que devemos preservar

- A marca usa o símbolo oficial, perfil voltado à direita, fundo escuro, lilás, Manrope e Cormorant em itálico. A faixa animada e o carrossel infinito foram escolhas expressas do projeto.
- As páginas individuais em `clientes/` mantêm a identidade dos clientes. O [portfólio da Custom Mind](https://www.custommind.com.br/portfolio/) conta a participação da equipe. Publicar novos casos, resultados e nomes apenas com confirmação.
- As demonstrações de [Jade](https://www.custommind.com.br/products/jade#produto), [Loja Inteligente](https://www.custommind.com.br/products/loja-inteligente#produto) e [Zuri](https://www.custommind.com.br/products/zuri#produto) usam exemplos locais. A leitura opcional das sugestões depende de voz local em português do Brasil.
- O diagnóstico guarda somente códigos das respostas na sessão da aba quando a pessoa opta por personalizar. Manter mensagens, orçamento e texto livre fora dos eventos da Custom Mind. Preservar a opção de desativar.
- `/monte-seu-projeto` prepara um pedido. `/configurator/` é o fluxo comercial separado da Loja Inteligente, com contratação e Pix.

## Referências para manutenção

| Área | Onde começar |
|---|---|
| Instruções e arquitetura | `AGENTS.md`, `README.md`, `.harness/site/SITE_DESIGN.json` |
| Home e carrossel | `index.html`, `assets/js/home.js`, `home-scene.js`, `home-projects.js` |
| Diagnóstico, guia e contato | `assets/js/diagnostico.js`, `jornada.js`, `jade-guia.js`, `institucional.js` |
| Labs | `labs.html`, `labs-agenda.html`, `assets/js/labs.js`, `assets/js/agenda.js` |
| Configurador | `monte-seu-projeto.html`, `assets/js/projeto.js`, `projeto-previa.js`, `projeto-scene.js` e estilos em `assets/css/` |
| Estilos dos perfis de clientes | Editar as fontes em `assets/css/v3/` e executar `node .harness/sync-v3-css.mjs`. Incluir o CSS gerado no commit. |
| Portfólio e SEO | `.harness/site/portfolio-content.json`, `.harness/site/site-content.json`, `scripts/sync-portfolio.mjs`, `.harness/sync-seo.mjs` |
| Cabeçalho, rodapé e medição | `scripts/sync-site-chrome.mjs`, `assets/js/insights.js`, `scripts/gerar-gtm.mjs`, `docs/medicao.md` |

**Histórico de entregas.** As PRs [#17](https://github.com/JiyuHenko/siteOficial/pull/17) a [#21](https://github.com/JiyuHenko/siteOficial/pull/21) estabeleceram a home, marca e navegação. As PRs [#22](https://github.com/JiyuHenko/siteOficial/pull/22) a [#25](https://github.com/JiyuHenko/siteOficial/pull/25) levaram a identidade às páginas internas e integraram produtos, contato, diagnóstico e portfólio. Depois vieram [#26 · Labs Pedidos](https://github.com/JiyuHenko/siteOficial/pull/26), [#27 · Jade e Agenda](https://github.com/JiyuHenko/siteOficial/pull/27) e [#28 · Monte seu projeto](https://github.com/JiyuHenko/siteOficial/pull/28). A [PR #29](https://github.com/JiyuHenko/siteOficial/pull/29) adicionou a sugestão local da Jade no configurador.

**Validação da PR #28.** A revisão local cobriu 66 páginas em três larguras, 216 combinações do diagnóstico e 124 combinações de funções nas prévias. O fluxo do configurador passou por seis larguras. Em produção, os 67 arquivos públicos alterados coincidiram com a versão publicada. Os testes em 390 e 1440 px verificaram inclusive a preservação de rascunhos, sem enviar mensagens.

**Validação da PR #29.** Testes locais de 17 frases, fluxo da Jade em cinco larguras, revisão das 66 páginas e funcionamento manual com o interpretador bloqueado.

**Validação da PR #31.** Conferimos os fluxos da Jade em 320, 390, 768, 1024 e 1440 px. Em 390 e 1440 px, testamos as duas respostas de cada prioridade, a edição do pedido e o modo manual com o interpretador bloqueado. Também verificamos teclado, toque, movimento reduzido e desativação da personalização. O teste de medição é local. O recebimento no GA4 continua pendente.

**Validação da PR #32.** A suíte passou nos 66 cenários. Em cinco larguras, testamos a inclusão e a recusa de funções, duas dúvidas na mesma frase e a confirmação de aprovação pela equipe. Na versão `809ceb3`, os seis arquivos públicos modificados pelas duas PRs conferiram com os do domínio oficial. Repetimos em produção os percursos da Jade e do diagnóstico em 390 e 1440 px, incluindo a comparação com o rascunho e o modo manual. Bloqueamos requisições externas nos testes de navegador.

A [PR #33](https://github.com/JiyuHenko/siteOficial/pull/33) reuniu as soluções em um pedido. A [PR #34](https://github.com/JiyuHenko/siteOficial/pull/34) ajustou o tratamento de alternativas, recusas e transferência para uma pessoa.

**Validação da PR #33.** Conferimos os sete arquivos públicos modificados na versão `7efa9c3`. Em 390 e 1440 px no domínio oficial, os testes cobriram o modo manual, a Jade, edição, desfazer, prioridades, exemplos de integração, proteção de rascunho, cópia, download e redefinição. Os testes locais também incluíram 320, 768 e 1024 px. Com as 20 funções, duas etapas e campos opcionais no limite, o resumo ocupou 1.361 dos 1.400 caracteres.

**Validação da PR #34.** A suíte passou nos 121 cenários e as verificações do GitHub passaram na PR e na `main`. Os arquivos da versão `b7772c3` conferiram no domínio oficial. Validamos as alternativas, as recusas e o pedido de transferência em 320, 390, 1024 e 1440 px localmente. Em produção, repetimos os novos casos, as combinações e as confirmações de conflitos em 390 e 1440 px. As requisições a terceiros foram bloqueadas nos testes de navegador. Não enviamos mensagens nem verificamos o recebimento no GA4.

**Validação da PR #35.** Os 161 cenários, a verificação de medição e os controles do GitHub passaram. Conferimos os seis arquivos públicos alterados na versão `5e6acf5`. Na rota `/monte-seu-projeto#jade`, revisamos o exemplo “Por etapas” em 320, 390, 768, 1024 e 1440 px localmente e repetimos os fluxos principais no domínio oficial em 390 e 1440 px. Verificamos o pedido completo, conflitos, edição por teclado e toque, cancelamento, desfazer, alterações parciais, texto de integração e proteção do rascunho. As requisições a terceiros ficaram bloqueadas nos testes de navegador. Nenhuma mensagem foi enviada.

**Validação da PR #36.** Os 233 cenários, a medição e as verificações do GitHub passaram. Os oito arquivos públicos da versão `227f8a6` conferiram no domínio oficial. Conferimos o fluxo em 320, 390, 768, 1024 e 1440 px em Chromium. Em 390 e 1440 px, repetimos no site publicado os testes de confirmação, troca, exclusão, recusa, combinação, prioridades, preservação do texto manual, proteção do rascunho e desfazer. O teste local com as 20 funções em duas etapas, sete ferramentas e campos opcionais completos gerou 1.492 dos 1.600 caracteres. Conferimos a cópia e o TXT. Os testes bloquearam requisições a terceiros. Nenhuma mensagem foi enviada. Continua o aviso de 23 importações no CSS legado.

**Validação da PR #37.** Os 287 cenários, os testes de medição e as verificações do GitHub passaram. Conferimos os oito arquivos da versão `76af0c1` no domínio oficial. A revisão local em Chromium cobriu 320, 390, 768, 1024 e 1440 px. Repetimos os fluxos no domínio oficial em 390 e 1440 px, incluindo os dois objetivos juntos, teclado, edição, cancelamento, desfazer, prioridades, texto manual, proteção do rascunho e retirada da IA do pedido. Com as 20 funções, sete ferramentas, dois objetivos e os campos opcionais completos, o teste local ocupou 1.583 dos 1.600 caracteres e preservou a cópia e o TXT. Os testes bloquearam requisições a terceiros e nenhuma mensagem foi enviada. Permanece o aviso anterior sobre 23 importações no CSS legado.

**Validação da PR #38.** Os 332 cenários, os testes de medição e as verificações do GitHub passaram. Conferimos oito arquivos da versão `07abdac` no domínio oficial. A revisão local em Chromium cobriu 320, 390, 768, 1024 e 1440 px. No domínio oficial, repetimos os fluxos em 390 e 1440 px, incluindo escolhas independentes para site e CRM, teclado, toque, movimento reduzido, edição, rascunhos, etapas e desfazer. No teste local com 20 funções, seis tarefas, sete ferramentas e todos os campos preenchidos, o orçamento ocupou 1.562 dos 1.600 caracteres. A cópia e o TXT preservaram o texto. As verificações bloquearam terceiros e não enviaram mensagens. Permanece o aviso anterior sobre 23 importações de CSS.

**Validação da PR #39.** Conferimos os oito arquivos públicos alterados em `e9107f2`. A suíte passou nos 385 cenários. A revisão local em Chromium cobriu 320, 390, 768, 1024 e 1440 px. Repetimos em produção em 390 e 1440 px as tarefas do CRM e do site, conflitos de etapas, edição, alternativas, cancelamento, desfazer e modo sem interpretador. O pedido local com 20 funções, sete ferramentas, seis tarefas e campos opcionais completos ocupou 1.553 dos 1.600 caracteres. O texto foi preservado na cópia e no TXT.

**Validação da PR #40.** Conferimos os dez arquivos públicos alterados em `0f3b5d8`. Testamos os dois experimentos em cinco larguras locais. Em produção, conferimos os atalhos, o contato, o descarte do exemplo, a precedência sobre o diagnóstico, as sugestões opcionais, a edição e a preservação do rascunho em 390 e 1440 px. O evento de navegação identifica a origem e o destino. Os textos e os dados da simulação ficaram de fora.

**Validação da PR #41.** Conferimos os cinco arquivos públicos alterados em `0ddb39c`. Testamos as prévias individual e conjunta, toque, teclado, foco, reinício, retirada de funções, tela sem caixa e igualdade do pedido de orçamento antes e depois da simulação. A revisão local em Chromium cobriu 320, 390, 768, 1024 e 1440 px. No domínio oficial, repetimos a simulação, os caminhos do Labs e os testes da Jade com e sem interpretador em 390 e 1440 px. As três publicações passaram pelas verificações do GitHub. Os testes de navegação bloquearam terceiros e não enviaram mensagens. Permanece o aviso de 23 importações no CSS legado das páginas de clientes.

**Validação da PR #42.** Os 11 arquivos públicos da versão `2d2cb39` conferiram no domínio oficial. A revisão local cobriu 320, 390, 768, 1024 e 1440 px. Repetimos em produção, em 390 e 1440 px, o diagnóstico com e sem personalização, a prévia da agenda, a confirmação e o cancelamento, as duas prévias conjuntas, o rascunho e os atalhos do Labs. Os testes incluem armazenamento bloqueado e navegação em outra aba.

**Validação da PR #43.** Conferimos os sete arquivos públicos alterados em `d715a6b`. A matriz de testes do pedido cruzou cinco negócios, três quantidades e dez fluxos de pagamento, cancelamento e devolução em cada uma das cinco larguras locais. Repetimos a matriz e os três atalhos do Labs no domínio oficial em 390 e 1440 px. O teste permanente cobre o estorno de R$ 22,50, a quitação em atraso e o orçamento opcional, com e sem interpretador. Passaram os 444 cenários da Jade e as verificações de medição, conteúdo compartilhado, ativos e SEO. Continua o aviso das 23 importações no CSS legado.

**Validação da PR #44.** Os dez arquivos públicos de `492a7c3` conferiram no site oficial. Testamos a reserva, a tentativa duplicada, o cancelamento, a revisão do projeto, a remoção e recuperação das funções, o texto livre e o uso conjunto com a agenda. O Chromium local cobriu 320, 390, 768, 1024 e 1440 px. Repetimos os fluxos em produção em 390 e 1440 px. O teste de navegador também cobre o atalho da página de comércio com e sem o interpretador da Jade.

**Validação da PR #45.** O arquivo final de `68862aa` manteve as 684 regras de estilo na mesma ordem. As 27 comparações de capturas integrais em Chromium foram idênticas nos nove perfis em 390, 1024 e 1440 px. Repetimos a comparação em dois perfis nas larguras de 760 e 761 px. Em gzip local, nível 6, a soma da base passou de 34.760 para 23.712 bytes. O teste mede o volume da base, sem estimar o tempo de carregamento para visitantes. No domínio oficial, confirmamos o arquivo publicado e a redução de 23 requisições de CSS nas nove páginas em 390 e 1440 px. As 18 verificações passaram, com as imagens carregadas e as mesmas dimensões das páginas locais. As verificações do site terminaram sem erros ou avisos.

**Validação da PR #46.** Os sete arquivos públicos de `6585a04` conferiram no domínio oficial. Testamos a entrada pela página da Jade, a revisão após mudança de saldo, a tentativa duplicada, o cancelamento, a troca entre quatro prévias, a resposta automática, o texto livre e a inclusão opcional no orçamento. Cobrimos 320, 390, 768, 1024 e 1440 px localmente e repetimos em 390 e 1440 px em produção. A suíte do configurador passou com e sem o interpretador. Os 495 cenários da Jade, a medição e as verificações do site passaram.

**Validação da PR #47.** Os nove arquivos públicos alterados em `3ea65e8` conferiram no domínio oficial. Testamos a adesão, a desistência, a reserva duplicada, a aprovação e a remoção do aviso, além do modo sem site e da edição do orçamento. Cobrimos 320, 390, 768, 1024 e 1440 px localmente e repetimos em 390 e 1440 px em produção. O configurador passou com e sem interpretador. Em um pedido de teste com 21 funções, sete ferramentas e seis tarefas em três etapas, a mensagem ocupou 1573 dos 1600 caracteres disponíveis. Passaram os 551 cenários da Jade, a medição e as verificações do site.

**Validação da PR #48.** Os nove arquivos públicos alterados em `6202edb` conferiram no domínio oficial. Testamos as quatro combinações, as tentativas de reserva duplicada, a desistência, a aprovação de avisos, a alternância entre pedidos e estoque sem site, o modo manual e a recuperação da seleção ao desfazer uma sugestão. Cobrimos 320, 390, 768, 1024 e 1440 px localmente, com teclado, toque e movimento reduzido. Repetimos os fluxos de estoque em 390 e 1440 px no domínio oficial. Os 586 cenários da Jade incluem 35 novos casos sobre variações e disponibilidade. Passaram também os testes de medição, agenda, Labs e orçamento e as verificações de qualidade do site.

**Validação da PR #49.** Os nove arquivos públicos de `d32ba5d` conferiram no domínio oficial. Testamos a sugestão nos dois sentidos, a falta das duas cores, a troca de tamanho, o retorno com aviso ativo, a revisão após mudança de estoque e a inclusão opcional no pedido. A prévia passou em 320, 390, 768, 1024 e 1440 px localmente e em 390 e 1440 px no site publicado. Conferimos também o configurador local com e sem o interpretador da Jade.

**Validação da PR #50.** Conferimos os dez arquivos públicos de `2884db4` no domínio oficial. Testamos a reserva e os avisos nos dois sentidos e os dois percursos do portfólio em 320, 390, 768, 1024 e 1440 px localmente e em 390 e 1440 px em produção com Chromium. Confirmamos que o botão Voltar retorna ao exemplo, que o orçamento exclui nomes e dados fictícios e que o caminho de contato funciona sem JavaScript. As simulações são locais. Os 604 cenários da Jade passaram.

**Validação da PR #51.** As 57 páginas e os quatro arquivos de estilo e scripts alterados em `3a6d8c1` conferiram no domínio oficial. Testamos o guia em 320, 390, 768, 1024 e 1440 px localmente e em 390 e 1440 px no site publicado. Conferimos teclado, toque, foco, Voltar, redução de movimento, personalização opcional, isolamento da nova aba, rascunhos e um único clique de saída na fila local. As 41.472 combinações de respostas verificadas mantiveram as recomendações anteriores do diagnóstico. Os 604 cenários da Jade passaram. Usamos dados fictícios e bloqueamos envios. A verificação não mede conversões no GA4.

**Validação da PR #52.** Conferimos as 57 páginas e os cinco arquivos de scripts e estilo de `364b6e5` no domínio oficial. No Chromium, testamos 320, 390, 768, 1024 e 1440 px localmente e 390 e 1440 px no site publicado. Verificamos entrada, atraso, quitação, devoluções, nova aba, foco, adesão e remoção do perfil, contato, orçamento e volta ao rascunho. A comparação das 41.472 combinações do diagnóstico identificou 2.304 que passam a oferecer a simulação financeira. As recomendações anteriores foram preservadas. Esses são cenários de teste, sem dados de visitantes. Os 604 cenários da Jade e as quatro execuções do configurador passaram. Os testes bloquearam envios e usaram valores fictícios.

**Validação da PR #53.** Conferimos o HTML do configurador, os dois scripts e o CSS de `d327ebf` no domínio oficial. Testamos em Chromium a 320, 390, 768, 1024 e 1440 px localmente e a 390 e 1440 px no site publicado. Verificamos aprovação, reserva, recebimento parcial, atraso, quitação, volta entre prévias, reinício, remoção de Caixa, inclusão opcional no orçamento e proteção do texto livre. A suíte local passou com e sem interpretador, além dos 604 cenários da Jade. Os testes bloquearam envios.

O teste opcional `node scripts/testar-projeto.mjs` usa Playwright e Chromium com os arquivos locais, com e sem o interpretador da Jade. Consulte o README para a instalação e o uso da variável `CHROMIUM_PATH`.

Para conferir uma nova alteração, execute na raiz do repositório com Node.js 22 ou superior.

```sh
node scripts/sync-site-chrome.mjs --check
node scripts/sync-portfolio.mjs --check
node scripts/audit-unused-assets.mjs
node .harness/harness.mjs check
node .harness/sync-seo.mjs --check
node scripts/testar-medicao.mjs
node --check assets/js/projeto.js
node --check assets/js/projeto-previa.js
node --check assets/js/labs.js
node --check assets/js/agenda.js
node --check assets/js/jade-projeto.js
node scripts/testar-jade.mjs
git diff --check
```

Ao retomar, confira a versão atual da `main` e as PRs posteriores à #53. Trabalhe em uma branch nova a partir da `main`. Revise as telas em celular, tablet e desktop. A integração na `main` aciona o GitHub Pages. Após publicar, confira o domínio oficial e atualize este registro.

## Texto para iniciar a próxima sessão

> Retome o site da Custom Mind em JiyuHenko/siteOficial. Leia docs/ROADMAP.md na branch docs/roadmap-site e confira a main atual. A PR #53 publicou a comparação de pagamentos em /monte-seu-projeto#labs-parcelas e na venda de balcão. Experimente devolver a bolsa após receber uma parcela e depois de quitar. Mostre o estoque, o estorno e o saldo a receber. Preserve as escolhas dos dois cenários, a inclusão opcional no orçamento, os rascunhos, a personalização por adesão, o modo manual e o tema dos clientes. Teste teclado, toque, Voltar e redução de movimento. Use dados fictícios e bloqueie envios. Antes de usar IA generativa com texto real, confirme infraestrutura, privacidade, custos e disponibilidade de uma API da Jade.
