# Cahier des charges — Hannoun's Kitchen 2026

> Document de référence du projet. À valider par Noam avant le début du développement.
> Version 1 — 13 décembre 2026

---

## 1. Le projet en une phrase

Refaire de zéro le site de recettes **Hannoun's Kitchen** (miam.hannoun.net), aujourd'hui sur WordPress, en un site moderne, rapide, bilingue français/hébreu, que Noam gère entièrement depuis son téléphone.

## 2. Objectifs

| Objectif | Ce que ça veut dire concrètement |
|---|---|
| **Rapidité** | Les pages s'affichent en moins d'une seconde. Fini la lenteur de WordPress. |
| **Référencement (SEO)** | **Objectif majeur.** Aujourd'hui, chercher « Hannoun's Kitchen » ou « miam hannoun » ne fait pas remonter le site (des sites arabes sans rapport apparaissent). Le nouveau site doit arriver en tête pour ces recherches et être bien classé pour les recettes. |
| **Bilingue** | Le site existe en français et en hébreu, l'hébreu s'affichant de droite à gauche. |
| **Mobile d'abord** | Tout est pensé pour le téléphone, en lecture comme en écriture, puis adapté à l'ordinateur. |
| **Autonomie** | Noam écrit, modifie et publie ses recettes seul, depuis son téléphone, sans toucher au code. |
| **Propreté** | Un code sain, des marges régulières, une structure claire — l'inverse des défauts actuels. |

## 3. Ce qu'on garde, ce qu'on refait

- **On garde** : l'esprit du design actuel (chaleureux, orangé, convivial), les 127 recettes, les photos, les catégories, et les adresses des pages pour ne pas perdre le référencement Google.
- **On refait** : tout le code, toute la version ordinateur, la structure des pages, la gestion des images, et l'ajout des fonctionnalités nouvelles.
- **On ne touche pas** : aux e-mails @hannoun.net chez OVH, et à l'ancien site qui reste en ligne jusqu'à la bascule.

## 4. Le contenu récupéré (déjà analysé)

