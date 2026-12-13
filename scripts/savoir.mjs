// Construit la base de connaissance du chatbot à partir des textes du site (mot pour mot).
// Lancé avant chaque build : node scripts/savoir.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { SITES } from '../src/data-portfolio.js';

const pages = [
  ['Accueil', 'accueil', '/'],
  ['À propos', 'a-propos', '/a-propos/'],
  ['Services et tarifs', 'services', '/services/'],
  ['Portfolio', 'portfolio', '/portfolio/'],
  ['Contact', 'contact', '/contact/'],
];
const nettoie = (md) => md
  .replace(/^---[\s\S]*?---\n/, '')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  .replace(/\\\n/g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

let texte = '';
for (const [nom, fichier, url] of pages) {
  texte += `\n\n=== PAGE « ${nom} » (https://monsitebasque.fr${url}) ===\n\n` + nettoie(readFileSync(`content/pages/${fichier}.md`, 'utf8'));
  if (fichier === 'portfolio') texte += '\n\nSites réalisés :\n' + SITES.map((s) => `- ${s.titre} : ${s.lien}`).join('\n');
}
writeFileSync('api/_savoir.js', '// Fichier généré par scripts/savoir.mjs — ne pas modifier à la main.\nexport const SAVOIR = ' + JSON.stringify(texte.trim()) + ';\n');
console.log('Base du chatbot :', texte.length, 'caractères');
