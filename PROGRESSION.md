# Hannoun's Kitchen 2026 — Progression du projet

**Avancement global : 34 %**
`████████░░░░░░░░░░░░░░░░` 34 %

> Dernière mise à jour : 14 décembre 2026 (**recherche rapide en 1 clic + pages perso**) : la loupe ouvre le **panneau de recherche** avec le curseur déjà dans le champ **partout, mobile inclus** (panneau plein largeur, plus de redirection) ; encart **« Connectez-vous »** dans le tiroir ; **3 nouvelles pages connectées** — **Mes recettes** (statut publié/brouillon + filtre), **Mes favoris** (étoiles pleines + filtre), **Ma liste de courses** (cocher / ajouter / retirer, export Todoist) reliées au menu ; **À propos** peaufinée (texte retravaillé, lien retiré, titre corrigé, légende « La famille Hannoun aux fourneaux ») — **8 pages maquettées**, reste la variante hébreu RTL
> Étape en cours : **Phase 2 — Design** (8 pages maquettées : accueil, recette, catégories, recherche, à propos, mes recettes, mes favoris, liste de courses ; reste variante hébreu RTL)
> Site en ligne : https://miam-2026.vercel.app (page provisoire)
> Identité validée : crème #FCF9F4, encre #241C17, accent terre cuite #DD6B1F, sauge #6F7D57, taupe #7A6E63 ; titres Fraunces + texte Geist
> Maquettes accueil + recette itérées — accueil : bouton recherche (loupe), bascule langue par drapeaux 🇫🇷/🇮🇱 (visible mobile inclus), intro soignée en serif italic (sans nombre de recettes), logo agrandi, slider « À la une » (8+ recettes), ordre dernières recettes → catégories, bande « À propos / Une cuisine de famille », logo emblème (logo.png) en grand et centré dans le pied de page (retiré de l'en-tête, qui garde le nom), pied de page entièrement centré, phrase d'intro affinée sur ordinateur (serif droit, taille maîtrisée), bouton « + » flottant redessiné (rond dégradé + étiquette), pied de page pro signé Noam Hannoun — en attente de validation
> Prochaine action : faire la variante hébreu (RTL) pour clore la Phase 2, puis coder le vrai site (Phase 3)

---

## Vue d'ensemble

| # | Phase | Poids | Avancement |
|---|---|---|---|
| 0 | Cadrage | 2 h | `██████████` 100 % |
| 1 | Fondations (comptes, projet, base de données) | 3 h | `██████████` 100 % |
| 2 | Design (maquettes mobile + ordinateur) | 5 h | `█████████░` 97 % |
| 3 | Site public (accueil, recette, catégories, recherche) | 6 h | `░░░░░░░░░░` 0 % |
| 4 | Migration des 127 recettes et des photos | 4 h | `░░░░░░░░░░` 0 % |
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
- [ ] Page d'accueil
- [ ] Page recette (portions ajustables, cases à cocher, mode cuisine)
- [ ] Pages catégories et filtres
- [ ] Recherche instantanée
- [ ] Liste de courses (+ export Todoist)

### Phase 4 — Migration
- [ ] Script d'import des 127 recettes
- [ ] Import et compression des photos
- [ ] Vérification recette par recette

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
