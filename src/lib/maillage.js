// Maillage interne du blog : aucun mot des articles n'est modifié, des expressions déjà écrites deviennent cliquables.
// Règles appliquées dans l'ordre, une seule fois par destination, trois liens au plus par article, jamais vers l'article lui-même.
const versArticle = (n) => ({ article: n });
const REGLES = [
  ['formules de création de sites internet', '/services/'],
  ['solutions de création de sites internet', '/services/'],
  ["trois formules de l'Agence Web JeGO", '/services/'],
  ['Découvrez nos offres', '/services/'],
  ['Découvrez notre accompagnement', '/services/'],
  ['Découvrez notre fonctionnement', '/services/'],
  ['fiche Google Business Profile', versArticle(19)],
  ['référencement local', versArticle(19)],
  ['landing page', versArticle(17)],
  ['site vitrine', versArticle(17)],
  ['mensualités fixes', versArticle(15)],
  ['modifications illimitées', versArticle(22)],
  ['modifications sont illimitées', versArticle(22)],
  ['votre site vous appartient', versArticle(16)],
  ['votre site internet vous appartient', versArticle(16)],
  ['copywriting', versArticle(24)],
  ['adaptés aux ordinateurs, tablettes et smartphones', versArticle(20)],
  ['référencement naturel', versArticle(19)],
  ['Marc', '/a-propos/'],
  ['Jeff', '/a-propos/'],
];
export const A_LIRE = {
  1: [2, 3, 19], 2: [1, 3, 19], 3: [1, 5, 24], 4: [6, 7, 19], 5: [3, 6, 22], 6: [5, 4, 20], 7: [4, 14, 9], 8: [17, 18, 15],
  9: [7, 10, 23], 10: [9, 12, 19], 11: [24, 23, 18], 12: [10, 13, 20], 13: [12, 11, 23], 14: [7, 23, 24],
  15: [16, 17, 18], 16: [15, 22, 17], 17: [15, 18, 8], 18: [17, 15, 24], 19: [1, 23, 21], 20: [21, 23, 22],
  21: [20, 22, 19], 22: [16, 21, 15], 23: [24, 20, 19], 24: [23, 18, 11],
};
const echappe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ \\u00a0]').replace(/'/g, "(?:'|&#39;|’)");
export function mailler(html, numero, articles) {
  const faits = new Set(); let n = 0;
  for (const [expr, cible] of REGLES) {
    if (n >= 3) break;
    let href;
    if (typeof cible === 'string') href = cible;
    else { if (cible.article === numero) continue; const a = articles.find((x) => x.numero === cible.article); if (!a) continue; href = `/blog/${a.slug}/`; }
    if (faits.has(href)) continue;
    const re = new RegExp(`(?<![\\wÀ-ÿ])(${echappe(expr)})(?![\\wÀ-ÿ])`);
    let fait = false;
    // uniquement dans les paragraphes et les listes, jamais dans un titre ni dans un lien existant
    html = html.replace(/<(p|li)(\s[^>]*)?>([\s\S]*?)<\/\1>/g, (bloc, tag, attrs = '', contenu) => {
      if (fait || /<a\s/.test(contenu) && false) return bloc;
      const morceaux = contenu.split(/(<a\s[\s\S]*?<\/a>|<[^>]+>)/);
      for (let i = 0; i < morceaux.length; i += 2) {
        if (re.test(morceaux[i])) { morceaux[i] = morceaux[i].replace(re, `<a class="lien" href="${href}">$1</a>`); fait = true; break; }
      }
      return fait ? `<${tag}${attrs}>${morceaux.join('')}</${tag}>` : bloc;
    });
    if (fait) { faits.add(href); n++; }
  }
  return html;
}
