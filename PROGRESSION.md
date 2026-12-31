# Hannoun's Kitchen 2026 — Progression du projet

**Avancement global : 95 %** (mis à jour le 22 déc. 2026 après la mise en ligne sur le domaine)
`███████████████████████░` 95 %

> **31 déc. 2026 — écran noir à l'ouverture** : fond crème dès la première image, écran de démarrage avec le logo pour l'icône iPhone / iPad, lectures de la base lancées en parallèle. Mesuré sur Mac : environ 1 s. Pas mesuré sur iPhone. **Noam doit** : retirer puis remettre l'icône sur l'écran d'accueil.
>

> **31 déc. 2026 — liste de courses, touches rapides** : en cochant vite, des articles changeaient de place et des coches se perdaient (relecture de la base pendant un enregistrement, écritures dans le désordre, ordre instable). Corrigé ; reproduit puis vérifié avec une fausse base lente. **Prochaine action** : essai de Noam sur son iPhone, connecté.

> **31 déc. 2026 — liste de courses** : toucher un article permet de corriger son nom et sa quantité (la case à gauche sert à cocher) ; rester appuyé puis glisser le change de rayon (enregistré). Gestes testés en simulation, pas encore essayés sur iPhone. **Prochaine action** : essai de Noam sur son iPhone.

> **30 déc. 2026 — connecteur Claude (liste de courses)** : construit et testé en local (branche, pas encore en ligne). Claude peut seulement voir la liste et y ajouter des articles, après un clic « Autoriser » (admins). **Noam doit** : lancer `0029_connecteur_claude.sql` dans Supabase, puis ajouter le connecteur `https://www.hannounskitchen.com/api/mcp` dans les réglages de Claude. **Prochaine action** : mise en ligne après le SQL.

> **28 déc. 2026 — « Écrire la recette » sans réaction** : sans photo, le bouton était inactif mais paraissait actif, et un micro refusé ne disait rien. Désormais le texte écrit ou dicté suffit, sans photo ; message si le micro échoue. Testé sur téléphone simulé.

> **28 déc. 2026 — photo du plat (assistant IA)** : la fenêtre de recadrage s'ouvrait derrière l'assistant, la photo semblait ignorée. Corrigé et testé sur écran de téléphone simulé.

> **28 déc. 2026** : dictée vocale dans la liste de courses (bouton micro, FR / עב, sans IA) développée et testée avec un micro simulé. **Prochaine action** : essai de Noam sur iPhone et Android.

> **26 déc. 2026** : projet déplacé vers `~/Desktop/Projets/Site de recettes` ; site local, compilation, GitHub et environnement Python de `promo/` vérifiés.

> **24 déc. 2026** : adresses hébraïques `/he/…` en ligne (hreflang + sitemap), nombre de recettes automatique, liste de courses séparée par les virgules, ombre du menu corrigée, boutons remontés en mode écran d'accueil. PageSpeed mobile (accueil) : performances 99, accessibilité 96, bonnes pratiques 100, SEO 100.
> **Possible plus tard** : contraste de l'orange et des textes gris clair (choix de couleurs, à décider) ; poids des images de l'accueil (≈ 2,5 Mo économisables).

> **23 déc. 2026 — images** : quota Vercel épuisé → miniatures préparées à l'avance (`public/t`, script `python3 -I scripts/miniatures.py` à relancer de temps en temps pour les nouvelles photos). Photo d'étape introuvable sur la recette pizza.

> **22 déc. 2026 (soir) — domaine** : https://www.hannounskitchen.com en ligne (Cloudflare → Vercel), Supabase et Vercel réglés, connexion Google via notre domaine, adresses canoniques corrigées, images de l'ancien site copiées (SQL 0027 lancé), anciennes adresses redirigées (SQL 0028 lancé), miam-2026.vercel.app redirigé.
> **Fait** : miam.hannoun.net redirigé (161/162 anciennes adresses), Search Console réglée (selon Noam).
> **À surveiller dans quelques jours** : Search Console → Pages ; quota d'images Vercel. « Pâtes carbonara » était vide sur l'ancien site (photo envoyée à Noam).
> **Fait le 24 déc.** : adresses séparées pour l'hébreu (/he/…).

> **22 déc. 2026** : grosse liste de retours traitée et mise en ligne (page recette, nutrition, menu, pied de page, bouton de recherche, recette aléatoire, « Vu récemment », recherche avancée cumulable, courses en hébreu, photo de profil, recadrage, connexion par code, slider programmé, gestion des admins, visite guidée).
> SQL 0026 lancé. Images Vercel conservées 1 an (alerte quota à 75 % : à recontrôler dans quelques jours, Vercel → Usage).
> **Noam doit** : (2) ajouter `{{ .Token }}` dans les e-mails Supabase (Magic Link + Confirm signup) pour la connexion par code ; (3) vérifier les portions du brownie aux noix (4 ?).
> **Prochaine action** : tests de Noam sur téléphone et en admin (écrans non testables sans connexion).

> ⚠️ **21 déc. 2026 — état** : recettes françaises ET hébreu écrites dans Supabase (lots lancés). **Nouveau : dictionnaire de cuisine** (mots expliqués automatiquement : bulle au toucher + petite ligne à la 1re occurrence) — code poussé ; **Noam doit lancer `0020_dictionnaire.sql`** puis `nettoyage-explications.sql` (retire les 11 anciennes explications). Reste : 48 descriptions, 24 photos.

> **Chantier en cours — hébreu + français des recettes** : les 126 recettes sont corrigées (français) et traduites (hébreu) **en brouillon, sans rien écrire dans la base**. Noam doit relire `RECETTES-MODIFICATIONS.html` (+ `RECETTES-HEBREU.md`) et répondre « OK / OK sauf n°… » + les 21 questions. Prochaine action : générer le SQL par lots de ~20 recettes une fois validé. Côté site : unités/quantités en hébreu (singulier/pluriel) et titre du site en hébreu faits.

