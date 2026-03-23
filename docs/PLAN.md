# MovieCard — Plan du Projet

> App web de découverte cinématographique avec cards collectibles uniques

---

## Vision

**MovieCard** transforme ta culture ciné en collection. Tu découvres des chefs-d'œuvre du monde entier, tu les regardes, tu les notes, et tu gagnes une **card unique** à chaque film terminé — comme des cartes Pokémon/Yu-Gi-Oh, mais pour le cinéma. Chaque card est **générée procéduralement** : même pour le même film, deux personnes n'auront jamais la même card.

---

## Fonctionnalités Core

### 1. Suggestion de Film ("Propose-moi un film ce soir")
- Bouton central sur la page d'accueil
- Algorithme intelligent : privilégie les genres/pays/réalisateurs non explorés
- Animation de révélation cinématique (card flip ou reveal progressif)
- Possibilité de "passer" et demander un autre film
- Filtres optionnels : genre, pays, durée, époque

### 2. Fiche Film (Pré-visionnage)
- Poster HD + backdrop cinématique
- Titre (+ titre original), année, pays, durée
- Réalisateur, acteurs principaux
- Synopsis sans spoiler
- **"Pourquoi ce film compte"** — contexte cinématographique (influence, mouvement, innovation)
- Anecdotes de tournage (sans spoiler)
- Bouton **"Je le regarde ce soir"** → marque le film comme "en cours"

