# Custom Mind · Site oficial e roadmap

**Atualizado em 17 de dezembro de 2026** · [Site oficial](https://www.custommind.com.br/) · [Repositório](https://github.com/JiyuHenko/siteOficial) · [Versão de referência após a PR #32](https://github.com/JiyuHenko/siteOficial/commit/809ceb351fac806a19ee9d648c28c30667db245a)

## Onde paramos

A [Jade no configurador](https://www.custommind.com.br/monte-seu-projeto#jade) sugere funções a partir de uma frase ou, se a pessoa preferir, da prioridade do diagnóstico. A [PR #31](https://github.com/JiyuHenko/siteOficial/pull/31) corrigiu as três falhas registradas abaixo. A [PR #32](https://github.com/JiyuHenko/siteOficial/pull/32) acrescentou uma pergunta de confirmação quando o visitante pede e recusa a mesma função. A interpretação continua no navegador, com regras locais em português. O próximo passo é medir onde ainda há dúvidas antes de escolher um serviço externo.

**Para retomar em cinco minutos**, abra o [diagnóstico](https://www.custommind.com.br/diagnostico), escolha “Organizar a agenda” e ative “Personalizar minha visita”. Siga para “Montar meu projeto” e “Descrever para a Jade”. Escolha “Usar meu diagnóstico” e compare os dois caminhos. A consulta com a Jade permite decidir sobre aprovação. O pedido de horário pelo site sugere agendamento. Aplique a sugestão e teste “Desfazer”. Ao desativar a personalização, o atalho deve desaparecer.

## As seis prioridades originais

| Frente | O que já está no ar | Próxima oportunidade |
|---|---|---|
| Personalização | O diagnóstico adapta a visita na aba com adesão opcional. A Jade usa a prioridade escolhida para oferecer dois caminhos. | Verificar com exemplos fictícios se a pergunta de cada prioridade ajuda a escolher um primeiro escopo. |
| Visual e animações | Perfil de partículas voltado à direita, circuitos da marca, faixa de empresas, cenas próprias nas páginas internas e alternativas com movimento reduzido. | Revisar a fluidez em celulares mais simples e refinar transições onde houver ganho de leitura. |
| Portfólio cinematográfico | Carrossel infinito com roda do mouse, trackpad e toque. Nove projetos com recortes para computador e celular. [Exemplo da Joias Leopoldina](https://www.custommind.com.br/portfolio/joias-leopoldina#telas). | Contar a história de projetos selecionados com problema, decisões, telas e evidências aprovadas. |
| Analytics e conversão | Eventos do diagnóstico, demonstrações, portfólio, guia, Labs, orçamento e contato na fila local de medição. Rascunho do GTM com oito tags pausadas. | Confirmar consentimento, destino e recebimento no GA4 antes de interpretar conversões. |
| Custom Mind Labs | [Pedidos](https://www.custommind.com.br/labs) simula reserva, venda, estoque, caixa e estorno. [Agenda](https://www.custommind.com.br/labs-agenda) simula confirmação, remarcação, cancelamento e lista de espera. Cinco cenários em cada experimento. | Escolher o terceiro experimento com base nas dúvidas comerciais mais frequentes. |
| Jade no site | Guia, quatro exemplos, interpretação de frases e dez caminhos de diagnóstico. O visitante revisa, aplica e pode desfazer. | Avaliar pedidos com mais de um objetivo e comparar o desempenho das regras locais com o de uma eventual API. |

### O que o configurador acrescentou

- **Quatro prévias interativas** — [site](https://www.custommind.com.br/monte-seu-projeto#site), [sistema](https://www.custommind.com.br/monte-seu-projeto#sistema), [automação](https://www.custommind.com.br/monte-seu-projeto#automacao) e [atendimento com IA](https://www.custommind.com.br/monte-seu-projeto#ia). A pessoa pode alternar entre os tipos e recuperar suas escolhas durante a visita.
- **Prioridades** — o visitante separa a primeira entrega do que pode esperar. Necessidades adicionais, ferramentas, prazo desejado e investimento são opcionais.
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
- [ ] Antes de enviar texto a um serviço externo, definir provedor, orçamento de uso, retenção, aviso de privacidade e limites por requisição. O GitHub Pages é estático. Credenciais e chamadas autenticadas precisam ficar em um serviço de servidor.
- [x] Validar frases claras, ambíguas e sem correspondência, negações simples, preservação do pedido e modo manual com o interpretador indisponível. A interpretação por palavras-chave ainda pode errar em frases complexas.

A lógica está em `assets/js/jade-intencao.js`, a interface em `assets/js/jade-projeto.js` e a aplicação em `assets/js/projeto.js`. A frase não entra no pedido nem nos eventos da Custom Mind. A revisão da versão `c04ea44` e a busca por repositórios da Jade no GitHub não identificaram uma API documentada para interpretar pedidos do configurador. Ainda é preciso confirmar com a equipe se há um serviço interno disponível.

#### Como comparar as sugestões da Jade

A PR #29 cobria 17 cenários. A [PR #30](https://github.com/JiyuHenko/siteOficial/pull/30) ampliou a suíte para 23, inclusive listas de exclusões. A PR #31 chegou a 57 e a PR #32 a 66 cenários. O comando `node scripts/testar-jade.mjs` verifica também os códigos de funções recusadas. Os três exemplos abaixo fazem parte da suíte.

| Frase | Resultado local em `c04ea44` | Resultado verificado na PR #31 |
| --- | --- | --- |
| Só quero estoque, caixa não. | Estoque e caixa | Apenas estoque |
| Quando alguém preencher o formulário, quero que minha equipe fique sabendo. | Formulário | Formulário e aviso à equipe |
| Preciso que o robô passe a conversa para uma pessoa quando não souber responder. | IA sem função selecionada | IA com encaminhamento humano |

1. Manter as frases de referência e preparar uma segunda amostra fictícia antes de ajustar as regras. Incluir pedidos com duas prioridades, mudanças de ideia e condições. Definir de antemão os casos em que a Jade deve fazer outra pergunta.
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

Para conferir uma nova alteração, execute na raiz do repositório com Node.js 22 ou superior.

```sh
node scripts/sync-site-chrome.mjs --check
node scripts/sync-portfolio.mjs --check
node scripts/audit-unused-assets.mjs
node .harness/harness.mjs check
node .harness/sync-seo.mjs --check
node scripts/testar-medicao.mjs
node scripts/testar-jade.mjs
git diff --check
```

Ao retomar, confira a versão atual da `main` e as PRs posteriores à #32. Trabalhe em uma branch nova a partir da `main`. Revise as telas em celular, tablet e desktop. A integração na `main` aciona o GitHub Pages. Após publicar, confira o domínio oficial e atualize este registro.

## Texto para iniciar a próxima sessão

> Retome o site da Custom Mind em JiyuHenko/siteOficial. Leia docs/ROADMAP.md na branch docs/roadmap-site e verifique a main atual. As PRs #31 e #32 corrigiram os três casos da Jade, ligaram o diagnóstico ao configurador e acrescentaram confirmação de escolhas contraditórias. Rode os testes de intenção e medição. O próximo trabalho independente é avaliar pedidos que combinam duas ou mais frentes. Use frases fictícias e defina quando perguntar por qual parte começar. Registre quais necessidades se perdem ao escolher uma única frente e como oferecer uma segunda etapa para elas, sem anexar o texto livre. Preserve o modo manual, a identidade das páginas dos clientes e os rascunhos. Confirme se existe uma API da Jade e avalie privacidade, infraestrutura e custo antes de ativar qualquer serviço externo com texto real.