> **20 déc. 2026** : connexion Google, espace admin, éditeur, modération (page « Modérer » + e-mail à l'auteur), liste de courses réelle, statistiques complètes, slider réglable, SEO de base : **faits et en ligne**. **Reste** : e-mails (Resend), Todoist, nom Google, hébreu des recettes + IA, contenu (photos, textes), Search Console + bascule du domaine. Détail dans « À faire plus tard ».

> Mise à jour 15 déc. 2026 (soir) — **lot de corrections & finitions** : sliders **fluides** (animation GPU, fini le saccadé) ; **bug corrigé** du titre de page qui recouvrait le bandeau (règle `header` sticky trop large) ; **icônes dessinées** sur les catégories + **toutes les fêtes** affichées même vides ; **nutriments calculés automatiquement** (calories + protéines par portion, sans donnée source, `src/lib/nutrition.ts`) ; page recette : **bouton favori** (icône seule sur mobile), **« Mes notes »** verrouillé, **recos refaites** + sous-titre ; **recherche d'entête instantanée** (clavier + résultats en place, sans changer de page) ; **boutons liste de courses cliquables** (copie + ouverture appli) ; **pop-up « Ajouter à l'écran d'accueil »** (PWA : manifeste + icônes, Android/iOS) ; **4 pages compte rendues visibles** sans connexion (aperçu maquette : favoris, mes recettes, liste de courses, gestion du compte). Tout vérifié au navigateur, en ligne.
>
> _Note archive (parité maquettes, 15 déc.)_ : chaque page publique a été réalignée **exactement sur sa maquette validée** et vérifiée dans le navigateur.
> **Accueil** : slider À la une qui défile seul, bloc « Cuisiner pour les fêtes », slider « Les plus appréciées » (au hasard pour l'instant). **Page recette** : portions ajustables qui **recalculent les quantités**, cases à cocher, « Ajouter aux courses » + menu, **zéro instruction en gras**, slider de recos qui défile, et **correction du « saut » de la photo** à l'ouverture (fondu). **Catégories** : tuiles dégradé + pastilles + section fêtes. **Recherche** : **recherche instantanée** (champ + puces de filtre catégorie/durée/difficulté/fête, résultats live). **À propos** : bannière + vrai texte de Noam (3 héritages, 100 % casher, signé) + 3 cartes + contact. **Pages compte** (mes-recettes, mes-favoris, liste-courses, gestion-compte) créées en état « connexion requise » (plus de 404).
> **Photos** : 97 + **5 rattrapées** (kaaks, galettes salées, Paris-Brest, fougasse, marmouma) = **102 couvertures sur Supabase Storage**. Restent 24 recettes sans photo + bouillon-de-poisson (sur OVH) + images d'étapes.
> Site en ligne : https://miam-2026.vercel.app — identité : crème #FCF9F4, encre #241C17, accent terre cuite #DD6B1F, sauge #6F7D57, taupe #7A6E63 ; titres Fraunces + texte Geist.
> Prochaine action : choix entre **(a) fondation SEO** (sitemap, robots.txt, métadonnées d'accueil/catégories, données structurées site, carte de redirections des anciennes URL OVH — objectif majeur, indépendant, faisable sans connexion ni contenu) et **(b) Phase 5 — espace admin / éditeur + vraie connexion** (le gros chantier qui débloque favoris, notes, liste de courses réelle, Todoist, gestion des photos et sélections). En attente de Noam : lancer `0004_more_covers.sql` (5 photos), `0005_categories_boisson_fetes.sql` (catégorie Boissons + fêtes) et `0006_categorie_quotidien.sql` (catégorie Quotidien) ; descriptions/nutrition = contenu plus tard. Voir **« À faire plus tard »** plus bas.

---

## Vue d'ensemble

| # | Phase | Poids | Avancement |
|---|---|---|---|
| 0 | Cadrage | 2 h | `██████████` 100 % |
| 1 | Fondations (comptes, projet, base de données) | 3 h | `██████████` 100 % |
| 2 | Design (maquettes mobile + ordinateur) | 5 h | `█████████░` 97 % |
| 3 | Site public (accueil, recette, catégories, recherche) | 6 h | `██████████` 100 % |
| 4 | Migration des 127 recettes et des photos | 4 h | `█████████░` 92 % |
| 5 | Espace admin (éditeur de recettes mobile) | 6 h | `██████████` 96 % |
| 6 | Hébreu, IA et fonctionnalités avancées | 5 h | `█████░░░░░` 45 % |
| 7 | Mise en ligne (SEO approfondi, redirections, domaine OVH) | 3 h | `█████████░` 90 % |

> ⭐ **SEO = objectif majeur** : traité en continu (données structurées dès la phase 3, référencement du nom en phase 7), pas seulement à la fin.

Le pourcentage global est pondéré par le temps estimé de chaque phase (34 h au total).

---

## Détail des phases

### Phase 0 — Cadrage
- [x] Objectifs et choix techniques (Next.js, Vercel, Supabase)
- [x] Décisions : français principal + hébreu, accès libre sans pop-up, connexion optionnelle, pas de monétisation, pas de version imprimable
- [x] Captures d'écran mobile du site actuel
- [x] Export de la base de données WordPress (127 recettes analysées)
- [x] Skills de design installés (frontend-design, UI UX Pro Max)
- [ ] Dossier `uploads` (photos) — téléchargement en cours
- [x] Cahier des charges rédigé
- [x] Cahier des charges validé par Noam (13 déc. 2026)

### Phase 1 — Fondations
- [x] GitHub : organisation **HannounKitchen** + dépôt **miam-2026** (public, pour le déploiement gratuit)
- [x] Compte Vercel (Hobby, connecté à GitHub)
- [x] Compte Supabase (projet miam-2026, région Frankfurt)
- [x] Squelette du projet Next.js (Next 16, Tailwind, client Supabase) + page provisoire — compile ✅
- [x] Premier déploiement sur Vercel — **en ligne : https://miam-2026.vercel.app** (publication automatique à chaque modif)
- [x] Modèle de données créé dans Supabase (tables `recettes`, `categories`, `recette_categories` + sécurité RLS)

### Phase 2 — Design
- [x] Système de design (couleurs, typographie) — validé par Noam (13 déc.) : palette d'origine + Fraunces/Geist
- [x] Maquette page d'accueil (mobile + ordinateur) — slider à la une, catégories, dernières recettes
- [x] Maquette page recette (mobile + ordinateur) — infos, ingrédients par sections + cases + portions ajustables, étapes, astuce
- [x] Maquette page catégories (par type / origine / fête) et page recherche (autocomplétion + filtrage live)
- [x] Maquette page À propos (texte retravaillé + bloc contact)
- [x] Recherche rapide dans l'en-tête + tiroir « Recherche avancée » + aperçu menu connecté
- [x] Recherche rapide en 1 clic (curseur direct dans le champ, mobile inclus) + encart « Connectez-vous »
- [x] Maquettes pages connectées : Mes recettes, Mes favoris, Ma liste de courses (export Todoist)
- [ ] Maquette hébreu (droite à gauche) pour clore la phase
- [ ] Validation des maquettes par Noam

### Phase 3 — Site public
- [x] **Schéma de la base de données — validé + écrit (14 déc.)** : fichier `supabase/migrations/0001_schema_initial.sql` (tables recipes, categories, recipe_categories, profiles, favorites, shopping_items, recipe_notes). Décisions validées par Noam : textes FR+HE en colonnes `_fr/_he`, ingrédients & étapes en **JSONB** (FR/HE alignés), **pas de casher**, nutrition réduite (calories+protéines), statuts publié/privé/brouillon/modération (D1), rôles membre/admin/super_admin, sécurité **RLS** complète, SEO (ancien id/URL). **Reste à Noam : lancer le SQL dans Supabase** (voir `supabase/README.md`).
- [x] **Page d'accueil — construite + branchée Supabase (15 déc.)** : chrome partagé (en-tête, menu latéral, pied, bouton flottant), i18n **côté serveur** par cookie `hk_lang` (FR + HE RTL natif, zéro flash), sections À la une (slider, mises en avant), dernières recettes, catégories (avec comptes), à propos. Cartes avec vraies photos + badges + temps/difficulté/portions. Styles portés depuis la maquette + RTL, page 404 bilingue. Couche d'accès typée (`src/lib/recipes.ts`). Vérifiée FR+HE, build OK. **Reste : variables d'env. Vercel (voir prochaine action).**
- [x] **Page recette — construite (15 déc.)** : `/recettes/[slug]`, rendu serveur FR/HE. Héro photo (Next Image) + panneau stats (prépa/cuisson/repos/difficulté/calories/portions), ingrédients par sections avec quantités, étapes numérotées par sections (+ photos d'étape), bouton Partager WhatsApp, carrousel de recos. **SEO : données structurées Recipe (JSON-LD) + métadonnées par recette (title, description, canonical, OpenGraph).** *(Portions ajustables / cases à cocher actives / mode cuisine → avec la connexion, phase ultérieure.)*
- [x] **Pages catégories — construites (15 déc.)** : `/categories` (index groupé par type de plat / origine / fêtes, avec comptes réels) + `/categories/[slug]` (grille filtrée **sans filtre visible**, adresse par catégorie → bon SEO), fil d'Ariane + métadonnées.
- [x] **Recherche — construite (15 déc.)** : `/recherche` (formulaire serveur + résultats, SEO). *(Recherche instantanée / autocomplétion dans l'en-tête = amélioration ultérieure.)*
- [x] **Page à propos — construite (15 déc.)** : `/a-propos` bilingue. + placeholders `/connexion` et `/ajouter` (« bientôt disponible », noindex) pour éviter les liens cassés.
- [x] **Recherche instantanée — faite (15 déc.)** : page `/recherche` avec filtrage live (texte + puces catégorie / durée / difficulté / fête) et barre de résultats. *(Autocomplétion dans la loupe de l'en-tête = amélioration ultérieure.)*
- [ ] Liste de courses (+ export Todoist) — nécessite la connexion (Phase 5/6)

### Phase 4 — Migration
- [x] **Script d'import des 127 recettes — écrit + validé (14 déc.)** : `supabase/migrations/0002_import_recipes.sql`, généré depuis l'export WordPress (désérialisation des métadonnées Delicious Recipes). 127 recettes (ingrédients qté/unité/nom par sections, étapes titre+texte+photo), 12 catégories FR+HE, 15 mises en avant (« Coup de cœur »), 315 liaisons. Temps → minutes, difficultés mappées, unités traduites, JSON tous validés. **Reste à Noam : lancer ce SQL dans Supabase** (après 0001).
- [x] **Affichage des photos corrigé (15 déc.)** : lien photo↔recette vérifié **correct** (pas d'inversion) ; le vrai souci était le **cadrage** des photos portrait → résolu (Next Image, ratio 4:3, optimisation + alt). Les plats sont nets sur les cartes et la page recette.
- [x] **Ré-hébergement des photos — FAIT (15 déc.)** : dossier `Photos/` (184 fichiers) rattaché automatiquement par nom → **72 exactes + 25 approchées = 97 photos** compressées (sips, ~1600px/JPEG) et **nommées par id (UUID)**, **uploadées dans Supabase Storage** (bucket public `recipes`), accès public vérifié (HTTP 200). Migration `0003_cover_images.sql` **appliquée** : 97 recettes pointent vers Storage. Rendu **vérifié en direct** sur le site (fini la dépendance OVH pour ces 97). **Restent** : 24 recettes sans photo + 6 covers encore sur OVH + images d'étapes (voir lot du 15 déc.).
- [x] **Vérification recette par recette (21-22 déc.)** : 125 recettes corrigées en français et traduites en hébreu (SQL lancés) ; ingrédients cités dans les étapes ajoutés, étapes qui citent les ingrédients, sections regroupées, un bloc par étape + notes grises, descriptions améliorées (78), dictionnaire de cuisine, calculs de calories corrigés
- [ ] **48 descriptions** à écrire par Noam (liste dans `RECETTES-DESCRIPTIONS.md`) et **24 photos** manquantes (cartes de l'admin)
- [ ] Recette corbeille `__trashed-3` « Sauce barbecue » : supprimer ou corriger
- [ ] 9 recettes à « 1 portion » à corriger (calories faussées)

### Phase 5 — Espace admin
- [x] Connexion (Google + e-mail), rôles membre / admin / super-admin
- [x] Éditeur de recettes (mobile + ordinateur) : sections, glisser-déposer, photos d'étapes, liens entre recettes et liens externes, **notes d'étapes (22 déc.)**, éditeur hébreu, annuler / rétablir
- [x] Envoi de photos avec compression automatique
- [x] Brouillon / publication / modération (e-mail à l'auteur : **Resend à brancher**)
- [x] Tableau de bord : statistiques, cartes « sans photo » / « sans hébreu », activité des admins, dictionnaire de cuisine
- [ ] Finitions : tests sur vrai téléphone (annuler, garde-fou de sortie, deux boutons admin, recherche par alias)

### Phase 6 — Hébreu, IA et fonctionnalités avancées
- [x] Version hébreu du site (droite à gauche) + recettes traduites (125) 
- [x] **Bouton « Corriger, traduire et calculer » (IA, admin seulement)** — 21 déc. : corrige le français, traduit en hébreu, calcule calories + protéines ; **obligatoire avant toute publication** (le serveur refuse de publier sans hébreu complet). Clé Anthropic enregistrée dans Vercel. ⚠️ Pas encore testé en conditions réelles (à essayer par Noam sur une recette de test).
- [ ] Import de recette par IA (texte ou photo)
- [x] Comptes visiteurs optionnels (favoris, notes personnelles, liste de courses)
- ~~Fonctions IA pour les visiteurs~~ — **abandonné (décision de Noam, 21 déc.)** : IA réservée aux admins
- [x] Export Todoist réel (connexion testée par Noam le 22 déc.)
- [ ] **Liste de courses partagée (demande du 22 déc.)** : code écrit (fenêtre « Ajouter / Gérer les membres », invitation par e-mail, mise à jour en direct, quitter la liste) ; **SQL `0021_liste_courses_partagee.sql` à lancer par Noam**, puis test à deux comptes
- [ ] E-mails (Resend), nutrition CIQUAL

### Phase 7 — Mise en ligne
- [x] Données structurées Google (Recipe), métadonnées, sitemap, robots
- [ ] Redirections des anciennes adresses (pages principales faites ; recettes à vérifier une à une)
- [ ] Search Console, hreflang FR/HE (fait le 24 déc.), optimisation sur « Hannoun's Kitchen »
- [x] Tests de vitesse et d'accessibilité (24 déc.)
- [x] Bascule du domaine miam.hannoun.net (redirige vers hannounskitchen.com)

---

## Lot de demandes du 14 déc. 2026 (Noam) — classé

> Reçu en bloc, non ordonné. Classé ici par nature pour garder le cap. **A/B/C = maquette (Phase 2 en cours), D = décisions à prendre avant de coder.** Le « vrai moteur » de C se fait en Phase 3+.

**A — Corrections rapides sur maquettes existantes (ordinateur surtout)**
- [x] A1 — Menu déroulant **vide en mode visiteur sur ordinateur** : afficher les entrées comme sur mobile
- [x] A2 — Mettre **« À propos »** dans le menu déroulant sur ordinateur
- [x] A3 — Relier **« Parcourir les recettes »** (accueil ordi) → page **Catégories**
- [x] A4 — Bouton **« + »** (ajouter recette) trop à gauche sur ordi : il cache le texte
- [x] A5 — Masquer l'encart **« Connectez-vous »** quand on est **déjà connecté**
- [x] A6 — **Disposition de la page À propos sur ordinateur** à revoir (texte et polices OK)
- [x] A7 — **Slider « À la une » sur ordinateur** : défilement **automatique** (comme mobile) + garder clic + glisser à la souris
- [x] A8 — Vérifier que **Mes recettes / Mes favoris / Liste de courses** sont bien reliés aux bonnes pages (fait en grande partie)
- [x] A9 — Bandeau de nav **vidé sur ordinateur** (onglets Recettes / Catégories / À propos retirés ; la nav reste dans le menu déroulant)
- [x] A10 — Page À propos : photo passée en **paysage** (bannière pleine largeur en haut, texte centré dessous)
- [ ] A11 — **Que mettre dans le bandeau principal (ordinateur) ?** — il est volontairement vide pour l'instant, à définir avec Noam (barre de recherche élargie ? sélections ? rien ?)

**B — Nouvelles pages à maquetter (Phase 2 design)**
- [x] B1 — Page **Gestion du compte** — maquettée : nav latérale (Profil, Connexion & sécurité, Préférences, Mes données, Zone sensible), comptes liés Google/Apple, interrupteurs, langue FR/עברית, suppression de compte en zone sensible. Reliée au tiroir.
- [x] B2 — Écran de **connexion** — maquetté : page dédiée 2 volets, « Continuer avec Google » + formulaire e-mail/mot de passe, bascule Se connecter / Créer un compte (pas d'Apple). Relié au bouton « Se connecter » du tiroir sur toutes les pages.
- [x] B3 — Page **« Ajouter une recette »** — maquettée : éditeur (photo, infos + type casher, ingrédients, étapes, astuce) ; recette privée par défaut + proposition de modération discrète ; aperçu du rôle membre/admin (admin = publication directe). Reliée au bouton +.

**G — Hébreu / RTL**
- [x] G1 — **Bascule FR / עברית — faite (14 déc.)** : clic sur le drapeau d'Israël → tout le site passe en **hébreu, sens RTL** (en-tête, menus, titres, libellés, badges, métas avec unités, titres de recettes, pied de page, invites). Choix **mémorisé** (localStorage) et conservé en navigant. Moteur partagé `public/i18n.js` (dictionnaire FR→HE) branché sur les 11 pages.
  - [x] G1c — **finitions en-tête + flash — faites (14 déc.)** : en RTL, **titre « Hannoun's Kitchen » à droite** (ordre anglais conservé, ne s'inverse plus) et **contrôles à gauche** ; **menu déroulant de recherche ouvre vers la gauche** ; flèche de la pastille de saison retournée. **Plus de flash français** au changement de page : une amorce bloquante dans le `<head>` bascule en hébreu **avant le 1er rendu**. **Observateur de mutations** : le contenu créé par JS (résultats de recherche) est aussi traduit.
  - [x] G1d — **typo + tiroir + placeholders — faits (14 déc.)** : **belle police hébraïque pour les titres** (Frank Ruhl Libre au lieu de Fraunces latin ; texte courant en Heebo ; marque « Hannoun's Kitchen » garde Fraunces latin) ; **menu tiroir entre par la gauche** en RTL (le bouton ☰ y est à gauche) ; **placeholders traduits** (temps, portions, exemples d'ingrédients) ; « Connecté » / « Visiteur » traduits.
  - [ ] G1b — traduire les **longues proses éditoriales** restées en FR (bio de la page À propos, intros et étapes des recettes) — se fera avec la **vraie i18n en Phase 3** (contenu en base, pas en dur dans des maquettes jetables). *(Reste aussi mineur : l'état « Aucun résultat » tapé en recherche, texte dynamique avec la requête incrustée.)*

**C — Interactions maquettables maintenant, vrai moteur en Phase 3+**
- [x] C1 — **Export liste de courses** — maquetté : sur une recette, « Ajouter aux courses » passe au vert (✓) et révèle **3 apps** (Google Keep, Notes Apple, Todoist) ; sur la page liste de courses, bouton **« Exporter »** → menu déroulant avec les mêmes 3 apps *(intégration réelle des apps = Phase 3/6)*
- [ ] C2 — Sur la page **liste de courses** : sélectionner une recette et **ajouter tous ses ingrédients** sans ouvrir la recette, en demandant les **quantités** *(suppose des quantités de base dans les recettes → voir D4)*
- [x] C3 — **« Ajouter à l'écran d'accueil »** — maquetté : petite invite qui monte automatiquement en bas de l'accueil (~1,4 s), avec logo + « Ajouter » / fermer (le bouton « + » s'efface pendant ce temps) *(installation réelle = Phase 3 technique : manifeste + invite d'installation)*
  - [ ] C3b *(à régler plus tard, retour Noam 14 déc.)* : l'invite doit **se fermer toute seule au bout d'un moment** (ne pas obliger à cliquer sur la croix à chaque visite), et prévoir un **moyen de retrouver le bouton « Ajouter à l'écran d'accueil »** même une fois l'invite masquée (ex. entrée dans le menu latéral ou la gestion du compte).

**D — Décisions de logique du site (à trancher ensemble avant de coder)**
- [x] D1 — **Ajout de recette — TRANCHÉ (14 déc.)** : un compte **admin** publie **directement** sur le site ; un compte **normal** crée des recettes **privées (visibles par lui seul)**, avec une option **discrète** de proposer à la modération (volontairement peu visible — Noam préfère que les recettes publiées soient les siennes). **Rôles admin** : Noam = admin principal ; admins secondaires avec un peu moins de droits (détail des droits → Phase 5 / D2).
- [ ] D2 — **Espace admin complet** (toi + personnes choisies) : gestion des comptes, **tableau de bord de statistiques** clair et automatique, gestion de toutes les recettes, etc. → gros morceau **Phase 5** (maquette possible en Phase 2 une fois D1 tranché)
- [x] D3 — **Fournisseurs de connexion — TRANCHÉ (14 déc.)** : **Google** + **création de compte e-mail + mot de passe**. **Pas d'Apple** (Noam ne veut pas payer le compte développeur). Téléphone : écarté pour la V1.
- [x] D4 — **TRANCHÉ (14 déc.)** : les ingrédients seront **structurés** dans le schéma Supabase en **quantité / unité / nom** (nombres réels, pas du texte libre), pour permettre les calculs : adapter les portions, additionner les mêmes ingrédients, et alimenter la liste de courses (**débloque C2**). *Mise en œuvre réelle = Phase 3 (création du schéma Supabase) ; décision actée.*

- [x] A11 — **TRANCHÉ + fait (14 déc.)** : dans le bandeau de nav vide sur ordinateur → **rappel de saison éditorial** (pastille « ✦ Spécial Pourim → » menant à la sélection de la fête, destinée à changer selon le calendrier). Choisi plutôt que des raccourcis de catégories.

---

## Retours de Noam à intégrer plus tard (14 déc. 2026) — NE PAS faire maintenant, juste noté

**E — Global (toutes les pages)**
- [ ] E1 — **Pas de zoom au clic sur un champ de saisie** sur tout le site : on clique, le clavier s'affiche, mais aucun zoom sur le champ, quelle que soit sa position (même à gauche). *(Côté technique : taille de police ≥ 16px sur les `input`/`textarea`, ou réglage du viewport — à décider à l'implémentation.)*

**F — Page « Ajouter une recette » (améliorations)**
- [ ] F1 — **Temps (préparation / cuisson)** : chaque case n'accepte **que des nombres**, avec à côté un **menu déroulant minute / heure**.
- [ ] F2 — Ajouter une case de temps **« Repos »** (en plus de préparation / cuisson).
- [ ] F3 — **Enlever le « Type (casher) »** (Parve/Viande/Lait) — Noam n'en veut pas.
- [ ] F4 — **Sections d'ingrédients et d'étapes** : pouvoir ajouter une section (ex. « Pour la crème »), placée **juste sous** le bouton « Ajouter un ingrédient » / « Ajouter une étape ».
- [ ] F5 — Bouton **« Ajouter une photo »** à l'intérieur des **étapes**.
- [ ] F6 — **Réordonner par glisser-déposer** (slider / drag) les ingrédients et les étapes.
- [ ] F7 — « Ajouter une photo » (recette et étapes) → ouvre **directement la galerie** de l'appareil (`input type=file accept="image/*"`, `capture` sur mobile).
- [ ] F8 — Zone **« Publier la recette »** (membre **et** admin) : rendre les boutons **« Brouillon »** et **« Enregistrer dans mes recettes »** un peu **plus lisibles**.
- [ ] F9 — **« Proposer cette recette à Hannoun's Kitchen »** n'apparaît **qu'après** l'enregistrement dans « Mes recettes » : afficher alors un **✓ de validation** de la recette, et **en petit**, l'option de proposition à la modération.

---

## Lot du 15 déc. 2026 (Noam) — à vérifier / corriger page par page

> **Cause racine identifiée** : les pages **codées** (Phase 3) ont **dérivé des maquettes validées** (`public/apercu-*.html`). Objectif : repasser **chaque page** et l'aligner exactement sur sa maquette. Liste maîtresse de la passe de vérification à venir.

**Accueil** (maquette `apercu-accueil.html`)
- [x] H1 — Slider « À la une » défile tout seul (`Rail drift`)
- [x] H2 — Bloc **« Cuisiner pour les fêtes »** ajouté
- [x] H3 — Slider **« Les plus appréciées »** ajouté *(recettes au hasard ; Noam choisira la sélection depuis l'admin → voir « À faire plus tard »)*

**Page recette** (maquette `apercu-recette.html`)
- [x] R1 — Infos nutritionnelles affichées quand présentes *(calcul auto calories/protéines = plus tard)*
- [x] R2 — Ingrédients **cliquables** (cases à cocher actives)
- [x] R3 — **Portions ajustables** (recalcul des quantités numériques)
- [x] R4 — **Export vers la liste de courses** (bouton + menu Keep/Notes/Todoist ; intégration réelle = Phase 6)
- [x] R5 — **Zéro instruction en gras** (titres d'étapes rendus en texte normal)
- [x] R6 — Slider de recommandations qui **défile** (`Rail drift`)
- [ ] R7 — **Renvois entre recettes** dans les étapes (ex. tarte au citron → pâte à tarte) : les rendre **cliquables** + option « lier une recette » dans **Ajouter une recette** *(plus tard : nécessite l'éditeur + balisage du contenu)*

**Page catégories** (maquette `apercu-categories.html`)
- [x] CAT1 — Page reconstruite : tuiles dégradé + pastilles de compte + section fêtes (emoji)

**Pages connectées (compte)**
- [x] CPT1 — **Mes recettes / Mes favoris / Liste de courses / Gestion du compte** : routes créées en état « connexion requise » (plus de 404) *(contenu réel + auth = Phase 5)*

**Contenu — PLUS TARD (ne pas faire maintenant, juste noté)**
- [ ] TXT1 — Repasser **chaque recette** : améliorer l'écriture, raccourcir un peu, corriger les fautes

**Photos — suite de la migration**
- [ ] P1 — **25 rattachements « approchés »** (suffixes WordPress retirés) à vérifier à l'œil
- [x] P2 — **5 des 6 covers** absentes du dossier local rattrapées (nom proche, migration 0004) ; reste **bouillon-de-poisson** (IMG_0825 absent en local, encore sur OVH)
- [ ] P3 — **24 recettes sans photo** (placeholder d'origine) → à photographier / ajouter *(pas de source exploitable : attribuer au hasard mettrait de mauvaises photos)*
- [ ] P4 — **Images d'étapes** encore sur OVH → à ré-héberger aussi
- [ ] P5 — **Cas de nommage ambigus** : choix fait automatiquement par Claude, à revalider

**Données**
- [ ] DAT1 — Recette corbeille `__trashed-3` « Sauce barbecue » (fuite WordPress) à masquer / supprimer
- [ ] DAT2 — Titres/slugs bruts à nettoyer (ex. « Saumon,soja,sylan », slug hébreu encodé)

---

## Lot du 15 déc. 2026 (soir, Noam depuis le téléphone) — ✅ FAIT

**Ordinateur**
- [x] O1 — Bouton **« Ajouter aux favoris »** manquant sur la **page recette** (à côté de Partager)
- [x] O2 — **Boutons des apps** (liste de courses) à rendre **cliquables**
- [x] O3 — **Pop-up « Ajouter à l'écran d'accueil »** manquant (et cliquable)
- [x] O4 — **Icônes dessinées stylées** sur les catégories (Entrées, Plats, Desserts, Pains & pâtisseries, Sauces) + **ajouter la catégorie Boisson** — sur l'accueil ET la page catégories
- [x] O5 — **Toutes les fêtes** dans « Cuisiner pour les fêtes » même sans recette (recettes ajoutées plus tard)
- [x] O6 — **Pages compte non visibles** (pas connecté, connexion impossible) → les rendre visibles
- [x] O7 — **Slider d'accueil saccadé** → fluidifier

**Page recette**
- [x] O8 — **Notes personnelles** manquantes (panneau « Mes notes », état verrouillé)
- [x] O9 — **Données nutritionnelles** (calories + protéines **seulement**) — ⚠️ **n'existent pas dans l'ancien site** (vérifié : `recipeDescription` vide, `calories`/`protein` = 0 recette). → décision : générer par IA (Opus/Haiku) ou saisir à la main ?
- [x] O10 — **Slider du bas** pas comme la maquette (moins beau + saccadé) → refaire façon `.reco-rail`/`.rcard`
- [x] O11 — **Petite phrase** sous « D'autres recettes à découvrir » manquante
- [x] O12 — **Descriptions des recettes** manquantes — ⚠️ **n'existent pas dans l'ancien site** non plus. → même décision que O9 (IA ou manuel)
- [x] O13 — **Champ de recherche (ordi)** : au clic, ouvrir **clavier + recherche instantanée sur place**, sans renvoyer vers une autre page

---

## Lot du 19 déc. 2026 (Noam) — ✅ FAIT (vérifié dans le navigateur, pas encore sur un vrai téléphone)
- Hébreu : textes de la page recette agrandis (infos, ingrédients, étapes) ; unité « דק' » ; chiffres kcal/g dans le bon sens.
- Photos plus hautes : recette 1/1 (ordi) et 6/7 (téléphone), cartes 6/5, recos plus hautes.
- Préparation isolée dans un cadre discret, comme les ingrédients.
- Slider « Les plus appréciées » & co : élan + aimantation (un coup de doigt = une carte).
- Catégorie **Quotidien** : lien dans le bandeau (ordi) + menu (téléphone) + éditeur ; page prête même avant le SQL. **SQL 0006 à lancer par Noam.**
- Éditeur : note discrète par ingrédient (rendue « — note » sur la recette) ; avertissement « non casher = rejeté » avant l'envoi en modération.
- Favoris : catégories personnelles (créer / renommer / supprimer, classer chaque recette), gardées sur l'appareil ; **reste** : les enregistrer dans le compte avec la connexion.

## Nuit du 19→20 déc. 2026 — Connexion + espace admin (code écrit, **SQL à lancer par Noam**)
- ✅ Connexion par lien magique (e-mail, sans mot de passe) : `/connexion`, `/auth/callback`, déconnexion, session rafraîchie par `src/proxy.ts` (aucun appel pour les visiteurs → SEO inchangé). Google : prêt dans le code (variable `NEXT_PUBLIC_GOOGLE_AUTH=1`), reste à créer l'accès chez Google + l'activer dans Supabase.
- ✅ En-tête / menu : nom du compte, déconnexion, lien « Administration » pour les admins.
- ✅ Éditeur `/ajouter` : enregistrement réel (brouillon / privée / modération / publication admin), photos compressées (≤1600 px) envoyées dans Storage, calories+protéines calculées, catégories rattachées, parseur « 200 g de farine » → quantité/unité/nom.
- ✅ Espace admin `/admin` : file de modération (approuver / refuser avec motif), slider « À la une » (ajouter, retirer, ordre), dernières publiées (dépublier), compteurs.
- ✅ Favoris, notes, catégories de favoris : dans le compte si connecté (fusion automatique de ce qui était sur l'appareil), sinon sur l'appareil. Mes recettes / Gestion du compte : vraies données. Liens entre recettes affichés dans les étapes. Recettes privées/en attente : visibles de l'auteur et des admins, **noindex**.
- 🔒 Migration `0007_connexion_admin.sql` : ferme 2 failles (un membre pouvait se donner le rôle admin / publier lui-même), colonnes de modération, catégories de favoris, bucket photos `recipe-photos`. `0008_devenir_admin.sql` : te passer super_admin après ta 1re connexion.
- ✅ Liste de courses réelle : « Ajouter à ma liste » depuis une recette (portions respectées, noms nettoyés, rangés par rayon automatiquement), ajout manuel, cocher, vider les cochés, export Todoist/copie ; synchronisée au compte (table `shopping_items`) une fois connecté, sinon sur l'appareil.
- ✅ Applications de notes (Gestion du compte → Applications) : **Todoist** connectable (OAuth, jeton gardé dans un cookie privé de l'appareil, choix du projet, une tâche par article depuis la liste de courses et la page recette) ; **Google Keep / Notes Apple** par partage (pas d'API possible). ⚠️ Todoist demande que Noam crée l'app Todoist et ajoute `TODOIST_CLIENT_ID` / `TODOIST_CLIENT_SECRET` (Vercel + `.env.local`) — **non testé de bout en bout**.
- ⏳ Non fait : suppression de compte, e-mails de notification de modération, Google.
- ⚠️ Rien de ceci n'est poussé sur GitHub/Vercel tant que **0007 n'est pas lancée** (sinon la faille « rôle admin » serait ouverte à la 1re inscription).

### SEO — fondation posée cette nuit (Phase 7 entamée)
- ✅ `sitemap.xml` (accueil, pages, catégories/fêtes, toutes les recettes publiées) et `robots.txt` (pages privées/admin exclues) ; adresse du site centralisée (`NEXT_PUBLIC_SITE_URL`, à changer le jour du vrai domaine).
- ✅ Redirections permanentes des anciennes adresses WordPress : `/Recettes/<nom>/` → `/recettes/<nom>` (les 127 noms ont été conservés) + anciennes pages (`/accueil`, `/recherche-recette`, `/newsletter`, taxonomies…).
- ✅ Données structurées du site (WebSite + Organization, noms alternatifs « Miam Hannoun »…), balises Open Graph par défaut, recettes non publiées en `noindex`.
- ✅ La recherche accepte `?q=` (la touche Entrée du bandeau était sans effet).
- ⏳ Reste : Search Console (vérification du domaine + envoi du sitemap), bascule du domaine miam.hannoun.net, métadonnées dédiées des pages catégories, pages recettes en hébreu indexables (hreflang).

### Statistiques du site (dashboard admin) — décidé le 20 déc. 2026
- **Décision Noam** : compteur d'audience **exact** (identifiant anonyme dans un cookie « hk_vid », 13 mois), quitte à l'annoncer → remplace l'ancienne règle « aucun cookie de suivi ». Page **/confidentialite** créée (lien dans le pied de page) ; le texte « pas de cookies de suivi » a été retiré de la page de connexion.
- ✅ Code : onglets Gestion / **Statistiques** dans `/admin` ; chiffres : visiteurs différents, pages vues, visites, pages par visite, temps moyen, nouveaux/qui reviennent, inscrits (total + période), % de visiteurs connectés, recettes les plus vues / les plus en favori, provenance, langue, appareil, graphique par jour (7/30/90 j).
- ✅ `0009` lancée par Noam. Période « Tout » + historique conservé sans limite (plus d'effacement à 13 mois) : migration **`0010_statistiques_historique_complet.sql`** à lancer par Noam.
- (ancien) 0009 : Sans elle, la page affiche « Compteur pas encore activé ». Visites des admins non comptées.
- ⏳ Suite de la liste de modifications du dashboard : en attente des demandes de Noam.

## 📌 À FAIRE PLUS TARD — liste consolidée (tout ce que tu m'as dit de noter depuis le début)

**Espace admin / Ajouter une recette (Phase 5)**
- Éditeur de recettes : **interface active depuis le 15 déc.** (`/ajouter` : photo → galerie + aperçu, titre, description, temps nombre + min/h avec Repos, portions, difficulté, catégorie, ingrédients/étapes ajout-suppression, astuce, brouillon local). **Reste** : enregistrement en base + publication (nécessite connexion), sections, glisser-déposer, photo dans les étapes, compression à l'envoi
- Envoi de photos avec compression automatique (la photo dans les étapes : ✅ interface faite, envoi réel à venir)
- ~~Temps nombres + min/h ; case Repos~~ ✅ fait
- ~~Retirer « Type (casher) »~~ ✅ fait
- ~~Sections d'ingrédients/d'étapes (« Pour la crème »)~~ ✅ fait (15 déc.)
- ~~Réordonner par glisser-déposer ingrédients, étapes, sections~~ ✅ fait (poignée, souris + tactile)
- ~~« Ajouter une photo » → galerie~~ ✅ fait (recette ; étapes à venir)
- ~~Publication selon le rôle~~ ✅ interface faite (15 déc.) : « Publier pour moi » → ✓ vert animé → option discrète (membre : « Envoyer à la modération » ; admin : « Publier sur le site pour tout le monde »). **Reste** : lier au vrai rôle (connexion) + file de modération côté admin pour approuver
- **Éditeur — Fêtes + Origine** : ✅ interface faite (15 déc.) : menus à choix multiples (8 fêtes ; origines Ashkénaze / Séfarade / Française), bloc Informations réorganisé (Temps / Classement / Difficulté). **Reste** : enregistrer ces choix en base (liaison `recipe_categories`) avec la connexion ; ajouter d'autres origines (Moyen-Orient, Asiatique… existent déjà en base) si souhaité
- **R7** — « **lier une recette** » dans l'éditeur : ✅ interface faite (icône lien dans chaque étape → recherche par titre → puce « Voir la recette « … » » ; phrase fixe pour toutes les recettes). **Reste** : enregistrer le lien en base + l'afficher cliquable sur la page recette (avec la connexion/l'éditeur réel)

**Compte / Connexion (Phase 5)**
- Vraie authentification (**Google** + e-mail/mot de passe), avatar, se déconnecter
- **Favoris** persistants (étoile) ; **Notes personnelles** privées sur chaque recette — ✅ **démo faite (15 déc.)** : `/recettes/<slug>?demo=notes` (zone de saisie, puces Astuce/Variante/Temps réel, enregistrement automatique, étiquette « Privé »). Note gardée sur l'appareil ; **reste** : l'enregistrer dans le compte (Supabase `recipe_notes`, déjà prévue au schéma) avec la connexion, puis retirer le bouton d'aperçu
- **Liste de courses** réelle + ajout des ingrédients d'une recette sans l'ouvrir + **export Todoist** (Keep/Notes/Todoist réels)
- **Todoist — vraie intégration (reporté, Noam 15 déc.)** : connexion OAuth du compte Todoist (jeton stocké sur l'appareil, pas besoin du login du site) → récupérer la **liste des projets** (« où veux-tu le mettre ? ») + créer **une tâche par article**. L'URL publique `todoist.com/add` ne crée qu'une seule tâche → insuffisant. Champ « projet » saisi sur le site retiré (Noam n'en veut pas). Nécessite que Noam crée une **app Todoist** gratuite (identifiant OAuth).
- **« Ajouter à l'écran d'accueil » — limite plateforme (noté 15 déc.)** : Android = ajout en **un tap** (dialogue natif, déjà en place). **iOS = impossible** d'ajouter automatiquement (Apple n'expose aucune API) → seules des **instructions** Partager → « Sur l'écran d'accueil » sont possibles.
- Contenu réel des pages compte (Mes recettes / Mes favoris / Liste de courses / Gestion du compte)

**Contenu / recettes**
- **TXT1** — repasser **chaque recette** : améliorer l'écriture, raccourcir, corriger les fautes
- **R7** — rendre **cliquables les renvois entre recettes** dans les étapes (ex. tarte au citron → pâte à tarte)
- **DAT1** — masquer/supprimer la recette corbeille `__trashed-3` « Sauce barbecue »
- **DAT2** — nettoyer titres/slugs bruts (ex. « Saumon,soja,sylan », slug hébreu encodé)
- **Tagger les recettes aux fêtes juives** (seul **Pourim** existe en base ; 7–8 fêtes prévues dans la maquette)
- **« Les plus appréciées »** : choisir la vraie sélection depuis l'admin (actuellement au hasard)
- **« À la une »** (mises en avant) : ajuster la sélection depuis l'admin

**Photos**
- **24 recettes sans photo** → à photographier / fournir : anchoiade, coleslaw, salade de thon cuit, soupe de tomates, briques à la viande, boulettes frites, veau mijoté aux épices, poêlée de légumes, appareil à quiche, quiche, viande hachée tomate/courgettes, gâteau au fromage blanc, gâteau au chocolat, flan aux œufs, crème au beurre, génoise, gâteau aux pommes, gâteau aux poires, tarte au chocolat, bestels/boregs, pâte brisée, makroud, harosset
- **bouillon-de-poisson** : photo seulement sur OVH (IMG_0825 absente du dossier local) → à fournir
- **Revalider à l'œil** les 25 rattachements « approchés » + les attributions automatiques
- **Images d'étapes** encore sur OVH → à ré-héberger

**Hébreu / traduction**
- Relire/traduire les **longues proses** (bio À propos — traduite par Claude à relire, intros + étapes des recettes)
- Traduction des recettes **par IA** + relecture
- Clore la **maquette hébreu (RTL)** + validation des maquettes

**UX / technique**
- **E1** — pas de **zoom au clic** sur les champs de saisie (mobile)
- **C3b** — invite « Ajouter à l'écran d'accueil » : se ferme toute seule + moyen de la retrouver
- **A11** — que mettre dans le **bandeau principal ordinateur** (actuellement pastille « Spécial Pourim »)
- **Nutrition calculée automatiquement** (calories/protéines par portion)

**SEO / mise en ligne (Phase 7)**
- Search Console, **sitemap**, redirections des anciennes adresses OVH
- Tests de **vitesse + accessibilité**
- Bascule du **domaine miam.hannoun.net** (DNS OVH, sans toucher aux e-mails)

---

## Noté le 22 déc. 2026
- [ ] **Nom affiché à la connexion Google** (l'adresse technique Supabase ne donne pas confiance). Pistes : connexion Google « Identity Services » affichée sur notre domaine (gratuit), ou domaine personnalisé Supabase (payant). À faire avec la bascule du domaine.

## Hors périmètre V1 (idées à garder pour plus tard)
- Notes et commentaires publics
- Favoris : étoile sur les recettes + sections « Mes favoris » / « Mes recettes » (nécessite la connexion/compte ; maquetté dans le menu latéral)
- Pop-up « Quoi de neuf » pour les visiteurs habitués (découvrir les nouveautés)
- Moteur de recherche universel (recette, ingrédient, n'importe quoi)
- Système de compte / connexion (avatar, favoris, mes recettes)
- Thème design dynamique de la section « À la une » selon la fête (ex. Pourim, Pessah…)
- Pages supplémentaires au-delà de Recettes / Catégories / À propos (à définir)
- Nouvelles sections d'accueil pour enrichir la page (idées à trouver)
- Suggestions personnalisées selon l'historique et l'usage (favoris à part). Historique : sans compte → stocké en local sur l'appareil (localStorage), anonyme, par appareil ; avec compte → synchronisé entre appareils
- Barre de recherche avec autocomplétion + tolérance aux fautes de frappe
- Infos nutritionnelles calculées automatiquement (par recette / par portion)
- Notes personnelles privées sur chaque recette (nécessite compte ou stockage local)
- Bouton de partage (lien, réseaux, messageries)
