// Chatbot JeGO (voir src/components/Chatbot.astro et api/chat.js)
(() => {
  const racine = document.getElementById('cb');
  if (!racine || racine.dataset.pret) return;
  racine.dataset.pret = '1';

  // Correctif du 13/12 : les pages /services/ et /portfolio/ étaient gardées 30 jours par les navigateurs.
  // Une seule fois par navigateur, on force le rechargement de ces deux pages pour remplacer l'ancienne copie.
  try {
    if (!localStorage.getItem('maj-cache-1')) {
      localStorage.setItem('maj-cache-1', '1');
      setTimeout(() => ['/services/', '/portfolio/'].forEach((u) => fetch(u, { cache: 'reload', credentials: 'same-origin' }).catch(() => {})), 4000);
    }
  } catch {}
  const charger = () => { if (document.getElementById('cb-css')) { racine.classList.add('cb-pret'); return; } const l = document.createElement('link'); l.id = 'cb-css'; l.rel = 'stylesheet'; l.href = '/chatbot.css?v=13'; l.onload = () => racine.classList.add('cb-pret'); document.head.appendChild(l); };
  charger(); // dès que la page est lue, sans attendre les images et vidéos
  // Navigation par le menu (sans rechargement complet) : le site remplace l'en-tête de la page.
  // 1) on glisse la feuille de style du chat dans la page qui arrive, pour qu'elle ne soit jamais retirée ;
  document.addEventListener('astro:before-swap', (e) => {
    const doc = e.newDocument, actuel = document.getElementById('cb-css');
    if (!doc || !actuel || doc.getElementById('cb-css')) return;
    const l = doc.createElement('link'); l.id = 'cb-css'; l.rel = 'stylesheet'; l.setAttribute('href', actuel.getAttribute('href'));
    doc.head.appendChild(l);
  });
  // 2) filet de sécurité après le changement de page : style présent, état « ouvert » conservé.
  document.addEventListener('astro:after-swap', () => {
    if (!document.getElementById('cb-css')) { racine.classList.remove('cb-pret'); charger(); }
    document.documentElement.classList.toggle('cb-ouvert', racine.classList.contains('ouvert'));
  });
  const $ = (id) => document.getElementById(id);
  const bulle = $('cb-bulle'), accroche = $('cb-accroche');
  let fen, corps, form, champ;
  function monter() {
    if (fen) return;
    racine.insertBefore($('cb-modele').content.cloneNode(true), bulle);
    fen = $('cb-fen'); corps = $('cb-corps'); form = $('cb-form'); champ = $('cb-champ');
    fen.hidden = true;
    $('cb-fermer').addEventListener('click', () => { ouvrir(false); bulle.focus(); });
    form.addEventListener('submit', (e) => { e.preventDefault(); const q = champ.value; champ.value = ''; corps.querySelector('.cb-q')?.remove(); envoyer(q); });
  }
  const QUESTIONS = JSON.parse(racine.dataset.questions || '[]');
  const ACCUEIL = 'Salut et bienvenue chez JeGO !\n\nTu as une question avant de nous confier ton projet ?\n\nJe suis là pour répondre à tes interrogations et t\u2019aider à y voir plus clair.';
  const CAL = 'https://calendly.com/contact-jeff-framarin/30min';
  const ERREURS = {
    trop: 'Tu vas un peu vite ! Patiente une minute avant ta prochaine question.',
    fin: 'On a beaucoup échangé : pour aller plus loin, le mieux est d\u2019en parler directement avec Jeff : ' + CAL,
    plafond: 'Notre assistant fait une pause. Pour ta question, le mieux est d\u2019en parler directement avec Jeff : ' + CAL,
    defaut: 'Je n\u2019arrive pas à répondre pour le moment. Pour ta question, le mieux est d\u2019en parler directement avec Jeff : ' + CAL,
  };
  let fil = [];
  let attente = false;
  try { fil = JSON.parse(sessionStorage.getItem('cb-fil') || '[]'); } catch { fil = []; }
  const garder = () => { try { sessionStorage.setItem('cb-fil', JSON.stringify(fil.slice(-30))); } catch {} };

  const echapper = (t) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enrichir = (t) => echapper(t)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/(?:\+33|0)\s*[1-9](?:[\s.\-\u00a0]*\d\d){4}/g, '')
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '')
    .replace(/\n/g, '<br>');

  function bulleMsg(role, texte) {
    const d = document.createElement('div');
    d.className = role === 'user' ? 'cb-moi' : 'cb-bot';
    if (role === 'user') d.textContent = texte;
    else {
      const rdv = (texte.match(/https:\/\/calendly\.com\/[^\s<)]+[^\s<).,;:!?]/) || [])[0];
      const sans = rdv ? texte.split(rdv).join('').replace(/\[([^\]]*)\]\(\s*\)/g, '$1').replace(/\s*:\s*(?=[.\s]|$)/g, '.').replace(/\.\.+/g, '.').replace(/\s+([.,])/g, '$1').trim() : texte;
      d.innerHTML = enrichir(sans);
      if (rdv) {
        const a = document.createElement('a');
        a.className = 'btn cb-btn'; a.href = rdv; a.target = '_blank'; a.rel = 'noopener';
        a.innerHTML = 'Réserver un échange avec Jeff<span class="fleche" aria-hidden="true">→</span>';
        d.appendChild(a);
      }
    }
    corps.appendChild(d);
    corps.scrollTop = corps.scrollHeight;
    return d;
  }
  function suggestions() {
    const z = document.createElement('div');
    z.className = 'cb-q';
    QUESTIONS.forEach((q) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = q;
      b.addEventListener('click', () => { z.remove(); envoyer(q); });
      z.appendChild(b);
    });
    corps.appendChild(z);
  }
  function afficher() {
    corps.innerHTML = '';
    bulleMsg('assistant', ACCUEIL);
    fil.forEach((m) => bulleMsg(m.role, m.content));
    if (!fil.length) suggestions();
  }
  async function envoyer(q) {
    q = q.trim();
    if (!q || attente) return;
    attente = true;
    fil.push({ role: 'user', content: q.slice(0, 500) });
    garder();
    bulleMsg('user', q);
    const points = bulleMsg('assistant', '');
    points.classList.add('cb-ecrit');
    points.innerHTML = '<span></span><span></span><span></span>';
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: fil, site: form.site.value }) });
      const d = await r.json().catch(() => ({}));
      points.remove();
      if (r.ok && d.reponse) { fil.push({ role: 'assistant', content: d.reponse, sig: d.sig }); garder(); bulleMsg('assistant', d.reponse); }
      else if (d.erreur === 'reprise') { fil = []; garder(); bulleMsg('assistant', ERREURS.defaut); }
      else { fil.pop(); garder(); bulleMsg('assistant', ERREURS[d.erreur] || ERREURS.defaut); }
    } catch {
      points.remove(); fil.pop(); garder(); bulleMsg('assistant', ERREURS.defaut);
    }
    attente = false;
  }
  function ouvrir(etat) {
    monter();
    fen.hidden = !etat;
    accroche.hidden = etat;
    racine.classList.toggle('ouvert', etat);
    document.documentElement.classList.toggle('cb-ouvert', etat);
    bulle.setAttribute('aria-expanded', String(etat));
    bulle.setAttribute('aria-label', etat ? 'Fermer la discussion' : 'Ouvrir la discussion');
    if (etat) { if (!corps.childElementCount) afficher(); setTimeout(() => champ.focus({ preventScroll: true }), 50); }
    try { sessionStorage.setItem('cb-vu', '1'); } catch {}
  }
  bulle.addEventListener('click', () => ouvrir(!fen || fen.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && fen && !fen.hidden) { ouvrir(false); bulle.focus(); } });
  let vu = false;
  try { vu = sessionStorage.getItem('cb-vu') === '1'; } catch {}
  accroche.hidden = false; // bulle d'aide permanente quand la fenêtre est fermée
  accroche.addEventListener('click', () => ouvrir(true));
})();
