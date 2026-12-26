// Réglages SEO : adresse officielle du site, titres et descriptions affichés par Google.
// Ces textes n'apparaissent pas sur les pages, seulement dans les résultats de recherche
// et les aperçus de partage. Les textes visibles du site ne sont pas modifiés.

export const SITE = 'https://monsitebasque.fr';
export const NOM = 'Agence Web JeGO';

// Titres (≈ 60 caractères max) et descriptions (≈ 150 caractères) par page.
export const PAGES = {
  '/': {
    titre: 'Création de site internet au Pays Basque | Agence Web JeGO',
    description: "Agence web à Ustaritz : création de sites internet sur mesure pour artisans, commerçants, TPE et PME du Pays Basque, sans gros budget de départ.",
  },
  '/a-propos/': {
    titre: 'Développeur web et copywriter à Ustaritz | Agence Web JeGO',
    description: "L'Agence Web JeGO associe 15 ans d'expérience en développement web et 20 ans en copywriting pour accompagner les entreprises du Pays Basque.",
  },
  '/services/': {
    titre: 'Création site internet Pays Basque dès 65 € HT/mois | JeGO',
    description: "Landing page, site vitrine ou e-commerce : trois formules de création de sites internet sur mesure au Pays Basque, dès 65 € HT par mois, tout compris.",
  },
  '/portfolio/': {
    titre: 'Sites internet créés au Pays Basque : nos réalisations | JeGO',
    description: "Découvrez une sélection de sites internet réalisés par l'Agence Web JeGO pour des entreprises, indépendants et associations du Pays Basque et d'ailleurs.",
  },
  '/blog/': {
    titre: 'Blog création de site internet et SEO au Pays Basque | JeGO',
    description: "Conseils pour créer, rédiger et faire connaître votre site internet : référencement local, copywriting, budget et bonnes pratiques au Pays Basque.",
  },
  '/contact/': {
    titre: 'Contact et devis gratuit | Agence Web JeGO',
    description: "Vous souhaitez développer votre visibilité sans sacrifier votre trésorerie ? Parlons de votre entreprise, de vos besoins et de vos ambitions.",
  },
  '/mentions-legales/': {
    titre: 'Mentions légales | Agence Web JeGO',
    description: "Mentions légales du site de l'Agence Web JeGO : éditeur, directeur de la publication, hébergement et propriété intellectuelle.",
  },
  '/confidentialite/': {
    titre: 'Politique de confidentialité | Agence Web JeGO',
    description: "Comment l'Agence Web JeGO collecte, utilise et protège vos données personnelles, et comment exercer vos droits.",
  },
};

// Adresses et titres Google des articles, par numéro.
export const ARTICLES_SEO = {
  1: ['attirer-clients-entreprise-bayonne-internet', 'Attirer plus de clients à Bayonne grâce à Internet | JeGO'],
  2: ['zone-de-chalandise-anglet-site-internet', 'Développer sa zone de chalandise à Anglet | JeGO'],
  3: ['image-professionnelle-internet-biarritz', 'Soigner son image professionnelle en ligne à Biarritz | JeGO'],
  4: ['ustaritz-bouche-a-oreille-internet', 'Ustaritz : prolonger le bouche-à-oreille sur Internet | JeGO'],
  5: ['site-internet-saisons-commerciales-saint-jean-de-luz', 'Site internet et saisons à Saint-Jean-de-Luz | JeGO'],
  6: ['cambo-les-bains-informations-site-internet', 'Cambo-les-Bains : que publier sur votre site ? | JeGO'],
  7: ['expertise-artisanale-industrielle-internet-hasparren', 'Présenter un savoir-faire artisanal à Hasparren | JeGO'],
  8: ['lancer-entreprise-bidart-presence-digitale', 'Créer son entreprise à Bidart : être visible en ligne | JeGO'],
  9: ['site-internet-artisan-demandes-de-devis', 'Artisans : obtenir des demandes de devis qualifiées | JeGO'],
  10: ['commercants-attirer-clients-boutique-site-internet', 'Commerçants : attirer des clients en boutique | JeGO'],
  11: ['freelance-site-internet-credibilite', 'Freelance : un site internet qui inspire confiance | JeGO'],
  12: ['site-internet-restaurant-reservation', 'Restaurant : du site internet à la réservation | JeGO'],
  13: ['site-internet-conciergerie-rassurer-proprietaires', 'Conciergerie : rassurer les propriétaires en ligne | JeGO'],
  14: ['tpe-pme-site-internet-equipe-commerciale', 'TPE et PME : un site au service de vos commerciaux | JeGO'],
  15: ['cout-creation-site-internet-professionnel', 'Combien coûte un site internet professionnel ? | JeGO'],
  16: ['proprietaire-de-son-site-internet', 'Êtes-vous propriétaire de votre site internet ? | JeGO'],
  17: ['landing-page-site-vitrine-site-e-commerce-differences', 'Landing page, site vitrine ou e-commerce ? | JeGO'],
  18: ['preparer-creation-site-internet', 'Bien préparer la création de son site internet | JeGO'],
  19: ['referencement-local-pays-basque', 'Référencement local au Pays Basque : être trouvé | JeGO'],
  20: ['site-internet-adapte-smartphones', 'Votre site est-il vraiment adapté au mobile ? | JeGO'],
  21: ['rapidite-site-internet', 'Pourquoi la vitesse de votre site compte | JeGO'],
  22: ['entretenir-site-internet-apres-mise-en-ligne', 'Entretenir son site internet après la mise en ligne | JeGO'],
  23: ['site-internet-visiteurs-peu-de-contacts', 'Des visiteurs mais peu de contacts : pourquoi ? | JeGO'],
  24: ['confier-redaction-site-internet-copywriter', 'Pourquoi confier vos textes à un copywriter ? | JeGO'],
};

