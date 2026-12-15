// Interpretação local em PT-BR. A saída contém somente códigos do configurador.
(() => {
  'use strict';

  const rules = {
    site: {
      catalogo: /\b(catalogo|vitrine|cardapio|portfolio|mostrar (?:meus )?(produtos|servicos)|exibir produtos)\b/,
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
      alerta: /\b(avis\w*|alert\w*|notifi\w*)\b/,
      lembrete: /\b(lembretes?|lembrar|cobrar retorno|follow up|retorno automatico)\b/,
    },
    ia: {
      respostas: /\b(respond\w*|duvidas?|perguntas?|respostas? (?:frequentes|automaticas)|faq)\b/,
      triagem: /\b(triagem|classificar|filtrar|identificar (?:o )?assunto)\b/,
      agenda: /\b(agend\w*|remarc\w*|consultas?|horarios?|reservas?|disponibilidade)\b/,
      aprovacao: /\b(aprov\w*|revis\w*|autoriz\w*|validar respostas?)\b/,
      humano: /\b(human[oa]s?|atendentes?|recepcao|recepcionista|transferir|encaminhar|passar (?:para |pra |excecoes)|chamar (?:a )?equipe)\b/,
    },
  };
  const names = {
    site: /\b(site|website|pagina|landing page|loja virtual|e commerce)\b/,
    sistema: /\b(sistema|software|pdv|gestao|erp)\b/,
    automacao: /\b(automatiz\w*|automacao|integrar|conectar|integracao|fluxo)\b/,
    ia: /\b(ia|jade|assistente|chatbot|robo|inteligencia artificial|atendimento automatico)\b/,
  };

  const featureRules = Object.values(rules).flatMap(group => Object.values(group));

  function interpret(value) {
    const text = value.slice(0, 500).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/\bnao (?:so|apenas)\b/g, '').replace(/\bsem resposta\b/g, 'pendente')
      .replace(/\b(graficos?|relatorios?) de vendas\b/g, '$1')
      .replace(/\b(pagina|site) (?:de |para )?vendas\b/g, '$1 vitrine')
      .replace(/horarios? de (?:funcionamento|abertura|atendimento)/g, 'funcionamento');
    const positives = [], negatives = [];
    // Uma vírgula pode enumerar exclusões. “Com” pode completar a expressão
    // (“sem falar com ...”) ou iniciar outra escolha (“sem WhatsApp com fotos”).
    const parts = text.split(/(\b(?:mas|porem|quero|preciso|desejo|prefiro|tambem|e\s+com|sem|exceto|nao(?:\s+(?:quero|preciso|desejo|prefiro|uso|incluir|usar))?|nem)\b|,\s*com\b|[.;!?\n])/);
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
    const hits = {};
    const scores = {};
    for (const [kind, options] of Object.entries(rules)) {
      const explicit = names[kind].test(yes);
      const matches = Object.keys(options).filter(key => options[key].test(yes) && !options[key].test(no));
      hits[kind] = matches;
      scores[kind] = names[kind].test(no) ? -1 : matches.length + (explicit ? 6 : 0);
    }
    // Uma mensagem e um pedido são comuns a mais de uma frente.
    if (hits.site.includes('whats') && scores.site > 0) {
      scores.site -= 1;
      if (scores.ia > 0) scores.ia += 1;
    }
    if (scores.site === 0 && hits.site.includes('whats') && scores.ia === 0 && !scores.sistema && !scores.automacao) {
      scores.site = scores.ia = 1;
    }
    if (scores.sistema === 1 && hits.sistema.includes('pedidos') && scores.automacao > 0) scores.sistema = 0;
    if (scores.site === 1 && hits.site.includes('agenda') && scores.ia > 1) scores.site = 0;
    const ranked = Object.keys(scores).filter(key => scores[key] > 0).sort((a,b) => scores[b] - scores[a]);
    const options = ranked.filter(key => scores[key] === scores[ranked[0]] || names[key].test(yes));
    return {
      options, hits,
      askApproval: !rules.ia.aprovacao.test(yes + ' ' + no),
    };
  }
  window.CMJadeInterpretar = interpret;
})();