### 3. Post-visionnage
- Rating personnel (sur 5 étoiles ou /10)
- Commentaire libre (pour toi, pour t'en souvenir)
- **Contenu enrichi débloqué** (spoilers OK puisque déjà vu) :
  - Analyse approfondie du film
  - Anecdotes spoiler (twists, fins alternatives, scènes coupées)
  - Influences et héritage (quels films il a inspiré)
  - Contexte historique/culturel
- Bouton **"Générer ma Card"**

### 4. Cards Collectibles (Style Pokémon/Yu-Gi-Oh)

> **Principe fondamental : chaque card est UNIQUE, même pour le même film**

#### Contenu de la card :
- Mini poster du film
- Titre + année
- Genre(s)
- Réalisateur
- Acteur(s) principal(aux)
- Ta note personnelle
- Numéro de série unique (#0001, #0002...)
- Indicateur de rareté

#### Système de génération unique (détail Section dédiée plus bas)

### 5. Galerie / Collection
- Grille de toutes tes cards
- Filtres : genre, note, rareté, date, pays
- Tri : chronologique, note, rareté
- Vue détaillée avec animation 3D tilt + holographique
- Export PNG individuel (sauvegarde galerie téléphone)
- Compteur de collection (ex: "47/200 films")

### 6. Streaks & Achievements
- **Streak hebdomadaire** : 1+ film/semaine
- **Streak mensuel** : 4+ films/mois
- Affichage visuel (flamme animée + compteur)
- Badges spéciaux :
  - "Globe-Trotter" : films de 10+ pays
  - "Auteur" : 5+ films du même réalisateur
  - "Éclectique" : films dans 8+ genres
  - "Classique" : 10+ films d'avant 1970
  - "Marathon" : 3 films en un week-end

### 7. Dashboard Progression
- **Par genre** : radar chart
- **Par pays** : carte du monde interactive ou bar chart
- **Par réalisateur** : top list avec nb de films vus
- **Par acteur** : récurrences dans ta collection
- **Par décennie** : timeline
- Stats globales : films vus, temps total, note moyenne

### 8. Chatbot Cinéma (RAG)
- Alimenté par Claude API + base de films en contexte
- Connaît ton historique (films vus, notes, commentaires)
- Cas d'usage :
  - "Parle-moi de ce film"
  - "Recommande-moi un film comme Oldboy"
  - "Quel Kurosawa je devrais voir ensuite ?"
  - "Compare Parasite et Memories of Murder"
  - "Pourquoi ce film est considéré comme un chef-d'œuvre ?"

---

## Système de Cards Uniques — Design Détaillé

### Problème
Même film → cards différentes pour chaque utilisateur et chaque génération. Chaque card doit être **visuellement unique et collectible**.

### Solution : Génération Procédurale par Seed

#### Seed de génération
```
seed = hash(user_id + movie_id + timestamp_de_génération)
```
Ce seed détermine TOUS les paramètres visuels de la card. Même seed = même card (reproductible).

#### Couches de variation (Layer System)

| Couche | Variations | Exemples |
|--------|-----------|----------|
| **Background** | 12+ patterns | Géométrique, noise, dégradé, étoiles, lignes, vagues, circuit, art déco |
| **Bordure** | 8+ styles | Or classique, néon, holographique, bois vintage, métal brossé, cristal |
| **Palette couleur** | ∞ (procédurale) | Générée en HSL depuis le seed, 3-4 couleurs harmonieuses |
| **Effet holographique** | 6+ types | Rainbow diagonal, radial, shimmer vertical, sparkle, prism, aurora |
| **Texture overlay** | 8+ textures | Grain film, papier vieilli, tissu, métal, verre, hologramme |
| **Accent/Badge** | 10+ éléments | Étoile, pellicule, clap, bobine, caméra, oscar, laurier, diamant |
| **Typography** | 5+ styles | Serif classique, sans-serif moderne, handwritten, retro, futuriste |
| **Layout** | 4+ dispositions | Standard, paysage, split, panoramique |

#### Rareté (déterminée par le seed)

| Rareté | Probabilité | Effets visuels |
|--------|-------------|----------------|
| **Common** | 50% | Fond uni, bordure simple, pas de holo |
| **Uncommon** | 25% | Fond pattern, bordure stylisée, léger shimmer |
| **Rare** | 15% | Fond animé, bordure dorée, effet holographique |
| **Epic** | 8% | Multi-patterns, bordure cristal, holo rainbow, sparkles |
| **Legendary** | 2% | Full holographique, animation complexe, particules, bordure animée |

#### Algorithme de génération

```
1. Calculer le seed unique : hash(userId + movieId + generatedAt)
2. Initialiser le PRNG (Mulberry32) avec ce seed
3. Tirer la rareté (weighted random)
4. Pour chaque couche visuelle :
   a. Sélectionner une variante (random parmi les options de cette rareté)
   b. Générer les paramètres (couleurs HSL, angles, positions)
5. Composer la card en HTML/CSS
6. Exporter en PNG via html-to-image
7. Sauvegarder le seed + metadata en DB (permet de re-générer à l'identique)
```

#### Effets CSS Holographiques (inspiré pokemon-cards-css)

```
Technique :
- Couche 1 : background-image avec gradient multi-stop
- Couche 2 : overlay en mix-blend-mode (color-dodge ou overlay)
- Couche 3 : shimmer animé (gradient linéaire qui translate en boucle)
- Couche 4 : parallax au hover (transform: perspective + rotateX/Y)
- Couche 5 : sparkle particles (pseudo-elements animés)
```

#### Garantie d'unicité
- Le seed `hash(userId + movieId + timestamp)` garantit qu'aucune card n'est identique
- Même si 2 users regardent le même film au même moment, les userId différents produisent des seeds différents
- Stockage du seed en DB → la card peut être re-rendue à tout moment

---

## Stack Technique

| Couche | Technologie | Justification |
|--------|-------------|---------------|
| **Frontend** | Next.js 15 (App Router) + TypeScript | SSR, API routes, routing moderne |
| **Styling** | Tailwind CSS v4 + Framer Motion | Cards animées, responsive, DX rapide |
| **Base de données** | Supabase (PostgreSQL + Auth + Storage) | Auth intégrée, real-time, storage pour cards PNG |
| **API Films** | TMDB API | Posters HD, metadata complètes, gratuit |
| **Card Generation** | html-to-image + CSS effects | Léger, bon support CSS moderne |
| **PRNG** | Mulberry32 (seeded) | Déterministe, rapide, léger |
| **Chatbot** | Claude API + Supabase pgvector | RAG avec embeddings, conversation contextuelle |
| **Charts** | Recharts ou Chart.js | Radar, bar, timeline pour le dashboard |
| **Hosting** | Vercel | Deploy Next.js natif, edge functions |

---

## Schéma Base de Données

```sql
-- Films curatés (chefs-d'œuvre du cinéma mondial)
CREATE TABLE movies (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tmdb_id         INTEGER UNIQUE,
  title           TEXT NOT NULL,
  original_title  TEXT,
  year            INTEGER NOT NULL,
  director        TEXT NOT NULL,
  country         TEXT[] NOT NULL,           -- ex: ['South Korea', 'USA']
  genre           TEXT[] NOT NULL,           -- ex: ['Drama', 'Thriller']
  synopsis        TEXT,
  poster_url      TEXT,
  backdrop_url    TEXT,
  runtime         INTEGER,                  -- minutes
  main_cast       TEXT[],                   -- acteurs principaux
  language        TEXT,
  imdb_rating     NUMERIC(3,1),
  cultural_note   TEXT,                     -- "Pourquoi ce film compte"
  anecdotes_pre   JSONB DEFAULT '[]',       -- anecdotes sans spoiler
  anecdotes_post  JSONB DEFAULT '[]',       -- anecdotes avec spoiler
  analysis        TEXT,                     -- analyse post-visionnage
  influences      TEXT[],                   -- films influencés
  movement        TEXT,                     -- ex: 'Nouvelle Vague', 'Néoréalisme'
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- Profils utilisateurs
CREATE TABLE user_profiles (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name  TEXT,
  avatar_url    TEXT,
  created_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id)
);

-- Films de l'utilisateur (watchlist, vus, ratings)
CREATE TABLE user_movies (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  movie_id      UUID REFERENCES movies(id) ON DELETE CASCADE,
  status        TEXT CHECK (status IN ('suggested', 'watching', 'watched')) DEFAULT 'suggested',
  rating        INTEGER CHECK (rating BETWEEN 1 AND 10),
  comment       TEXT,
  suggested_at  TIMESTAMPTZ DEFAULT now(),
  watched_at    TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, movie_id)
);

-- Cards collectibles générées
CREATE TABLE cards (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  movie_id      UUID REFERENCES movies(id) ON DELETE CASCADE,
  seed          BIGINT NOT NULL,            -- seed de génération (reproductible)
  serial_number INTEGER NOT NULL,           -- numéro de série global
  rarity        TEXT CHECK (rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary')),
  traits        JSONB NOT NULL,             -- toutes les variantes visuelles choisies
  image_url     TEXT,                       -- URL du PNG exporté (Supabase Storage)
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Streaks utilisateur
CREATE TABLE streaks (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  current_weekly   INTEGER DEFAULT 0,
  best_weekly      INTEGER DEFAULT 0,
  current_monthly  INTEGER DEFAULT 0,
  best_monthly     INTEGER DEFAULT 0,
  last_watched_at  TIMESTAMPTZ,
  updated_at       TIMESTAMPTZ DEFAULT now()
);

-- Badges / Achievements
CREATE TABLE achievements (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_key     TEXT NOT NULL,              -- ex: 'globe_trotter', 'auteur_kurosawa'
  badge_name    TEXT NOT NULL,
  description   TEXT,
  unlocked_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, badge_key)
);

-- Embeddings pour le RAG chatbot
CREATE TABLE movie_embeddings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  movie_id      UUID REFERENCES movies(id) ON DELETE CASCADE,
  content       TEXT NOT NULL,              -- texte source de l'embedding
  embedding     vector(1536),               -- pgvector
  created_at    TIMESTAMPTZ DEFAULT now()
);
```

---

## Structure des Fichiers

```
src/
├── app/
│   ├── page.tsx                        # Accueil — bouton "Propose-moi un film"
│   ├── layout.tsx                      # Layout global (navbar, theme)
│   ├── movie/
│   │   ├── [id]/
│   │   │   ├── page.tsx                # Fiche film (pré-visionnage)
│   │   │   └── review/page.tsx         # Post-visionnage (rate + card)
│   ├── collection/
│   │   └── page.tsx                    # Galerie de cards
│   ├── progress/
│   │   └── page.tsx                    # Dashboard stats + streaks
│   ├── chat/
│   │   └── page.tsx                    # Chatbot cinéma
│   └── api/
│       ├── suggest/route.ts            # Algorithme de suggestion
│       ├── movies/[id]/route.ts        # Détails film
│       ├── review/route.ts             # Soumettre rating + commentaire
│       ├── cards/
│       │   ├── generate/route.ts       # Générer une card
│       │   └── [id]/route.ts           # Récupérer une card
│       ├── streaks/route.ts            # Calcul streaks
│       ├── achievements/route.ts       # Check & débloquer badges
│       └── chat/route.ts              # Endpoint chatbot RAG
├── components/
│   ├── ui/                             # Boutons, modals, inputs, rating stars
│   ├── movie/
│   │   ├── movie-reveal.tsx            # Animation de révélation
│   │   ├── movie-details.tsx           # Fiche film complète
│   │   ├── movie-review-form.tsx       # Formulaire post-visionnage
│   │   └── movie-suggestion-button.tsx # Bouton principal
│   ├── cards/
│   │   ├── card-renderer.tsx           # Composant de rendu de card
│   │   ├── card-templates/             # Templates par rareté
│   │   │   ├── common.tsx
│   │   │   ├── uncommon.tsx
│   │   │   ├── rare.tsx
│   │   │   ├── epic.tsx
│   │   │   └── legendary.tsx
│   │   ├── card-effects.tsx            # Effets holo, shimmer, sparkle
│   │   ├── card-gallery.tsx            # Grille de collection
│   │   └── card-export.tsx             # Export PNG
│   ├── chat/
│   │   ├── chat-window.tsx
│   │   └── chat-message.tsx
│   ├── progress/
│   │   ├── genre-radar.tsx             # Radar chart genres
│   │   ├── country-chart.tsx           # Films par pays
│   │   ├── streak-display.tsx          # Flamme + compteur
│   │   └── stats-grid.tsx              # Stats globales
│   └── layout/
│       ├── navbar.tsx
│       └── footer.tsx
├── lib/
│   ├── supabase/
│   │   ├── client.ts                   # Client Supabase (browser + server)
│   │   ├── queries/                    # Fonctions de requête par domaine
│   │   └── types.ts                    # Types générés depuis le schéma
│   ├── tmdb/
│   │   ├── client.ts                   # Client TMDB API
│   │   └── types.ts
│   ├── card-engine/
│   │   ├── generator.ts               # Logique de génération procédurale
│   │   ├── prng.ts                     # Mulberry32 PRNG
│   │   ├── traits.ts                   # Définition des traits par couche
│   │   ├── rarity.ts                   # Système de rareté
│   │   └── renderer.ts                # HTML → PNG
│   ├── suggestion/
│   │   └── engine.ts                   # Algorithme de suggestion
│   ├── streaks/
│   │   └── calculator.ts              # Logique de calcul des streaks
│   └── rag/
│       ├── embeddings.ts              # Génération d'embeddings
│       └── chat.ts                    # Logique du chatbot
├── data/
│   └── seed-movies.ts                 # 200+ films curatés pour le seed initial
└── types/
    └── index.ts                       # Types partagés
```

---

## Nice-to-Have (Futures évolutions)

### UX / Fun
- **Mode Cinéma** : thème sombre immersif quand tu regardes ta fiche film
- **"Film Roulette"** : roue qui tourne visuellement avant de révéler le film
- **Partage social** : partager ta card sur Instagram/Twitter avec un template optimisé
- **Mode Duo** : suggestion de film pour 2 personnes (croise les goûts)
- **Blind Mode** : ne montre que le genre et la durée, pas le titre (pour les aventuriers)

### Collection
- **Albums thématiques** : regrouper tes cards par thème (ex: "Cinéma Japonais", "Thriller 90s")
- **Card Trading** : échanger des cards entre utilisateurs (simule le trading de cartes)
- **Classeur virtuel** : ranger tes cards dans un classeur 3D (comme un classeur Pokémon)
- **Cards animées** : les cartes Legendary ont une micro-animation (particules, glow pulsé)
- **Card of the Week** : chaque semaine, un film spécial avec une card exclusive limitée

### Gamification
- **Quizz ciné** : après avoir vu le film, un petit quizz sur les anecdotes
- **Défis mensuels** : "Regarde 3 films asiatiques ce mois-ci" → card bonus spéciale
- **Leaderboard** : classement entre amis (films vus, streaks, collection)
- **XP System** : gagner de l'XP par film vu, bonus si film rare/ancien/sous-titré
- **Niveaux** : Débutant → Cinéphile → Critique → Maître → Légende

### Contenu
- **Listes curatées** : "Les 10 films qui ont changé le cinéma", "Initiation au cinéma coréen"
- **Parcours guidés** : séquence de films ordonnée (ex: chronologie d'un réalisateur)
- **"Le saviez-vous ?"** : notification quotidienne avec un fait ciné
- **Podcasts/Articles liés** : liens vers des analyses externes
- **Watchlist partagée** : créer une liste et l'envoyer à un ami

### Technique
- **PWA** : installer l'app sur mobile comme une app native
- **Mode hors-ligne** : consulter sa collection sans internet
- **API publique** : permettre à d'autres apps d'accéder à tes stats
- **Multi-langue** : interface FR/EN/ES
- **Dark/Light mode** : thème adaptatif
- **Notifications push** : rappel streak, nouveau film ajouté

---

## Estimation de Complexité

| Phase | Complexité | Effort estimé |
|-------|-----------|---------------|
| Phase 1 : Setup + DB + Seed | Moyenne | Fondation |
| Phase 2 : Suggestion + Fiche | Moyenne | Core feature |
| Phase 3 : Cards collectibles | Haute | Feature signature |
| Phase 4 : Streaks + Progression | Moyenne | Rétention |
| Phase 5 : Chatbot RAG | Haute | Enrichissement |
| Nice-to-Have | Variable | Itératif |
