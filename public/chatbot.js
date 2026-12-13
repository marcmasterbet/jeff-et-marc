// Chatbot JeGO (voir src/components/Chatbot.astro et api/chat.js)
(() => {
  const racine = document.getElementById('cb');
  if (!racine || racine.dataset.pret) return;
  racine.dataset.pret = '1';
  const charger = () => { if (document.getElementById('cb-css')) { racine.classList.add('cb-pret'); return; } const l = document.createElement('link'); l.id = 'cb-css'; l.rel = 'stylesheet'; l.href = '/chatbot.css?v=3'; l.onload = () => racine.classList.add('cb-pret'); document.head.appendChild(l); };
  if (document.readyState === 'complete') setTimeout(charger, 2500); else addEventListener('load', () => setTimeout(charger, 2500), { once: true });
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
  const ERREURS = {
    trop: 'Tu vas un peu vite ! Patiente une minute, ou appelle-nous au 06 82 10 34 87.',
    fin: 'Nous avons beaucoup échangé : pour aller plus loin, le mieux est d’en parler directement avec Jeff au 06 82 10 34 87.',
    plafond: 'Notre assistant fait une pause. Appelle-nous au 06 82 10 34 87 ou écris-nous via la page Contact.',
    defaut: 'Je n’arrive pas à répondre pour le moment. Appelle-nous au 06 82 10 34 87 ou écris-nous via la page Contact.',
  };
  let fil = [];
  let attente = false;
  try { fil = JSON.parse(sessionStorage.getItem('cb-fil') || '[]'); } catch { fil = []; }
  const garder = () => { try { sessionStorage.setItem('cb-fil', JSON.stringify(fil.slice(-30))); } catch {} };

  const echapper = (t) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enrichir = (t) => echapper(t)
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/(https:\/\/[^\s<)]+[^\s<).,;:!?])/g, (u) => {
      let hote = ''; try { hote = new URL(u.replace(/&amp;/g, '&')).hostname; } catch {}
      if (!/(^|\.)(monsitebasque\.fr|calendly\.com)$/.test(hote) && !(racine.dataset.hotes || '').split(',').includes(hote)) return u;
      const interne = u.startsWith('https://monsitebasque.fr');
      const libelle = u.includes('calendly') ? 'Réserver un échange avec Jeff' : interne ? (u.replace('https://monsitebasque.fr', '') || '/') : u.replace(/^https:\/\//, '');
      return `<a href="${u}"${interne ? '' : ' target="_blank" rel="noopener"'}>${libelle}</a>`;
    })
    .replace(/0\d(?:[  ]\d\d){4}/g, (n) => `<a href="tel:+33${n.replace(/\D/g, '').slice(1)}">${n}</a>`)
    .replace(/\n/g, '<br>');

  function bulleMsg(role, texte) {
    const d = document.createElement('div');
    d.className = role === 'user' ? 'cb-moi' : 'cb-bot';
    if (role === 'user') d.textContent = texte;
    else {
      const rdv = (texte.match(/https:\/\/calendly\.com\/[^\s<)]+[^\s<).,;:!?]/) || [])[0];
      const sans = rdv ? texte.split(rdv).join('').replace(/\s*:\s*(?=[.\s]|$)/g, '.').replace(/\.\.+/g, '.').replace(/\s+([.,])/g, '$1').trim() : texte;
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
    accroche.hidden = true;
    racine.classList.toggle('ouvert', etat);
    bulle.setAttribute('aria-expanded', String(etat));
    bulle.setAttribute('aria-label', etat ? 'Fermer la discussion' : 'Ouvrir la discussion');
    if (etat) { if (!corps.childElementCount) afficher(); setTimeout(() => champ.focus({ preventScroll: true }), 50); }
    try { sessionStorage.setItem('cb-vu', '1'); } catch {}
  }
  bulle.addEventListener('click', () => ouvrir(!fen || fen.hidden));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && fen && !fen.hidden) { ouvrir(false); bulle.focus(); } });
  let vu = false;
  try { vu = sessionStorage.getItem('cb-vu') === '1'; } catch {}
  if (!vu) setTimeout(() => { if (!fen || fen.hidden) accroche.hidden = false; }, 6000);
  accroche.addEventListener('click', () => ouvrir(true));
})();
