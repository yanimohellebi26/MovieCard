# MovieCard — Plan d'Implémentation Complet

> Ce document détaille **chaque phase, chaque fichier, chaque composant, chaque route API** du projet MovieCard.
> Architecture extensible, bien organisée, avec une section Nice-to-Have à la fin.

---

## Table des matières

- [Context](#context)
- [Architecture du Repository](#architecture-du-repository)
- [Phase 0 — Pré-requis & Architecture Transversale](#phase-0--pré-requis--architecture-transversale)
- [Phase 1 — Fondations (Compléter)](#phase-1--fondations-compléter)
- [Phase 2 — Core : Suggestion + Fiche Film](#phase-2--core--suggestion--fiche-film)
- [Phase 3 — Cards Collectibles](#phase-3--cards-collectibles)
- [Phase 4 — Streaks + Progression](#phase-4--streaks--progression)
- [Phase 5 — Chatbot Cinéma (RAG)](#phase-5--chatbot-cinéma-rag)
- [Phase 6 — Polish & Nice-to-Have](#phase-6--polish--nice-to-have)
- [Dépendances entre Phases](#dépendances-entre-phases)
- [Fichiers existants à modifier](#fichiers-existants-à-modifier)
- [Vérification & Tests End-to-End](#vérification--tests-end-to-end)

---

## Context

**MovieCard** est une app web de découverte cinématographique avec cards collectibles uniques (style Pokémon/Yu-Gi-Oh). Le projet est actuellement entre la fin de la Phase 4 et la Phase 5: l'auth, la suggestion, les fiches films, les cards, les streaks, les achievements et l'interface de chat sont en place. Le principal reste concerne la recherche semantique vectorielle (embeddings/pgvector), des composants de progression avances (timeline/top realisateurs/top acteurs) et les items de polish final.

**Stack :** Next.js 16.1.6 · React 19 · TypeScript 5 · Tailwind CSS v4 · Framer Motion · Supabase (PostgreSQL + Auth + Storage + pgvector) · TMDB API · html-to-image · Recharts · Claude API

---

## Architecture du Repository

```
src/
├── app/
│   ├── globals.css                          # Styles globaux + thème (EXISTE)
│   ├── layout.tsx                           # Root layout (EXISTE, à modifier)
│   ├── page.tsx                             # Homepage (EXISTE, à refaire)
│   ├── (auth)/
│   │   ├── login/page.tsx                   # Page connexion
│   │   ├── register/page.tsx                # Page inscription
│   │   └── callback/route.ts                # OAuth callback
│   ├── movie/
│   │   └── [id]/
│   │       ├── page.tsx                     # Fiche film pré-visionnage
│   │       └── review/
│   │           └── page.tsx                 # Post-visionnage (rate + card)
│   ├── collection/
│   │   └── page.tsx                         # Galerie de cards
│   ├── progress/
│   │   └── page.tsx                         # Dashboard stats + streaks
│   ├── chat/
│   │   └── page.tsx                         # Chatbot cinéma
│   ├── profile/
│   │   └── page.tsx                         # Profil utilisateur + badges
│   └── api/
│       ├── suggest/route.ts                 # POST — algorithme suggestion
│       ├── movies/[id]/route.ts             # GET — détails film
│       ├── review/route.ts                  # POST — soumettre rating
│       ├── cards/
│       │   ├── generate/route.ts            # POST — générer une card
│       │   └── [id]/route.ts                # GET — récupérer une card
│       ├── user-movies/route.ts             # POST/GET — gérer watchlist
│       ├── streaks/route.ts                 # GET — calcul streaks
│       ├── achievements/route.ts            # GET/POST — check & débloquer
│       └── chat/route.ts                    # POST — endpoint chatbot RAG
│
├── components/
│   ├── ui/                                  # Composants UI génériques
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── modal.tsx
│   │   ├── toast.tsx
│   │   ├── skeleton.tsx
│   │   ├── rating-stars.tsx
│   │   ├── badge.tsx
│   │   ├── accordion.tsx
│   │   ├── dropdown.tsx
│   │   └── tooltip.tsx
│   ├── layout/
│   │   ├── navbar.tsx                       # Navigation principale
│   │   ├── footer.tsx                       # Footer
│   │   ├── auth-guard.tsx                   # Protection de routes
│   │   └── providers.tsx                    # Context providers wrapper
│   ├── movie/
│   │   ├── suggestion-button.tsx            # Bouton "Propose-moi un film"
│   │   ├── movie-reveal.tsx                 # Animation de révélation
│   │   ├── movie-card-preview.tsx           # Mini card preview (list)
│   │   ├── movie-details.tsx                # Fiche complète
│   │   ├── movie-review-form.tsx            # Formulaire post-visionnage
│   │   ├── movie-filters.tsx                # Filtres (genre, pays, durée)
│   │   └── movie-unlocked-content.tsx       # Contenu débloqué post-view
│   ├── cards/
│   │   ├── card-renderer.tsx                # Composant de rendu principal
│   │   ├── card-effects.tsx                 # Effets holo/shimmer/sparkle
│   │   ├── card-gallery.tsx                 # Grille de collection
│   │   ├── card-detail-modal.tsx            # Vue détaillée + 3D tilt
│   │   ├── card-export.tsx                  # Export PNG
│   │   ├── card-rarity-badge.tsx            # Badge de rareté
│   │   └── templates/
│   │       ├── common.tsx
│   │       ├── uncommon.tsx
│   │       ├── rare.tsx
│   │       ├── epic.tsx
│   │       └── legendary.tsx
│   ├── progress/
│   │   ├── genre-radar.tsx                  # Radar chart genres
│   │   ├── country-chart.tsx                # Bar chart pays
│   │   ├── timeline-chart.tsx               # Timeline films/mois
│   │   ├── streak-display.tsx               # Flamme animée + compteur
│   │   ├── stats-grid.tsx                   # Stats globales
│   │   ├── top-directors.tsx                # Top réalisateurs
│   │   └── badge-gallery.tsx                # Galerie de badges
│   └── chat/
│       ├── chat-window.tsx                  # Fenêtre de chat
│       ├── chat-message.tsx                 # Bulle de message
│       ├── chat-input.tsx                   # Input + suggestions
│       └── chat-suggestions.tsx             # Questions suggérées
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts                        # Client browser (EXISTE)
│   │   ├── server.ts                        # Client server (EXISTE)
│   │   ├── middleware.ts                     # Auth middleware helpers
│   │   └── queries/
│   │       ├── movies.ts                    # CRUD movies
│   │       ├── user-movies.ts               # CRUD user_movies
│   │       ├── cards.ts                     # CRUD cards
│   │       ├── streaks.ts                   # CRUD streaks
│   │       ├── achievements.ts              # CRUD achievements
│   │       └── profiles.ts                  # CRUD user_profiles
│   ├── tmdb/
│   │   ├── client.ts                        # Client TMDB (EXISTE)
│   │   └── types.ts                         # Types TMDB (EXISTE)
│   ├── card-engine/
│   │   ├── prng.ts                          # Mulberry32 PRNG
│   │   ├── traits.ts                        # Définition des traits
│   │   ├── rarity.ts                        # Système de rareté
│   │   ├── generator.ts                     # generateCard()
│   │   ├── palettes.ts                      # Génération couleurs HSL
│   │   └── constants.ts                     # Constantes du moteur
│   ├── suggestion/
│   │   ├── engine.ts                        # Algorithme de suggestion
│   │   └── weights.ts                       # Pondérations
│   ├── streaks/
│   │   └── calculator.ts                    # Calcul des streaks
│   ├── achievements/
│   │   ├── definitions.ts                   # Définition des badges
│   │   └── checker.ts                       # Vérification auto
│   ├── rag/
│   │   ├── embeddings.ts                    # Génération embeddings
│   │   └── chat.ts                          # Logique chatbot
│   ├── utils/
│   │   ├── cn.ts                            # className merger
│   │   └── format.ts                        # Formatage (durée, date, etc.)
│   └── hooks/
│       ├── use-auth.ts                      # Hook auth state
│       ├── use-toast.ts                     # Hook toast notifications
│       └── use-suggestion.ts                # Hook suggestion flow
│
├── data/
│   └── seed-movies.ts                       # 200+ films (EXISTE)
│
├── types/
│   └── index.ts                             # Types partagés (EXISTE, à enrichir)
│
├── scripts/
│   ├── seed-db.ts                           # Seed TMDB (EXISTE)
│   └── generate-content.ts                  # Génération cultural_note/anecdotes
│
└── supabase/
    ├── schema.sql                           # Schéma DB (EXISTE)
    └── migrations/                          # Migrations futures
```

---

## Phase 0 — Pré-requis & Architecture Transversale

> **Objectif :** poser les fondations techniques avant le dev feature

### 0.1 — Setup du Design System UI

**Fichiers à créer :**
- `src/lib/utils/cn.ts` — utilitaire `cn()` (clsx + tailwind-merge)
- `src/components/ui/button.tsx` — composant Button (variants: primary, secondary, ghost, danger ; sizes: sm, md, lg)
- `src/components/ui/input.tsx` — composant Input (label, error, placeholder)
- `src/components/ui/modal.tsx` — composant Modal (overlay, close, title, children)
- `src/components/ui/skeleton.tsx` — composant Skeleton (pulse animation)
- `src/components/ui/toast.tsx` — composant Toast + ToastProvider (success, error, info)
- `src/lib/hooks/use-toast.ts` — hook pour déclencher les toasts

**Décisions techniques :**
- Pas de shadcn/ui : composants maison légers, contrôle total du style cinématique
- Tailwind v4 natif + CSS custom properties pour le thème
- Toutes les couleurs via CSS variables (extensible dark/light plus tard)

**Props des composants :**
```typescript
// Button
{ variant: 'primary'|'secondary'|'ghost'|'danger', size: 'sm'|'md'|'lg', loading?: boolean, children, ...HTMLButtonProps }

// Modal
{ open: boolean, onClose: () => void, title?: string, children }

// Toast
{ message: string, type: 'success'|'error'|'info', duration?: number }

// Skeleton
{ className?: string, count?: number }
```

### 0.2 — Layout Global (Navbar + Footer)

**Fichiers à créer :**
- `src/components/layout/navbar.tsx` — nav responsive (logo, liens, avatar user, streak)
- `src/components/layout/footer.tsx` — footer minimal
- `src/components/layout/providers.tsx` — wrapper pour tous les context providers

**Modifier :**
- `src/app/layout.tsx` — intégrer Navbar, Footer, Providers

**Navigation de la Navbar :**
- Logo "MovieCard" (lien /)
- Accueil (/)
- Collection (/collection) — si authentifié
- Progression (/progress) — si authentifié
- Chat (/chat) — si authentifié
- Profil/Login (icône avatar)

### 0.3 — Proxy Auth Middleware

**Fichiers à créer :**
- `src/proxy.ts` — Next.js 16 proxy (remplace middleware.ts) pour protéger les routes authentifiées
- `src/lib/supabase/middleware.ts` — helper pour rafraîchir la session Supabase

**Routes protégées :** `/collection`, `/progress`, `/chat`, `/profile`, `/movie/[id]/review`
**Routes publiques :** `/`, `/movie/[id]`, `/login`, `/register`

---

## Phase 1 — Fondations (Compléter)

> **Objectif :** DB connectée, auth fonctionnelle, données prêtes

### Étape 1.2 — Finir Setup Supabase

#### 1.2.1 — Créer le projet Supabase (MANUEL)
- [ ] Créer le projet sur supabase.com
- [ ] Exécuter `supabase/schema.sql` dans le SQL Editor
- [ ] Vérifier que toutes les tables sont créées avec RLS
- [ ] Mettre à jour `.env.local` avec les vraies credentials

#### 1.2.2 — Setup Auth Supabase

**Fichiers à créer :**
- `src/app/(auth)/login/page.tsx` — formulaire login (email + password)
- `src/app/(auth)/register/page.tsx` — formulaire inscription
- `src/app/(auth)/callback/route.ts` — callback OAuth
- `src/lib/hooks/use-auth.ts` — hook custom pour l'état auth
- `src/components/layout/auth-guard.tsx` — composant de protection de route

**Formulaire Login :**
- Email + Password inputs
- Bouton "Se connecter"
- Lien "Pas de compte ? Inscris-toi"
- Option OAuth Google (bouton "Continuer avec Google")
- Gestion erreurs (email invalide, mot de passe incorrect)

**Formulaire Register :**
- Email + Password + Confirm password
- Display name
- Bouton "Créer mon compte"
- Validation client-side (email format, password min 8 chars, passwords match)

**Auth Flow :**
1. User s'inscrit → Supabase crée `auth.user`
2. Trigger DB crée automatiquement le `user_profile`
3. Trigger DB crée automatiquement le `streak` (current_weekly=0, etc.)
4. Redirect vers `/`

**SQL à ajouter dans schema.sql :**
```sql
-- Trigger pour créer le profil automatiquement
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (user_id, display_name)
  VALUES (new.id, new.raw_user_meta_data->>'display_name');
  INSERT INTO public.streaks (user_id) VALUES (new.id);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

#### 1.2.3 — Couche Queries Supabase

**Fichiers à créer :**

**`src/lib/supabase/queries/movies.ts`**
- `getMovies(filters?)` — liste paginée avec filtres
- `getMovieById(id)` — film par ID
- `getMoviesByIds(ids[])` — batch
- `getRandomUnwatchedMovie(userId, filters?)` — pour suggestion
- `searchMovies(query)` — recherche texte

**`src/lib/supabase/queries/user-movies.ts`**
- `getUserMovie(userId, movieId)` — statut d'un film pour un user
- `getUserMovies(userId, status?)` — liste des films d'un user
- `createUserMovie(userId, movieId, status)` — ajouter un film
- `updateUserMovie(userId, movieId, data)` — update status/rating/comment
- `countUserMoviesByGenre(userId)` — stats par genre
- `countUserMoviesByCountry(userId)` — stats par pays

**`src/lib/supabase/queries/cards.ts`**
- `getCardsByUser(userId, filters?)` — collection d'un user
- `getCardById(id)` — card par ID
- `createCard(data)` — sauvegarder une card
- `getNextSerialNumber()` — prochain numéro de série
- `countCardsByRarity(userId)` — stats rareté

**`src/lib/supabase/queries/streaks.ts`**
- `getStreak(userId)` — streak actuel
- `updateStreak(userId, data)` — mettre à jour
- `recalculateStreak(userId)` — recalcul complet

**`src/lib/supabase/queries/achievements.ts`**
- `getAchievements(userId)` — badges d'un user
- `unlockAchievement(userId, badgeKey, badgeName, description)` — débloquer
- `hasAchievement(userId, badgeKey)` — vérifier

**`src/lib/supabase/queries/profiles.ts`**
- `getProfile(userId)` — profil
- `updateProfile(userId, data)` — modifier

### Étape 1.3 — Compléter le Seed

#### 1.3.1 — Exécuter le seed TMDB
- [ ] S'assurer que `TMDB_ACCESS_TOKEN` est valide
- [ ] Lancer `npx tsx scripts/seed-db.ts`
- [ ] Vérifier les 200+ films en DB

#### 1.3.2 — Générer le contenu enrichi

**Fichier à créer :**
- `scripts/generate-content.ts` — script qui utilise Claude API pour générer :
  - `cultural_note` — "Pourquoi ce film compte" (2-3 paragraphes)
  - `anecdotes_pre` — JSON array d'anecdotes sans spoiler (3-5 par film)
  - `anecdotes_post` — JSON array d'anecdotes avec spoiler (3-5 par film)
  - `analysis` — Analyse post-visionnage (2-3 paragraphes)

**Approche :**
- Batch de 10 films à la fois
- Prompt structuré avec le titre, réalisateur, année, pays, genre
- Sauvegarde directe en DB via Supabase service role
- Retry logic pour les erreurs API
- Coût estimé : ~$5-10 pour 200 films

**Alternative si pas de Claude API :** écrire les contenus à la main pour 20-30 films prioritaires, laisser les autres vides avec un fallback UI "Contenu à venir"

### Livrable Phase 1

- [ ] Auth fonctionnelle (login/register/logout)
- [ ] 200+ films en DB avec données TMDB
- [ ] Contenu enrichi pour au moins 30 films
- [ ] Couche queries type-safe
- [ ] Layout global avec navbar/footer

### Tests Phase 1

- Inscription → profil créé automatiquement
- Login → session persistée
- Logout → redirect vers `/`
- Routes protégées → redirect vers `/login` si pas auth
- Queries movies → retourne les films corrects

---

## Phase 2 — Core : Suggestion + Fiche Film

> **Objectif :** tu peux demander un film, voir sa fiche, et le marquer comme vu

### Étape 2.1 — Refonte Page d'Accueil

**Modifier :** `src/app/page.tsx` — refonte complète

**Design :**
```
┌──────────────────────────────────────┐
│           [NAVBAR]                    │
├──────────────────────────────────────┤
│                                       │
│        ★  MovieCard  ★               │
│    "Collectionne le cinéma"           │
│                                       │
│   ┌─────────────────────────────┐    │
│   │  Propose-moi un film        │    │
│   │     ce soir                 │    │
│   └─────────────────────────────┘    │
│                                       │
│   [Filtres optionnels]               │
│   Genre: [dropdown]  Pays: [dropdown] │
│   Durée max: [slider]                │
│                                       │
│   ── Stats rapides si authentifié ── │
│   47 films vus | 3 semaines streak   │
│                                       │
├──────────────────────────────────────┤
│           [FOOTER]                    │
└──────────────────────────────────────┘
```

**Fichiers à créer :**
- `src/components/movie/suggestion-button.tsx` — bouton animé avec loading state
- `src/components/movie/movie-filters.tsx` — filtres genre/pays/durée
- `src/lib/hooks/use-suggestion.ts` — hook gérant le flow suggestion

**Props SuggestionButton :**
```typescript
{
  filters?: { genre?: string, country?: string, maxRuntime?: number, decade?: string }
  onMovieRevealed: (movie: Movie) => void
}
```

**Hook useSuggestion :**
```typescript
{
  suggest: (filters?) => Promise<void>
  movie: Movie | null
  isLoading: boolean
  error: string | null
  skip: () => Promise<void>    // passer, demander un autre
  accept: () => Promise<void>  // "Je le regarde ce soir"
}
```

### Étape 2.2 — Algorithme de Suggestion

**Fichiers à créer :**
- `src/app/api/suggest/route.ts` — POST endpoint
- `src/lib/suggestion/engine.ts` — logique métier
- `src/lib/suggestion/weights.ts` — constantes de pondération

**API Route `POST /api/suggest` :**
```typescript
// Input
{ filters?: { genre?: string, country?: string, maxRuntime?: number, decade?: string } }

// Output
{ movie: Movie } | { error: string }
```

**Algorithme :**
1. Récupérer tous les films non vus par l'user (`user_movies` WHERE status != 'watched')
2. Appliquer les filtres explicites (genre, pays, durée, décennie)
3. Calculer un score pour chaque film candidat :
   - `+3` par genre non exploré (l'user n'a jamais vu ce genre)
   - `+3` par pays non représenté dans sa collection
   - `+2` par réalisateur non encore découvert
   - `+1` par décennie sous-représentée
   - `-2` si même genre que les 3 derniers films vus
   - `-1` si même pays que les 2 derniers films vus
   - `+1` bonus aléatoire (0 à 2) pour de la variété
4. Sélection pondérée : probabilité proportionnelle au score
5. Exclure les films "passés" dans la session (via un paramètre `excludeIds[]`)
6. Si aucun candidat : retourner un film aléatoire parmi tous

**Point d'extension :** les poids sont dans `weights.ts`, facile à ajuster ou enrichir (ex: ajouter un poids "note IMDB", "mouvement cinématographique", etc.)

### Étape 2.3 — Animation de Révélation

**Fichier à créer :** `src/components/movie/movie-reveal.tsx`

**Séquence d'animation (Framer Motion) :**
1. **Phase 1 (0-0.5s)** : écran se voile, particules cinématiques
2. **Phase 2 (0.5-1.5s)** : poster apparaît flou, zoom lent
3. **Phase 3 (1.5-2.5s)** : flou se dissipe, titre slide depuis le bas
4. **Phase 4 (2.5-3s)** : détails (année, pays, genre) fade-in séquentiel
5. **Phase 5 (3s+)** : boutons "Je le regarde" et "Passer" apparaissent

**Props :**
```typescript
{
  movie: Movie
  onAccept: () => void
  onSkip: () => void
  onViewDetails: () => void
}
```

**Variants AnimatePresence :** `idle` → `loading` → `revealing` → `revealed`

### Étape 2.4 — Page Fiche Film (Pré-visionnage)

**Fichiers à créer :**
- `src/app/movie/[id]/page.tsx`
- `src/components/movie/movie-details.tsx`
- `src/components/ui/accordion.tsx` — pour les anecdotes

**Layout de la page :**
```
┌──────────────────────────────────────┐
│  [Backdrop HD en arrière-plan]       │
│  [Gradient overlay sombre]           │
│                                       │
│  ┌────────┐                          │
│  │ POSTER │  Titre Original          │
│  │  HD    │  Titre FR | Année        │
│  │        │  Pays | Durée | Genre    │
│  │        │  Réalisateur             │
│  │        │  Acteurs principaux      │
│  │        │  ★ 8.5/10 IMDB          │
│  └────────┘                          │
│                                       │
│  Synopsis                            │
│  ─────────────────────────────       │
│  [Texte synopsis sans spoiler]       │
│                                       │
│  Pourquoi ce film compte             │
│  ─────────────────────────────       │
│  [cultural_note]                     │
│                                       │
│  Anecdotes                           │
│  ─────────────────────────────       │
│  ▸ Anecdote 1 (accordéon)           │
│  ▸ Anecdote 2                        │
│  ▸ Anecdote 3                        │
│                                       │
│  ┌─────────────────────────────┐    │
│  │  Je le regarde ce soir      │    │
│  └─────────────────────────────┘    │
│                                       │
│  [Si déjà vu : lien vers review]     │
└──────────────────────────────────────┘
```

**Data fetching :**
- Server Component — fetch côté serveur via `getMovieById(id)`
- Si user authentifié, fetch aussi `getUserMovie(userId, movieId)` pour le statut

**Bouton "Je le regarde ce soir" :**
- Appelle `POST /api/user-movies` avec `{ movieId, status: 'watching' }`
- Animation de confirmation (toast)
- Redirect optionnel ou update de l'UI

**API Route `POST /api/user-movies` :**
```typescript
// Input
{ movieId: string, status: 'suggested'|'watching'|'watched' }
// Output
{ userMovie: UserMovie }
```

### Étape 2.5 — Page Post-visionnage

**Fichiers à créer :**
- `src/app/movie/[id]/review/page.tsx` — page protégée (auth required)
- `src/components/movie/movie-review-form.tsx`
- `src/components/ui/rating-stars.tsx`
- `src/components/movie/movie-unlocked-content.tsx`
- `src/app/api/review/route.ts`

**Rating Stars component :**
```typescript
{
  value: number
  onChange: (value: number) => void
  max?: number    // default 10
  size?: 'sm'|'md'|'lg'
}
```

**Formulaire Review :**
- Rating (1-10 étoiles cliquables + hover preview)
- Commentaire (textarea, 500 chars max)
- Bouton "Sauvegarder ma review"

**API Route `POST /api/review` :**
```typescript
// Input
{ movieId: string, rating: number, comment?: string }

// Actions exécutées :
// 1. Update user_movies → status='watched', rating, comment, watched_at=now()
// 2. Recalculer le streak via streaks/calculator
// 3. Checker les achievements via achievements/checker
// 4. Retourner { userMovie, newAchievements[], streakUpdated: boolean }
```

**Contenu débloqué (post-visionnage) :**
- `src/components/movie/movie-unlocked-content.tsx`
- Affiche : `anecdotes_post`, `analysis`, `influences`
- Animation de "débloquage" (lock icon → unlock, contenu fade-in)
- Bouton "Générer ma Card" (lien vers Phase 3)

### Livrable Phase 2

- [ ] Homepage avec bouton suggestion + filtres
- [ ] Algorithme de suggestion intelligent
- [ ] Animation de révélation cinématique
- [ ] Fiche film complète (pré-visionnage)
- [ ] Page review (post-visionnage) avec rating + contenu débloqué
- [ ] Flow complet : suggestion → fiche → "je le regarde" → review

### Tests Phase 2

- Suggestion retourne un film non vu
- Suggestion respecte les filtres
- Suggestion pondère correctement (genre/pays/réalisateur)
- Skip exclut le film de la session
- Fiche film affiche toutes les infos
- Review sauvegarde correctement en DB
- Streak mis à jour après review

---

## Phase 3 — Cards Collectibles

> **Objectif :** chaque film terminé = une card unique téléchargeable

### Étape 3.1 — Moteur de Génération Procédurale

**Fichiers à créer :**

#### `src/lib/card-engine/prng.ts`
```typescript
// Mulberry32 — PRNG déterministe
export function mulberry32(seed: number): () => number
// Retourne une fonction qui génère des nombres pseudo-aléatoires [0,1)
```

#### `src/lib/card-engine/constants.ts`
```typescript
export const RARITY_WEIGHTS = {
  common: 50,      // 50%
  uncommon: 25,    // 25%
  rare: 15,        // 15%
  epic: 8,         // 8%
  legendary: 2     // 2%
}
```

#### `src/lib/card-engine/traits.ts`
```typescript
export interface CardTraitDefinitions {
  backgrounds: TraitOption[]    // 12+ options
  borders: TraitOption[]        // 8+ options
  holoEffects: TraitOption[]    // 6+ options
  textures: TraitOption[]       // 8+ options
  accents: TraitOption[]        // 10+ options
  typographies: TraitOption[]   // 5+ options
}

interface TraitOption {
  id: string
  name: string
  cssClass: string
  rarityMin: Rarity   // rareté minimum pour que ce trait apparaisse
}

// Chaque trait a un rarityMin :
// - Common traits : disponibles pour toutes les raretés
// - Premium traits : réservés aux rare/epic/legendary
// - Exclusive traits : legendary uniquement
```

**Exemples de traits :**
```
Backgrounds:
  geometric (common+), noise (common+), gradient (common+),
  stars (uncommon+), waves (uncommon+), art-deco (rare+),
  circuit (rare+), nebula (epic+), marble (rare+),
  holographic-bg (legendary), fire (epic+), ice (epic+)

Borders:
  thin-white (common+), colored (uncommon+), gold-classic (rare+),
  neon (rare+), brushed-metal (uncommon+), crystal (epic+),
  fire-border (epic+), ice-border (legendary)

Holo Effects:
  none (common), shimmer-subtle (uncommon+), rainbow-diagonal (rare+),
  radial-glow (rare+), sparkle (epic+), prism (epic+), aurora (legendary)
```

#### `src/lib/card-engine/palettes.ts`
```typescript
// Génère une palette de 4 couleurs harmonieuses depuis le seed
export function generatePalette(rng: () => number): CardPalette
// Utilise HSL : hue aléatoire, puis harmonies (complémentaire, triade, tétrade)
```

#### `src/lib/card-engine/rarity.ts`
```typescript
export function determineRarity(rng: () => number): Rarity
// Weighted random selon RARITY_WEIGHTS
```

#### `src/lib/card-engine/generator.ts`
```typescript
export function generateCardTraits(userId: string, movieId: string, timestamp: number): GeneratedCard {
  // 1. seed = hash(userId + movieId + timestamp)
  // 2. rng = mulberry32(seed)
  // 3. rarity = determineRarity(rng)
  // 4. Pour chaque couche : sélectionner un trait (filtré par rarityMin)
  // 5. palette = generatePalette(rng)
  // 6. Retourner { seed, rarity, traits, palette }
}
```

**Point d'extension :** ajouter de nouveaux traits = ajouter des entrées dans `traits.ts`. Le générateur les prendra automatiquement en compte.

### Étape 3.2 — Templates Visuels par Rareté

**Fichiers à créer :**
- `src/components/cards/templates/common.tsx`
- `src/components/cards/templates/uncommon.tsx`
- `src/components/cards/templates/rare.tsx`
- `src/components/cards/templates/epic.tsx`
- `src/components/cards/templates/legendary.tsx`

**Structure commune de chaque template :**
```typescript
interface CardTemplateProps {
  movie: Movie
  traits: CardTraits
  palette: CardPalette
  serialNumber: number
  userRating: number
}
```

**Dimensions :** ratio 2.5:3.5 (63mm × 88mm), rendu à 350×490px (2x pour retina = 700×980)

**Layers de chaque template :**
1. Background layer (pattern/gradient selon trait)
2. Border layer
3. Poster image (mini, clip-path arrondi)
4. Info overlay (titre, année, genre, réalisateur, acteur, note)
5. Rarity badge (coin supérieur droit)
6. Serial number (bas de la card)
7. Holo/texture overlay (au dessus de tout)

**Différenciations par rareté :**

| Rareté | Background | Bordure | Effets | Animation |
|--------|-----------|---------|--------|-----------|
| Common | Uni/simple | Fine blanche | Aucun | Aucune |
| Uncommon | Pattern subtil | Colorée | Léger shimmer | Hover scale |
| Rare | Pattern riche | Dorée | Holo diagonal | Hover tilt |
| Epic | Multicouche | Cristal/néon | Rainbow + sparkles | Tilt + glow |
| Legendary | Full holo | Animée | Aurora + particules | 3D tilt + pulse |

### Étape 3.3 — Effets CSS Holographiques

**Fichiers à créer/modifier :**
- `src/components/cards/card-effects.tsx`
- `src/app/globals.css` (ajout des keyframes et classes)

**Effets à implémenter :**

1. **Shimmer** : `background: linear-gradient(...)` avec `animation: shimmer 3s infinite`
   ```css
   @keyframes shimmer { 0% { background-position: 200% } 100% { background-position: -200% } }
   ```

2. **Holo Rainbow** : gradient conique avec `hue-rotate` animé
   - `background: conic-gradient(...)` + `mix-blend-mode: color-dodge`
   - `animation: holo-rotate 6s linear infinite`

3. **3D Tilt** (au hover/mouse move) :
   - Tracker mouse position relative à la card
   - `transform: perspective(600px) rotateX(Ydeg) rotateY(Xdeg)`
   - Réflection de lumière qui suit le curseur

4. **Sparkle** : pseudo-elements `::before` et `::after` avec animation
   - Petites étoiles qui apparaissent/disparaissent

5. **Glow Pulse** : box-shadow animé
   ```css
   animation: glow-pulse 2s ease-in-out infinite alternate
   ```

6. **Aurora** (legendary) : gradient multi-stop qui bouge lentement
   - Combine shimmer + hue-rotate + scale subtle

**Composant CardEffects :**
```typescript
interface CardEffectsProps {
  rarity: Rarity
  holoEffect: string
  children: React.ReactNode
  interactive?: boolean     // activer le 3D tilt au hover
}
```

### Étape 3.4 — Composant Card Renderer

**Fichier à créer :** `src/components/cards/card-renderer.tsx`

**Responsabilités :**
- Sélectionne le bon template selon la rareté
- Applique les traits (background, bordure, palette)
- Wrap avec CardEffects
- Gère le mode preview (petite taille, pas d'effets) vs mode full

```typescript
interface CardRendererProps {
  movie: Movie
  traits: CardTraits
  rarity: Rarity
  palette: CardPalette
  serialNumber: number
  userRating: number
  mode: 'preview' | 'full' | 'export'   // export = pour html-to-image
  className?: string
}
```

### Étape 3.5 — Export PNG + Sauvegarde

**Fichiers à créer :**
- `src/components/cards/card-export.tsx`
- `src/app/api/cards/generate/route.ts`

**Composant CardExport :**
```typescript
{ card: Card, movie: Movie, onExported?: (url: string) => void }
```
- Bouton "Télécharger ma card"
- Utilise `html-to-image` (toPng) pour capturer le DOM de la card
- Télécharge en local via `<a download>`
- Upload vers Supabase Storage (bucket "cards")
- Sauvegarde les metadata en table `cards`

**API Route `POST /api/cards/generate` :**
```typescript
// Input
{ movieId: string }

// Actions :
// 1. Vérifier que le film est watched par l'user
// 2. Vérifier qu'une card n'existe pas déjà pour ce user+movie
// 3. generateCardTraits(userId, movieId, Date.now())
// 4. getNextSerialNumber()
// 5. Sauvegarder en DB (seed, rarity, traits, serialNumber)
// 6. Retourner { card: Card }
```

### Étape 3.6 — Galerie de Collection

**Fichiers à créer :**
- `src/app/collection/page.tsx`
- `src/components/cards/card-gallery.tsx`
- `src/components/cards/card-detail-modal.tsx`
- `src/components/cards/card-rarity-badge.tsx`

**Layout :**
```
┌──────────────────────────────────────┐
│  Ma Collection   47 / 200 films      │
│                                       │
│  Filtres: [Genre▾] [Rareté▾] [Pays▾] │
│  Tri: [Date▾] [Note▾] [Rareté▾]     │
│                                       │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐       │
│  │Card│ │Card│ │Card│ │Card│       │
│  │ 1  │ │ 2  │ │ 3  │ │ 4  │       │
│  └────┘ └────┘ └────┘ └────┘       │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐       │
│  │Card│ │Card│ │Card│ │Card│       │
│  │ 5  │ │ 6  │ │ 7  │ │ 8  │       │
│  └────┘ └────┘ └────┘ └────┘       │
│                                       │
│  Stats rareté:                        │
│  Common: 23 | Uncommon: 14 | Rare: 7 │
│  Epic: 2 | Legendary: 1              │
└──────────────────────────────────────┘
```

**CardGallery :**
```typescript
{ cards: Card[], movies: Movie[] }
```
- Grid responsive (1 col mobile, 2 tab, 3-4 desktop)
- Cards en mode preview avec hover scale
- Click → ouvre CardDetailModal

**CardDetailModal :**
- Card en mode full avec 3D tilt interactif
- Infos détaillées (film, rareté, date de génération, numéro de série)
- Boutons : "Télécharger PNG", "Voir la fiche film"
- Animation d'ouverture (scale + fade)

### Livrable Phase 3

- [ ] Moteur de génération procédurale déterministe
- [ ] 5 templates visuels distincts par rareté
- [ ] Effets CSS holo, shimmer, tilt, sparkle
- [ ] Export PNG fonctionnel
- [ ] Galerie filtrable avec vue détaillée interactive

### Tests Phase 3

- Même seed → mêmes traits (déterminisme)
- Distribution de rareté proche des % cibles sur 1000 tirages
- Chaque rareté a des effets visuellement différents
- Export PNG produit une image valide
- Galerie filtre correctement
- Card sauvegardée en DB avec bon serial number

---

## Phase 4 — Streaks + Progression

> **Objectif :** gamification pour la rétention

### Étape 4.1 — Calcul des Streaks

**Fichier à créer :** `src/lib/streaks/calculator.ts`

```typescript
export function calculateStreak(watchedDates: Date[]): StreakResult {
  // Streak hebdomadaire : au moins 1 film dans chaque période de 7 jours consécutive
  // Streak mensuel : au moins 4 films dans chaque période de 30 jours consécutive
}

interface StreakResult {
  currentWeekly: number    // semaines consécutives avec 1+ film
  bestWeekly: number
  currentMonthly: number   // mois consécutifs avec 4+ films
  bestMonthly: number
  isStreakActive: boolean   // le streak est-il en danger ?
  daysUntilBreak: number   // combien de jours avant de casser le streak
}
```

Appelé après chaque review (dans `POST /api/review`)

### Étape 4.2 — Affichage des Streaks

**Fichier à créer :** `src/components/progress/streak-display.tsx`

**Variantes :**
- `mode: 'compact'` — pour la navbar (flamme + nombre)
- `mode: 'full'` — pour le dashboard (flamme grande + détails + historique)

**Animations :**
- Flamme CSS animée (3 layers avec des timings différents)
- Quand le streak augmente : burst de particules
- Quand le streak est en danger : flamme rouge qui vacille

### Étape 4.3 — Système d'Achievements/Badges

**Fichiers à créer :**
- `src/lib/achievements/definitions.ts`
- `src/lib/achievements/checker.ts`
- `src/components/progress/badge-gallery.tsx`

**Définitions de badges :**
```typescript
export const BADGES: BadgeDefinition[] = [
  // MILESTONES
  { key: 'first_step', name: 'Premier Pas', desc: 'Voir ton 1er film', icon: '🎬',
    check: (stats) => stats.totalWatched >= 1 },
  { key: 'cinephile_10', name: 'Cinéphile', desc: '10 films vus', icon: '🎞️',
    check: (stats) => stats.totalWatched >= 10 },
  { key: 'centenaire', name: 'Centenaire', desc: '100 films vus', icon: '💯',
    check: (stats) => stats.totalWatched >= 100 },

  // EXPLORATION
  { key: 'globe_trotter', name: 'Globe-Trotter', desc: 'Films de 10+ pays', icon: '🌍',
    check: (stats) => stats.uniqueCountries >= 10 },
  { key: 'eclectique', name: 'Éclectique', desc: 'Films dans 8+ genres', icon: '🎭',
    check: (stats) => stats.uniqueGenres >= 8 },
  { key: 'classique', name: 'Classique', desc: "10+ films d'avant 1970", icon: '🎩',
    check: (stats) => stats.pre1970Count >= 10 },
  { key: 'auteur', name: 'Auteur', desc: '5+ films du même réalisateur', icon: '🎥',
    check: (stats) => stats.maxDirectorCount >= 5 },

  // ENGAGEMENT
  { key: 'marathon', name: 'Marathon', desc: '3+ films en 1 week-end', icon: '🏃',
    check: (stats) => stats.maxWeekendCount >= 3 },
  { key: 'critique', name: 'Critique', desc: '20+ commentaires laissés', icon: '✍️',
    check: (stats) => stats.commentsCount >= 20 },
  { key: 'streak_master', name: 'Streak Master', desc: '10 semaines de streak', icon: '🔥',
    check: (stats) => stats.bestWeekly >= 10 },

  // COLLECTION
  { key: 'collectionneur', name: 'Collectionneur', desc: '50 cards dans ta collection', icon: '🃏',
    check: (stats) => stats.totalCards >= 50 },
  { key: 'legendary_hunter', name: 'Chasseur de Légendes', desc: 'Obtenir une card Legendary', icon: '⭐',
    check: (stats) => stats.legendaryCards >= 1 },
]
```

**Point d'extension :** ajouter un badge = ajouter une entrée dans le tableau. Le checker itère automatiquement.

**Checker :**
```typescript
export async function checkAchievements(userId: string): Promise<Achievement[]> {
  // 1. Calculer les stats de l'user (totalWatched, uniqueCountries, etc.)
  // 2. Pour chaque badge non encore obtenu : tester la condition
  // 3. Débloquer les nouveaux badges
  // 4. Retourner la liste des NOUVEAUX badges débloqués
}
```

### Étape 4.4 — Dashboard Progression

**Fichiers à créer :**
- `src/app/progress/page.tsx`
- `src/components/progress/genre-radar.tsx` — Recharts RadarChart
- `src/components/progress/country-chart.tsx` — Recharts BarChart horizontal
- `src/components/progress/timeline-chart.tsx` — Recharts AreaChart
- `src/components/progress/top-directors.tsx` — liste classée
- `src/components/progress/stats-grid.tsx` — cartes de stats globales

**Layout Dashboard :**
```
┌──────────────────────────────────────┐
│  Ma Progression                       │
│                                       │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐│
│  │  47  │ │3.2k h│ │ 7.8  │ │ 23%  ││
│  │Films │ │Temps │ │Moy.  │ │Coll. ││
│  └──────┘ └──────┘ └──────┘ └──────┘│
│                                       │
│  Streak : 3 semaines (best: 7)       │
│                                       │
│  ┌─────────────┐ ┌─────────────┐     │
│  │ Radar Genre │ │ Bar Pays    │     │
│  │  (recharts) │ │ (recharts)  │     │
│  └─────────────┘ └─────────────┘     │
│                                       │
│  ┌─────────────────────────────┐     │
│  │ Timeline films/mois         │     │
│  └─────────────────────────────┘     │
│                                       │
│  Top Réalisateurs | Top Acteurs      │
│  1. Kurosawa (5)  | 1. De Niro (4)  │
│  2. Kubrick (4)   | 2. Mifune (3)   │
│                                       │
│  Mes Badges       [12/20]            │
│  (icônes badges débloqués)           │
└──────────────────────────────────────┘
```

**API Route `GET /api/streaks` :**
```typescript
// Output
{ streak: Streak, stats: UserStats }
```

**API Route `GET /api/achievements` :**
```typescript
// Output
{ achievements: Achievement[], totalPossible: number }
```

### Livrable Phase 4

- [ ] Streaks calculés et affichés (navbar + dashboard)
- [ ] 12+ badges qui se débloquent automatiquement
- [ ] Dashboard complet avec 5 types de charts
- [ ] Notifications toast quand un badge est débloqué

### Tests Phase 4

- Streak calculé correctement (cas: 0 films, 1 film/semaine, gap)
- Badge "Premier Pas" se débloque au 1er film
- Badge "Globe-Trotter" se débloque à 10 pays
- Dashboard affiche les bonnes données
- Charts se rendent sans erreur avec 0, 1, et N films

---

## Phase 5 — Chatbot Cinéma (RAG)

> **Objectif :** chatbot qui connaît le cinéma ET ton historique

### Étape 5.1 — Setup Embeddings

**Pré-requis :** activer pgvector sur Supabase (Extensions → pgvector)

**Fichiers à créer :**
- `src/lib/rag/embeddings.ts`
- `scripts/generate-embeddings.ts`

**Contenu à embedder par film :**
```
"{title} ({year}) - Réalisateur: {director} - Pays: {country}
Genre: {genre} - Mouvement: {movement}
Synopsis: {synopsis}
Pourquoi ce film compte: {cultural_note}
Analyse: {analysis}"
```

**Script `generate-embeddings.ts` :**
- Pour chaque film, concaténer le texte source
- Appeler l'API d'embeddings (OpenAI text-embedding-3-small ou alternative)
- Stocker dans `movie_embeddings` (movie_id, content, embedding vector)

**Fonction de recherche sémantique (SQL) :**
```sql
CREATE OR REPLACE FUNCTION match_movies(
  query_embedding vector(1536),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 5
) RETURNS TABLE (id uuid, movie_id uuid, content text, similarity float)
```

### Étape 5.2 — API Chatbot

**Fichiers à créer :**
- `src/app/api/chat/route.ts`
- `src/lib/rag/chat.ts`

**Flow du chatbot :**
1. Recevoir le message de l'user
2. Générer l'embedding de la question
3. Recherche sémantique dans `movie_embeddings` (top 5 résultats)
4. Récupérer l'historique de l'user (films vus, notes, commentaires récents)
5. Construire le prompt système :
   ```
   Tu es un assistant cinéma passionné et cultivé.
   Tu connais en détail les films suivants : [résultats RAG]
   L'utilisateur a vu ces films : [historique]
   Ses films préférés (note >= 8) : [liste]
   Réponds en français, de manière engageante et cinématographique.
   Si tu fais référence à un film de la base, inclus son ID pour le lien.
   ```
6. Streamer la réponse (SSE)

**API Route `POST /api/chat` :**
```typescript
// Input
{ message: string, history: ChatMessage[] }

// Output : SSE stream de texte
```

**Provider AI :** Claude API via AI SDK ou direct fetch

### Étape 5.3 — Interface Chat

**Fichiers à créer :**
- `src/app/chat/page.tsx`
- `src/components/chat/chat-window.tsx`
- `src/components/chat/chat-message.tsx`
- `src/components/chat/chat-input.tsx`
- `src/components/chat/chat-suggestions.tsx`

**Layout Chat :**
```
┌──────────────────────────────────────┐
│  CineBot — Ton assistant cinéma      │
│                                       │
│  ┌─ Messages ─────────────────┐      │
│  │                             │      │
│  │ BOT: Salut ! Je connais    │      │
│  │   tous les films de ta     │      │
│  │   collection. Que veux-tu  │      │
│  │   savoir ?                 │      │
│  │                             │      │
│  │ USER: Recommande-moi un    │      │
│  │   film comme Parasite      │      │
│  │                             │      │
│  │ BOT: Si tu as aimé         │      │
│  │   Parasite, je te          │      │
│  │   recommande...            │      │
│  │   [liens vers fiches]      │      │
│  └─────────────────────────────┘      │
│                                       │
│  Suggestions:                         │
│  [Parle-moi de...] [Compare...]      │
│  [Quel X je devrais voir ?]          │
│                                       │
│  ┌─────────────────────┐ [Envoyer]   │
│  │ Écris ton message...│              │
│  └─────────────────────┘              │
└──────────────────────────────────────┘
```

**ChatMessage props :**
```typescript
{
  role: 'user'|'assistant'
  content: string
  timestamp: Date
  movieRefs?: string[]   // IDs de films mentionnés
}
```

**Suggestions pré-définies :**
```typescript
const SUGGESTIONS = [
  "Parle-moi d'un film que je n'ai pas encore vu",
  "Compare deux films que j'ai vus récemment",
  "Quel Kurosawa je devrais voir ensuite ?",
  "Recommande-moi un film pour ce soir",
  "Pourquoi [film] est considéré comme un chef-d'œuvre ?",
]
```

### Livrable Phase 5

- [ ] Base vectorielle avec embeddings de tous les films
- [ ] Chatbot fonctionnel avec contexte RAG + historique user
- [ ] Interface chat avec streaming et suggestions
- [ ] Liens cliquables vers les fiches films mentionnés

### Tests Phase 5

- Recherche sémantique retourne des films pertinents
- Le chatbot connaît les films de la base
- Le chatbot connaît l'historique de l'user
- Le streaming fonctionne (texte progressif)
- Les liens vers les fiches sont corrects

---

## Phase 6 — Polish & Nice-to-Have

### 6.1 — PWA + Mobile

**Fichiers à créer :**
- `public/manifest.json`
- `src/app/sw.ts` (service worker)
- `public/icons/` (192×192, 512×512)

**Fonctionnalités :**
- Installable sur mobile
- Icône d'app personnalisée (logo MovieCard)
- Collection consultable hors-ligne (cache des cards)
- Responsive parfait (< 640px, 640-1024, 1024+)

### 6.2 — Améliorations UX

- Dark/Light mode toggle (CSS variables switch)
- Animations de transition entre pages (Framer Motion AnimatePresence)
- Skeleton loaders sur toutes les pages avec data fetching
- Toast notifications système (streak, badge, card générée)
- Onboarding first-time user (3 slides expliquant le concept)

### 6.3 — Partage Social

- Bouton "Partager ma card" → image optimisée pour Instagram Story (1080×1920)
- Open Graph meta tags dynamiques par film (`/movie/[id]`)
- Template de partage avec branding MovieCard (watermark subtil)

### 6.4 — Features Bonus (par ordre de priorité)

#### Priorité Haute
- **Film Roulette** : roue qui tourne visuellement (CSS animation rotate) avant révélation
- **Mode Blind** : ne montre que genre + durée, l'user découvre le titre après avoir accepté

#### Priorité Moyenne
- **Quizz post-film** : 5 questions sur les anecdotes du film, bonus XP
- **Défis mensuels** : "Regarde 3 films asiatiques" → card bonus spéciale
- **Albums thématiques** : organiser sa collection en albums custom

#### Priorité Basse
- **Classeur virtuel 3D** : style classeur Pokémon (CSS 3D transforms)
- **Card Trading** : simuler l'échange entre utilisateurs
- **Leaderboard** : classement entre amis
- **XP System + Niveaux** : Débutant → Cinéphile → Critique → Maître → Légende
- **Notifications push** : rappel streak, nouveau film ajouté
- **Multi-langue** : i18n FR/EN
- **API publique** : endpoints publics pour partager ses stats
- **Listes curatées** : "Les 10 films qui ont changé le cinéma"
- **Parcours guidés** : séquence ordonnée (chronologie d'un réalisateur)
- **Mode Duo** : suggestion pour 2 personnes (croise les goûts)
- **Card of the Week** : film spécial avec card exclusive limitée

---

## Dépendances entre Phases

```
PHASE 0 (UI + Layout + Proxy)
    ↓
PHASE 1 (Auth + DB + Seed) ← OBLIGATOIRE avant tout
    ↓
PHASE 2 (Suggestion + Fiche) ← Nécessite Phase 1
    ↓
    ├── PHASE 3 (Cards) ← Nécessite Phase 2 (il faut pouvoir "finir" un film)
    ├── PHASE 4 (Streaks) ← Nécessite Phase 2 (partiellement parallélisable avec 3)
    └── PHASE 5 (Chatbot) ← Nécessite Phase 1 (parallélisable avec 3-4)

PHASE 6 (Polish) ← En continu + après les phases core
```

**Parallélisation possible :**
- Phase 3 et Phase 4 peuvent être développées en parallèle (une fois Phase 2 done)
- Phase 5 peut commencer dès que Phase 1 est finie (indépendant des cards)
- Phase 6 items peuvent être saupoudrés à tout moment

---

## Fichiers existants à modifier

| Fichier | Modification |
|---------|-------------|
| `src/app/layout.tsx` | Ajouter Navbar, Footer, Providers, ToastProvider |
| `src/app/page.tsx` | Refonte complète (suggestion button + filtres + stats) |
| `src/app/globals.css` | Ajouter keyframes holo, card effects, toast styles |
| `src/types/index.ts` | Ajouter types manquants (ChatMessage, BadgeDefinition, UserStats, CardPalette, etc.) |
| `supabase/schema.sql` | Ajouter trigger `on_auth_user_created`, function `match_movies` |

---

## Vérification & Tests End-to-End

**Flow complet à tester :**
1. Register → profil créé → redirect accueil
2. Cliquer "Propose-moi un film" → animation → film affiché
3. "Passer" → nouveau film (différent)
4. "Voir la fiche" → page fiche complète
5. "Je le regarde" → status `watching` en DB
6. Aller sur `/movie/[id]/review` → noter + commenter
7. Sauvegarder → status `watched`, streak mis à jour, badges vérifiés
8. "Générer ma card" → card générée avec rareté aléatoire
9. Télécharger PNG → fichier valide
10. `/collection` → card visible dans la galerie
11. `/progress` → stats, charts, streak, badges
12. `/chat` → poser une question → réponse contextuelle

**Commandes de vérification :**
```bash
npm run dev     # Lancer le dev server → http://localhost:3000
npm run build   # Vérifier aucune erreur TypeScript
npm run lint    # Vérifier le linting
```
