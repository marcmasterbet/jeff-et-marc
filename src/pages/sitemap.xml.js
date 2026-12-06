// Plan du site pour Google : toutes les pages publiques et les articles publiés.
import { SITE, PAGES } from '../lib/seo.js';
import { articles } from '../lib/textes.js';

export function GET() {
  const urls = [
    ...Object.keys(PAGES).map((p) => ({ loc: SITE + p, prio: p === '/' ? '1.0' : p.includes('legal') || p.includes('confidentialite') ? '0.2' : '0.8' })),
    ...articles.map((a) => ({ loc: `${SITE}/blog/${a.slug}/`, prio: '0.6' })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u.loc}</loc><priority>${u.prio}</priority></url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
