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
    ia: /\b(ia|jade|assistente|chatbot|robo|inteligencia artificial|atendimento automatico)\b/,
  };

  const handoff = /\bpass(?:ar|e|a|em) (?:(?:a |o )?(?:conversa|atendimento|cliente|chat) )?(?:para|pra) (?:(?:a|o|um|uma|outra) )?(?:(?:minha|meu) )?(?:pessoa|alguem|equipe|suporte|time|gerente|vendedor\w*)\b/g;
  const featureRules = Object.values(rules).flatMap(group => Object.values(group));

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
    const no = negatives.join(' ').replace(/\s+/g,' ').trim();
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
    const channels = new Set();
    let current;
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

  function readTiming(text, keys, hits) {
    const timing = {};
    if (!keys.length || !text.match(stage)) return timing;
    function assign(kind, id, when) {
      const group = timing[kind] ??= {};
      group[id] = group[id] && group[id] !== when ? 'ask' : when;
    }
    function targets(phrase) {
      const found = [];
      for (const kind of keys) {
        const ids = hits[kind].filter(id => rules[kind][id].test(phrase));
        // Agendar no site e consultar a agenda pela Jade são funções distintas.
        const other = kind === 'ia' ? 'site' : 'ia';
        for (const id of ids) {
          if (id === 'agenda' && names[other].test(phrase) && !names[kind].test(phrase)) continue;
          found.push([kind, id]);
        }
        if (!ids.length && names[kind].test(phrase)) found.push([kind, '*']);
      }
      return found;
    }

    for (const sentence of text.split(/[.;!?\n]|\b(?:mas|porem)\b/)) {
      if (/\b(?:quando|assim que|sempre que)\b/.test(sentence) && !/\b(?:etapa|fase|versao|agora|futuramente)\b/.test(sentence)) continue;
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
          if (prefix) items.forEach(([kind, id]) => assign(kind, id, prefix));
          else pending.push(...items);
          continue;
        }
        const when = cues[0][1] ? 'first' : 'later';
        const before = targets(part.slice(0, cues[0].index));
        if (before.length || (!items.length && pending.length && /\b(?:para|pra|so|apenas)\b/.test(part))) {
          // “Estoque e caixa agora” associa o prazo ao fim da lista.
          if (items.length && ((/^,/.test(part) && when === 'later') ||
              /\b(?:so|apenas|deixar|fica|pode esperar)\b/.test(part))) pending = [];
          // Em “site depois com fotos”, o prazo veio junto do nome da solução.
          for (const [kind, id] of before) {
            if (id === '*') assign(kind, id, when);
          }
          for (const [kind, id] of [...pending, ...items]) assign(kind, id, when);
          prefix = null;
        } else {
          // “Agora, formulário e planilha” vale até a próxima indicação.
          prefix = when;
          for (const [kind, id] of items) assign(kind, id, when);
        }
        if (cues.some(cue => !!cue[1] !== !!cues[0][1])) {
          for (const [kind, id] of items) assign(kind, id, 'ask');
        }
        pending = [];
      }
    }
    return timing;
  }

  function interpret(value) {
    const normalized = value.slice(0, 500).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
      .replace(/[^\S\n]+/g, ' ')
      .replace(handoff, 'encaminhar')
      // Uma dúvida entre soluções não é uma recusa nem uma pergunta para a IA.
      .replace(/\bnao sei se\b/g, '')
      .replace(/\b(?:duvida|indecis[oa]|escolher|decidir) entre\b/g, 'ou')
      .replace(/\bnao dispenso\b/g, 'quero')
      .replace(/\bdispenso\b/g, 'sem')
      // A dificuldade da assistente é uma condição para a transferência.
      .replace(/\b(?:quando|se|caso) ((?:ela |a jade |o robo |a ia )?)nao (?:souber|conseguir|puder)(?: responder(?: (?:uma |as? )?(?:duvidas?|perguntas?))?\b|(?=\s*(?:[,.;!?]|$|encaminhar\b|chamar\b)))/g, '$1.')
      .replace(/\bnao (?:so|apenas)\b/g, '').replace(/\bsem resposta\b/g, 'pendente')
      .replace(/\b(graficos?|relatorios?) de vendas\b/g, '$1')
      .replace(/\b(pagina|site) (?:de |para )?vendas\b/g, '$1 vitrine')
      .replace(/horarios? de (?:funcionamento|abertura|atendimento)/g, 'funcionamento');
    const text = normalizeStages(normalized);
    const {yes, no} = splitRequest(text);
    const hits = {}, excluded = {}, conflicts = {};
    const scores = {};
    for (const [kind, options] of Object.entries(rules)) {
      const explicit = names[kind].test(yes);
      const ids = Object.keys(options);
      excluded[kind] = ids.filter(key => options[key].test(no));
      const requested = ids.filter(key => options[key].test(yes));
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
    const timing = alternatives ? {} : readTiming(text, combination.length ? combination : options, hits);
    return {
      timing, options, hits, excluded, conflicts, combination,
      askApproval: !rules.ia.aprovacao.test(yes + ' ' + no),
    };
  }
  window.CMJadeInterpretar = interpret;
})();