// Description d'article : les premières phrases du texte de Jeff, entre 110 et 160 caractères.
export function descriptionArticle(corps) {
  const brut = corps
    .split(/\n\s*\n/)
    .filter((p) => p && !p.startsWith('#') && !p.startsWith('*') && !p.startsWith('-'))
    .join(' ')
    .replace(/\\\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const phrases = brut.match(/[^.!?…]+[.!?…]+/g) ?? [brut];
  let d = '';
  for (const p of phrases) {
    const s = (d + ' ' + p.trim()).trim();
    if (s.length > 160) {
      // trop court : on complète avec le début de la phrase suivante, coupé proprement
      if (d.length < 110) d = s.slice(0, 157).replace(/[\s,;:]+\S*$/, '') + '…';
      break;
    }
    d = s;
    if (d.length >= 110) break;
  }
  if (!d) d = brut.slice(0, 157).replace(/\s+\S*$/, '') + '…';
  return d;
}

// Nettoyage d'une description de secours (retours à la ligne forcés, longueur).
export function nettoyer(d) {
  let s = (d || '').replace(/\\\n/g, ' ').replace(/\s+/g, ' ').trim();
  if (s.length > 160) s = s.slice(0, 157).replace(/\s+\S*$/, '') + '…';
  return s;
}

// Fiche entreprise lue par Google (données structurées).
export const ENTREPRISE = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  '@id': `${SITE}/#entreprise`,
  name: NOM,
  legalName: 'JEGO',
  url: `${SITE}/`,
  logo: `${SITE}/icone-512.png`,
  image: `${SITE}/og.jpg`,
  telephone: '+33682103487',
  email: 'contact@jeff-framarin.com',
  priceRange: 'dès 65 € HT/mois',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '138 Xaiako Bidea',
    addressLocality: 'Ustaritz',
    postalCode: '64480',
    addressRegion: 'Nouvelle-Aquitaine',
    addressCountry: 'FR',
  },
  areaServed: ['Pays Basque', 'Bayonne', 'Anglet', 'Biarritz', 'Bidart', 'Saint-Jean-de-Luz', 'Cambo-les-Bains', 'Hasparren', 'Ustaritz'].map((n) => ({ '@type': 'Place', name: n })),
  founder: [
    { '@type': 'Person', name: 'Jean-François Framarin' },
    { '@type': 'Person', name: 'Marc Bretzner' },
  ],
  sameAs: [
    'https://www.linkedin.com/company/agence-web-jego/',
    'https://www.instagram.com/agence_web_jego/',
    'https://www.tiktok.com/@agencewebjego',
    'https://www.facebook.com/jeffbondagencewebjego',
  ],
};
