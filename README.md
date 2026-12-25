# MovieCard

[![CI](https://github.com/yanimohellebi26/MovieCard/actions/workflows/ci.yml/badge.svg)](https://github.com/yanimohellebi26/MovieCard/actions/workflows/ci.yml)

> **In English.** A way to explore world cinema: 341 films from 1920 to 2023, suggestions that steer you toward countries and decades you have not seen, and a collectible card for every film watched. The CineBot assistant finds films with a hybrid search that reaches a recall at 5 of 0.98 on 50 questions. Those questions were written by an AI agent, not by users. A check of the AI-written texts confirmed errors in 2.6% of the statements reviewed. The whole site is in English and French; the English notes are an AI translation of the French ones. [Try it, no account needed](https://moviecard-seven.vercel.app).

**Démo : [moviecard-seven.vercel.app](https://moviecard-seven.vercel.app)** (sans compte ; [collection d'exemple](https://moviecard-seven.vercel.app/example))

Un film à voir ce soir, tiré parmi 341 films du cinéma mondial, de quoi le situer avant et après la séance, et pour chaque film vu une carte à collectionner, générée de façon déterministe.

![Accueil : le film du soir en lettres mobiles sur un fronton de cinéma, et sa photo d'exploitation](docs/screenshots/accueil.webp)

| Collection d'exemple | Fiche film | Progression |
|---|---|---|
| ![Cartes de la collection de démonstration, en noir et blanc, sépia, couleurs ou retouchées à la main](docs/screenshots/collection.webp) | ![Fiche d'un film : sa carte numérotée sur 341, ses informations et « Pourquoi ce film compte »](docs/screenshots/fiche-film.webp) | ![Score cinéphile sur 100, films vus, cartes et semaines de suite](docs/screenshots/progression.webp) |

> **Stack** : Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (PostgreSQL, Auth, RLS) · TMDB · Gemini 3.5 Flash-Lite sur Vertex AI · Vitest · GitHub Actions · Vercel (+ Cron)

---

## Pourquoi

Letterboxd sert à noter ses films, MUBI à en choisir, mais aucun des deux n'apprend à *lire* le cinéma. MovieCard propose un parcours : quoi voir ensuite, pourquoi ce film compte, et une progression visible (cartes, badges, score, séries).

## Fonctionnalités

| Domaine | Ce que fait l'app |
|---|---|
| Ce soir | Le fronton de l'accueil porte un film par jour, le même pour tout le monde. « Tirer un autre film » en tire un au hasard ; avec un compte, le tirage choisit un film non vu en favorisant les genres, pays, réalisateurs et décennies encore inexplorés, et en pénalisant ce qui ressemble aux derniers films vus (`src/lib/suggestion/`). Filtres facultatifs : genre, pays, décennie, durée. |
| Cartes | Chaque film vu donne une carte dessinée comme une photo d'exploitation, ces tirages punaisés dans le hall des cinémas : affiche entière, photo du film, titre et numéro dans la marge blanche. La rareté se lit au tirage : noir et blanc (50 %), sépia (25 %), couleurs (15 %), retouché à la main (8 %), retouché avec filet laiton (2 %). Export en PNG de 2100 × 1650. |
| Catalogue | 341 films de 1920 à aujourd'hui, avec recherche et filtres (genre, pays, décennie, tri). |
| Apprendre | 22 mouvements, fiches réalisateurs, liens entre films, contexte avant visionnage, glossaire des techniques, « Aujourd'hui dans le cinéma », parcours guidés, défis et frise chronologique. Le contenu a été généré une fois par Gemini 2.5 Flash (`scripts/enrich-education.ts`) puis stocké dans Supabase ; les fiches film, mouvements et réalisateurs le signalent au lecteur. |
| Progression | Score cinéphile sur 100 en 6 composantes (films vus, mouvements, pays, époques, réalisateurs, parcours) et 8 niveaux, de *Spectateur* à *Légende* ; séries hebdomadaires et mensuelles ; 50 badges ; récapitulatif annuel. |
| CinéBot | `/api/chat` cherche dans le catalogue (mots-clés, critères et embeddings, voir plus bas), écarte les films déjà vus pour une recommandation, injecte les films trouvés et l'historique dans le prompt, puis répond en streaming avec Gemini 3.5 Flash-Lite sur Vertex AI. Replis : Claude Haiku 4.5, GPT-4o-mini, puis une réponse sans LLM si aucune clé n'est configurée. Les anecdotes des fiches film (`/api/movies/enrich`) passent par le même client Vertex et sont mises en cache en base. |
| Sans compte | Films, cartes, notes et score gardés dans le navigateur (voir plus bas). |

## Sans compte

Tout marche sans compte : tirer un film, le marquer comme vu, gagner sa carte, le noter, voir son score et interroger CinéBot.

- **Le journal.** Films vus, notes, avis et cartes sont gardés dans le navigateur (`src/lib/journal/`, `localStorage`), avec le même moteur de cartes, le même score et les mêmes badges que pour un compte. La collection commence vide. « Mes données » (`/profile`) compte ce qui est gardé et permet de tout effacer ; si le navigateur refuse le stockage, la page le dit.
- **L'exemple.** `/example` montre une collection de trente films vus en dix-huit semaines (`src/data/example-collection.json`), datés par rapport au jour de la visite. L'ancienne adresse `/visiteur` y mène.
- **Les comptes.** Les inscriptions sont fermées ; les comptes existants se connectent toujours. `SIGNUP_OPEN=true` rouvre le formulaire.
- **Coût du chat.** 15 messages par tranche de 10 minutes et 60 par jour pour une adresse IP, 400 par jour pour tout le site ; au-delà, la réponse vient de la recherche seule et le dit. Les réponses font 600 tokens au plus. Les compteurs sont partagés en base une fois `supabase/migration-quotas.sql` appliqué ; avant, chaque instance compte en mémoire (`src/lib/quota.ts`).
- **Données.** `/privacy` dit ce qui est gardé, et où.

## Deux langues

L'interface existe en français et en anglais (`src/lib/i18n/`) : langue du navigateur au départ, puis choix « FR / EN » gardé dans un cookie. CinéBot répond dans la langue de la question.

Les textes longs (films, mouvements, cinéastes, glossaire, parcours, éphéméride) sont écrits en français dans la base. Leur version anglaise est dans `src/data/english/`, 7 977 textes traduits par Gemini 3.5 Flash avec `scripts/translate-texts.mts` et retrouvés par l'empreinte du texte français (`src/lib/english.ts`) : si un texte change en base, le site affiche le français, signalé comme tel, jusqu'à la prochaine traduction. Le script vérifie que les nombres sont conservés, qu'il ne reste pas de français et que la longueur est plausible. Un agent IA a en plus contrôlé les noms de prix et relu 24 textes tirés au sort ; personne n'a relu l'ensemble.

## La recherche du CineBot

Le modèle ne connaît du catalogue que les cinq films qu'on lui donne : la recherche compte donc autant que le prompt. Elle fusionne deux classements :

- **lexical** (`src/lib/rag/search.ts`) : tous les mots utiles, sans tenir compte des accents, dans le titre, le titre original, le réalisateur, le casting et le synopsis, plus les critères lus dans la question (« Korean thriller », « from the 1960s », « nouvelle vague ») ;
- **embeddings** : `gemini-embedding-001`, précalculés pour les 341 films dans un fichier versionné, sans base vectorielle. Seule la question est vectorisée à chaque message ; en cas d'échec, la recherche lexicale répond seule.

| Rappel@5, 50 questions annotées | Ancienne version | Lexical | Embeddings | Fusion (en ligne) |
|---|---|---|---|---|
| Toutes les questions | 0,19 | 0,93 | 0,96 | **0,98** |
| Intrigue décrite sans le titre (15) | 0,33 | 0,87 | 1,00 | 1,00 |

Limites : les questions et leurs annotations ont été écrites par un agent IA, pas par des utilisateurs, et l'écart entre lexical et fusion (4 questions sur 50) n'est pas statistiquement significatif. Méthode, détail par question et commandes : [docs/evaluation-recherche.md](docs/evaluation-recherche.md).

## Les textes générés par IA sont-ils exacts ?

Les fiches enseignent le cinéma avec des textes écrits par un modèle : leur exactitude a donc été mesurée. Sur 39 films tirés au sort, 196 affirmations ont pu être confrontées à Wikipédia :

- **2,6 % d'erreurs confirmées** (5 sur 196, intervalle à 95 % : 0,5 % à 4,8 %), et 5,1 % en comptant les formulations discutables ;
- 30 autres affirmations restent introuvables, surtout des anecdotes de tournage, qui concentrent aussi 3 des 5 erreurs.

Limites : le premier verdict vient de Gemini et la relecture d'un autre agent IA, sans relecture humaine ; seules les fiches film sont couvertes. Le 25 décembre 2026, toutes les affirmations de prix et de récompenses des 341 films ont aussi été comparées à Wikipédia par un agent IA (`scripts/eval/award-check.json`), ce qui a donné 17 passages à reprendre. Les 27 corrections (`src/data/text-corrections.json`) sont appliquées à la lecture, sur les fiches comme dans ce que reçoit CinéBot ; la base garde les textes d'origine tant que `supabase/corrections-textes-ia.sql` et `supabase/corrections-prix.sql` n'y sont pas exécutés. Les prix cités sur les pages des cinéastes n'ont pas été vérifiés. Méthode et détail : [docs/evaluation-textes-ia.md](docs/evaluation-textes-ia.md).

## Le moteur de cartes

Chaque carte dépend uniquement de `(utilisateur, film, horodatage)` : on peut donc la régénérer à l'identique sans stocker son image.

```
seed    = hash32("userId-movieId-timestamp")
rng     = mulberry32(seed)                   // PRNG déterministe
rarity  = tirage pondéré (50/25/15/8/2)      // src/lib/card-engine/rarity.ts
print   = tirage photo décidé par la rareté  // src/lib/card-engine/design.ts
design  = composition, papier, encre, cadrage, teintes de retouche, tirés de la graine
```

Les tests (`src/lib/card-engine/card-engine.test.ts`) vérifient le déterminisme, la table de rareté et sa distribution sur 20 000 tirages, et que les textes de la marge gardent un contraste AA (4,5:1) : sur les 341 films, 20 graines chacun, dans les cinq tirages, puis sur toutes les paires de papier et d'encre.

## Architecture

```mermaid
flowchart LR
  U[Navigateur] --> N[Next.js 16<br/>pages + routes API]
  N --> S[(Supabase<br/>Postgres + Auth + RLS)]
  N --> V[Gemini 3.5 Flash-Lite<br/>et embeddings, Vertex AI]
  C[Vercel Cron<br/>2 fois par jour] --> K[/api/keepalive/] --> S
  Seed[scripts/seed-*.ts<br/>enrich-education.ts] --> S
  Seed --> T[TMDB API]
  Seed --> G[Gemini 2.5 Flash]
```

Une base Supabase gratuite se met en pause après une semaine sans activité, ce qui vidait la démo. Vercel Cron appelle `/api/keepalive` (une lecture) deux fois par jour pour l'éviter.

```
src/
├── app/            # Pages (catalog, movie/[id], collection, progress, journeys, chat…),
│                   # routes API et /example
├── components/     # cards/, chat/, movie/, journal/ (données gardées ici), layout/, marquee.tsx (le fronton)…
├── data/           # les 341 films de départ, leurs embeddings, les textes anglais, les corrections
├── lib/
│   ├── ai/             # client Gemini sur Vertex AI (point d'accès compatible OpenAI)
│   ├── card-engine/    # génération déterministe des cartes
│   ├── suggestion/     # algorithme de suggestion et ses poids
│   ├── score/          # score cinéphile
│   ├── streaks/        # séries hebdomadaires et mensuelles
│   ├── achievements/   # 50 badges
│   ├── rag/            # recherche et contexte du CineBot
│   ├── supabase/       # clients et requêtes
│   ├── marquee.ts      # répartition d'un titre sur les rails du fronton
│   ├── journal/        # ce que garde le navigateur, sans compte
│   ├── i18n/           # français et anglais
│   ├── quota.ts        # limites du chat, partagées en base
│   └── rate-limit.ts   # compteur en mémoire
└── proxy.ts        # session Supabase des comptes
supabase/           # schema.sql, migration-education.sql, migration-visitor.sql,
                    # migration-quotas.sql, migration-profils.sql, corrections-*.sql
scripts/            # remplissage de la base (TMDB, Gemini, compte visiteur), eval/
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

1. Dans l'éditeur SQL de Supabase, exécuter `supabase/schema.sql`, puis `supabase/migration-education.sql`, et `supabase/migration-quotas.sql` pour les limites du chat.
2. Remplir la base :

```bash
npx tsx --env-file=.env.local scripts/seed-db.ts           # 341 films, enrichis via TMDB
npx tsx --env-file=.env.local scripts/enrich-education.ts  # contenu éducatif (Gemini)
npx tsx --env-file=.env.local scripts/seed-journeys.ts     # parcours guidés
npx tsx --env-file=.env.local scripts/seed-challenges.ts   # défis
npx tsx --env-file=.env.local scripts/translate-texts.mts  # version anglaise des textes (Gemini)
```

### Variables d'environnement

Toutes les clés restent côté serveur, sauf les deux variables `NEXT_PUBLIC_*` de Supabase.

| Variable | Usage |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Auth et lecture des données |
| `SUPABASE_SERVICE_ROLE_KEY` | Scripts de remplissage, `/api/movies/enrich`, limites du chat |
| `TMDB_ACCESS_TOKEN` | `scripts/seed-db.ts` (affiches, synopsis, casting) |
| `VERTEX_API_KEY`, `VERTEX_PROJECT` | CineBot, anecdotes et traduction : Gemini sur Vertex AI (clé en mode express) |
| `VERTEX_LOCATION`, `GEMINI_MODEL` | Facultatifs : `global` et `gemini-3.5-flash-lite` par défaut |
| `GEMINI_API_KEY` | `scripts/enrich-education.ts`, et repli des anecdotes sans Vertex |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | Replis du CineBot sans Vertex (facultatifs) |
| `SIGNUP_OPEN` | Facultatif : `true` rouvre les inscriptions |
| `CRON_SECRET` | Facultatif : si défini, seul Vercel Cron peut appeler `/api/keepalive` |

## Qualité

```bash
npm run lint    # ESLint (config Next.js)
npm test        # Vitest : moteur de cartes, séries, badges, config Vertex, limite et recherche du chat
npm run build
```

La CI GitHub Actions (`.github/workflows/ci.yml`) lance ces trois commandes à chaque push et pull request.

## Licence

[MIT](LICENSE). Données et affiches de films : [TMDB](https://www.themoviedb.org/) (ce produit utilise l'API TMDB sans être approuvé ni certifié par TMDB).
