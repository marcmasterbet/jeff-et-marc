# Site de l'Agence Web JeGO (projet « Marc et Jeff »)

Site statique fait avec [Astro](https://astro.build), publié par Vercel à chaque envoi sur la branche `main`.

## Règle du projet
Tous les textes sont écrits par Jeff et repris **mot pour mot**. Ils sont dans `content/` :
- `content/pages/` : Accueil, À propos, Services, Contact ;
- `content/blog/` : les 24 articles.

Pour changer un texte, on modifie le fichier correspondant : le code ne fait que les mettre en page.
Conventions de mise en page reconnues dans les textes :
- `---` sépare les sections ;
- `*[Libellé]*` seul sur une ligne devient un bouton ;
- une phrase seule en italique devient une phrase d'accroche ;
- `*1. …*` devient une étape numérotée.

## L'intro « ordinateur »
Déposer dans `public/intro/` :

| Fichier | Contenu |
|---|---|
| `ferme.jpg` | l'ordinateur fermé sur la table, face caméra |
| `ouverture.mp4` | vidéo 1 : il s'ouvre, l'écran affiche le paysage basque |
| `plongee.mp4` | vidéo 2 : la caméra entre dans l'écran |
| `paysage.jpg` | le paysage seul (dernière image de la vidéo 2), fond de l'accueil |

Tant que ces fichiers manquent, l'intro ne s'affiche pas et l'accueil s'ouvre directement.
Déclencheurs : scroll, glisser sur téléphone, clic gauche, clic droit, flèche bas / espace / Entrée. Échap ou le bouton en bas à droite la passent.
L'intro n'est jouée qu'une fois par visite, et pas pour les visiteurs qui ont réduit les animations.

## Commandes
```
npm install
npm run dev     # aperçu local
npm run build   # site final dans dist/
```

## Reste à faire
- Envoi du formulaire de contact (service d'e-mails à choisir).
- Phrase sur les données personnelles (RGPD) et mentions légales : textes à fournir par Jeff.

## Crédits photo
- `public/intro/paysage.jpg` : photo de marsumilae sur Unsplash (licence Unsplash).