- **127 recettes publiées**, chacune avec : titre, description, ingrédients groupés par section (quantité, unité, note), étapes groupées par section, temps de préparation/cuisson/repos, portions, difficulté, photo principale (+ photo secondaire pour 52 d'entre elles), nombre de vues.
- **Catégories** : Type de plat (Entrées, Plat principal, Pains et pâtisserie, Sauces), Cuisine (Française, Séfarade, Moyen-Orient, Ashkénaze, Asiatique, Professionnelle), Mode de cuisson (Four, Poêle/marmite, Mixer, Barbecue), Badges (Coup de cœur, Pourim, Plat du quotidien).

## 5. Les pages du site

### Accueil
- En-tête avec logo, recherche, et accès rapide aux grandes catégories (Entrées, Plats, Desserts).
- Le compteur « 127 recettes en ligne ».
- **Slider de recettes mises en avant** : un carrousel de recettes que Noam choisit lui-même depuis l'admin (par exemple une sélection spéciale selon les fêtes juives : Pourim, Pessah, Roch Hachana…). Fonctionnalité reprise de l'ancien site.
- Un bloc « Recettes aléatoires » et un bloc « Nos dernières recettes ».
- Un bloc « Coup de cœur ».
- Une galerie de photos des recettes.
- Pied de page : contact, Instagram, mentions de licence.

### Page recette (le cœur du site)
- Grande photo, titre, catégories, difficulté, temps, portions.
- **Portions ajustables** : quand on change le nombre de personnes, les quantités se recalculent.
- Liste d'ingrédients avec **cases à cocher**.
- Étapes numérotées, groupées par section.
- **Mode cuisine** : écran maintenu allumé, une étape à la fois, minuteurs intégrés.
- Bouton **liste de courses** (+ envoi vers Todoist).
- Recettes similaires en bas de page.

### Catégories et recherche
- Une page par catégorie, avec filtres combinables (type de plat, cuisine, cuisson, Lait/Viande/Neutre, temps, difficulté).
- **Recherche instantanée** : les résultats s'affichent à mesure qu'on tape.

### Espace admin (réservé à Noam)
- Connexion sécurisée.
- **Éditeur de recettes** mobile et ordinateur : formulaire structuré (ingrédients par section, étapes, temps, portions, catégories, photos).
- **Envoi de photos** depuis l'appareil photo du téléphone, **compressées automatiquement**.
- Brouillon → aperçu → publication.
- **Import par IA** : coller un texte ou photographier une recette, l'IA remplit le formulaire, Noam relit.
- **Traduction en hébreu** par IA en un clic, relue par Noam.
- **Gestion du slider d'accueil** : choisir les recettes mises en avant et les réorganiser.
- Tableau de bord : recettes les plus vues, recherches sans résultat.

## 6. Les fonctionnalités par priorité

**V1 (le site de remplacement, à publier quand il est parfait)**
- Toutes les pages ci-dessus, en français.
- Portions ajustables, cases à cocher, mode cuisine, recherche, filtres.
- Liste de courses + export Todoist (version simple : copier-coller).
- Admin complet avec éditeur mobile et compression des photos.
- Slider de recettes mises en avant, géré depuis l'admin.
- Migration des 127 recettes et des photos.
- **Référencement (objectif majeur)** : mêmes adresses que l'ancien site + redirections, données structurées « Recipe » (photos, temps et notes dans Google), titres et descriptions optimisés, plan du site (sitemap), inscription à Google Search Console, et travail spécifique pour que « Hannoun's Kitchen » et « miam hannoun » pointent vers le site.

**V2 (après la mise en ligne)**
- Version hébreu complète (droite à gauche) + traduction IA des recettes.
- Import de recette par IA (texte / photo).
- Fonctions IA pour les visiteurs (« que cuisiner avec… », substitutions).
- Comptes visiteurs optionnels avec notes personnelles.
- Export Todoist en un clic (compte connecté).

**Hors périmètre (pour l'instant)**
- Notes et commentaires publics, favoris.

## 7. Les choix techniques

| Brique | Rôle | Coût |
|---|---|---|
| **Next.js** | Le code du site (pages, design, logique) | Gratuit |
| **Vercel** | L'hébergement et la mise en ligne automatique | Gratuit (Hobby) |
| **Supabase** | Base de données, photos, connexions | Gratuit (+ cron anti-pause) |
| **GitHub** | L'historique des versions du code | Gratuit |
| **API Claude** | Les fonctions IA | Quelques euros à l'usage |
| **Domaine** | miam.hannoun.net (déjà possédé, chez OVH) | Déjà payé |

**Coût mensuel estimé : ~0 €**, plus quelques euros d'IA selon l'usage.

## 8. Principes de confidentialité et de sécurité

- Aucun pop-up, aucun bandeau cookies (pas de suivi).
- Les clés secrètes (IA, base de données) ne sont jamais visibles par les visiteurs.
- L'export de base de données contient d'autres données privées de Noam (autre site, Nextcloud) : seules les tables du site de recettes sont lues, le reste est ignoré, et le fichier sera supprimé après la migration.

## 9. Déroulé et estimation

8 phases, de la mise en place à la mise en ligne. Estimation : **~34 heures du temps de Noam** (validation, tests, avis ; Claude écrit le code). Pas de date imposée : on publie quand c'est parfait. Le suivi se fait dans `PROGRESSION.md`.

---

## 10. Décisions validées (13 décembre 2026)

- ✅ **SEO = objectif majeur** du projet (le site doit remonter sur son propre nom).
- ✅ **Slider de recettes mises en avant** sur l'accueil, géré par Noam (ex. sélections par fêtes juives).
- ❌ **Pas** de filtre Lait / Viande / Neutre.
- ✅ Aucune adresse e-mail @hannoun.net à préserver.
- ℹ️ La structure des pages pourra évoluer plus tard — ce document reste modifiable.
- ✅ Découpage V1 (français) / V2 (hébreu, IA) conservé.
