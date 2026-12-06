import { ARTICLES_SEO, descriptionArticle } from './seo.js';
// Lecture et mise en forme des textes de Jeff.
// RÈGLE DU PROJET : les textes ne sont jamais modifiés. Ce fichier ne fait
// que les transformer en HTML (titres, paragraphes, boutons, tableaux).
import { Marked } from 'marked';

const marked = new Marked({ gfm: true, breaks: false });

const pagesBrutes = import.meta.glob('/content/pages/*.md', { query: '?raw', import: 'default', eager: true });
const blogBrut = import.meta.glob('/content/blog/*.md', { query: '?raw', import: 'default', eager: true });

export function texte(nom) {
  const t = pagesBrutes[`/content/pages/${nom}.md`];
  if (!t) throw new Error(`Texte introuvable : ${nom}`);
  return t.replace(/\r\n/g, '\n');
}

// Les sections sont séparées par « --- » dans les textes de Jeff.
export function sections(md) {
  return md.split(/\n---\n/).map((s) => s.trim()).filter(Boolean);
}

// Où mène chaque bouton (le libellé reste celui de Jeff, mot pour mot).
const LIENS = {
  "Je découvre les offres de l'Agence Web JeGO": '/services/#offres',
  'Je découvre les offres mensuelles': '/services/#offres',
  'Je découvre une nouvelle façon de créer mon site internet': '/services/',
  'Je découvre comment préserver ma trésorerie': '/services/#offres',
  'Je découvre les deux experts derrière JeGO': '/a-propos/',
  'Faisons connaissance': '#jeff-bond',
  'Je découvre ce que vos deux expertises peuvent apporter à mon entreprise': '/services/',
  'Je découvre les trois offres': '#offres',
  'Je consulte les tarifs et les prestations de création de sites internet': '/services/#offres',
  'Je découvre les formules de paiement mensuel proposées par JeGO': '/services/#offres',
  'Je compare les différents types de sites internet': '/services/',
  "Je découvre les solutions d'hébergement et de maintenance de JeGO": '/services/#offres',
};
export const lienBouton = (libelle) => LIENS[libelle] ?? '/contact/';

const decode = (s) =>
  s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// Typographie française : espaces insécables devant ? ! : ; » et dans les montants.
// Les mots ne changent pas, seule l'espace devient insécable (évite « mot / ? » en fin de ligne).
export function insecables(s) {
  return s
    .replace(/ ([?!:;»€%])/g, '\u00A0$1')
    .replace(/« /g, '«\u00A0')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00A0')
    .replace(/(\d) (HT|h|min|mois|ans)\b/g, '$1\u00A0$2');
}

export function versHtml(md) {
  let html = marked.parse(insecables(md));
  // retour à la ligne forcé suivi d'un blanc : si le retour est masqué, les mots restent séparés
  html = html.replace(/<br>(?!\n)/g, '<br>\n');
  // *[Libellé]* seul sur sa ligne = bouton
  html = html.replace(/<p><em>\[([^\]]+)\]<\/em><\/p>/g, (_, l) =>
    `<p class="cta"><a class="btn" href="${lienBouton(decode(l))}">${l}<span class="fleche" aria-hidden="true">→</span></a></p>`);
  // *1. Étape.* = étape numérotée
  html = html.replace(/<p><em>(\d+)\. ([^<]+)<\/em><\/p>/g, '<p class="etape"><span class="num">$1.</span> $2</p>');
  // *Libellé :* = intitulé
  html = html.replace(/<p><em>([^<]+[ \u00A0]:)<\/em><\/p>/g, '<p class="intitule">$1</p>');
  // autre phrase en italique seule = phrase d'accroche
  html = html.replace(/<p><em>((?:[^<]|<br>\n?)+)<\/em><\/p>/g, '<p class="accroche">$1</p>');
  // phrases à mettre en italique blanc (demande de Jeff), texte inchangé
  html = html.replace(/<p>((?:Que[ \u00A0]vous[ \u00A0]choisissiez[ \u00A0]une[ \u00A0]landing|Pourquoi[ \u00A0]payer[ \u00A0]indéfiniment)[\s\S]*?)<\/p>/g, '<p class="accroche accroche-blanche">$1</p>');
  // tableaux : défilement horizontal sur téléphone
  html = html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>');
  return html;
}

// ---------- Blog ----------
const TITRE = /^# (ARTICLE (\d+)) — (.+)$/m;

export const ARTICLES_PUBLIES = 24;

export const articles = Object.entries(blogBrut)
  .map(([chemin, brut]) => {
    const md = brut.replace(/\r\n/g, '\n');
    const m = md.match(TITRE);
    const numero = Number(md.match(TITRE)[2]);
    const slug = ARTICLES_SEO[numero]?.[0] ?? chemin.split('/').pop().replace(/\.md$/, '').replace(/^\d+-/, '');
    const corps = md.replace(TITRE, '').trim();
    const premierParagraphe = corps.split(/\n\n/).find((p) => p && !p.startsWith('#')) ?? '';
    return {
      slug,
      repere: m[1], // « ARTICLE 1 » : affiché tel quel, en petit, au-dessus du titre
      numero: Number(m[2]),
      titre: insecables(m[3]),
      corps,
      extrait: insecables(premierParagraphe),
      titreSeo: ARTICLES_SEO[numero]?.[1],
      descriptionSeo: descriptionArticle(corps),
    };
  })
  .sort((a, b) => a.numero - b.numero)
  // Publication progressive : augmenter ce nombre pour mettre en ligne l'article suivant.
  .slice(0, ARTICLES_PUBLIES);
