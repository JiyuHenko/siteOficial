# Custom Mind · Site oficial e roadmap

**Atualizado em 14 de dezembro de 2026** · [Site oficial](https://www.custommind.com.br/) · [Repositório](https://github.com/JiyuHenko/siteOficial) · [Versão de referência após a PR #28](https://github.com/JiyuHenko/siteOficial/commit/9104c88f1a63a7bb72f2a45345ef4c440035bb9c)

## Onde paramos

O visitante já consegue descobrir o que precisa, testar uma solução e preparar um pedido de orçamento. A entrega mais recente foi o [Monte seu projeto](https://www.custommind.com.br/monte-seu-projeto). A próxima evolução proposta é permitir que a pessoa descreva um problema com as próprias palavras e que a Jade monte uma primeira configuração para ela revisar.

**Para retomar em cinco minutos**, abra o [diagnóstico](https://www.custommind.com.br/diagnostico), escolha “Organizar a agenda” e ative “Personalizar minha visita”. Siga para “Montar meu projeto”. Confira a consulta de horários, deixe uma função para a segunda etapa e revise o pedido. Edite o texto, volte e mude uma escolha. O site deve oferecer a comparação das versões antes de compartilhar.

## As seis prioridades originais

| Frente | O que já está no ar | Próxima oportunidade |
|---|---|---|
| Personalização | O diagnóstico usa cinco perguntas para sugerir serviço, demonstração e projeto. Com adesão opcional, adapta a visita na aba atual. | Aproveitar a sugestão na conversa com a Jade, dando ao visitante controle sobre o que compartilhar. |
| Visual e animações | Perfil de partículas voltado à direita, circuitos da marca, faixa de empresas, cenas próprias nas páginas internas e alternativas com movimento reduzido. | Revisar a fluidez em celulares mais simples e refinar transições onde houver ganho de leitura. |
| Portfólio cinematográfico | Carrossel infinito com roda do mouse, trackpad e toque. Nove projetos com recortes para computador e celular. [Exemplo da Joias Leopoldina](https://www.custommind.com.br/portfolio/joias-leopoldina#telas). | Contar a história de projetos selecionados com problema, decisões, telas e evidências aprovadas. |
| Analytics e conversão | Eventos do diagnóstico, demonstrações, portfólio, guia, Labs, orçamento e contato na fila local de medição. Rascunho do GTM com oito tags pausadas. | Confirmar consentimento, destino e recebimento no GA4 antes de interpretar conversões. |
| Custom Mind Labs | [Pedidos](https://www.custommind.com.br/labs) simula reserva, venda, estoque, caixa e estorno. [Agenda](https://www.custommind.com.br/labs-agenda) simula confirmação, remarcação, cancelamento e lista de espera. Cinco cenários em cada experimento. | Escolher o terceiro experimento com base nas dúvidas comerciais mais frequentes. |
| Jade no site | Guia no menu e nas perguntas frequentes, com opções e respostas predefinidas. Encaminha para demonstrações, portfólio, configuração e contato. | Interpretar texto livre e sugerir uma configuração editável, mantendo o guia local disponível. |

### O que o configurador acrescentou

- **Quatro prévias interativas** — [site](https://www.custommind.com.br/monte-seu-projeto#site), [sistema](https://www.custommind.com.br/monte-seu-projeto#sistema), [automação](https://www.custommind.com.br/monte-seu-projeto#automacao) e [atendimento com IA](https://www.custommind.com.br/monte-seu-projeto#ia). A pessoa pode alternar entre os tipos e recuperar suas escolhas durante a visita.
- **Prioridades** — o visitante separa a primeira entrega do que pode esperar. Necessidades adicionais, ferramentas, prazo desejado e investimento são opcionais.
- **Pedido editável** — copiar, baixar em TXT ou abrir o WhatsApp. A pessoa escolhe a versão do texto e confirma o envio. A equipe avalia preço, prazo e viabilidade.
- **Atalhos contextuais** — o caminho de agendamento da Jade usa [#agenda](https://www.custommind.com.br/monte-seu-projeto#agenda), que já seleciona a consulta de horários. Um atalho explícito tem precedência sobre o diagnóstico.

## Roadmap proposto

A ordem abaixo é uma recomendação de trabalho. Não há datas, contratação de serviços ou investimentos definidos.

### 1. Jade conversacional integrada ao configurador

**Primeira entrega sugerida.** Começar por um único percurso completo. Uma pessoa escreve “Quero confirmar consultas pelo WhatsApp e passar exceções para a recepção”. A Jade sugere atendimento com IA, consulta de horários e encaminhamento humano. Quando faltar contexto, pergunta se a equipe precisa aprovar cada resposta. O visitante pode ajustar a sugestão antes de aplicá-la.

- [ ] Inventariar os serviços, produtos e cases já aprovados. Confirmar se existe uma API da Jade que possa ser reutilizada e quem administra o serviço.
- [ ] Fazer o primeiro protótipo com exemplos locais. Separar a interpretação da frase da aplicação das escolhas, para testar o configurador sem consumir uma API.
- [ ] Usar os tipos e identificadores existentes em `assets/js/projeto.js`. Validar os valores, mostrar o que vai mudar e aplicar somente após confirmação. Preservar o rascunho e oferecer a volta ao modo manual.
- [ ] Antes de aceitar texto real, definir provedor, orçamento de uso, retenção, aviso de privacidade e limites por requisição. O GitHub Pages é estático. Credenciais e chamadas autenticadas precisam ficar em um serviço de servidor.
- [ ] Testar pedidos claros, ambíguos, fora do escopo e falhas do serviço. Evitar pedir dados de clientes, informações clínicas ou credenciais. Deixar preço e prazo para a equipe.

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

**Histórico de entregas.** As PRs [#17](https://github.com/JiyuHenko/siteOficial/pull/17) a [#21](https://github.com/JiyuHenko/siteOficial/pull/21) estabeleceram a home, marca e navegação. As PRs [#22](https://github.com/JiyuHenko/siteOficial/pull/22) a [#25](https://github.com/JiyuHenko/siteOficial/pull/25) levaram a identidade às páginas internas e integraram produtos, contato, diagnóstico e portfólio. Depois vieram [#26 · Labs Pedidos](https://github.com/JiyuHenko/siteOficial/pull/26), [#27 · Jade e Agenda](https://github.com/JiyuHenko/siteOficial/pull/27) e [#28 · Monte seu projeto](https://github.com/JiyuHenko/siteOficial/pull/28).

**Validação da PR #28.** A revisão local cobriu 66 páginas em três larguras, 216 combinações do diagnóstico e 124 combinações de funções nas prévias. O fluxo do configurador passou por seis larguras. Em produção, os 67 arquivos públicos alterados coincidiram com a versão publicada. Os testes em 390 e 1440 px verificaram inclusive a preservação de rascunhos, sem enviar mensagens.

Para conferir uma nova alteração, execute na raiz do repositório com Node.js 22 ou superior.

```sh
node scripts/sync-site-chrome.mjs --check
node scripts/sync-portfolio.mjs --check
node scripts/audit-unused-assets.mjs
node .harness/harness.mjs check
node .harness/sync-seo.mjs --check
node scripts/testar-medicao.mjs
git diff --check
```

Ao retomar, confira a versão atual da `main` e as PRs posteriores à #28. Trabalhe em uma branch nova a partir da `main`. Revise as telas em celular, tablet e desktop. A integração na `main` aciona o GitHub Pages. Após publicar, confira o domínio oficial e atualize este registro.

## Texto para iniciar a próxima sessão

> Retome o site da Custom Mind em JiyuHenko/siteOficial. Leia este roadmap, o AGENTS.md e o README.md. Confira o que mudou desde a PR #28. Comece pelo protótipo local da Jade conversacional integrado ao Monte seu projeto. Use a situação de confirmação de consultas para demonstrar a sugestão, a revisão e a aplicação das funções. Preserve o guia atual, o rascunho e os temas dos clientes. Antes de ativar uma API com texto real, apresente as decisões de privacidade, infraestrutura e custo que ainda faltam.
