# Hannoun's Kitchen 2026 — Progression du projet

**Avancement global : 50 %**
`████████████░░░░░░░░░░░░` 50 %

> Dernière mise à jour : 15 décembre 2026 (**tout le site public est en ligne**) : **toutes les pages publiques** sont construites et branchées sur Supabase — accueil, **page recette** (cœur du site), **catégories** (index + détail), **recherche**, **à propos**, + pages « bientôt disponible » connexion/ajouter. Rendu **côté serveur**, FR ET hébreu (RTL natif), SEO soigné (données structurées **Recipe** JSON-LD, titres/descriptions par page, canonical, OpenGraph).
> **Photos corrigées** : le problème n'était pas une inversion de données (vérifié : le lien photo↔recette est correct) mais le **cadrage** — les photos sont en portrait 3:4 et étaient écrasées en bande illisible. Désormais images optimisées (Next Image : resize + webp + lazy), ratio 4:3, texte alt (SEO). Les plats sont nets et reconnaissables.
> Étape en cours : **fin de Phase 3** (site public). Il reste surtout : liste de courses + recherche instantanée (autocomplétion) = phases ultérieures.
> Site en ligne : https://miam-2026.vercel.app (variables d'env. Vercel ajoutées par Noam ✅ — la vraie version s'affiche).
> Identité validée : crème #FCF9F4, encre #241C17, accent terre cuite #DD6B1F, sauge #6F7D57, taupe #7A6E63 ; titres Fraunces + texte Geist.
> Prochaine action : **corrections page par page** — les pages codées ont dérivé des maquettes validées. Attaquer les manques un par un (voir « Lot du 15 déc. »), en commençant probablement par la **page recette** (nutrition, ingrédients cliquables, portions, liste de courses, zéro gras, renvois entre recettes, slider recos). ✅ Photos ré-hébergées sur Supabase Storage (97 recettes, vérifié en ligne).

---

## Vue d'ensemble

