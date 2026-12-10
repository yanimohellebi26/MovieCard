# 🎬 MovieCard — The Cinephile Builder

[![CI](https://github.com/yanimohellebi26/MovieCard/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/MovieCard/actions/workflows/ci.yml)

Plateforme ludique pour devenir cinéphile : 341 chefs-d'œuvre du cinéma mondial à découvrir, une suggestion qui pousse hors de ses habitudes, et pour chaque film vu une **carte à collectionner unique**, générée de façon déterministe.

**Démo : [moviecard-seven.vercel.app](https://moviecard-seven.vercel.app)**

> ⚠️ Décembre 2026 : la base Supabase de la démo est hors ligne. Les pages s'affichent, mais le catalogue, les fiches film et la connexion restent vides tant qu'elle n'est pas restaurée.

> **Stack** : Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · Recharts · Supabase (PostgreSQL, Auth, RLS) · TMDB · Gemini 2.5 Flash · Claude Haiku 4.5 / GPT-4o-mini · Vitest · Vercel

<!-- Capture de l'accueil à ajouter : docs/screenshots/accueil.webp
![Page d'accueil](docs/screenshots/accueil.webp)
-->

---

## Pourquoi

Letterboxd sert à noter ses films, MUBI à en choisir, mais aucun des deux n'apprend à *lire* le cinéma. MovieCard propose un parcours : quoi voir ensuite, pourquoi ce film compte, et une progression visible (cartes, badges, score, séries).

## Fonctionnalités

| Domaine | Ce que fait l'app |
|---|---|
| 🎲 Suggestion | « Suggest a film » choisit un film non vu en favorisant les genres, pays, réalisateurs et décennies encore inexplorés, et en pénalisant ce qui ressemble aux derniers films vus (`src/lib/suggestion/`). Filtres optionnels : genre, pays, décennie, durée. |
| 🃏 Cartes à collectionner | Après un visionnage, une carte est générée : 5 raretés (commune 50 %, peu commune 25 %, rare 15 %, épique 8 %, légendaire 2 %), 6 emplacements de traits (fond, bordure, holo, texture, accent, typographie) parmi 51 options, et une palette de 4 couleurs. Export en PNG. |
| 📚 Catalogue | 341 films de 1920 à aujourd'hui, avec recherche et filtres (genre, pays, décennie, tri). |
| 🎓 Contenu éducatif | 22 mouvements, fiches réalisateurs, liens entre films, contexte avant visionnage, glossaire des techniques, « Aujourd'hui dans le cinéma », parcours guidés, défis et frise chronologique. Le contenu est généré une fois par Gemini 2.5 Flash (`scripts/enrich-education.ts`) puis stocké dans Supabase. |
| 📈 Progression | Score cinéphile sur 100 en 6 composantes (films vus, mouvements, pays, époques, réalisateurs, parcours) et 8 niveaux, de *Spectateur* à *Légende* ; séries hebdomadaires et mensuelles ; 50 badges ; graphiques Recharts ; récap annuel. |
| 💬 CineBot | `/api/chat` cherche par mots-clés dans le catalogue et l'historique de l'utilisateur, injecte ces films dans le prompt, puis répond en streaming avec Claude Haiku 4.5 (repli sur GPT-4o-mini, puis sur une réponse sans LLM si aucune clé n'est configurée). |

## Le moteur de cartes

Chaque carte dépend uniquement de `(utilisateur, film, horodatage)` : on peut donc la régénérer à l'identique sans stocker son image.

```
seed    = hash32("userId-movieId-timestamp")
rng     = mulberry32(seed)                   // PRNG déterministe
rarity  = tirage pondéré (50/25/15/8/2)      // src/lib/card-engine/rarity.ts
palette = 4 couleurs HSL harmonisées         // src/lib/card-engine/palettes.ts
traits  = 1 option par emplacement, parmi celles autorisées pour cette rareté
```

Les tests (`src/lib/card-engine/card-engine.test.ts`) vérifient le déterminisme, la table de rareté et sa distribution sur 20 000 tirages, et qu'aucune carte ne reçoit un trait réservé à une rareté supérieure.

## Architecture

```mermaid
flowchart LR
  U[Navigateur] --> N[Next.js 16<br/>pages + routes API]
  N --> S[(Supabase<br/>Postgres + Auth + RLS)]
  N --> L[Claude Haiku 4.5<br/>ou GPT-4o-mini]
  N --> G[Gemini 2.5 Flash]
  Seed[scripts/seed-*.ts<br/>enrich-education.ts] --> S
  Seed --> T[TMDB API]
  Seed --> G
```

```
src/
├── app/            # Pages (catalog, movie/[id], collection, progress, journeys, chat…) et routes API
├── components/     # cards/, chat/, movie/, layout/, home/…
├── data/           # seed-movies.ts : les 341 films de départ
├── lib/
│   ├── card-engine/    # génération déterministe des cartes
│   ├── suggestion/     # algorithme de suggestion et ses poids
│   ├── score/          # score cinéphile
│   ├── streaks/        # séries hebdomadaires et mensuelles
│   ├── achievements/   # 50 badges
│   ├── rag/            # contexte du CineBot
│   └── supabase/       # clients et requêtes
└── proxy.ts        # session Supabase et routes protégées
supabase/           # schema.sql + migration-education.sql
scripts/            # remplissage de la base (TMDB, Gemini)
```

## Lancer le projet

Prérequis : Node.js 22 et un projet Supabase.

```bash
npm ci
cp .env.example .env.local   # puis renseigner les clés
npm run dev                  # http://localhost:3000
```

Sans variables Supabase, l'app démarre mais n'affiche aucune donnée.

### Base de données

1. Dans l'éditeur SQL de Supabase, exécuter `supabase/schema.sql`, puis `supabase/migration-education.sql`.
2. Remplir la base :

```bash
npx tsx --env-file=.env.local scripts/seed-db.ts           # 341 films, enrichis via TMDB
npx tsx --env-file=.env.local scripts/enrich-education.ts  # contenu éducatif (Gemini)
npx tsx --env-file=.env.local scripts/seed-journeys.ts     # parcours guidés
npx tsx --env-file=.env.local scripts/seed-challenges.ts   # défis
```

### Variables d'environnement

| Variable | Usage |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth et lecture des données |
| `SUPABASE_SERVICE_ROLE_KEY` | Scripts de remplissage, `/api/movies/enrich` |
| `TMDB_ACCESS_TOKEN` | `scripts/seed-db.ts` (affiches, synopsis, casting) |
| `GEMINI_API_KEY` | Contenu éducatif |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | CineBot (facultatif) |

## Qualité

```bash
npm run lint    # ESLint (config Next.js)
npm test        # Vitest : moteur de cartes, séries, badges
npm run build
```

La CI GitHub Actions (`.github/workflows/ci.yml`) lance ces trois commandes à chaque push et pull request.

## Licence

[MIT](LICENSE). Données et affiches de films : [TMDB](https://www.themoviedb.org/) (ce produit utilise l'API TMDB sans être approuvé ni certifié par TMDB).
