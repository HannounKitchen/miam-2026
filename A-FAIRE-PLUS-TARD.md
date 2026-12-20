# Hannoun's Kitchen — À faire plus tard

_Liste complète de tout ce que tu m'as demandé de noter depuis le début du projet (au 15 déc. 2026). Le site public est terminé et vérifié ; voici ce qui reste pour les phases suivantes._

## 📌 À FAIRE PLUS TARD — liste consolidée (tout ce que tu m'as dit de noter depuis le début)

**Traduction automatique en hébreu des nouvelles recettes (noté le 20 déc. 2026, Noam crée la clé ce soir à 20 h)**
- Aujourd'hui l'éditeur ne remplit que le français ; les champs hébreux restent vides. À construire après la validation des 126 recettes : bouton « Traduire en hébreu » (éditeur + modération), relecture avant publication, mêmes règles que les recettes existantes (impératif pluriel, « ס״מ », « 180 מעלות »).
- Il manque : une clé API Anthropic (console.anthropic.com → API keys) à coller par Noam dans Vercel → `ANTHROPIC_API_KEY` (jamais dans le chat). Modèle retenu : **Sonnet 5.5** (qualité largement suffisante pour traduire, moitié moins cher qu'Opus).

**E-mails d'acceptation de recette — service d'envoi (noté le 20 déc. 2026, Noam le fera plus tard ; rappel prévu à 19 h)**
- Le code est prêt (modération → e-mail à l'auteur avec la liste des modifications). Il manque : 1) la migration `0011` (lecture de l'e-mail de l'auteur) ; 2) un compte **Resend** (resend.com, gratuit jusqu'à 100 e-mails/jour) ; 3) Vercel → Environment Variables : `RESEND_API_KEY` (et plus tard `MAIL_FROM` avec un domaine vérifié) puis redéployer.
- Sans domaine vérifié, Resend n'envoie qu'à l'adresse du propriétaire du compte : à vérifier avec `miam.hannoun.net`.

**Todoist — activer la connexion (noté le 20 déc. 2026, Noam le fera plus tard)**
- Le code est prêt (Gestion du compte → Applications ; envoi d'une tâche par article). Il manque les clés.
- 1) `developer.todoist.com/appconsole.html` → créer l'app « Hannoun's Kitchen ». 2) « OAuth redirect URL » = `https://miam-2026.vercel.app/api/todoist/callback`. 3) Copier identifiant + secret client (ne pas les écrire dans le chat). 4) Vercel → Settings → Environment Variables : `TODOIST_CLIENT_ID` et `TODOIST_CLIENT_SECRET`, puis redéployer.
- À tester ensuite de bout en bout (connexion, choix du projet, envoi depuis la liste de courses et depuis une recette).

**Connexion Google — nom affiché (noté le 20 déc. 2026, Noam le fera plus tard)**
- L'écran Google affiche « to continue to ygygjjmvsnusfcuwfegf.supabase.co » au lieu de « Hannoun's Kitchen ».
- Solution gratuite : Google Cloud → **Branding** : nom de l'app, e-mail d'assistance, logo (carré, 120 px), page d'accueil `https://miam-2026.vercel.app`, lien **politique de confidentialité**, domaine autorisé `vercel.app`, puis demander la **validation de la marque** (quelques heures à quelques jours).
- Côté Claude à préparer : page **/confidentialite** (2 phrases : Google sert seulement à t'identifier, pas de cookies de suivi) + logo carré 120 px.
- Alternative payante (non recommandée pour l'instant) : domaine personnalisé Supabase (~10 $/mois), ex. `auth.hannoun.net`.

**Espace admin / Ajouter une recette (Phase 5)**
- Éditeur de recettes (mobile + ordinateur), connexion admin, brouillon / aperçu / publication
- Envoi de photos avec compression automatique ; « Ajouter une photo » dans les étapes aussi
- Temps : cases **nombres uniquement** + menu déroulant minute/heure ; ajouter une case **Repos**
- **Retirer le « Type (casher) »** (Parve/Viande/Lait) de l'éditeur
- Ajouter une **section** d'ingrédients/d'étapes (ex. « Pour la crème ») sous le bouton d'ajout
- **Réordonner par glisser-déposer** ingrédients et étapes
- « Ajouter une photo » ouvre **directement la galerie** du téléphone
- Boutons **Brouillon / Enregistrer** plus lisibles ; « Proposer à Hannoun's Kitchen » **après** enregistrement, en petit, avec ✓
- **R7** — option « **lier une recette** » dans l'éditeur (renvois entre recettes)

**Compte / Connexion (Phase 5)**
- Vraie authentification (**Google** + e-mail/mot de passe), avatar, se déconnecter
- **Favoris** persistants (étoile) ; **Notes personnelles** privées sur chaque recette
- **Liste de courses** réelle + ajout des ingrédients d'une recette sans l'ouvrir + **export Todoist** (Keep/Notes/Todoist réels)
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
