// Fonction Vercel : reçoit le formulaire de contact et l'envoie par e-mail via Resend.
// Réglages (Vercel → Settings → Environment Variables) :
//   RESEND_API_KEY  clé d'accès Resend (obligatoire)
//   CONTACT_TO      destinataire (par défaut contact@seokraft.fr)
//   CONTACT_FROM    expéditeur, sur un domaine vérifié dans Resend
//                   (ex. « Site JeGO <formulaire@seokraft.fr> »)

const LIMITE = 5; // envois maximum par adresse IP…
const FENETRE = 60 * 60 * 1000; // …par heure
const envois = new Map(); // mémoire temporaire, effacée au redémarrage de la fonction

const echapper = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const propre = (s, max) => String(s ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }

  // Limite d'envois par adresse IP (utilisée temporairement, jamais enregistrée ailleurs)
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'inconnue';
  const maintenant = Date.now();
  const recents = (envois.get(ip) || []).filter((t) => maintenant - t < FENETRE);
  if (recents.length >= LIMITE) return res.status(429).json({ ok: false, erreur: 'trop' });

  let d = req.body;
  if (typeof d === 'string') {
    try { d = JSON.parse(d); } catch { d = {}; }
  }
  d = d || {};

  // Piège à robots : champ invisible pour les humains
  if (d.site) return res.status(200).json({ ok: true });

  const nom = propre(d.nom, 100);
  const prenom = propre(d.prenom, 100);
  const email = propre(d.email, 200);
  const telephone = propre(d.telephone, 40);
  const message = String(d.message ?? '').trim().slice(0, 5000);

  if (!nom || !prenom || !telephone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ ok: false, erreur: 'champs' });
  }

  const cle = process.env.RESEND_API_KEY;
  if (!cle) return res.status(500).json({ ok: false, erreur: 'config' });

  const lignes = [
    ['Nom', nom], ['Prénom', prenom], ['E-mail', email], ['Téléphone', telephone],
  ];
  const html = `<h2>Nouvelle demande depuis le site</h2>
<table cellpadding="6">${lignes.map(([k, v]) => `<tr><td><b>${k}</b></td><td>${echapper(v)}</td></tr>`).join('')}</table>
<p><b>Projet :</b><br>${message ? echapper(message).replace(/\n/g, '<br>') : '<i>non renseigné</i>'}</p>`;
  const text = `${lignes.map(([k, v]) => `${k} : ${v}`).join('\n')}\n\nProjet :\n${message || 'non renseigné'}`;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'Site JeGO <formulaire@seokraft.fr>',
      to: [process.env.CONTACT_TO || 'contact@seokraft.fr'],
      reply_to: email,
      subject: `Nouvelle demande de contact : ${prenom} ${nom}`,
      html,
      text,
    }),
  });

  if (!r.ok) return res.status(502).json({ ok: false, erreur: 'envoi' });
  recents.push(maintenant);
  envois.set(ip, recents);
  return res.status(200).json({ ok: true });
}
