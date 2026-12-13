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
  .replace(/^Paiement au comptant : .*$/gm, '') // règle de Jeff : le chatbot ne communique jamais de remise
  .replace(/0[1-9](?:[ .\u00a0]?\d\d){4}/g, '')
  .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '')
  .replace(/https?:\/\/\S+/g, '')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

// FAQ de la page Services, mise à part pour que le chatbot la reprenne en priorité.
const services = readFileSync('content/pages/services.md', 'utf8');
const debutFaq = services.indexOf('## Les réponses à vos questions');
const finFaq = services.indexOf('\n## ', debutFaq + 10);
const faq = nettoie(services.slice(debutFaq, finFaq === -1 ? undefined : finFaq));
let texte = `=== FAQ OFFICIELLE (à reprendre en priorité, mot pour mot) ===\n\n${faq}`;
for (const [nom, fichier, url] of pages) {
  texte += `\n\n=== PAGE « ${nom} » ===\n\n` + nettoie(readFileSync(`content/pages/${fichier}.md`, 'utf8'));
  if (fichier === 'portfolio') texte += '\n\nSites réalisés :\n' + SITES.map((s) => `- ${s.titre}`).join('\n');
}
writeFileSync('api/_savoir.js', '// Fichier généré par scripts/savoir.mjs — ne pas modifier à la main.\nexport const SAVOIR = ' + JSON.stringify(texte.trim()) + ';\n');
console.log('Base du chatbot :', texte.length, 'caractères');
