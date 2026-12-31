# Hannoun's Kitchen 2026 — règles du projet

Refonte complète du site de recettes miam.hannoun.net (WordPress + Delicious Recipes, hébergé chez OVH) en Next.js + Vercel + Supabase. Propriétaire : Noam, ingénieur mécanique, débutant en développement web mais rapide. Parle français, anglais, hébreu : répondre en français.

## Règles de travail
- **Ne rien faire sans l'accord de Noam** : proposer, puis attendre son feu vert avant toute action importante.
- **Ne pas réutiliser le code de l'ancien site** (dossier `~/Desktop/HannounKitchen/MIAM 2023`). Seul le contenu (recettes, photos, catégories, URLs) est migré.
- **Barre de progression** : à la fin de chaque réponse qui fait avancer le projet, afficher l'avancement global et la phase en cours, au format de `PROGRESSION.md`, et tenir ce fichier à jour (cases cochées, pourcentages, date, prochaine action).
- **Garder le cap** : si une demande sort du plan ou de la phase en cours, le signaler clairement, proposer de la noter dans « Hors périmètre / plus tard » de `PROGRESSION.md`, et ramener vers l'étape en cours. Noam décide.
- Expliquer les concepts techniques simplement, avec des analogies d'ingénieur si utile.
- **Skills** : avant tout travail de design (page, composant, visuel), charger les skills de Noam qui conviennent, surtout `design-taste-frontend`, `frontend-design` et `ui-ux-pro-max` ; `webapp-testing` pour tester. Ils arrivent par le plugin `noam-skills` du compte Claude de Noam. S'ils ne sont pas dans la liste des skills de la session, le dire à Noam. Les décisions de Noam et le style actuel du site passent avant les conseils d'un skill.

## Décisions prises
- Français = langue principale des recettes ; hébreu = langue secondaire ; site affichable entièrement en FR ou HE (RTL).
- Accès libre, aucun pop-up ni bandeau cookies (exception décidée par Noam le 20 déc. : un cookie anonyme « hk_vid » pour mesurer l'audience avec exactitude, annoncé dans /confidentialite) ; connexion optionnelle (notes personnelles, liste de courses synchronisée).
- Pas de monétisation → Vercel Hobby. Supabase plan gratuit (+ cron quotidien anti-pause, sauvegardes maison).
- Pas de version imprimable. Notes/commentaires publics et favoris : hors V1.
- **SEO = objectif majeur** : aujourd'hui le site ne remonte pas sur « Hannoun's Kitchen » / « miam hannoun » (des sites arabes sans rapport sortent). Le nouveau site doit arriver en tête sur son propre nom. Données structurées Recipe, sitemap, Search Console, redirections, titres/descriptions optimisés.
- Accueil : **slider de recettes mises en avant** choisies par Noam depuis l'admin (ex. sélections par fêtes juives). Pas de filtre Lait/Viande/Neutre. Aucun e-mail OVH à préserver.
- IA : API Claude (Sonnet 5.5 pour l'admin : traduction, import ; Opus 5.5 seulement si la qualité l'exige ; Haiku 5.5 pour les visiteurs, avec limite d'usage).
- Photos compressées automatiquement (côté téléphone à l'envoi + optimisation à l'affichage).
- Liste de courses exportable vers Todoist.
- Pas de date de lancement : publier quand c'est parfait.

## Données sources
- Export SQL dans `~/Downloads` : seules les tables `kit_*` concernent le site de recettes (127 recettes, métadonnées Delicious Recipes sérialisées PHP). Ne jamais lire les tables `mod64_*` (autre site) ni `oc_*` (Nextcloud privé).
