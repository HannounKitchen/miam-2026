# Base de données Supabase — Hannoun's Kitchen

## Lancer le schéma initial

Le fichier [`migrations/0001_schema_initial.sql`](migrations/0001_schema_initial.sql)
crée toutes les tables **vides**. À faire **une seule fois** :

1. Ouvre ton projet sur [supabase.com](https://supabase.com) → **SQL Editor** (menu de gauche).
2. Clique **New query**.
3. Ouvre le fichier `0001_schema_initial.sql`, **copie tout**, colle dans l'éditeur.
4. Clique **Run** (en bas à droite).
5. Tu dois voir « Success. No rows returned ». ✅

> Le fichier commence par une remise à zéro **sans risque** (aucune recette n'est
> encore migrée) : tu peux donc le relancer autant de fois que tu veux pendant
> qu'on met au point le schéma.

## Autorisations d'accès (si tu as déjà lancé 0001 avant ce correctif)

Si tu avais lancé `0001` **avant** l'ajout des GRANT, le site reçoit
« permission denied ». Lance une fois
[`migrations/0001b_grants.sql`](migrations/0001b_grants.sql) (SQL Editor → Run) :
il autorise la lecture publique des recettes (sans perte de données). Les
nouvelles exécutions de `0001` l'incluent déjà.

## Importer les 127 recettes

Une fois le schéma créé, lance de la même façon
[`migrations/0002_import_recipes.sql`](migrations/0002_import_recipes.sql)
(SQL Editor → New query → coller → Run). Il insère :

- **127 recettes** (titre, temps, portions, difficulté, ingrédients et étapes structurés, photo),
- **12 catégories** (type de plat, origine, Pourim) avec leurs noms FR + HE,
- les **mises en avant** (« Coup de cœur » → slider d'accueil) et les liaisons recette↔catégorie.

Ce qu'il contient volontairement **en l'état** (on l'affine ensuite) :

- **Hébreu vide** : rempli plus tard par l'IA, que tu valideras (Phase 6).
- **Photos = URL de ton ancien site** (`miam.hannoun.net`), donc elles s'affichent
  tout de suite. Étape suivante : les **ré-héberger dans Supabase Storage** (ton dossier
  photos), puis un simple remplacement de base d'URL. 24 recettes ont encore une
  image « photo à venir ».
- Quelques titres sont bruts (ex. « Saumon,soja,sylan ») : tu pourras les corriger
  dans l'espace admin (Phase 5).

> Ce fichier aussi est **re-lançable** sans risque tant qu'aucun compte n'a créé de
> favori/liste de courses : il vide puis réinsère recettes et catégories.

## Ce que ça crée

| Table | Rôle |
|---|---|
| `profiles` | Comptes (nom, rôle membre/admin, langue) — lié à Supabase Auth |
| `recipes` | Les recettes (textes FR+HE, temps, ingrédients/étapes en JSON, SEO) |
| `categories` | Types de plat, origines, fêtes |
| `recipe_categories` | Quelle recette porte quelle catégorie |
| `favorites` | Recettes mises en favori |
| `shopping_items` | Liste de courses |
| `recipe_notes` | Notes personnelles par recette |

La **sécurité (RLS)** est posée : les recettes publiées sont publiques, une recette
privée n'est visible que par son auteur, et seuls les admins peuvent tout publier.

## Prochaine étape

Migrer les 127 recettes depuis l'export WordPress vers la table `recipes` (Phase 4).
