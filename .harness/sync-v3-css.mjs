import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const css = fileURLToPath(new URL('../assets/css/', import.meta.url));
const source = path.join(css, 'v3');
const target = path.join(css, 'custommind-site-v3.css');

// Os arquivos numerados são a fonte. A página estática lê apenas o CSS gerado.
function build() {
  const files = fs.readdirSync(source).filter(name => name.endsWith('.css')).sort();
  if (!files.length) throw new Error('Nenhuma folha CSS em assets/css/v3.');
  const blocks = files.map((name, index) => {
    if (!/^\d{2}[-.]/.test(name) || Number(name.slice(0, 2)) !== index + 1) {
      throw new Error('Confira a sequência de arquivos em assets/css/v3 antes de ' + name);
    }
    const text = fs.readFileSync(path.join(source, name), 'utf8').trimEnd();
    // Um bloco aberto ao fim de um arquivo mudaria o alcance dos seguintes.
    const rules = text.replace(/\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
    if (/@(?:import|charset|namespace)\b/i.test(rules)) throw new Error('Diretiva incompatível em ' + name);
    let depth = 0;
    for (const brace of rules.match(/[{}]/g) || []) {
      depth += brace === '{' ? 1 : -1;
      if (depth < 0) break;
    }
    if (depth !== 0) throw new Error('Chaves CSS sem par em ' + name);

    // Apenas caminhos relativos mudam de base. Preserve url(#id) e URLs absolutas.
    const content = text.replace(/url\(\s*(["']?)([^"'()]+?)\1\s*\)/gi, (match, quote, url) => {
      if (/^(?:[#/]|[a-z][\w+.-]*:)/i.test(url)) return match;
      const [file] = url.split(/[?#]/);
      const asset = path.resolve(source, file);
      if (!fs.statSync(asset, {throwIfNoEntry:false})?.isFile()) throw new Error(name + ' aponta para ' + file);
      const relative = path.relative(css, asset).split(path.sep).join('/');
      return 'url(' + quote + relative + url.slice(file.length) + quote + ')';
    });
    return '/* v3/' + name + ' */\n' + content;
  });
  return '/* Gerado por node .harness/sync-v3-css.mjs. Edite assets/css/v3/. */\n' + blocks.join('\n\n') + '\n';
}

export function syncV3Css(check) {
  const next = build();
  if (check) {
    if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== next) {
      throw new Error('CSS desatualizado. Execute node .harness/sync-v3-css.mjs');
    }
  } else {
    fs.writeFileSync(target, next);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  syncV3Css(check);
  console.log((check ? 'OK' : 'UPDATED') + ' assets/css/custommind-site-v3.css');
}
