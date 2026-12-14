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
