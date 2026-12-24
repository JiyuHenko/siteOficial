# Custom Mind · Site oficial e roadmap

**Atualizado em 24 de dezembro de 2026** · [Site oficial](https://www.custommind.com.br/) · [Repositório](https://github.com/JiyuHenko/siteOficial) · [Versão de referência após a PR #38](https://github.com/JiyuHenko/siteOficial/commit/07abdac997ffdbf16642f94ccc653db7e1a2dfc0)

## Onde paramos

A [PR #38](https://github.com/JiyuHenko/siteOficial/pull/38) ensinou a [Jade](https://www.custommind.com.br/monte-seu-projeto#jade) a distinguir tarefas pedidas em conjunto de alternativas. Em “consultar o histórico e registrar a conversa”, as duas tarefas vêm marcadas para revisão. Com “ou”, a Jade deixa “Ainda não sei” marcado. O visitante pode escolher uma tarefa ou abrir a lista completa para combinar várias. O pedido agrupa as tarefas confirmadas por ferramenta. O configurador prepara um pedido de orçamento para a equipe avaliar e não acessa as ferramentas do visitante.

**Para testar**, selecione “IA no CRM” e clique em “Ver sugestão”. Troque o último “e” por “ou” e confira a diferença. Experimente “Ver todas as tarefas”, aplique a sugestão e ajuste as tarefas em Prioridades. Confira “Integração desejada” no orçamento. Teste também “Quero um sistema de estoque e uma IA integrada ao meu site para atender visitantes ou consultar o catálogo”. A escolha entre as tarefas do site deve manter o sistema no pedido combinado.

**Próximo teste sugerido** — separar as etapas de tarefas da mesma integração. Em “consultar o histórico agora e registrar a conversa depois”, o visitante já pode marcar ambas, mas ainda precisa explicar essa ordem no texto livre. Avaliar uma edição opcional junto às tarefas, sem criar uma tela para quem não mencionou etapas.

## As seis prioridades originais

| Frente | O que já está no ar | Próxima oportunidade |
|---|---|---|
| Personalização | O diagnóstico adapta a visita na aba com adesão opcional. A Jade usa a prioridade escolhida para oferecer dois caminhos. | Verificar com exemplos fictícios se a pergunta de cada prioridade ajuda a escolher um primeiro escopo. |
| Visual e animações | Perfil de partículas voltado à direita, circuitos da marca, faixa de empresas, cenas próprias nas páginas internas e alternativas com movimento reduzido. | Revisar a fluidez em celulares mais simples e refinar transições onde houver ganho de leitura. |
| Portfólio cinematográfico | Carrossel infinito com roda do mouse, trackpad e toque. Nove projetos com recortes para computador e celular. [Exemplo da Joias Leopoldina](https://www.custommind.com.br/portfolio/joias-leopoldina#telas). | Contar a história de projetos selecionados com problema, decisões, telas e evidências aprovadas. |
| Analytics e conversão | Eventos do diagnóstico, demonstrações, portfólio, guia, Labs, orçamento e contato na fila local de medição. Rascunho do GTM com oito tags pausadas. | Confirmar consentimento, destino e recebimento no GA4 antes de interpretar conversões. |
| Custom Mind Labs | [Pedidos](https://www.custommind.com.br/labs) simula reserva, venda, estoque, caixa e estorno. [Agenda](https://www.custommind.com.br/labs-agenda) simula confirmação, remarcação, cancelamento e lista de espera. Cinco cenários em cada experimento. | Escolher o terceiro experimento com base nas dúvidas comerciais mais frequentes. |
| Jade no site | Guia, oito exemplos, dez caminhos de diagnóstico e pedidos combinados. A Jade reconhece ferramentas atuais e permite rever etapas e objetivos da IA no site e no CRM. | Testar prioridades diferentes para as tarefas de uma integração. Comparar regras locais com uma eventual API usando as mesmas frases fictícias. |

### O que o configurador acrescentou

- **Quatro prévias interativas** — [site](https://www.custommind.com.br/monte-seu-projeto#site), [sistema](https://www.custommind.com.br/monte-seu-projeto#sistema), [automação](https://www.custommind.com.br/monte-seu-projeto#automacao) e [atendimento com IA](https://www.custommind.com.br/monte-seu-projeto#ia). A pessoa pode alternar entre os tipos e recuperar suas escolhas durante a visita.
- **Um só pedido** — “Combinar soluções” define o que vai para o pedido. Uma sugestão da Jade pode atualizar uma parte sem remover as demais de um pedido já combinado.
- **Como as partes trabalham juntas** — os exemplos de integração dependem das funções selecionadas. A descrição é opcional e fica em memória por combinação até a página ser recarregada ou o visitante recomeçar. As prévias são independentes. A equipe avalia a viabilidade da integração.
- **Ferramentas atuais** — site, sistema, automação, IA, planilha, CRM e WhatsApp. A pessoa decide como cada ferramenta participa e pode mudar de ideia na etapa de prioridades. O campo livre de 110 caracteres continua separado. O resumo editável agora comporta 1.600 caracteres.
- **Objetivos da IA** — a pessoa pode confirmar até três tarefas no CRM e três no site. A Jade distingue “e” de “ou” e apresenta as alternativas na mesma tela. A seleção pode ser alterada em Prioridades. O texto livre do pedido combinado é preservado. Ao retirar a IA ou desfazer a integração, as tarefas correspondentes saem do resumo gerado.
- **Prioridades** — o visitante pode deixar uma função ou uma solução inteira para a segunda etapa. Uma função, no mínimo, precisa ficar na primeira entrega. Necessidades adicionais, ferramentas, prazo desejado e investimento são opcionais.
- **Pedido editável** — copiar, baixar em TXT ou abrir o WhatsApp. A pessoa escolhe a versão do texto e confirma o envio. A equipe avalia preço, prazo e viabilidade.
- **Atalhos contextuais** — o caminho de agendamento da Jade usa [#agenda](https://www.custommind.com.br/monte-seu-projeto#agenda), que já seleciona a consulta de horários. Um atalho explícito tem precedência sobre o diagnóstico.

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
- [ ] Testar “consultar o histórico agora e registrar a conversa depois” e “só criar oportunidades na segunda etapa”. Conferir como editar e resumir cada tarefa sem repetir dados nem ultrapassar o limite do pedido.
- [ ] Antes de enviar texto a um serviço externo, definir provedor, orçamento de uso, retenção, aviso de privacidade e limites por requisição. O GitHub Pages é estático. Credenciais e chamadas autenticadas precisam ficar em um serviço de servidor.
- [x] Validar frases claras, ambíguas e sem correspondência, negações simples, preservação do pedido e modo manual com o interpretador indisponível. A interpretação por palavras-chave ainda pode errar em frases complexas.

A lógica está em `assets/js/jade-intencao.js`, a interface em `assets/js/jade-projeto.js` e a aplicação em `assets/js/projeto.js`. A frase não entra no pedido nem nos eventos da Custom Mind. A revisão da versão `c04ea44` e a busca por repositórios da Jade no GitHub não identificaram uma API documentada para interpretar pedidos do configurador. Ainda é preciso confirmar com a equipe se há um serviço interno disponível.

#### Como comparar as sugestões da Jade

A PR #29 cobria 17 cenários. A [PR #30](https://github.com/JiyuHenko/siteOficial/pull/30) ampliou a suíte para 23, inclusive listas de exclusões. A PR #31 chegou a 57, a PR #32 a 66, a PR #33 a 100, a PR #34 a 121, a PR #35 a 161, a PR #36 a 233, a PR #37 a 287 e a PR #38 a 332 cenários. O comando `node scripts/testar-jade.mjs` verifica também os códigos de funções recusadas. Os três exemplos abaixo fazem parte da suíte.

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

1. Preparar uma amostra inédita antes de ajustar as regras de etapas. Incluir tarefas com e sem prazo, condições de atendimento, recusas e mudanças de ideia. Verificar se adiar uma tarefa afeta indevidamente as demais.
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
| Uso do guia da Jade | `cm_jornada_clique` com origem `guia` e `cm_guia_aberto` |
| Revisão do orçamento | `cm_projeto_etapa` 3 e 1. A etapa 2 indica escolha do escopo e a 4 indica cópia ou solicitação de download. |
| Intenção de contato pelo pedido | `cm_whatsapp_intencao` com origem `configurador` e etapa 3, em relação às revisões. |

Abrir o WhatsApp indica intenção. Confirmar mensagem recebida, orçamento fechado ou venda exige conciliação com o atendimento. Comparações de eventos podem incluir repetições. As taxas reais ainda precisam de dados validados.

### 3. Portfólio, novos experimentos e desempenho

- [ ] **Cases.** Escolher dois projetos com materiais aprovados. Mostrar o desafio, uma decisão de design ou engenharia e o resultado comprovado. Preservar o tema da página individual de cada cliente.
- [ ] **Labs.** Testar uma ideia de fluxo financeiro com dados fictícios, como acompanhar um pedido da venda ao recebimento e simular uma parcela atrasada. Conferir se complementa o experimento de pedidos antes de construir.
- [ ] **Desempenho.** Medir carregamento e estabilidade visual em celular, revisar o aviso de 23 importações no CSS legado e só depois decidir sobre alterações. Manter rolagem nativa, teclado, foco, pausa e movimento reduzido.
- [ ] **Transições.** Experimentar primeiro em um percurso curto, como serviço → case → orçamento. Verificar Voltar, posição de leitura e acessibilidade antes de expandir.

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
| Configurador | `monte-seu-projeto.html`, `assets/js/projeto.js`, `projeto-previa.js`, `projeto-scene.js` e estilos em `assets/css/` |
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

Para conferir uma nova alteração, execute na raiz do repositório com Node.js 22 ou superior.

```sh
node scripts/sync-site-chrome.mjs --check
node scripts/sync-portfolio.mjs --check
node scripts/audit-unused-assets.mjs
node .harness/harness.mjs check
node .harness/sync-seo.mjs --check
node scripts/testar-medicao.mjs
node --check assets/js/projeto.js
node --check assets/js/jade-projeto.js
node scripts/testar-jade.mjs
git diff --check
```

Ao retomar, confira a versão atual da `main` e as PRs posteriores à #38. Trabalhe em uma branch nova a partir da `main`. Revise as telas em celular, tablet e desktop. A integração na `main` aciona o GitHub Pages. Após publicar, confira o domínio oficial e atualize este registro.

## Texto para iniciar a próxima sessão

> Retome o site da Custom Mind em JiyuHenko/siteOficial. Leia docs/ROADMAP.md na branch docs/roadmap-site e verifique a main atual. A PR #38 separou tarefas conjuntas e alternativas para o CRM e o site. Rode os testes de intenção e medição. O próximo experimento sugerido é distinguir “consultar o histórico agora e registrar a conversa depois” de um pedido sem prioridades e de uma condição do atendimento. Comece com frases fictícias. Preserve o limite do pedido, o modo manual, o texto livre, as escolhas, os rascunhos, a opção de desfazer e a identidade das páginas dos clientes. Antes de usar IA generativa com texto real, confirme infraestrutura, privacidade, custos e disponibilidade de uma API da Jade.
