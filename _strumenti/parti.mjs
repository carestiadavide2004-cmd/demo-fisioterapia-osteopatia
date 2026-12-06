// Copia le parti comuni (_parti/*.html) dentro tutte le pagine, tra i segni
//   <!-- @nome --> … <!-- /@nome -->   (con "@testata:video" la testata è trasparente sul video)
// e segna la pagina attuale nel menu (aria-current). Strumento di lavoro: il sito resta statico.
// Uso, dalla cartella del sito:  node _strumenti/parti.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const parti = {};
for (const f of fs.readdirSync(path.join(radice, '_parti'))) {
  if (f.endsWith('.html')) parti[f.replace('.html', '')] = fs.readFileSync(path.join(radice, '_parti', f), 'utf8').trimEnd();
}
const pagine = fs.readdirSync(radice).filter((f) => f.endsWith('.html'));
for (const pagina of pagine) {
  const file = path.join(radice, pagina);
  let html = fs.readFileSync(file, 'utf8');
  const prima = html;
  html = html.replace(/<!-- @([a-z]+)(:[a-z]+)? -->[\s\S]*?<!-- \/@\1 -->/g, (tutto, nome, variante) => {
    let parte = parti[nome];
    if (!parte) { console.warn(`${pagina}: parte "${nome}" mancante`); return tutto; }
    if (nome === 'testata' && variante === ':video') parte = parte.replace('class="testata"', 'class="testata testata--video"');
    // pagina attuale nel menu
    parte = parte.replace(new RegExp(`<a href="${pagina}"`, 'g'), `<a href="${pagina}" aria-current="page"`);
    return `<!-- @${nome}${variante || ''} -->\n${parte}\n<!-- /@${nome} -->`;
  });
  if (html !== prima) { fs.writeFileSync(file, html); console.log('aggiornata', pagina); }
}
