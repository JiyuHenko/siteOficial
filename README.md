# Custom Mind — site oficial

Site estático publicado via GitHub Pages.

## Posicionamento
A Custom Mind é apresentada pelo site em quatro pilares estratégicos:
- Presença Digital
- Software sob medida
- Automação
- Inteligência Artificial

Jade, Zuri e Loja Inteligente permanecem como produtos desenvolvidos pela Custom Mind, com páginas próprias em `products/`, mas não definem sozinhos o posicionamento da empresa.

As páginas em `clientes/` continuam centradas nas empresas e iniciativas apresentadas. A área `portfolio/` documenta o contexto, a participação da Custom Mind e as entregas verificáveis dos trabalhos publicados. A home também reaproveita `assets/img/empresas/` como prova social separada dos projetos em destaque.

## Arquitetura
A abertura e as seções da home usam os módulos `assets/css/home*.css` e `assets/js/home*.js`. O perfil de partículas usa WebGL e uma versão estática em `assets/scene/`, que também contém os créditos da malha. Sirva a raiz por HTTP para testar. O som é opcional. Os exemplos de Jade, Loja Inteligente e Zuri são simulações locais com dados fictícios e podem ser abertos por `/#jade`, `/#loja-inteligente` e `/#zuri`.

As páginas da Custom Mind compartilham `assets/css/studio.css` e `assets/js/studio.js`. Cada área tem estilos e comportamentos próprios em `servicos`, `institucional`, `products` e `portfolio` (estilos em `portfolio-v1.css`). As páginas individuais dos clientes mantêm seus temas, a camada v3 e os canais oficiais de cada marca.

A base visual dos nove perfis em `/clientes/` é gerada a partir dos arquivos numerados de `assets/css/v3/`, na ordem dos prefixos. Para alterar essa base, edite as fontes e execute `node .harness/sync-v3-css.mjs`. Inclua o arquivo gerado `assets/css/custommind-site-v3.css` no mesmo commit. As folhas próprias de cada cliente continuam separadas. O comando `node .harness/sync-v3-css.mjs --check` confere o resultado sem gravar arquivos e também faz parte da verificação do site.

As ilustrações originais em `assets/img/products/<produto>/` têm versões de 720 e 1440 px. Em cada página de produto, `#produto` abre uma simulação local com exemplos fictícios. Ao testar, revise e assuma uma conversa na Jade, venda e desfaça um pedido na Loja Inteligente e combine filtros na Zuri. A Loja também permite abrir o configurador e testar a configuração em `/demo/`.