| # | Phase | Poids | Avancement |
|---|---|---|---|
| 0 | Cadrage | 2 h | `██████████` 100 % |
| 1 | Fondations (comptes, projet, base de données) | 3 h | `██████████` 100 % |
| 2 | Design (maquettes mobile + ordinateur) | 5 h | `█████████░` 97 % |
| 3 | Site public (accueil, recette, catégories, recherche) | 6 h | `█████████░` 90 % |
| 4 | Migration des 127 recettes et des photos | 4 h | `█████░░░░░` 50 % |
| 5 | Espace admin (éditeur de recettes mobile) | 6 h | `░░░░░░░░░░` 0 % |
| 6 | Hébreu, IA et fonctionnalités avancées | 5 h | `░░░░░░░░░░` 0 % |
| 7 | Mise en ligne (SEO approfondi, redirections, domaine OVH) | 3 h | `░░░░░░░░░░` 0 % |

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
- [ ] Recherche instantanée (autocomplétion live dans la loupe de l'en-tête)
- [ ] Liste de courses (+ export Todoist) — nécessite la connexion (Phase 5/6)

### Phase 4 — Migration
- [x] **Script d'import des 127 recettes — écrit + validé (14 déc.)** : `supabase/migrations/0002_import_recipes.sql`, généré depuis l'export WordPress (désérialisation des métadonnées Delicious Recipes). 127 recettes (ingrédients qté/unité/nom par sections, étapes titre+texte+photo), 12 catégories FR+HE, 15 mises en avant (« Coup de cœur »), 315 liaisons. Temps → minutes, difficultés mappées, unités traduites, JSON tous validés. **Reste à Noam : lancer ce SQL dans Supabase** (après 0001).
- [x] **Affichage des photos corrigé (15 déc.)** : lien photo↔recette vérifié **correct** (pas d'inversion) ; le vrai souci était le **cadrage** des photos portrait → résolu (Next Image, ratio 4:3, optimisation + alt). Les plats sont nets sur les cartes et la page recette.
- [x] **Ré-hébergement des photos — FAIT (15 déc.)** : dossier `Photos/` (184 fichiers) rattaché automatiquement par nom → **72 exactes + 25 approchées = 97 photos** compressées (sips, ~1600px/JPEG) et **nommées par id (UUID)**, **uploadées dans Supabase Storage** (bucket public `recipes`), accès public vérifié (HTTP 200). Migration `0003_cover_images.sql` **appliquée** : 97 recettes pointent vers Storage. Rendu **vérifié en direct** sur le site (fini la dépendance OVH pour ces 97). **Restent** : 24 recettes sans photo + 6 covers encore sur OVH + images d'étapes (voir lot du 15 déc.).
- [ ] Vérification recette par recette (titres bruts à corriger en admin, ex. « Saumon,soja,sylan » ; 1 recette corbeille `__trashed-3` à masquer)

### Phase 5 — Espace admin
- [ ] Connexion admin
- [ ] Éditeur de recettes (mobile + ordinateur)
- [ ] Envoi de photos avec compression automatique
- [ ] Brouillon / aperçu / publication

### Phase 6 — Hébreu, IA et fonctionnalités avancées
- [ ] Version hébreu du site (droite à gauche)
- [ ] Traduction des recettes par IA + relecture
- [ ] Import de recette par IA (texte ou photo)
- [ ] Comptes visiteurs optionnels (notes personnelles)
- [ ] Fonctions IA pour les visiteurs

### Phase 7 — Mise en ligne
- [ ] Données structurées Google et métadonnées
- [ ] Redirections des anciennes adresses
- [ ] Tests de vitesse et d'accessibilité
- [ ] Bascule du domaine miam.hannoun.net (DNS OVH, sans toucher aux e-mails)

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
- [ ] H1 — Slider « À la une » ne **défile pas tout seul** (autoplay manquant dans `Rail`)
- [ ] H2 — Bloc **« Cuisiner pour les fêtes »** (vignettes Pourim/Pessah/Roch Hachana…) **absent du code**
- [ ] H3 — Slider **« Les plus appréciées »** **absent** (pour l'instant : recettes **au hasard** ; Noam les choisira depuis l'admin)

**Page recette** (maquette `apercu-recette.html`)
- [ ] R1 — **Infos nutritionnelles** manquantes (afficher les données présentes : calories / protéines)
- [ ] R2 — **Ingrédients pas cliquables** (cases à cocher à activer)
- [ ] R3 — **Modification du nombre de portions** manquante (recalcul des quantités)
- [ ] R4 — **Export vers la liste de courses** manquant
- [ ] R5 — **AUCUNE instruction en gras** — en retirer partout, même si elles l'étaient sur l'ancien site
- [ ] R6 — Slider de **recommandations en bas** ne slide pas
- [ ] R7 — **Renvois entre recettes** dans les étapes (ex. tarte au citron → pâte à tarte) : les rendre **cliquables** + ajouter l'option « lier une recette » dans **Ajouter une recette** (simple à poser)

**Page catégories** (maquette `apercu-categories.html`)
- [ ] CAT1 — Problèmes à inspecter et aligner sur la maquette

**Pages connectées (compte)**
- [ ] CPT1 — **Mes recettes / Mes favoris / Liste de courses / Gestion du compte** : pas visibles ni reliées → à (re)construire et brancher

**Contenu — PLUS TARD (ne pas faire maintenant, juste noté)**
- [ ] TXT1 — Repasser **chaque recette** : améliorer l'écriture, raccourcir un peu, corriger les fautes

**Photos — suite de la migration**
- [ ] P1 — **25 rattachements « approchés »** (suffixes WordPress retirés) à vérifier à l'œil
- [ ] P2 — **6 covers absentes du dossier local** (encore sur OVH) à ré-héberger
- [ ] P3 — **24 recettes sans photo** (placeholder d'origine) → à photographier / ajouter
- [ ] P4 — **Images d'étapes** encore sur OVH → à ré-héberger aussi
- [ ] P5 — **Cas de nommage ambigus** : choix fait automatiquement par Claude, à revalider

**Données**
- [ ] DAT1 — Recette corbeille `__trashed-3` « Sauce barbecue » (fuite WordPress) à masquer / supprimer
- [ ] DAT2 — Titres/slugs bruts à nettoyer (ex. « Saumon,soja,sylan », slug hébreu encodé)

---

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
