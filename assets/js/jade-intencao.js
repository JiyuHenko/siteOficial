// Interpretação local em PT-BR. A saída contém somente códigos do configurador.
(() => {
  'use strict';

  const rules = {
    site: {
      catalogo: /\b(catalogo|vitrine|cardapio|portfolio|(?:mostrar|exibir) (?:os )?(?:meus )?(?:produtos|servicos))\b/,
      whats: /\b(whats(?:app)?|zap|wpp)\b/,
      agenda: /\b(agend\w*|remarc\w*|consultas?|horarios?|marcar visita|reservas?)\b/,
      avaliacoes: /\b(galeria|fotos?|imagens|fotografias?)\b/,
      mapa: /\b(mapa|localizacao|endereco|como chegar|funcionamento|onde fica)\b/,
    },
    sistema: {
      pedidos: /\b(pedidos?|vendas?|comandas?|entregas?)\b/,
      estoque: /\b(estoques?|inventario|saldo de produtos)\b/,
      caixa: /\b(caixa|financeiro|financas|recebimentos?|entradas e saidas|pagamentos?|despesas?)\b/,
      clientes: /\b(cadastr\w* (?:de |meus )?clientes?|historico de (?:compras|clientes)|ficha de clientes?)\b/,
      relatorios: /\b(graficos?|relatorios?|dashboard|indicadores?)\b/,
    },
    automacao: {
      formulario: /\b(formularios?|forms?)\b/,
      planilha: /\b(planilhas?|excel|sheets)\b/,
      crm: /\b(crm|oportunidades?|leads?)\b/,
      alerta: /\b(avis\w*|alert\w*|notifi\w*|(?:equipe|time|pessoal) (?:fique|fica|ficar) sabendo)\b/,
      lembrete: /\b(lembretes?|lembrar|cobrar retorno|follow up|retorno automatico)\b/,
      reposicao: /\breposicaocliente\b/,
    },
    ia: {
      respostas: /\b(respond\w*|duvidas?|perguntas?|respostas? (?:frequentes|automaticas)|faq)\b/,
      triagem: /\b(triagem|classificar|filtrar|identificar (?:o )?assunto)\b/,
      agenda: /\b(agend\w*|remarc\w*|consultas?|horarios?|reservas?|disponibilidade)\b/,
      aprovacao: /\b(aprov\w*|revis\w*|autoriz\w*|validar respostas?)\b/,
      humano: /\b(human[oa]s?|atendentes?|recepcao|recepcionista|transferir|encaminhar|passar excecoes|chamar (?:a )?equipe)\b/,
    },
  };
  const names = {
    site: /\b(site|website|pagina|landing page|loja virtual|e commerce)\b/,
    sistema: /\b(sistema|software|pdv|gestao|erp)\b/,
    automacao: /\b(automatiz\w*|automacao|automacoes|integrar|conectar|integracao|fluxo)\b/,
    ia: /\b(ia|jade|assistente|chatbot|bot|robo|inteligencia artificial|atendimento automatico)\b/,
  };

  const handoff = /\bpass(?:ar|e|a|em) (?:(?:a |o )?(?:conversa|atendimento|cliente|chat) )?(?:para|pra) (?:(?:a|o|um|uma|outra) )?(?:(?:minha|meu) )?(?:pessoa|alguem|equipe|suporte|time|gerente|vendedor\w*)\b/g;
  const featureRules = Object.values(rules).flatMap(group => Object.values(group));

  // Só reconhecer a posse de ferramentas conhecidas. “Tenho uma loja”,
  // “tenho dúvidas” e “quero criar meu site” não descrevem a infraestrutura.
  const toolNames = {
    site: 'site|website|pagina|landing page|loja virtual|e commerce',
    sistema: 'sistema|software|pdv|erp',
    automacao: 'automacao',
    ia: 'ia|jade|assistente virtual|chatbot|bot|robo|inteligencia artificial',
    planilha: 'planilhas?|excel|(?:google )?sheets',
    crm: 'crm',
    whats: 'whats(?:app)?|zap|wpp',
  };
  const tool = '(' + Object.values(toolNames).join('|') + ')\\b';
  const determiner = '(?:(?:um|uma|o|a|esse|essa|este|esta) )?(?:(?:meu|minha|nosso|nossa) )?';
  const possession = '(?:tenho|temos|possuo|possuimos|uso|usamos|utilizo|utilizamos|trabalh(?:o|amos) com|(?:minha empresa|minha equipe|a gente) (?:tem|usa)|manter|continuar (?:com|usando))';
  const change = '(?:refazer|reformular|modernizar|melhorar|atualizar|alterar|trocar|substituir|mudar)';
  const connect = /\b(?:integrar|integracao|integrad[oa]|conectar|conectad[oa])\b/;
  const toolCodes = Object.entries(toolNames).map(([key, pattern]) => [key, new RegExp('^(?:' + pattern + ')$')]);
  const codeFor = word => toolCodes.find(([, pattern]) => pattern.test(word))[0];

  // Uma tarefa da IA pode citar uma função de outra solução. Consultar um
  // catálogo existente, por exemplo, não pede a criação de um novo catálogo.
  const goalRules = {
    crm: {
      history: /\b(?:consult\w*|ver|vej\w*|ler|leia|acess\w*|busc\w*|usar|use|olhar|checar) (?:o |ao )?historico(?: (?:de|dos?|das?) (?:compras|clientes?|conversas?|atendimentos?|pedidos?))?\b/g,
      log: /\b(?:registr\w*|salv\w*|grav\w*|anot\w*|guard\w*|envi\w*|arquiv\w*) (?:(?:[oa]s?|um|uma|cada) )?(?:resumo (?:d[ae]s? |do )?|historico (?:d[ae]s? |do ))?(?:conversas?|atendimentos?|chats?|mensagens?)\b/g,
      lead: /\b(?:cri\w*|abrir|abra|cadastr\w*|registr\w*|ger\w*|encaminh\w*|envi\w*) (?:(?:[oa]s?|um|uma|cada) )?(?:nov[oa]s? )?(?:oportunidades?|leads?)\b/g,
    },
    site: {
      chat: /\b(?:atend\w*|convers\w* com|fal\w* com|receb\w*|ajud\w*) (?:os? |aos? )?(?:visitantes?|quem (?:visita|acessa|entra n[oa]) (?:[ao] )?(?:site|pagina))\b|\b(?:chat (?:no|do|pelo) (?:meu |nosso )?site|(?:atend\w*|convers\w*) (?:via|por|no|pelo) chat)\b/g,
      catalog: /\b(?:consult\w*|ver|veja|ler|leia|acess\w*|busc\w*|pesquis\w*|usar|use|chec\w*) (?:(?:os? )?(?:produtos?|itens|precos?) )?(?:(?:[oa]|n[oa]|d[oa]|ao) )?(?:meu |nosso |minha |nossa )?(?:catalogo|cardapio|vitrine)\b|\bsobre (?:(?:os? )?(?:produtos?|itens|precos?) d[eo] |o )?catalogo\b/g,
      capture: /\b(?:receb\w*|capt\w*|ler|leia|colet\w*|import\w*|peg\w*) (?:[oa]s? )?(?:contatos?|leads?|dados|mensagens?|pedidos?) (?:que (?:chegam|vem) )?(?:d[eo]|pelo|via|no) (?:o |um )?formularios?\b/g,
    },
  };
  // Um marcador por tarefa mantém sua posição até a leitura das etapas.
  // Remove-se a faixa reservada da entrada. Os marcadores nunca saem daqui.
  const goalTokens = Object.entries(goalRules).flatMap(([key, options]) =>
    Object.keys(options).map(id => [key, id]));
  const tokenFor = (key, id) => String.fromCharCode(0xe000 + goalTokens.findIndex(([k, i]) => k === key && i === id));

  function readGoals(text, existing, canConnect) {
    const goals = {}, goalChoices = {};
    if (!canConnect || !names.ia.test(text) || (!existing.site && !existing.crm)) return {text, goals, goalChoices};
    const {yes, no} = splitRequest(text);
    if (!names.ia.test(yes) || names.ia.test(no)) return {text, goals, goalChoices};
    // Em pedidos combinados, delimite a tarefa da IA para não remover
    // “consultar o histórico” de um sistema solicitado antes ou depois dela.
    const ai = text.search(names.ia);
    const before = text.slice(0, ai);
    const start = /\b(?:sistema|automacao|software|site)\b/.test(before) ? ai : 0;
    const boundary = text.slice(ai).search(/\b(?:e |ou |quero |preciso de |tambem )(?:um |uma )?(?:sistema|automacao|site|software)\b/);
    const end = boundary < 0 ? text.length : ai + boundary;
    const request = text.slice(start, end);
    const tasks = request === text ? yes : splitRequest(request).yes;
    const matches = [];
    for (const [key, rules] of Object.entries(goalRules)) {
      if (!['keep','connect'].includes(existing[key])) continue;
      for (const [id, pattern] of Object.entries(rules)) {
        if (!tasks.match(pattern)) continue;
        const refused = !!no.match(pattern);
        for (const match of request.matchAll(pattern)) {
          matches.push({key, id, refused, start:match.index, end:match.index + match[0].length});
        }
      }
    }
    // Consuma só o “ou” entre as tarefas da IA. Um “ou” fora
    // dessa lista ainda pode separar duas soluções, como site ou sistema.
    const lists = {};
    const otherRequests = [names.site, names.sistema, names.automacao];
    let rest = text.slice(0, start), previous;
    matches.sort((a,b) => a.start - b.start);
    for (const [index, item] of matches.entries()) {
      const {key, id, refused} = item;
      let gap = request.slice(previous?.end ?? 0, item.start);
      const same = previous?.key === key;
      const list = lists[key] ??= {ids:new Set(), choice:false, mixed:false};
      if (!refused) {
        list.ids.add(id);
        existing[key] = 'connect';
      }
      // “Em dúvida entre A e B” e “ou A ou B” abrem uma escolha.
      const opening = /\bescolher entre *$/.test(gap) || (!previous && /\bou *$/.test(gap));
      if (opening && matches[index + 1]?.key === key) {
        list.choice = true;
        gap = gap.replace(/\b(?:escolher entre|ou) *$/, ' ');
      }
      const either = /\bou\b/.test(gap) && !otherRequests.some(pattern => pattern.test(gap));
      if (previous && either) {
        if (!refused && !previous.refused) {
          // Não agrupe ferramentas diferentes ou uma função intercalada
          // com outra tarefa. Nesse caso, peça a seleção ao visitante.
          if (same && !featureRules.some(pattern => pattern.test(gap))) list.choice = true;
          else {
            list.ambiguous = true;
            lists[previous.key].ambiguous = true;
          }
        }
        gap = gap.replace(/\bou\b/g, ' e ');
      } else if (same && !refused && !previous.refused && /[.;!?\n]|\b(?:e|tambem)\b/.test(gap)) {
        list.mixed = true;
      }
      rest += gap + ' ' + tokenFor(key, id) + ' ';
      previous = item;
    }
    for (const [key, {ids, choice, mixed, ambiguous}] of Object.entries(lists)) {
      if (!ids.size || ambiguous) continue;
      if (!choice || ids.size === 1) goals[key] = [...ids];
      // “A e B ou C” não define qual é o par. Deixe a lista aberta.
      else if (!mixed || ids.size === 2) goalChoices[key] = [...ids];
    }
    rest += request.slice(previous?.end ?? 0) + text.slice(end);
    return {text:rest, goals, goalChoices};
  }

  // Só estenda uma agenda aos dois canais quando a frase os relacionar.
  // “Site com agenda e IA para tirar dúvidas” continua com agenda só no site.
  function sharedCalendar(text) {
    const channels = text.replace(new RegExp(names.site, 'g'), 'site')
      .replace(new RegExp(names.ia, 'g'), 'ia')
      .replace(/\b(?:atendimento|whats(?:app)?) (?:com|por) ia\b/g, 'ia')
      .replace(/\b(?:um|uma|os?|as?) (?=site\b|ia\b|agenda\b|mesm[oa]s?\b)/g, '');
    const same = channels.replace(/\b(?:mesm[oa]s? (?:agenda|agendamento|horarios?)|(?:agenda|agendamento|horarios?) (?:compartilhad[oa]s?|unic[oa]s?|em comum)|compartilh\w* agenda)\b/g, 'agendaunica');
    if (/\b(site|ia) com agendaunica com (?!\1\b)(?:site|ia)\b/.test(same) ||
        /\bagenda d[ao] (site|ia) (?:seja )?compartilhada com (?!\1\b)(?:site|ia)\b/.test(channels)) return true;
    // “Agendar pelo site e com a Jade”. splitRequest já pode ter consumido “e com”.
    const pair = /\b(site|ia)(?: agora)? (?:(?:e|ou|quanto) )?(?:(?:pel[oa]|n[oa]|com|via) )?(site|ia)\b/g;
    for (const match of same.matchAll(pair)) {
      if (match[1] === match[2]) continue;
      const before = same.slice(0, match.index);
      const after = same.slice(match.index + match[0].length);
      if (/^,? (?:(?:quero|que|devem|us\w+|consult\w+|ter|tenham|com|ligados|a) )*agendaunica\b/.test(after)) return true;
      if (/\bagendaunica (?:entre|para|pra) $/.test(before)) return true;
      // “Agendar pelo site e uma IA para triagem” especifica funções distintas.
      if (!/^(?:$|[.,;!?]| (?:agora|depois|futuramente|e|ou|sem|na|no)\b)/.test(after)) continue;
      if (/\b(?:agendaunica|agend\w*|remarc\w*|horarios?|reservas?|consultas?) (?:tanto )?(?:pel[oa]|n[oa]|com|via|para) $/.test(before)) return true;
    }
    return false;
  }

  // A disponibilidade de uma peça não é um horário. O alerta interno e o
  // aviso pedido pelo cliente também podem coexistir na mesma frase.
  const goods = '(?:produtos?|itens|item|pecas?|mercadorias?|anel|aneis)';
  const variant = '(?:tamanho|cor|aro)(?: (?:escolhid[oa]|selecionad[oa]|solicitad[oa]|\\d+|pp|p|m|g|gg|xg))?';
  const attributes = '(?:tamanhos|cores|aros)';
  const availableVariants = new RegExp('\\b(?:(?:quais|os|as) )?' + attributes + '(?: e ' + attributes + ')? (?:estao )?disponiveis\\b', 'g');
  const availability = new RegExp('\\b(?:a )?disponibilidade (?=(?:d[aeo]s? (?:uma? )?' + goods + '|no (?:catalogo|estoque)|na vitrine)\\b)', 'g');
  const restocked = new RegExp('\\b(?:reposicao (?:d[aeo]s? )?(?:estoque|' + goods + ')|' +
    '(?:repor|repuser) (?:o )?estoque|(?:volt\\w*|retorn\\w*) (?:ao|pro|para o|em|no) estoque|' +
    '(?:' + goods + '|' + variant + ') (?:volt\\w*|retorn\\w*|(?:ficar|estiver) disponivel de novo))\\b');

  const unclearReturn = /^me (?:avis[ea]|notifique|notifica) quando voltar[.!?]*$/;
  const unclearRecipient = /^(?:(?:quero|preciso de) )?(?:um )?aviso de reposicao(?: de estoque)?[.!?]*$/;
  const colorOffer = /\b(?:sugira|sugere|sugerir|oferec(?:a|e|er)|recomend(?:a|e|ar)|indique|indicar|mostr(?:a|e|ar)) (?:ao cliente )?(?:uma )?(?:outra cor|outras cores|cor alternativa|outra(?= [dn]o mesmo (?:tamanho|aro)\b))\b/;

  function inventoryMessages(text) {
    if (!/\b(?:disponibilidade|avis\w*|alert\w*|notifi\w*|inform\w*)\b/.test(text) && !colorOffer.test(text)) return text;
    const {yes, no} = splitRequest(text);
    const jade = names.ia.test(yes) && !names.ia.test(no);
    function byJade(before) {
      // “IA para agendar e uma automação para avisar” tem dois responsáveis.
      if (!jade) return false;
      const start = before.search(names.ia);
      return start >= 0 && !/\b(?:site|sistema|automacao|sem|nao|nem|quero|preciso)\b/.test(before.slice(start));
    }
    // Troque só o verbo da tarefa para manter as outras funções e os prazos.
    return text.replace(/[^.;!?\n]+/g, phrase => {
      // A sugestão de cor é uma resposta da Jade. O estoque só entra
      // se for citado, e "outra" precisa se referir a uma cor.
      if (/\b(?:estoque|mesmo (?:tamanho|aro)|outra cor disponivel)\b/.test(phrase)) {
        phrase = phrase.replace(colorOffer, (offer, index) => {
          const before = phrase.slice(0, index);
          const after = phrase.slice(index + offer.length);
          if (!byJade(before) || !/\bcor(?:es)?\b/.test(before + offer)) return offer;
          if (/^ (?:d[ao]|para) (?:[ao] )?(?:site|pagina|fundo|botao|fonte|logo)\b/.test(after)) return offer;
          return 'responder';
        });
      }
      phrase = phrase.replace(availability, (_, index) => byJade(phrase.slice(0, index)) ? 'responder ' : '');
      const button = /\bme avise quando voltar\b/.test(phrase) && /\bestoque zerado\b/.test(phrase);
      const replenishment = /\b(?:avisos? de|sobre a|quando houver|na) reposicao\b(?! de (?:aula|horario|consulta)s?\b)/.test(phrase);
      if (!restocked.test(phrase) && !button && !replenishment) {
        return phrase;
      }
      return phrase.replace(/\b(me )?(?:avis\w*|alert\w*|notifi\w*|inform\w*)\b/g, (verb, me, index) => {
        const after = phrase.slice(index + verb.length);
        const recipient = after.split(/,|\b(?:sobre|quando|se|na|no|que|assim|nao|sem|avis\w*|alert\w*|notifi\w*)\b/, 1)[0];
        const assistant = byJade(phrase.slice(0, index));
        const customer = me || /\b(?:clientes?|quem (?:pediu|solicitou))\b/.test(recipient);
        if (!customer && !(assistant && /^ sobre (?:a )?reposicao\b/.test(after))) return verb;
        const team = /\b(?:equipe|time|pessoal|vendedores?|gerente)\b/.test(recipient);
        return (team ? 'avisar ' : '') + (assistant ? 'responder' : 'reposicaocliente');
      });
    });
  }

  function normalizeInventory(text) {
    // Mudar a cor de uma página não indica estoque. Só normalizar atributos
    // com disponibilidade explícita e deixar o canal definir a função.
    const variants = text.replace(availableVariants, 'a disponibilidade de produtos')
      // A falta de uma cor é uma condição, não uma recusa da tarefa.
      .replace(/\b(se|quando) nao (?:tiver|houver) a cor\b/g, '$1 faltar a cor')
      .replace(/\b(se|quando) a cor(?: escolhida| desejada)? nao estiver em estoque\b/g, '$1 faltar a cor em estoque')
      .replace(/\bdisponibilidade (?:d[aeo]s?|por) (?:cada )?(?:tamanhos?|cor(?:es)?|aros?)\b/g, 'disponibilidade de produtos')
      .replace(/\b(?:tamanhos|cores|aros) sem estoque\b/g, 'produtos sem estoque');
    // “Itens sem estoque” descreve o estado dos itens. Já “catálogo sem
    // estoque” e “sem controle de estoque” continuam recusas.
    const filters = variants.replace(/\bnao (?:quero |deve )?(?:exib\w+|mostr\w+) (?=(?:[oa]s )?(?:produtos|itens|pecas) sem estoque\b(?! nem\b))/g, 'ocultar ');
    const inventory = inventoryMessages(filters
      .replace(/\b(produtos?|itens|item|pecas?|ficar|estiver) sem estoque\b/g,
        (match, item, index) => /\b(?:catalogo|vitrine) de $/.test(filters.slice(0, index)) ? match : item + ' com estoque zerado')
      // Reservas de mercadoria e disponibilidade no catálogo não são horários.
      .replace(/\breservas? (?:d[aeo]s? )?(?=(?:produtos?|itens|item|pecas?|anel|aneis|ultima (?:unidade|peca))\b)/g, ''));

    // Só inferir uma vitrine quando houver um canal público. A equipe também
    // pode pedir uma lista de produtos em estoque dentro do próprio sistema.
    if (!names.site.test(inventory) || rules.site.catalogo.test(inventory)) return inventory;
    const channelName = new RegExp(names.site.source + '|' + names.sistema.source, 'g');
    function asCatalog(match, index, source) {
      const prefix = source.slice(0, index + match.length);
      const channel = [...prefix.matchAll(channelName)].at(-1);
      return channel && names.sistema.test(channel[0]) ? match : match + ' catalogo';
    }
    return inventory
      .replace(/\b(?:produtos em destaque|quantidade em estoque de cada produto)\b/g, asCatalog)
      .replace(/\b(?:mostr\w+|exib\w+) (?:n[oa] (?:site|pagina) )?(?:so |apenas |somente )?o que (?:esta |estiver |temos )(?:disponivel )?em estoque\b/g, asCatalog)
      .replace(/\b(?:mostr\w+|exib\w+|ocult\w+|(?:site|pagina) com) (?:n[oa] (?:site|pagina) )?(?:so |apenas |somente )?(?:os |as |dos |de )?(?:produtos|itens|pecas)\b/g, asCatalog);
  }

  function separateTools(value) {
    const existing = {};
    // “Não tenho um site” não significa “não quero um site”.
    const absent = new RegExp('\\bnao (?:tenho|temos|possuo|possuimos) (?:ainda )?' +
      determiner + tool + '(?: (?:e )?nem ' + determiner + tool + ')*', 'g');
    const owns = new RegExp('\\b(?:ja )?' + possession + ' (?:hoje |atualmente |ja )?' + determiner + tool, 'g');
    const stop = /[.;!?\n]|\b(?:tenho|temos|uso|usamos|utilizo|utilizamos|possuo|possuimos|quero|queremos|queria|preciso|precisamos|gostaria|gostariamos|busco|buscamos|procuro|procuramos|procurando|objetivo|desejo|pretendo|mas|porem|nao|agora|depois|falta|contratar|integrar|conectar|trocar|substituir|refazer|atualizar|melhorar|adicionar|incluir|automatizar|criar(?! (?:uma? )?(?:nov[ao]s? )?(?:oportunidades?|leads?)\b)|colocar)\b/;
    const listed = new RegExp('(?:, *(?:e )?|\\be |\\bcom )' + determiner + tool, 'g');
    const original = value.replace(absent, '.')
      .replace(/\bligar (?=(?:meu|minha|nosso|nossa|ele|ela|a ia|o chatbot|a jade)\b[^.;!?\n]*?\b(?:ao?|com)\b)/g, 'integrar ');
    let text = '', start = 0;
    for (const match of original.matchAll(owns)) {
      const prefix = original.slice(start, match.index);
      if (match.index < start || /\b(?:nao(?: quero)?|sem|que(?: eu| nos)?|para|pra) $/.test(prefix)) continue;
      text += prefix + '. ';
      existing[codeFor(match[1])] = 'keep';
      start = match.index + match[0].length;
      // As funções do que existe ficam na descrição até começar outro pedido.
      const end = original.slice(start).search(stop);
      const description = original.slice(start, end < 0 ? undefined : start + end);
      for (const item of description.matchAll(listed)) existing[codeFor(item[1])] = 'keep';
      start += description.length;
    }
    text += original.slice(start);

    // Uma alteração pede funções. Numa troca por outro produto, só o
    // destino é candidato. “Trocar a planilha por um sistema” pede sistema.
    const owned = Object.keys(existing);
    if (owned.length === 1) {
      const word = owned[0];
      text = text.replace(/\b(refaze|reformula|melhora|atualiza|troca|substitui|integra|conecta)-l[oa]\b/g, '$1r o ' + word)
        .replace(new RegExp('\\b(' + change + '|integrar|conectar) el[ea]\\b', 'g'), '$1 o ' + word)
        .replace(/\b(refazer|reformular|modernizar|melhorar)(?= com |$|[.!?])/g, '$1 o ' + word);
    }
    const edit = new RegExp('\\b' + change + ' ' + determiner + tool + '(?: atual)?', 'g');
    text = text.replace(edit, (match, word, index, source) => {
      const key = codeFor(word);
      if (/\b(?:nao(?: quero| preciso)?|sem) $/.test(source.slice(0,index))) {
        existing[key] = 'keep';
        return '';
      }
      existing[key] = 'change';
      const replacement = /^ (?:por|pelo|pela) /.test(source.slice(index + match.length));
      return replacement || !Object.hasOwn(names, key) ? '' : word;
    });

    // A referência também pode vir depois da tarefa, sem um “já tenho”.
    const detail = '(?: de (?:estoque|vendas|pedidos|gestao|atendimento|agendamento|clientes|caixa))?';
    const reference = new RegExp('\\b' + tool + detail + ' (?:atual|existente|da (?:minha|nossa) empresa|que (?:eu |nos )?(?:ja )?' + possession + ')\\b', 'g');
    const destination = new RegExp('\\b(?:ao?|no|na|em|com|do|da|pelo|pela|para|pra|integrar|conectar) (?:o |a )?(?:meu|minha|nosso|nossa) ' + tool + detail, 'g');
    // Uma recusa com destino explícito vale só para aquela ferramenta.
    const skipped = new Set();
    if (names.ia.test(text)) {
      text = text.replace(/\b(?:nao(?: quero| preciso(?: de)?)?|sem|nem) (?:integrar|integracao|conectar) (?:(?:ao|o|com o|com) )?(?:(meu|nosso) )?(site|crm)\b/g,
        (_, owner, key) => {
          skipped.add(key);
          if (owner || existing[key]) existing[key] = 'keep';
          return '.';
        });
    }
    const canConnect = !/\b(?:nao(?: quero| preciso(?: de)?)?|sem|nem) (?:integrar|integracao|conectar|mexer)\b/.test(text);
    const linked = connect.test(text) && canConnect;
    const aiTool = names.ia.test(text) && /\b(?:do|no|em|ao|com|pelo|para) (?:o )?(?:meu|nosso) (?:crm|site)\b/.test(text);
    const inCRM = names.ia.test(text) && canConnect &&
      /\b(?:no|em|ao|para o) (?:meu |nosso )?crm\b/.test(text) &&
      !/\b(?:automatiz\w*|automacao|fluxo)\b/.test(text);
    const onSite = names.ia.test(text) && canConnect &&
      (/\b(?:no|ao|pelo|para o|para|pra) (?:meu |nosso )?(?:site|website|pagina)\b/.test(text) ||
        (owned.length === 1 && existing.site && /\bnele\b/.test(text))) &&
      !/\b(?:sem|nao(?: quero)?) (?:mexer|alterar|integrar|conectar)\b/.test(text);
    function referenceTo(match, word) {
      const key = codeFor(word);
      if (existing[key] === 'change') return word;
      existing[key] = linked || (key === 'site' && onSite) || (key === 'crm' && inCRM) ? 'connect' : 'keep';
      // Quando só há ferramentas atuais, o próprio pedido de integração
      // ainda identifica a automação. Preserve o verbo até o fim da leitura.
      return /^(integrar|conectar) /.test(match) ? 'integrar' : '';
    }
    text = text.replace(reference, referenceTo);
    if (linked || onSite || aiTool || /\bsem mexer\b/.test(text)) text = text.replace(destination, referenceTo);
    if (inCRM) text = text.replace(/\b(?:no|ao|para o) (crm)\b/g, referenceTo);
    if (names.ia.test(text) && !/\b(?:um|novo|criar o) site\b/.test(text)) {
      // Em “agendar no site e com a Jade”, o site é um canal solicitado.
      // A menção explícita a um site atual continua tendo precedência.
      const booking = !existing.site && (sharedCalendar(text) ||
        /\b(?:agend\w*|horarios?|consultas?|agenda compartilhada) no site (?:e|ou) (?:uma? |[ao] )?(?:ia|jade|bot|chatbot)\b/.test(text));
      const showStock = !existing.site && rules.sistema.estoque.test(text) && rules.site.catalogo.test(text)
        && !text.match(goalRules.site.catalog) && /\b(?:catalogo do site|(?:exib\w+|mostr\w+) no site)\b/.test(text);
      if (onSite && !booking && !showStock) text = text.replace(/\bno (site)\b/g, referenceTo);
      text = text.replace(/\b(?:catalogo|formulario) do (site)\b/g, (match, word) =>
        showStock && match.startsWith('catalogo') ? match : match.split(' ')[0] + referenceTo(match, word));
    }
    if (linked && names.ia.test(text)) {
      text = text.replace(/\b(?:ao|com o|com|no|e o|e|integrar (?:so |apenas )?o|conectar o) (crm|site)\b/g, referenceTo);
    }
    if (Object.keys(existing).length) {
      const channel = new RegExp('\\b(?:no|na|ao|com o|com a|pelo|pela|integrar o|conectar o|integrar a|conectar a) ' + tool + detail, 'g');
      text = text.replace(channel, (match, word) => existing[codeFor(word)] === 'keep' ? referenceTo(match, word) : match);
      if (onSite && existing.site === 'keep') existing.site = 'connect';
      const keys = Object.keys(existing);
      if (linked && (keys.length === 1 || /\b(?:os dois|as duas|ambos|ambas|tudo)\b/.test(text))) {
        for (const key of keys) if (existing[key] === 'keep') existing[key] = 'connect';
      }
    }
    const integration = readGoals(text, existing, canConnect);
    for (const key of skipped) {
      if (existing[key] === 'connect') existing[key] = 'keep';
      delete integration.goals[key];
      delete integration.goalChoices[key];
    }
    text = integration.text.replace(/\bescolher entre\b/g, 'ou');
    // Integrar o catálogo de um site que a pessoa já usa ao estoque
    // exige controle de estoque, sem sugerir a criação de outro site.
    if (existing.site === 'connect' && linked && rules.sistema.estoque.test(text)) {
      text = text.replace(/\b(?:integrar|conectar) (?:[oa] )?(?:catalogo|vitrine)(?: do(?: meu| nosso)?(?: site)?)? +(?:ao|com o) estoque\b/g, 'estoque')
        .replace(/\b(?:integrar|conectar) (?:o )?estoque (?:ao|a|com [ao]) (?:catalogo|vitrine)(?: do site)?\b/g, 'estoque');
    }
    // Havendo mais de um destino possível para a IA, deixe o visitante
    // indicar quais quer conectar, sem sugerir uma automação adicional.
    const chooseTools = linked && names.ia.test(text) && (existing.site || existing.crm);
    if (chooseTools || (Object.values(existing).includes('connect') &&
        (names.ia.test(text) || names.site.test(text) || names.sistema.test(text)))) {
      text = text.replace(/\b(?:integrar|integracao|conectar)\b/g, '');
    }
    // Uma inclusão explícita em algo que a pessoa usa é uma alteração.
    for (const key of owned) {
      if (existing[key] !== 'keep' || !Object.hasOwn(rules, key)) continue;
      if (/\b(?:incluir|adicionar|acrescentar|colocar)\b/.test(text) &&
          !/\b(?:nao|sem|novo|nova|outr[oa])\b/.test(text) &&
          Object.values(rules[key]).some(rule => rule.test(text)) &&
          !Object.keys(names).some(other => other !== key && names[other].test(text))) {
        existing[key] = 'change';
        if (!names[key].test(text)) text = key + ' ' + text;
      }
    }
    return {text, existing, goals:integration.goals, goalChoices:integration.goalChoices};
  }

  function splitRequest(text) {
    // “Caixa não, só estoque” e “sem caixa, só estoque” têm a mesma intenção.
    // Uma lista como “sem caixa, estoque nem relatórios” continua negativa.
    const request = text.replace(/\b(?:mas|porem)\b/g, '.')
      .replace(/, e (?=(?:um|uma) (?:site|sistema|ia|automacao|chatbot)\b)/g, '. ')
      // Uma etapa nova pode encerrar uma lista de funções recusadas.
      .replace(/(?:, *(?:e )?|\be )(?=(?:depois(?! (?:d[aeo]s?|que)\b)|futuramente|na segunda etapa) )/g, '. ')
      .replace(/([^,.;!?\n]+?) nao(?: (?:quero|preciso|uso))?(?= *(?:[,.;!?\n]|e sem\b|$))/g, (match, phrase) => {
        // “Estoque e não quero, por enquanto, caixa” inicia uma nova recusa.
        if (/\be$/.test(phrase)) return match;
        const last = phrase.lastIndexOf(' e ');
        const start = last < 0 ? 0 : last + 3;
        return phrase.slice(0, start) + ' sem ' + phrase.slice(start) + '.';
      })
      .replace(/,\s*(?:so|apenas|somente)\b/g, '.');

    const positives = [], negatives = [];
    // Uma vírgula pode enumerar exclusões. “Com” pode completar a expressão
    // (“sem falar com ...”) ou iniciar outra escolha (“sem WhatsApp com fotos”).
    const parts = request.split(/(\b(?:quero|preciso|desejo|prefiro|tambem|e\s+com|sem|exceto|nao(?:\s+(?:quero|preciso|desejo|prefiro|uso|incluir|usar))?|nem)\b|,\s*com\b|[.;!?\n])/);
    positives.push(parts[0]);
    for (let i = 1; i < parts.length; i += 2) {
      const negative = /^(sem|exceto|nao|nem)\b/.test(parts[i]);
      const phrase = parts[i + 1];
      if (!negative) {
        positives.push(phrase);
        continue;
      }
      const next = [...phrase.matchAll(/\b(\w+)\s+com\s+/g)]
        .find(match => featureRules.some(rule => rule.test(match[1])));
      if (next) {
        negatives.push(phrase.slice(0, next.index + next[1].length));
        positives.push(phrase.slice(next.index + next[0].length));
      } else negatives.push(phrase);
    }
    const yes = positives.join(' ').replace(/\s+/g,' ').trim();
    // Recusar “avisar quando voltar ao estoque” não recusa o controle do
    // estoque pedido em outra oração. Uma recusa direta continua valendo.
    const no = negatives.map(part => /\b(?:reposicaocliente|avis\w*|notifi\w*|alert\w*)\b/.test(part) ?
      part.replace(/\b(?:(?:volt\w*|retorn\w*) (?:ao|pro|para o|em|no)|reposicao d[eo]) estoque\b/g, 'reposicao') :
      part).join(' ').replace(/\s+/g,' ').trim();
    return {yes, no};
  }

  // A pontuação sugere por onde começar. Para combinar, cada frente precisa
  // de um indício próprio. Um canal isolado não basta.
  function candidates(yes, no, hits) {
    const site = names.site.test(yes) || hits.site.some(id => !['whats','agenda'].includes(id));
    const support = hits.site.includes('whats') &&
      /\batend(?:er|imento) (?:clientes? )?(?:pelo|por|via|no) (?:whats(?:app)?|zap|wpp)\b/.test(yes);
    const respond = hits.ia.includes('respostas') && (!site || /\brespond\w*\b/.test(yes));
    const ia = names.ia.test(yes) || support || respond || hits.ia.some(id => !['agenda','respostas'].includes(id)) ||
      (!site && hits.ia.includes('agenda') && hits.site.includes('whats'));
    const orders = hits.sistema.includes('pedidos') &&
      /\b(?:controle de|controlar|gerenciar) (?:os |as )?(?:pedidos?|vendas?|entregas?)\b/.test(yes);
    const sistema = names.sistema.test(yes) || orders || hits.sistema.some(id => id !== 'pedidos');
    // Um formulário de contato pode ser apenas parte do site. A integração
    // de duas frentes não cria por si só uma terceira frente de automação.
    const automacao = /\b(?:automacao|automacoes|automatiz\w*|fluxo)\b/.test(yes) ||
      hits.automacao.some(id => id !== 'formulario' || !site);
    const requested = {site, sistema, automacao, ia};
    const kinds = Object.keys(requested).filter(kind => requested[kind] && !names[kind].test(no));
    return kinds.length > 1 ? kinds : [];
  }

  // Uma conversa com a IA não implica um botão no site. Uma agenda pode ser
  // usada no site ou pelo atendimento. Separe os canais antes da revisão.
  function separateChannels(yes, hits, conflicts) {
    const parts = yes.split(/,|\b(?:e|ou|depois|futuramente)\b/);
    const contact = parts.some(part => rules.site.whats.test(part) &&
      (/\b(?:botao|link|contato)\b/.test(part) ||
        (names.site.test(part) && !names.ia.test(part) && !/\b(?:atend\w*|respond\w*)\b/.test(part))));
    if (!contact) hits.site = hits.site.filter(id => id !== 'whats');

    if (!hits.site.includes('agenda') && !conflicts.site.includes('agenda')) return;
    if (sharedCalendar(yes)) return;
    const channels = new Set();
    // Na falta de um canal nomeado, uma agenda da recepção é do atendimento.
    let current = !names.ia.test(yes) && /\bagenda (?:compartilhada )?(?:entre|com|da) [^,]*\brecepcao\b/.test(yes) ? 'ia' : null;
    for (const part of parts) {
      if (names.site.test(part)) current = 'site';
      if (names.ia.test(part) || (rules.site.whats.test(part) && !contact)) current = 'ia';
      if (rules.ia.agenda.test(part)) channels.add(current || 'site');
    }
    for (const kind of ['site', 'ia']) {
      if (channels.has(kind)) continue;
      hits[kind] = hits[kind].filter(id => id !== 'agenda');
      conflicts[kind] = conflicts[kind].filter(id => id !== 'agenda');
    }
  }

  // Os prazos de entrega são diferentes dos eventos no fluxo do cliente.
  // “Avisar depois da venda” e “depois que preencherem” não adiam funções.
  const stage = /\b(?:(agora|para ja|pra ja|inicialmente|primeiro(?! (?:contato|pedido|cliente|atendimento)\b)|primeira (?:etapa|fase|versao)|no (?:inicio|lancamento)|de inicio|comecar (?:com|pelo|pela))|(?:segunda|proxima) (?:etapa|fase|versao)|segundo momento|depois(?! (?:d[aeo]s?|que|disso|disto|em)\b)|futuramente|no futuro|mais (?:tarde|pra frente|para frente|adiante)|pode esperar)\b/g;

  function normalizeStages(text) {
    const phases = text
      .replace(/\b(meu|nosso) primeiro (site|sistema|chatbot)\b/g, '$1 $2')
      .replace(/\b(primeira|segunda|proxima) entrega\b/g, '$1 etapa')
      .replace(/\b([12])(?:a|ª)? (?:entrega|fase|etapa)\b/g, (_, number) => number === '1' ? 'primeira etapa' : 'segunda etapa')
      .replace(/\b(?:fase|etapa) ([12])\b/g, (_, number) => number === '1' ? 'primeira etapa' : 'segunda etapa')
      .replace(/\bdepois de (?:\d+|um|uma|dois|duas|tres) (?:mes(?:es)?|semanas?|anos?)\b/g, 'futuramente')
      .replace(/\bnao agora,? (?:so |apenas )?(depois|futuramente|mais tarde)(?=\s*(?:[.;!?\n]|$))/g, '$1')
      .replace(/\bagora (?:e|ou) depois(?=\s*(?:[.;!?\n]|$))/g, 'agora depois')
      .replace(/\bagora ou depois(?=\s*(?:,|e ))/g, 'agora depois')
      .replace(/\b(sem|nao quero) ([^,.;!?\n]+?) agora e (?=[^,.;!?\n]*\b(?:depois|futuramente|mais tarde)\b)/g, '$1 $2 agora. ');
    const normalized = phases.includes('primeira etapa') || /\bprimeira (?:fase|versao)\b/.test(phases)
      ? phases.replace(/\bna segunda(?=\s*(?:[,.;!?\n]|$))/g, 'na segunda etapa') : phases;

    // “Não quero caixa agora. Deixe o caixa para depois” limita a recusa ao
    // presente. Não aplique a exceção se a segunda frase falar de outro item.
    return normalized.replace(/\bnao quero (?:[oa] )?([a-z ]+?) agora\b/g, (match, item, offset) => {
      const next = normalized.slice(offset + match.length).trim()
        .replace(/^[,.;!?]\s*/, '').replace(/^(?:mas |e )?(?:so |apenas )?/, '');
      if (/^(?:depois|futuramente|mais tarde)(?=\s*(?:[.,;!?\n]|$))/.test(next)) return '. quero ' + item + ' depois';
      const target = next.split(/[,.;!?\n]|\be\b/, 1)[0];
      if (!target || /\b(?:nao|nem|sem)\b/.test(target)) return match;
      const cues = [...target.matchAll(stage)];
      if (cues.length === 1 && !cues[0][1] && (' ' + target + ' ').includes(' ' + item + ' ')) return '.';
      return match;
    });
  }

  function readTiming(text, keys, hits, selected) {
    const timing = {}, goalTiming = {};
    if (!keys.length || !text.match(stage)) return {timing, goalTiming};
    function assign([kind, id, task], when) {
      if (task && !selected[kind]?.includes(id)) return;
      const group = (task ? goalTiming : timing)[kind] ??= {};
      group[id] = group[id] && group[id] !== when ? 'ask' : when;
    }
    function targets(phrase, hasTask = false) {
      const found = [];
      for (const match of phrase.matchAll(/[\ue000-\uf8ff]/g)) {
        const [key, id] = goalTokens[match[0].charCodeAt(0) - 0xe000];
        found.push([key, id, true]);
        hasTask = true;
      }
      for (const kind of keys) {
        const ids = hits[kind].filter(id => rules[kind][id].test(phrase));
        // Agendar no site e consultar a agenda pela Jade são funções distintas.
        const other = kind === 'ia' ? 'site' : 'ia';
        for (const id of ids) {
          if (id === 'agenda' && names[other].test(phrase) && !names[kind].test(phrase)) continue;
          found.push([kind, id]);
        }
        // Em “IA para registrar a conversa depois”, o prazo é da tarefa.
        if (!hasTask && !ids.length && names[kind].test(phrase)) found.push([kind, '*']);
      }
      return found;
    }

    for (let sentence of text.split(/[.;!?\n]|\b(?:mas|porem)\b/)) {
      // “Primeiro consultar, depois que terminar registrar” descreve a
      // ordem do atendimento. Preserve prazos de outras tarefas na frase.
      const event = /\bno (?:inicio|fim|final) d[aeo] (?:cada |um |uma )?(?:atendimento|conversa|chat|contato|sessao|ligacao|compra|pedido)\b/;
      if (event.test(sentence) || /\b(?:quando|assim que|sempre que)\b/.test(sentence)) {
        sentence = sentence.replace(/\bno inicio\b/g, '');
        if (!/\b(?:etapa|fase|versao|agora|futuramente)\b/.test(sentence)) {
          sentence = sentence.replace(/\b(?:primeiro|depois)\b/g, '');
        }
      } else if (/\bdepois (?:d[aeo]s?|que)\b/.test(sentence)) {
        sentence = sentence.replace(/\bprimeiro\b/g, '');
      }
      let pending = [], prefix;
      for (const part of sentence.split(/(?=,)|\be\b|(?=\b(?:sem|exceto)\b)/)) {
        if (/\b(?:sem|nao|nem|exceto)\b/.test(part)) {
          pending = [];
          prefix = null;
          continue;
        }
        const cues = [...part.matchAll(stage)];
        const items = targets(part);
        if (!cues.length) {
          if (prefix) items.forEach(item => assign(item, prefix));
          else pending.push(...items);
          continue;
        }
        const when = cues[0][1] ? 'first' : 'later';
        const intro = part.slice(0, cues[0].index);
        // “IA depois para registrar” adia a solução inteira. Em “IA para
        // depois registrar”, a etapa descreve apenas a tarefa.
        const hasTask = items.some(item => item[2]);
        const before = targets(intro, hasTask && /\b(?:para|pra|que)\s*$/.test(intro));
        if (before.length || (!items.length && pending.length && /\b(?:para|pra|so|apenas)\b/.test(part))) {
          // “Estoque e caixa agora” associa o prazo ao fim da lista.
          // “Só criar oportunidades na segunda etapa” restringe o
          // prazo à tarefa seguinte, mesmo depois de uma lista.
          const lead = hasTask ? intro.split(/[\ue000-\uf8ff]/)[0] : part;
          const restricted = /\b(?:so|apenas|deixar|fica|pode esperar|comecar a)\b/.test(lead);
          if (items.length && ((/^,/.test(part) && when === 'later') || restricted)) pending = [];
          // Em “site depois com fotos”, o prazo veio junto do nome da solução.
          for (const item of before) {
            if (item[1] === '*') assign(item, when);
          }
          // “Um sistema e uma IA para registrar conversas depois” não
          // adia o sistema. Um prazo ao fim de várias tarefas vale para a lista.
          if (items.length) pending = pending.filter(item => !!item[2] === hasTask);
          for (const item of [...pending, ...items]) assign(item, when);
          prefix = null;
        } else {
          // “Agora, formulário e planilha” vale até a próxima indicação.
          prefix = when;
          for (const item of items) assign(item, when);
        }
        if (cues.some(cue => !!cue[1] !== !!cues[0][1])) {
          for (const item of items) assign(item, 'ask');
        }
        pending = [];
      }
    }
    return {timing, goalTiming};
  }

  // Uma política de devolução ou uma dúvida sobre parcelas não pede um PDV.
  // Só sugerir pedidos e caixa ao reconhecer uma operação da loja.
  const refund = /\b(?:devolucao|devolucoes|estornar|estornos?|reembolsos?)\b/;
  const splitSale = /\b(?:parcelad[oa]s?|parcelas?|parcelamento|em (?:duas|2) vezes|em 2x)\b/;
  const saleTask = new RegExp('\\b(?:' +
    '(?:controlar|acompanhar|registrar|gerenciar|processar|controle de|gestao de|sistema (?:de|para)) (?:[oa]s? |uma? )?' +
    '(?:devolucao|devolucoes|estornos?|reembolsos? de (?:pedidos?|vendas?)|vendas? (?:parceladas?|em (?:duas|2) vezes|em 2x)|parcelas? (?:das?|de) vendas?)' +
    '|estornar (?:[oa]s? |uma? )?(?:vendas?|pedidos?|pagamentos?|(?:primeira |segunda )?parcelas?|valor (?:ja )?(?:pago|recebido)))\\b');
  function saleExample(yes, no, uncertain) {
    if (!saleTask.test(yes) || names.sistema.test(no) || uncertain?.some(part => refund.test(part) || splitSale.test(part))) return;
    if (/\b(?:politica de|prazo para|como|duvidas? sobre|explicar|ensinar a|tutorial|orientar)\b/.test(yes)) return;
    // A devolução de algo emprestado não envolve necessariamente um estorno.
    if (/\b(?:devolucao|devolucoes) (?:d[aeo]s? )?(?:equipamentos?|livros?|emprestimos?|chaves?|veiculos?)\b/.test(yes)) return;
    const returns = refund.test(yes) && !refund.test(no);
    const installments = splitSale.test(yes) && !splitSale.test(no);
    if (returns) return installments ? 'refund-split' : 'refund';
    if (installments) return 'split';
  }

  function interpret(value) {
    const phrase = value.slice(0, 500).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
      .replace(/[^\S\n]+/g, ' ');
    // Peça contexto antes de sugerir um destinatário ou uma ferramenta.
    const askRestock = unclearReturn.test(phrase);
    const askRecipient = unclearRecipient.test(phrase);
    const normalized = (askRestock || askRecipient ? '' : phrase)
      .replace(/[\ue000-\uf8ff]/g, ' ')
      .replace(/\bnunca\b(?: mais\b)?/g, 'nao')
      .replace(handoff, 'encaminhar')
      // Uma dúvida entre soluções não é uma recusa nem uma pergunta para a IA.
      .replace(/\bnao sei se (?:vou |quero |devo )?(?:integrar|conectar)\b/g, 'sem integracao')
      .replace(/\bnao sei se\b/g, '')
      .replace(/\b(?:duvida|indecis[oa]|escolher|decidir) entre\b/g, 'escolher entre')
      .replace(/\bnao dispenso\b/g, 'quero')
      .replace(/\bdispenso\b/g, 'sem')
      // A dificuldade da assistente é uma condição para a transferência.
      .replace(/\b(?:quando|se|caso) ((?:ela |a jade |o robo |a ia )?)nao (?:souber|conseguir|puder)(?: responder(?: (?:uma |as? )?(?:duvidas?|perguntas?))?\b|(?=\s*(?:[,.;!?]|$|encaminhar\b|chamar\b)))/g, '$1.')
      .replace(/\bnao (?:so|apenas)\b/g, '').replace(/\bsem resposta\b/g, 'pendente')
      .replace(/\b(graficos?|relatorios?) de vendas\b/g, '$1')
      .replace(/\b(pagina|site) (?:de |para )?vendas\b/g, '$1 vitrine')
      .replace(/horarios? de (?:funcionamento|abertura|atendimento)/g, 'funcionamento');
    const {text, existing, goals, goalChoices} = separateTools(normalizeInventory(normalizeStages(normalized)));
    // Uma hipótese sobre a tarefa não deve ser pré-selecionada.
    const uncertain = phrase.match(/\b(?:nao sei se|talvez|nao decidi se|estou em duvida se)\b[^.;!?\n]*/g);
    for (const [key, ids] of Object.entries(goals)) {
      goals[key] = ids.filter(id => !uncertain?.some(part => part.match(goalRules[key][id])));
      if (!goals[key].length) delete goals[key];
    }
    const {yes, no} = splitRequest(text);
    const hits = {}, excluded = {}, conflicts = {};
    const example = saleExample(yes, no, uncertain);
    const implied = example ? ['pedidos', 'caixa'].filter(id => !rules.sistema[id].test(yes + ' ' + no)) : [];
    const scores = {};
    for (const [kind, options] of Object.entries(rules)) {
      const explicit = names[kind].test(yes);
      const ids = Object.keys(options);
      excluded[kind] = ids.filter(key => options[key].test(no));
      const requested = ids.filter(key => options[key].test(yes) || (kind === 'sistema' && implied.includes(key)));
      conflicts[kind] = requested.filter(key => excluded[kind].includes(key));
      const matches = requested.filter(key => !excluded[kind].includes(key));
      hits[kind] = matches;
      scores[kind] = names[kind].test(no) ? -1 : matches.length + (explicit ? 6 : 0);
    }
    // Uma mensagem e um pedido são comuns a mais de uma frente.
    if (hits.site.includes('whats') && scores.site > 0) {
      scores.site -= 1;
      if (scores.ia > 0) scores.ia += 1;
    }
    if (hits.site.includes('whats') && Object.values(scores).every(score => score <= 0)) {
      if (scores.site === 0) scores.site = 1;
      if (scores.ia === 0) scores.ia = 1;
    }
    if (scores.sistema === 1 && hits.sistema.includes('pedidos') && scores.automacao > 0) scores.sistema = 0;
    if (scores.site === 1 && hits.site.includes('agenda') && scores.ia > 1) scores.site = 0;
    // Sem outra indicação, uma função em dúvida ainda identifica o tipo.
    if (Object.values(scores).every(score => score <= 0)) {
      for (const kind of Object.keys(scores)) {
        if (scores[kind] === 0 && conflicts[kind].length) scores[kind] = 1;
      }
    }
    const ranked = Object.keys(scores).filter(key => scores[key] > 0).sort((a,b) => scores[b] - scores[a]);
    const choices = candidates(yes, no, hits);
    // Em “site ou controle de estoque”, o nome explícito do site tem mais
    // pontos. Ainda assim a pessoa deve poder escolher o sistema.
    const alternatives = choices.length > 1 && /\bou\b/.test(yes);
    const options = alternatives ? choices :
      ranked.filter(key => scores[key] === scores[ranked[0]] || names[key].test(yes));
    const combination = alternatives ? [] : choices;
    if (choices.includes('site') && choices.includes('ia')) separateChannels(yes, hits, conflicts);
    // Para comparar alternativas, espere a escolha da pessoa. Não transfira
    // o prazo de uma alternativa à outra.
    const keys = combination.length ? combination : options;
    // Preserve os prazos de funções explícitas e posicione as implícitas na tarefa da venda.
    const timed = implied.length ? text.replace(saleTask, '$& ' + implied.join(' ')) : text;
    const {timing, goalTiming} = readTiming(timed, alternatives ? [] : keys, hits, {...goals, ...goalChoices});
    const showSale = example && !alternatives && keys.includes('sistema') &&
      hits.sistema.includes('pedidos') && hits.sistema.includes('caixa');
    return {
      ...(showSale ? {saleExample:example} : {}),
      existing, goals, goalChoices, goalTiming, timing, options, hits, excluded, conflicts, combination, alternatives,
      refused: Object.keys(scores).filter(key => scores[key] < 0),
      askRestock, askRecipient, includeStock:askRecipient && rules.sistema.estoque.test(phrase),
      askApproval: !rules.ia.aprovacao.test(yes + ' ' + no),
    };
  }
  window.CMJadeInterpretar = interpret;
})();