Na [caixa de entrada da Jade](https://www.custommind.com.br/products/jade#produto), escolha “Bia · Desconto”. Edite o rascunho da Jade e escolha “Assumir conversa”. A regra da loja e o pedido continuam visíveis. O próximo passo orienta a equipe. Teste “Usar exemplo de resposta”, edite a mensagem, volte ao rascunho e troque de conversa. Cada conversa guarda os dois textos separadamente na página. O exemplo só aparece com o campo da equipe vazio. “Recomeçar” limpa as edições. São três conversas por setor, com cinco setores disponíveis pela personalização opcional. O exemplo padrão é o de comércio.

Na seção `/#produtos`, os três testes compartilham a simulação da abertura. Cada exemplo mantém o estado em memória durante a visita. Confira se o botão de fechar, Esc e o botão Voltar devolvem o foco ao produto de origem, inclusive em telas pequenas. Em `/contato#jade`, `/contato#loja-inteligente` e `/contato#zuri`, o identificador do produto prevalece sobre o assunto sugerido pelo diagnóstico. Confira a troca de assunto depois de editar a mensagem.

Em `/diagnostico`, cinco perguntas geram uma sugestão, links para serviços e projetos e uma mensagem editável. A interface fica em `assets/js/diagnostico.js` e as perguntas e regras em `assets/js/jornada.js`. Os guias `/tecnologia-para-comercio` e `/sites-para-profissionais-de-saude` levam aos atalhos `#comercio` e `#saude`. A seleção é local e a pessoa pode mudá-la. Ao testar, confira a revisão, a preservação das edições e o reinício. O evento de cada etapa envia somente o número da etapa para o módulo de medição. Consulte [a documentação dos eventos](docs/medicao.md) para configurar o GTM.

A opção “Personalizar minha visita” começa desmarcada. Ao ativá-la, apenas os códigos das cinco respostas vão para `sessionStorage` na chave `cm:diagnostico:v1`. O navegador usa esses códigos para priorizar links, escolher exemplos nas simulações e sugerir uma introdução em `/contato`. O rascunho do visitante fica na página. Sem a personalização, o atalho de orçamento do diagnóstico abre uma nova aba com o fragmento da solução sugerida (`#agenda`, `#ia`, `#site`, `#sistema` ou `#automacao`). Com o perfil ativo, o configurador usa a prioridade da própria aba. Teste “Quero uma sugestão”, revisão, reinício e bloqueio do armazenamento. Teste com o armazenamento bloqueado e confira a remoção das preferências ao desativar, recomeçar ou voltar pelo histórico depois de apagar a seleção.

As quatro páginas de serviços mostram três etapas em uma ilustração animada. No institucional, `assets/js/assinatura.js` desenha a transição de Passos para a marca em `/sobre` e o avião de papel em `/contato`. Confira os controles de pausa e a preferência por movimento reduzido.

O preço da configuração aparece em `configurator/index.html` e `configurator/checkout.html`. Se a condição comercial mudar, confira tanto o valor visível quanto o campo 54 do Pix Copia e Cola e a leitura do QR Code.

As páginas de pilares são:
- `/presenca-digital`
- `/software-sob-medida`
- `/automacao`
- `/inteligencia-artificial`

O site publicado continua 100% estático. Header e footer permanecem escritos no HTML final para não depender de JavaScript, mas são mantidos a partir de uma única fonte por `scripts/sync-site-chrome.mjs`. Ao alterar navegação, branding ou footer, rode:

```bash
node scripts/sync-site-chrome.mjs
```

O CI usa `--check` para impedir que páginas voltem a divergir.

Nos links internos, use a URL pública sem `.html`, como `/sobre` e `/clientes/livia-lopes`. Diretórios com página de índice usam barra final, como `/clientes/`. O GitHub Pages serve o mesmo arquivo HTML nos endereços com e sem extensão, então links antigos continuam funcionando.

Mudanças visuais exigem revisão em desktop e mobile, especialmente o perfil da marca, as simulações, a galeria de projetos e a navegação com movimento reduzido.

## Monte seu projeto

Em `/monte-seu-projeto`, a pessoa pode escolher uma solução ou combinar site, sistema, automação e atendimento com IA no mesmo orçamento. Cada solução tem sua própria prévia. As prioridades podem ser definidas por função ou por solução inteira. Pode informar necessidades extras, ferramentas, prazo e investimento. O resumo é editável e pode ser copiado, baixado ou aberto no WhatsApp. A equipe avalia preço e prazo. A contratação da Loja Inteligente continua em `/configurator/`.

Em `/monte-seu-projeto#labs-pedido`, escolha “Jade + sistema”, aprove a resposta e reserve a bolsa. A reserva reduz o estoque disponível de 18 para 17. À vista, receber R$ 90 leva o caixa de R$ 250 para R$ 340. Com “Caixa” desmarcado, o teste termina na reserva.

Em `/monte-seu-projeto#labs-parcelas`, a prévia começa em “Em 2 vezes”. Receba a primeira parcela. O caixa deve mostrar R$ 295 e o saldo a receber, R$ 45. Simule o atraso, teste o pagamento à vista e volte ao parcelado. A segunda parcela continua em atraso e há 17 bolsas disponíveis nos dois cenários. Ao quitar, confira R$ 340 no caixa e R$ 0 a receber. Retirar “Caixa” descarta os pagamentos e mantém a reserva. “Reiniciar teste” limpa os dois cenários e mantém a forma selecionada.

Em “Só sistema”, a equipe pode simular a venda no balcão com pedidos e caixa, independentemente da conversa com a Jade. O relatório considera o valor total da venda e o caixa soma apenas o que foi recebido. A simulação usa dados fictícios e fica na memória da página. Confira o orçamento antes e depois de usar a sugestão sobre parcelas em Prioridades. Ela é opcional e só aparece quando o campo de necessidades está vazio.

O atalho `/monte-seu-projeto#devolucao` abre uma venda de R$ 90 com a primeira parcela recebida. Faça uma devolução e confira os valores antes de confirmar. O estorno é de R$ 45 se a segunda parcela estiver em aberto ou atrasada. Nesse caso, a segunda parcela é cancelada. Após a quitação ou o pagamento à vista, o estorno é de R$ 90. Com Estoque, escolha “Voltar à venda” para passar de 17 a 18 peças disponíveis ou “Conferir depois” para manter 17 até liberar a peça uma única vez. Use “Voltar” ou Esc para sair da revisão e “Desfazer devolução” para recuperar a venda. Cada forma de pagamento conserva seu próprio cenário. A sugestão de devoluções em Prioridades só entra no pedido por escolha da pessoa. A página de comércio diferencia a desistência antes do pagamento da devolução após o recebimento e oferece um link para esse teste.

A opção “Jade + sistema” também aparece em um projeto montado do zero ao combinar controle de pedidos e estoque com respostas frequentes e aprovação de respostas. Abra Sistema ou Atendimento com IA e alterne entre a prévia individual e “Jade + sistema”. Ao trocar entre as duas soluções mantendo a prévia conjunta, o passo atual é preservado. Retirar uma função obrigatória volta à individual. Para ver as duas prévias conjuntas no mesmo pedido, acrescente Site e ative o agendamento no site e na IA. Na aba de atendimento é possível escolher “Jade + site”, “Jade + sistema” ou a prévia individual.

Em `/portfolio/joias-leopoldina#simulacao` e `/portfolio/fernanda-lemos#simulacao`, há exemplos com dados fictícios após a história do projeto. Os atalhos abrem `/monte-seu-projeto#aviso-estoque` e `/monte-seu-projeto#agenda-compartilhada`. O segundo seleciona somente agendamento no site e consulta de horários pela Jade. Proponha 11h30 e mantenha 9h. Em seguida, confirme 15h e revise o pedido. O horário e o nome do cliente ficam fora do texto. Voltar no navegador retorna ao exemplo no portfólio. Os exemplos são da Custom Mind e ficam separados das entregas documentadas. Para editar essas chamadas, consulte `simulation` em `.harness/site/portfolio-content.json` e `scripts/sync-portfolio.mjs`.

Em `/monte-seu-projeto#labs-agenda` e `/monte-seu-projeto#agenda`, o site começa fora do pedido. “Incluir site com agendamento” acrescenta apenas essa função do site. Confira o retorno a só IA, a combinação manual e a abertura pelo diagnóstico. Na prévia “Jade + site”, selecione 11:30 ou 15:00. As 09:00 continuam reservadas até a confirmação. Manter a reserva cancela a proposta. Depois de confirmar, o horário original fica livre. A prévia não acessa uma agenda real e não inclui horários no orçamento.

“Incluir no orçamento” copia uma descrição genérica para o campo de integração em Prioridades. A frase pode ser editada ou removida. Ao desmarcar o agendamento de um canal, a sugestão original sai do pedido. Um texto personalizado fica preservado para aquela combinação de soluções. Teste a edição do rascunho e confirme que simular a troca não muda o orçamento.

Os atalhos `#site`, `#sistema`, `#automacao`, `#ia` e `#agenda` abrem sugestões específicas. Sem atalho, o configurador usa a prioridade do diagnóstico quando a personalização está ativa. As funções de cada tipo ficam na memória da página. O rascunho e os campos livres não vão para o armazenamento da sessão nem para os eventos da Custom Mind.

Em `/monte-seu-projeto#catalogo-estoque`, “Site + sistema” mostra a vitrine e os saldos da equipe. O atalho também aparece na página de comércio, na pergunta sobre vender a última peça duas vezes. Reserve a unidade, tente reservar de novo e cancele. O saldo físico permanece em um. O saldo disponível cai para zero na reserva e volta a um no cancelamento. Alterne entre Site e Sistema durante a reserva. Teste também “Catálogo + estoque” nos exemplos da Jade.

Em `/products/jade`, “Testar a Jade com estoque” abre `/monte-seu-projeto#catalogo-jade`. Aprove a resposta e reserve o anel. O novo texto deve pedir outra aprovação. Aprove de novo e tente reservar pela segunda vez. Como o saldo ficou igual, a aprovação continua válida. Cancele a reserva e confira o retorno da disponibilidade. Ao alternar entre as prévias, a reserva permanece enquanto o projeto mantiver catálogo e estoque. Desative a aprovação na aba de IA para simular uma resposta automática. O teste é local e usa dados fictícios. A descrição da integração só entra no orçamento por escolha da pessoa.

A prévia conjunta mostra o Anel Coração em duas cores, violeta e azul, com os aros 16 e 18. Cada combinação tem uma unidade. No exemplo de estoque, alterne a cor e o aro e confira os saldos na vitrine, no sistema e na resposta da Jade. Cada opção mantém sua própria reserva. A aprovação de uma resposta sobre uma peça reservada também depende do estoque da outra cor no mesmo aro. “Estoque + Jade” também fica disponível em projetos com pedidos e sem catálogo. Alternar entre essa prévia e “Jade + sistema” mantém a seleção do anel. Retirar estoque limpa a simulação. “Desfazer” restaura a combinação e os estados anteriores à sugestão da Jade.

A imagem violeta é `assets/img/clients/leopoldina/anel-ametista.webp`. A versão ilustrativa azul foi criada com ImageGen a partir dela e convertida para WebP em `assets/img/projeto-anel-azul.webp` (680 × 592). A variação azul aparece na simulação e na chamada para ela no portfólio da Custom Mind. Os tamanhos e os saldos são fictícios. A foto e a página da cliente permanecem intactas.

Em `/monte-seu-projeto#aviso-estoque`, apenas o anel violeta no aro 16 já está reservado. Escolha “Me avise quando voltar” e “Ver o azul”. A foto muda, o aro permanece e o azul continua livre. Reserve e libere o azul. Verifique que o aviso continua pendente apenas no violeta 16. Use “Voltar ao violeta” e libere a peça para conferir a cor e o aro no rascunho. A pergunta “Como avisar que a peça voltou?” em `/tecnologia-para-comercio` leva ao exemplo. Para testar outra sequência, reabra o exemplo. Use “Me avise quando voltar”, tente reservar outra vez e cancele a reserva. O saldo deve voltar a um e aparecer um único rascunho para aprovação. Faça uma nova reserva e confira que o aviso anterior sumiu. Repita após desistir do aviso. A peça volta sem gerar rascunho. A simulação não solicita contato nem envia mensagens.

Se o aviso do violeta estiver ativo quando você abrir o azul, “Reservar a última peça” dá foco ao controle “Aviso do violeta · Aro 16”. Desligue o aviso e use “Voltar ao violeta”. Ao liberar a peça, nenhum rascunho deve aparecer. Repita com o aviso reativado e confira um único rascunho. Alternar o controle preserva o saldo, a aprovação e o eventual aviso do azul. Sem um pedido anterior, o controle fica ausente. Trocar manualmente de cor ou aro encerra a comparação.

Reserve as duas cores no aro 16. A Jade pode oferecer o aviso de reposição, mas não sugere mudar para o aro 18. Aprove a resposta sobre o violeta, libere o azul no mesmo aro e volte ao violeta. A nova resposta precisa de revisão. Mudar o saldo do aro 18 ou tentar uma reserva duplicada não altera essa aprovação.

Em `/monte-seu-projeto#jade`, teste “Outra cor no mesmo tamanho”. Combine estoque e atendimento, aplique a sugestão e reserve a última peça. Em Prioridades, a frase sobre sugerir uma alternativa e aguardar confirmação só entra no orçamento se a pessoa a escolher. Um texto já escrito é preservado.

Teste “Quero que a Jade consulte o estoque e avise o cliente quando o aro 16 voltar” e confira a sugestão de estoque e respostas frequentes. A assistente usa regras locais. Revise a sugestão antes de aplicar.

Teste o exemplo “Aviso de reposição” em `/monte-seu-projeto#jade`. A escolha conjunta sugere estoque e automação. Uma loja pode pedir aviso para a equipe, para o cliente ou para ambos. Compare “Me avise quando voltar”, “Quero um aviso de reposição” e “A Jade deve avisar quem pediu quando a peça voltar ao estoque”. As duas primeiras frases pedem esclarecimento. A última oferece estoque e atendimento com IA. A revisão do aviso é simulada mesmo no modo de resposta automática.

As sugestões de catálogo, aviso de reposição e agenda cabem juntas no campo de integração de 180 caracteres. A opção de aviso aparece com estoque e Jade quando o aviso ainda não foi escolhido em Automação. Pedir um aviso na simulação e incluí-lo no orçamento são decisões independentes. Em Prioridades, remova uma das funções e confira se só a frase correspondente sai do resumo. Ao restaurar a função, a sugestão marcada deve voltar. Uma descrição editada manualmente sempre tem precedência. A simulação não consulta um estoque real e os dados da peça não vão para o orçamento.

Em “Combinar soluções”, marque site e sistema. Selecione catálogo e estoque e avance para as prioridades. Teste os exemplos de integração, que só entram no resumo quando escolhidos. O texto é editável e fica na memória da página por combinação de soluções. Ao remover o sistema, a integração deve sair do novo resumo. Ao recolocá-lo, a descrição deve voltar. O botão de recomeçar apaga esse histórico. A equipe confirma a viabilidade de cada integração.

Ao alterar `assets/js/projeto.js`, confira as funções em `assets/js/projeto-previa.js` e a geração do pedido. Teste a edição do texto seguida de mudança nas prioridades. A pessoa precisa poder comparar o novo resumo com o rascunho e escolher qual compartilhar. Confira também a redefinição, os atalhos da Jade e a navegação com teclado. A abertura em `assets/js/projeto-scene.js` usa `assets/img/projeto-camadas.webp` quando o canvas está indisponível.

### Sugestão local da Jade

O atalho `/monte-seu-projeto#jade` abre a assistente no configurador. O texto é analisado por regras locais em `assets/js/jade-intencao.js`. Não há chamada a um modelo de linguagem. A página sugere soluções e funções, pede esclarecimentos quando necessário e mantém o modo manual. O texto de entrada não é anexado ao pedido, aos links ou aos eventos de medição.

A Jade organiza 16 exemplos em quatro assuntos. Escreva uma frase, escolha um exemplo e use “Recuperar minha frase” para voltar ao texto inicial. Se aplicar o exemplo, a frase volta ao reabrir a assistente. Essa cópia fica só na memória da página. Ao aceitar uma sugestão de parcelas ou devolução com Pedidos e Caixa, use “Ver simulação” para chegar à venda correspondente. Desfazer a sugestão também recupera o estado da simulação anterior.

Antes de aplicar uma sugestão, abra “Comparar funções”. Confira as funções que entram, saem, mudam de etapa ou continuam. O cálculo considera o pedido atual e ignora soluções que a pessoa apenas visitou. Em um pedido combinado, as soluções que a Jade não edita são preservadas. Em `/monte-seu-projeto#labs-parcelas`, experimente “Estoque e caixa”. A lista mostra a inclusão de Relatórios, a saída de Controle de pedidos e a permanência do atendimento com IA. Use “Manter” para recuperar uma função da solução em edição antes de confirmar. Na revisão de etapas, a função recupera a prioridade anterior. Ao trocar totalmente de solução, a comparação mostra a saída das funções antigas sem combinar as soluções por conta própria.

Com a personalização ativa, “Usar meu diagnóstico” usa apenas a prioridade da aba para fazer uma pergunta. Há duas opções em cada prioridade e uma terceira em Agenda para usar o site e a Jade juntos. O atalho não altera a frase digitada. Desativar a personalização remove o atalho. Para testar, escolha “Organizar a agenda” no diagnóstico, marque “Personalizar minha visita” e abra “Montar projeto de agenda”. Peça uma sugestão à Jade e compare os caminhos de consulta de horários, agendamento pelo site e agenda compartilhada.

As regras locais separam funções solicitadas e recusadas. Confira “Só quero estoque, caixa não” e “Não quero estoque, só caixa”. A primeira pergunta sobre funções deixa de fora as opções recusadas. Se uma mesma função aparece como desejada e recusada, a Jade pede confirmação antes da revisão. Teste “Quero um site sem fotos. Pensando melhor, quero fotos também”. A revisão permite mudar de ideia.

Teste “Agenda compartilhada” e compare com “Quero agendar horários” e “Quero agendar pelo site ou pela Jade”. A primeira frase permite combinar as soluções com a agenda marcada em ambas. A segunda abre os três caminhos. A última preserva a alternativa explícita. Confira também a recusa de um canal, um site já existente e o agendamento apenas no site com atendimento de dúvidas pela IA.

Para testar as combinações, use “Site + estoque + IA”. Compare a sugestão conjunta com a escolha de uma solução. “Site e sistema” deve pedir uma função de cada vez. “Site ou sistema” oferece alternativas. Compare com “Não sei se preciso de controle de estoque ou de um site”, que também deve oferecer os dois caminhos. “Quero uma página para mostrar os produtos, mas dispenso chatbot” deve sugerir o catálogo sem incluir a IA. Aplicar uma sugestão em um projeto já combinado preserva as soluções que ficaram fora dela. Confira se “Desfazer” recupera as prioridades anteriores, inclusive quando há agendamento no site e consulta de horários com IA.

Use “Projeto por etapas” para testar o catálogo na primeira entrega, com o estoque e o atendimento para depois. A pessoa revisa as funções e pode mudar cada etapa antes de aplicar a sugestão. Confira “estoque na primeira entrega, caixa só depois” e “estoque agora e estoque depois”. Se houver conflito de prazo, é preciso escolher a etapa. O projeto precisa ter ao menos uma função na primeira entrega. Uma frase sem prioridades mantém a confirmação direta e as prioridades das funções já escolhidas.

A Jade sugere duas etapas, sem estimar datas. As indicações aparecem em `timing` por solução e código de função. A chave `*` serve como padrão quando a pessoa cita a solução sem especificar as funções. Os valores são `first`, `later` e `ask`. Teste o exemplo de uma venda para conferir se “avisar depois que o pagamento cair” continua sendo uma condição da automação. Confirme que a frase original fica fora do pedido e que voltar às funções e desfazer preservam as escolhas.

O exemplo “Já tenho um site” deve sugerir apenas atendimento com IA e perguntar como aproveitar o site atual. Compare com “Quero um site com IA” e “Quero refazer meu site com fotos”. A chave `existing` distingue ferramentas a manter, integrar ou alterar. As opções são confirmadas antes da revisão e podem ser editadas em Prioridades. “Deixar de fora” omite a ferramenta do resumo. A equipe avalia se a integração é viável.

Use o exemplo “IA no CRM” e confira se “Consultar o histórico” e “Registrar a conversa” aparecem marcadas. Troque o último “e” por “ou” e repita. A Jade deve oferecer as duas alternativas e deixar “Ainda não sei” selecionada. “Ver todas as tarefas” permite combinar objetivos. Em “Já tenho um site”, escolha “Integrar ao projeto” para ver as opções de chat, catálogo e formulário.

O interpretador devolve listas de códigos locais por ferramenta. `goals` contém tarefas sugeridas em conjunto e `goalChoices` contém alternativas que dependem da escolha do visitante. Teste “Quero um sistema de estoque e uma IA integrada ao meu CRM para consultar o histórico ou criar uma oportunidade”. A escolha entre tarefas deve preservar o pedido combinado de sistema e IA.

Escolha “Etapas no CRM” ou “Etapas no site”. Em “consultar o histórico agora e registrar a conversa depois”, confira as duas tarefas com prazos diferentes. Use “Editar tarefas e etapas” para corrigir a sugestão sem perder as funções. Sem prazo, “Definir etapas (opcional)” começa recolhido. Para decidir mais tarde, escolha “A definir”. Se uma tarefa aparece em duas etapas, resolva o conflito ou desmarque a tarefa.

O campo `goalTiming` guarda a etapa por ferramenta e código da tarefa, separado das funções em `timing`. As alternativas só entram no pedido após a escolha. Confira se “depois do atendimento” descreve o fluxo da conversa e se “depois de dois meses” indica outra etapa. Se todas as funções de IA ficaram para depois e há tarefas de IA na primeira entrega, o configurador avisa antes de concluir.

Para comparar sugestões, aplique “Etapas no CRM” em `/monte-seu-projeto#jade`. Peça outra sugestão, desmarque a consulta ao histórico e antecipe o registro da conversa. Confira as mudanças por ferramenta. “Manter” recupera a tarefa e “Manter etapa” restaura a prioridade anterior. “A definir” também é uma escolha válida. Reveja as etapas, aplique e desfaça. Se a integração inteira ficar de fora, a revisão deve indicar a saída sem oferecer a recuperação de tarefas isoladas.

Na página da Jade, a pergunta sobre site e CRM leva a `/monte-seu-projeto#jade-crm`. Compare “Primeira entrega” e “Projeto completo”. A cliente fictícia pediu 8 bolsas antes e quer 12 agora. A Jade só mostra preços se puder consultar o catálogo. O registro da conversa e a oportunidade dependem das tarefas da versão escolhida. Reiniciar uma versão preserva a outra. Teste também sem a aprovação de respostas.

Use “Consultar e preparar resposta” e “Chamar equipe”. Em cada entrega, a equipe vê o pedido para sexta, as consultas realizadas e o que precisa confirmar. Alterne entre “Pedir CEP” e “Sugerir retirada”. Volte à Jade e chame a equipe novamente. A escolha deve continuar na mesma versão. Sem catálogo, o preço fica pendente. Sem histórico, a cotação anterior não aparece. Os registros do CRM dependem das tarefas escolhidas e de concluir a resposta simulada. A pergunta sobre o CEP faz parte de um exemplo fixo, sem campo para inserir dados pessoais.

Em “Projeto completo”, peça o CEP, simule a resposta da equipe e escolha “Ver resposta da Lia”. Confira o estoque e o prazo. Compare o rascunho de retirada na sexta às 15h com o de entrega na segunda. Simule a proposta de segunda e veja a recusa. Ofereça a retirada, simule a nova proposta e confira a decisão da cliente. A oportunidade fictícia #042 deve passar de “Prazo recusado” a “Venda ganha” sem duplicar. Se a equipe sugeriu retirada no início, Lia já indica o horário e só essa opção aparece. Sem catálogo, o preço só aparece após a conferência da equipe.

Depois do aceite de Lia, escolha “Ver estoque e caixa”. O estoque começa com 18 bolsas à venda e o caixa com R$ 250. Separe as 12 bolsas e confira que restam 6 à venda. Cancele a reserva e veja as 18 disponíveis novamente. Separe outra vez, simule o pagamento de R$ 1.080 e confira o saldo de R$ 1.330. Ao confirmar a retirada, ficam 6 à venda e nenhuma separada. O caixa não muda nessa etapa. Compare as versões e confira que o CRM mantém uma só oportunidade. O pedido e os saldos são fictícios.

A pergunta sobre retirada em `/products/loja-inteligente` leva direto à loja em `/monte-seu-projeto#retirada`. O exemplo começa com o pedido aceito e as funções de pedidos, estoque e caixa. Remova uma delas para voltar à prévia comum. Em Prioridades, a sugestão de reserva e retirada só entra no orçamento quando escolhida. Na prévia da Jade, a loja só entra no projeto após a confirmação do visitante.

Em `/monte-seu-projeto#jade-crm`, abra “Ver estoque e caixa” e depois “Escolher funções da loja”. Deixe Controle de pedidos na primeira entrega, desmarque Estoque e adie Caixa. Confira a comparação e cancele. Repita e aplique. O pedido deve incluir apenas as duas funções adicionais, com as etapas indicadas. Avance na simulação e use “Desfazer”. A conversa, os saldos da simulação e as tarefas já escolhidas devem continuar no mesmo ponto. Repita com um sistema já no projeto e confira que as funções existentes mantêm suas etapas.

Em Prioridades, a sugestão de integração usa as funções escolhidas. O campo fica vazio até a pessoa selecionar a frase ou escrever a própria. Ao alterar as funções da loja, uma sugestão que perdeu a correspondência deve sair do pedido. O texto editado permanece. Alterações manuais nas funções, nas prioridades do sistema ou no texto de integração encerram a opção de desfazer a inclusão anterior.

Desative “Atendimento humano” ou adie a função para testar quando aparece a opção de transferência. Sem “Aprovação de respostas” ainda é possível chamar a equipe. Teste também as exceções de horário em `/monte-seu-projeto#ia` e `/monte-seu-projeto#agenda`. Aprovar a resposta da Jade e chamar a equipe são ações independentes.

Avance normalmente e confira que as tarefas do exemplo ficam fora do orçamento. Volte ao atalho e escolha “Incluir tarefas do site e do CRM” para editar as cinco tarefas em Prioridades. Só as escolhas entram no pedido. A simulação usa dados fictícios em memória e funciona sem o interpretador. Ao configurar tarefas manualmente, volte às funções de IA e selecione “Integrações” na prévia.

Para testar sem a Jade, abra `/monte-seu-projeto#ia`. Em Prioridades, use “Integrar meu site” e “Integrar meu CRM”. As duas opções aparecem quando o pedido inclui atendimento com IA e a respectiva ferramenta ainda não consta na lista. É possível escolher as tarefas e suas etapas mesmo com o interpretador indisponível.

Ajuste as tarefas na etapa de Prioridades e confira a descrição em “Integração desejada”. “Ainda não sei” mantém a intenção de integrar sem acrescentar tarefas ao pedido. Confira o texto livre, a remoção da IA e a opção de desfazer. A página não acessa o site nem o CRM do visitante.

Teste o campo livre de ferramentas com 110 caracteres antes de aplicar uma sugestão. Ele deve permanecer intacto ao aplicar e desfazer. Confira também uma frase só com contexto, como “Uso uma planilha”, uma recusa e a troca de uma planilha por um sistema de estoque. O pedido editável comporta 1.600 caracteres para incluir as ferramentas mesmo com quatro soluções e todos os campos opcionais preenchidos.

A interface em `assets/js/jade-projeto.js` apresenta as opções antes de aplicar. O configurador valida os códigos, mantém os campos preenchidos e oferece desfazer até a próxima edição das funções ou troca de etapa. Rode `node scripts/testar-jade.mjs` para conferir as frases de referência. Confira também a revisão de um pedido editado e o uso sem os scripts da assistente.

O teste opcional `node scripts/testar-projeto.mjs` usa Playwright e Chromium em 390 e 1.440 px. Ele serve os arquivos locais em memória, bloqueia envios e testa a edição de etapas, a proteção do rascunho e os três atalhos do Labs com e sem interpretador, incluindo a quitação e o estorno de uma venda parcelada, a comparação de pagamentos no configurador com reserva única, o pedido sem caixa, a integração entre catálogo e estoque por cor e tamanho, a independência de reservas e avisos, os atalhos do portfólio, a passagem pelo diagnóstico e a agenda compartilhada. Para preparar o ambiente, use `npm install --no-save --package-lock=false playwright` e `npx playwright install chromium`. Se já houver Chromium, indique o executável em `CHROMIUM_PATH`.

## Custom Mind Labs

O experimento em `/labs` acompanha uma reserva desde a resposta da Jade até o caixa da Loja Inteligente. A conversa é predefinida e as quantidades e valores são fictícios. O estado do pedido dura apenas enquanto a página está aberta. O link `/contato#pedido` leva uma indicação do assunto. O visitante pode revisar a mensagem antes de abrir o WhatsApp.

Teste as cinco opções de negócio, um pedido acima do estoque, o cancelamento de uma reserva e a devolução após a venda. O saldo só muda no pagamento e no estorno. Verifique também o cenário escolhido pelo diagnóstico, a desativação e a volta do histórico. O desenho da encomenda em `assets/js/labs-scene.js` tem uma captura estática em `assets/img/labs-pedido.webp`. A página inclui um caso escrito para quem navega sem JS.

Em `/labs#pedido`, compare a venda à vista com “Em 2 vezes”. Nas duas camisetas de R$ 80, a primeira parcela leva o caixa de R$ 240 a R$ 320 e as duas peças saem do estoque. Os outros R$ 80 ficam a receber. Simule um atraso e confira se esses valores permanecem iguais. Uma devolução nessa etapa estorna R$ 80 e cancela a parcela pendente. Em outro pedido, receba a segunda parcela. O caixa passa a R$ 400 e o estoque permanece em duas peças. Agora a devolução estorna R$ 160. Teste também uma garrafa de R$ 45 em duas parcelas de R$ 22,50.

Em `/labs#parcelas`, “Em 2 vezes” vem marcado. Recomeçar ou trocar de cenário mantém essa opção inicial. Em `/labs` e `/labs#pedido`, o padrão é “À vista”. Durante uma venda, navegar entre âncoras mantém a etapa e a forma de pagamento. Na venda parcelada, o resumo leva ao pedido de orçamento em `/monte-seu-projeto#labs-parcelas` ou ao contato em `/contato#parcelas`. Só o assunto acompanha o link.

Em `/labs-agenda`, teste os cinco cenários de agendamento. O horário antigo só é liberado ao confirmar a troca. Cancelar devolve uma vaga, que permanece livre até a confirmação da pessoa na lista de espera. A simulação não lê uma agenda real. O atalho `/contato#agenda` prepara um assunto para revisão. A ampulheta em `assets/js/agenda-scene.js` tem alternativa estática em `assets/img/labs-agenda.webp`.

No fim de cada simulação, o visitante pode falar com a equipe ou montar um projeto. Os atalhos `/monte-seu-projeto#labs-pedido`, `/monte-seu-projeto#labs-parcelas` e `/monte-seu-projeto#labs-agenda` identificam só o tipo de exemplo. Não levam nomes, horários, texto da conversa ou valores. Pedidos e Vendas parceladas combinam sistema e IA. A sugestão de controlar parcelas depende de “Pedidos” e “Caixa”. Agenda parte de consulta de horários, aprovação das respostas e atendimento humano. O exemplo tem precedência sobre o diagnóstico da aba. “Começar sem o exemplo” volta à recomendação do diagnóstico ativo ou ao padrão do configurador.

Em Prioridades, a sugestão do Labs só aparece quando as funções relevantes continuam no pedido e o campo está vazio. A frase só entra no pedido após a escolha do visitante. Teste sua edição, a retirada de uma função, a revisão e o reinício.

O guia da Jade fica no menu compartilhado e nas perguntas frequentes da home. As opções de `assets/js/jade-guia.js` são locais e predefinidas. O guia consulta o diagnóstico apenas quando existe um perfil ativo nesta aba. Ao mudar as opções, verifique os links internos e a volta do foco ao fechar o diálogo com Escape, inclusive no menu móvel.

No guia, siga “Agilizar o atendimento” ou “Organizar a operação” até o assunto de pedidos ou horários. Teste o aviso de estoque e a remarcação. Os links do Labs continuam disponíveis. Com a personalização do diagnóstico ativa, “Minha prioridade” também oferece a remarcação para quem priorizou a agenda ou o aviso de estoque para quem marcou comércio, conferência de pedidos e controle de vendas. Desativar a personalização retira o atalho “Minha prioridade”. A simulação abre em outra aba no configurador, nas páginas com rascunhos de contato e diagnóstico e ao editar uma resposta da Jade. Para testar a volta, edite o resumo de um projeto, abra um exemplo pelo guia e volte à aba original. “Voltar ao meu projeto” deve manter o texto, a etapa e a URL. Só o identificador do exemplo vai no link.

Em “Organizar a operação” → “Fechar as contas”, o guia mostra o saldo de uma única venda fictícia de R$ 160, em duas parcelas de R$ 80. Receba a entrada, simule um atraso e teste a devolução antes e depois de quitar a venda. No primeiro caso, a segunda parcela é cancelada. No segundo, ambas são estornadas. O exemplo dura até fechar o guia. O Labs abre um novo pedido para testar outros valores e mostra também os R$ 240 que já estavam no caixa da loja.

Com o diagnóstico ativo, “Minha prioridade” oferece esse exemplo para “Fechar as contas” junto com “Controlar vendas” ou “Quero uma sugestão”. Confira se as demais prioridades seguem as escolhas do visitante. Ao abrir a simulação do Labs com uma venda, orçamento ou texto em andamento, confira a indicação de nova aba e a volta à edição. O guia não registra os valores nem as decisões da venda na fila de medição.

A leitura opcional usa `assets/js/voz.js` em `/labs`, `/labs-agenda` e `/products/jade`. Só aparece quando o navegador fornece uma voz `pt-BR` local. Trocar a sugestão, editar o rascunho, assumir a conversa e sair da página interrompem a leitura. Nunca passe o texto editado para o evento `cm:voz`.

A fila de eventos tem verificação local com `node scripts/testar-medicao.mjs`. Veja [as instruções para gerar e revisar o rascunho do GTM](docs/medicao.md#rascunho-de-importação-para-o-gtm).

## Portfólio

As coleções ficam em `/portfolio/clientes` e `/portfolio/produtos`, com a visão geral em `/portfolio/`.

O conteúdo dos cases fica em `.harness/site/portfolio-content.json`; `scripts/sync-portfolio.mjs` gera a listagem e as páginas estáticas. Consulte `docs/portfolio-maintenance.md` para adicionar trabalhos, registrar fontes e publicar resultados medidos.

```bash
node scripts/sync-site-chrome.mjs
node scripts/sync-portfolio.mjs
node .harness/sync-seo.mjs
```

## Assets
A árvore de produção deve conter somente assets efetivamente referenciados pelas superfícies atuais. Imagens raster de interface usam WebP sempre que possível; PNG/JPG ficam reservados para casos em que o formato é necessário.

A auditoria abaixo falha quando um asset fantasma ou um bundle legado volta para a árvore:

```bash
node scripts/audit-unused-assets.mjs
```

O histórico do Git funciona como arquivo dos assets antigos; não é necessário manter cópias órfãs dentro de `assets/`.

## SEO e qualidade
A fonte central das páginas públicas fica em `.harness/site/site-content.json`. O projeto mantém sitemap, `llms.txt`, 404 com `noindex` e validações automáticas de JavaScript, SEO técnico, referências, JSON-LD, sincronização do chrome compartilhado e assets pelo GitHub Actions.

O `llms.txt` diferencia explicitamente os quatro pilares dos produtos próprios para que mecanismos de busca e sistemas de IA entendam a arquitetura correta da marca.

## Publicação
Antes de levar mudanças da branch de trabalho para `main`, revise a home, `/solucoes`, os quatro pilares, produtos, clientes e comportamento mobile.
