# MovieCard — The Cinephile Builder
## From Zero to True Cinephile: Master Plan

> **Vision**: Letterboxd tracks what you watch. MUBI curates what to watch. MovieCard teaches you **HOW to watch** — and transforms you into a real cinephile.

> **Tagline**: "On ne naît pas cinéphile, on le devient."

---

## Current State (What Exists Today)

| Feature | Status |
|---------|--------|
| 341 curated world cinema masterpieces | Done |
| Smart suggestion engine (weighted algorithm) | Done |
| Collectible card system (5 rarities, 50+ traits) | Done |
| Watch tracking + ratings + reviews | Done |
| AI post-watch anecdotes (Gemini 2.5 Flash) | Done |
| CineBot chat (Claude/OpenAI with RAG) | Done |
| Streaks (weekly/monthly) | Done |
| 12 achievement badges | Done |
| Progress analytics (genre radar, country chart) | Done |

**Gap Analysis**: The app is a solid movie tracker with gamification. But it doesn't *teach* cinema. A user watches films but never learns WHY they matter, HOW movements connect, WHAT makes a director's style unique, or WHERE they sit in cinema history. That's the gap.

---

## Competitive Landscape & Inspiration

### What Others Do Well (and What's Missing)

| Platform | Strength | Weakness |
|----------|----------|----------|
| **Letterboxd** | Social layer, lists, diary, reviews | Zero educational content. You log films but learn nothing. |
| **MUBI** | Expert curation, "film of the day" | Subscription wall. No gamification. Passive consumption. |
| **Criterion Channel** | Deep extras, essays, director spotlights | Expensive. No progress tracking. No community structure. |
| **BFI Sight & Sound** | Authority (greatest films polls) | Static website. No interactivity. |
| **TSPDT** | Definitive rankings, 1000 greatest films | Pure lists, zero context or education. |
| **ICM Forum** | Community challenges, check-lists | Ugly, dated UX. High barrier to entry. |
| **RogerEbert.com** | Deep reviews, Great Movies series | One critic's perspective. No user journey. |
| **Cinephilia & Beyond** | Behind-the-scenes, rare documents | Blog format. No structure. |

### The Opportunity

**No platform combines**:
- Structured learning paths (film school curriculum)
- Rich contextual content (movements, techniques, directors)
- Before/after watch experiences
- Gamified progress tracking
- Interactive knowledge graph
- AI-powered personalized education

**MovieCard can own this space.**

---

## The "Zero to Cinephile" Framework

### 5 Levels of Cinema Literacy

```
Level 1: SPECTATEUR (0-20 films)
  "I watch movies I like"
  → Learn: What makes a film different from a movie? Basic genres. First masterpieces.

Level 2: AMATEUR (20-50 films)
  "I'm starting to notice things"
  → Learn: Director signatures. Key movements (Neorealism, Nouvelle Vague). Shot types.

Level 3: CINÉPHILE (50-100 films)
  "I understand context and influences"
  → Learn: Film theory basics. Cross-cultural cinema. Technical vocabulary.

Level 4: CONNAISSEUR (100-200 films)
  "I can analyze any film deeply"
  → Learn: Advanced techniques. Obscure movements. Industry history.

Level 5: MAÎTRE (200+ films)
  "Cinema is my language"
  → Learn: Curate for others. Develop personal critical voice. Deep auteur study.
```

Each level unlocks new content, challenges, and features on the platform.

---

## Phase 1: Cinema Education Foundation
**Priority: HIGH | Complexity: MEDIUM | Impact: TRANSFORMATIVE**

### 1.1 Film Movements & Timeline

**What**: An interactive, visual timeline of cinema history from 1895 to today, showing every major movement, how they connect, and their key films.

**Movements to cover (22 essential)**:
- Silent Era pioneers (1895-1927)
- German Expressionism (1920-1930)
- Soviet Montage (1924-1930)
- Classic Hollywood Golden Age (1930-1960)
- Film Noir (1940-1958)
- Italian Neorealism (1943-1955)
- Japanese Golden Age (1950-1965)
- French Nouvelle Vague (1958-1968)
- British Kitchen Sink / Free Cinema (1956-1963)
- Czech New Wave (1963-1968)
- New Hollywood (1967-1980)
- Blaxploitation (1971-1979)
- New German Cinema (1962-1982)
- Australian New Wave (1970-1985)
- Hong Kong New Wave (1979-1995)
- Iranian New Wave (1960s-present)
- Dogme 95 (1995-2005)
- Romanian New Wave (2001-present)
- Korean New Wave (1998-present)
- Mumbai Noir / Indian Parallel Cinema
- Latin American Third Cinema
- African Cinema (Ousmane Sembène lineage)

**Data model additions**:
```sql
CREATE TABLE movements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  name_fr TEXT NOT NULL,
  period TEXT NOT NULL,          -- "1958-1968"
  country TEXT[] NOT NULL,
  description TEXT NOT NULL,     -- 2-3 paragraphs, French
  key_characteristics TEXT[],    -- ["Jump cuts", "Location shooting", "Improvised dialogue"]
  key_directors TEXT[],
  key_films UUID[],              -- FK to movies
  historical_context TEXT,       -- What was happening in the world
  influenced_by TEXT[],          -- Slugs of predecessor movements
  influenced TEXT[],             -- Slugs of successor movements
  cultural_impact TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

**Page**: `/movements` — Grid of movement cards, each clickable
**Page**: `/movements/[slug]` — Full movement page with films, directors, timeline position
**Page**: `/timeline` — Interactive horizontal timeline (scrollable, zoomable)

**UI inspiration**: A dark, elegant timeline with movement blocks connected by influence arrows. Films appear as nodes on the timeline. Clicking a movement reveals its context, key films from our catalog, and "Start this journey" CTA.

---

### 1.2 Director Deep-Dive Pages

**What**: Dedicated pages for every major director in the catalog, showing filmography, visual style, recurring themes, key collaborators, and influence chain.

**Data model**:
```sql
CREATE TABLE directors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  birth_year INTEGER,
  death_year INTEGER,
  nationality TEXT[],
  biography TEXT,                -- 2-3 paragraphs, French
  visual_style TEXT,             -- "Known for symmetrical compositions, pastel palettes..."
  recurring_themes TEXT[],       -- ["Loneliness", "Identity", "Memory"]
  key_collaborators TEXT[],      -- Actors, cinematographers, composers
  influences TEXT[],             -- Directors who influenced them
  influenced TEXT[],             -- Directors they influenced
  signature_techniques TEXT[],   -- ["One-point perspective", "Long tracking shots"]
  awards TEXT[],                 -- Major awards
  photo_url TEXT,
  movement_slugs TEXT[],         -- Link to movements
  quote TEXT,                    -- Famous quote by/about them
  created_at TIMESTAMPTZ DEFAULT now()
);
```

**Page**: `/directors` — Searchable grid of director portraits
**Page**: `/directors/[name]` — Full profile with:
  - Bio + photo
  - Filmography from our catalog (with watch status)
  - Visual style description + signature techniques
  - "Films in our catalog" section
  - Influence chain (who influenced them → who they influenced)
  - Recurring themes as tags
  - "Begin the [Director] journey" CTA (ordered viewing)

**AI enrichment**: Use Gemini to generate director profiles from our movie data + general knowledge. Batch process like movie enrichment.

---

### 1.3 Pre-Watch Context ("What to Look For")

**What**: Before watching a film, give the user essential context — without spoilers — so they watch with educated eyes.

**Content per film (AI-generated, stored in DB)**:
```typescript
interface PreWatchContext {
  historical_context: string;      // "France 1959: De Gaulle just took power..."
  what_to_look_for: string[];      // ["Notice Godard's use of jump cuts", "The improvised dialogue was revolutionary"]
  viewing_tips: string[];          // ["Watch in one sitting", "Pay attention to the sound design"]
  movement_context: string;        // "This is THE film that launched the Nouvelle Vague..."
  director_context: string;        // "Godard's debut feature — he was 29, with no formal training"
  fun_fact: string;                // "The film was shot in 4 weeks with a budget of $50,000"
}
```

**Where it appears**:
- Movie detail page (`/movie/[id]`) — new "Before Watching" section above the existing "Anecdotes" accordion
- Pre-watch notification when user clicks "I'm watching this tonight"

**API**: Extend `/api/movies/enrich` to also generate `pre_watch_context` JSONB column.

---

### 1.4 Guided Learning Journeys

**What**: Curated, ordered sequences of 5-10 films that teach a specific topic. The user progresses through them linearly, unlocking context at each step.

**Journey examples (30+ journeys)**:

**By Movement**:
- "Introduction to Italian Neorealism" (5 films: Bicycle Thieves → Rome Open City → Umberto D. → La Strada → Nights of Cabiria)
- "The French New Wave Essentials" (6 films: Breathless → The 400 Blows → Jules and Jim → Cléo 5 to 7 → Pierrot le Fou → The Umbrellas of Cherbourg)
- "German Expressionism to Film Noir" (5 films: Caligari → Nosferatu → Metropolis → M → Double Indemnity)
- "New Hollywood Revolution" (6 films: Bonnie and Clyde → The Graduate → Easy Rider → The Godfather → Taxi Driver → Apocalypse Now)
- "The Korean Wave" (5 films: JSA → Oldboy → Memories of Murder → The Host → Parasite)

**By Director**:
- "The Kurosawa Journey" (7 films: Rashomon → Ikiru → Seven Samurai → Throne of Blood → Yojimbo → High and Low → Ran)
- "Kubrick: A Masterclass" (6 films: Dr. Strangelove → 2001 → Clockwork Orange → Barry Lyndon → The Shining → Full Metal Jacket)
- "Wong Kar-wai's Emotional Universe" (5 films: Days of Being Wild → Chungking Express → Happy Together → In the Mood for Love)
- "The Scorsese Saga" (5 films: Mean Streets → Taxi Driver → Raging Bull → Goodfellas → The Departed)
- "Hitchcock: Master of Suspense" (5 films: Rear Window → Vertigo → North by Northwest → Psycho → The Birds... wait, we don't have The Birds. Use existing catalog.)

**By Theme**:
- "Cinema & Memory" (Her, Eternal Sunshine, Memento, Solaris, The Mirror)
- "The Art of War Films" (All Quiet, Come and See, Apocalypse Now, The Thin Red Line, Saving Private Ryan)
- "Love in World Cinema" (In the Mood for Love, Amélie, Cold War, Brief Encounter, Portrait of a Lady on Fire)
- "Mind-Bending Cinema" (Mulholland Drive, The Matrix, Paprika, Stalker, Inception)

**By Skill Level**:
- "Your First 10 Masterpieces" (Level 1 → Level 2 transition)
- "Beyond Hollywood" (Level 2 → Level 3, introduces world cinema)
- "The Canon: Films Every Cinephile Must See" (Level 3 → Level 4)

**Data model**:
```sql
CREATE TABLE journeys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  title_fr TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,          -- "movement" | "director" | "theme" | "skill"
  difficulty TEXT NOT NULL,        -- "beginner" | "intermediate" | "advanced"
  estimated_hours INTEGER,
  cover_image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE journey_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journey_id UUID REFERENCES journeys(id),
  movie_id UUID REFERENCES movies(id),
  step_order INTEGER NOT NULL,
  intro_text TEXT,                 -- Context before this specific film
  transition_text TEXT,            -- "Now that you've seen X, notice how Y..."
  UNIQUE(journey_id, step_order)
);

CREATE TABLE user_journeys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  journey_id UUID REFERENCES journeys(id),
  current_step INTEGER DEFAULT 1,
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, journey_id)
);
```

**Page**: `/journeys` — Grid of available journeys with difficulty badges, progress indicators
**Page**: `/journeys/[slug]` — Journey overview + step-by-step film list with progress
**Page**: `/journeys/[slug]/step/[n]` — Individual step with context + film link

---

## Phase 2: Cinema Knowledge & Culture
**Priority: HIGH | Complexity: MEDIUM | Impact: HIGH**

### 2.1 Film Connections Graph

**What**: An interactive knowledge graph showing how films influence each other, how directors connect, and how movements flow into one another.

**Types of connections**:
- `inspired_by` — "Kill Bill was inspired by Lady Snowblood"
- `remake_of` — "The Departed is a remake of Infernal Affairs"
- `same_movement` — Films in the same movement
- `same_director` — Director's filmography links
- `spiritual_sequel` — "Blade Runner 2049 continues the world of Blade Runner"
- `response_to` — "Easy Rider was a response to the studio system"
- `technique_pioneer` — "Breathless pioneered the jump cut, later used in..."

**Data model**:
```sql
CREATE TABLE film_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_movie_id UUID REFERENCES movies(id),
  target_movie_id UUID REFERENCES movies(id),
  connection_type TEXT NOT NULL,
  description TEXT,                -- "Tarantino cited this as his primary inspiration"
  UNIQUE(source_movie_id, target_movie_id, connection_type)
);
```

**UI**: On each movie page, show a mini-graph of connections. Dedicated `/connections` page with a full interactive force-directed graph (using D3.js or similar).

**AI enrichment**: Gemini can generate connections between films in our catalog based on known film history.

---

### 2.2 Cinema Vocabulary / Glossary

**What**: An integrated glossary of cinema terms that appears contextually throughout the platform.

**Terms to cover (100+)**:

*Composition & Camera*: mise-en-scène, plan-séquence, champ/contre-champ, plongée/contre-plongée, travelling, panoramique, steadicam, profondeur de champ, cadrage, hors-champ, point de vue subjectif

*Editing*: montage, montage parallèle, faux raccord, jump cut, match cut, fondu enchaîné, fondu au noir, ellipse, flash-back/flash-forward, split screen

*Sound*: diégétique/extra-diégétique, voix off, bande sonore, leitmotiv, son direct, bruitage

*Narrative*: MacGuffin, deus ex machina, twist, red herring, unreliable narrator, fourth wall, mise en abyme

*Theory*: auteur theory, genre theory, apparatus theory, male gaze, suture, diegesis

*Industry*: rushes, montage final (final cut), director's cut, storyboard, pre-production, post-production

**Data model**:
```sql
CREATE TABLE glossary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  term TEXT UNIQUE NOT NULL,
  term_fr TEXT NOT NULL,
  definition TEXT NOT NULL,        -- French
  example_film_ids UUID[],         -- Films that demonstrate this term
  example_description TEXT,        -- "Watch the opening of Touch of Evil for a legendary plan-séquence"
  category TEXT NOT NULL,          -- "camera" | "editing" | "sound" | "narrative" | "theory" | "industry"
  difficulty TEXT NOT NULL,        -- "beginner" | "intermediate" | "advanced"
  created_at TIMESTAMPTZ DEFAULT now()
);
```

**Page**: `/glossary` — Searchable, filterable dictionary
**Integration**: Terms appear as hover-tooltips throughout the site (in movie descriptions, journey texts, etc.)

---

### 2.3 "On This Day in Cinema" Daily Content

**What**: Every day, show a cinema fact tied to that date — a film's release, a director's birthday, an award ceremony, a historical event.

**Data model**:
```sql
CREATE TABLE daily_facts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  month INTEGER NOT NULL,
  day INTEGER NOT NULL,
  year INTEGER,
  fact_text TEXT NOT NULL,          -- French
  fact_type TEXT NOT NULL,          -- "release" | "birthday" | "award" | "event" | "death"
  related_movie_id UUID REFERENCES movies(id),
  related_director TEXT,
  source TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

**Where it appears**: Home page banner, daily notification (if enabled), dedicated `/today` page.

**AI enrichment**: Generate 365 daily facts using Gemini, linked to films in our catalog where possible.

---

### 2.4 Cultural Notes Enrichment

**What**: The `cultural_note` field on movies is currently empty. Fill it for all 341 films with rich cultural context.

**Content per film**:
- Why this film matters in cinema history (2-3 sentences)
- The cultural/political context of its creation
- Its legacy and influence
- Awards and recognition

**Implementation**: Extend the `/api/movies/enrich` endpoint to also generate `cultural_note` if empty. Batch process all 341 films.

---

## Phase 3: Gamification & Engagement
**Priority: MEDIUM | Complexity: LOW-MEDIUM | Impact: HIGH**

### 3.1 Cinephile Score / Cinema Literacy Index

**What**: A single number (0-100) that represents the user's cinema literacy, based on what they've watched and how diverse their viewing is.

**Score formula**:
```
Cinema Literacy Score = (
  Films Watched Weight (30%) +
  Movement Coverage (20%) +
  Country Diversity (15%) +
  Era Coverage (15%) +
  Director Depth (10%) +
  Journey Completion (10%)
)
```

- **Films Watched**: 0-100 scale (0 films = 0, 200+ films = 30 points)
- **Movement Coverage**: % of 22 movements with at least 2 films watched (× 20)
- **Country Diversity**: % of represented countries explored (× 15)
- **Era Coverage**: Films across 10 decades from 1920s-2020s (× 15)
- **Director Depth**: Directors with 3+ films watched (× 10)
- **Journey Completion**: % of available journeys completed (× 10)

**UI**: Prominent score on profile page, progress page. Visual radial progress indicator.

**Title system** (based on score):
- 0-10: Spectateur
- 11-25: Curieux
- 26-40: Amateur
- 41-55: Cinéphile
- 56-70: Passionné
- 71-85: Connaisseur
- 86-95: Maître
- 96-100: Légende

---

### 3.2 Enhanced Achievement System (30+ badges)

**New badge categories**:

*Movement Mastery* (1 badge per movement completed):
- "Néoréaliste" — Watched 3+ Italian Neorealism films
- "Nouvelle Vague" — Watched 4+ French New Wave films
- "Expressionniste" — Watched 3+ German Expressionism films
- etc. (22 badges total)

*Director Deep-Dives*:
- "Kurosawa Scholar" — Watched 5+ Kurosawa films
- "Kubrick Devotee" — Watched 5+ Kubrick films
- "Bergman Initiate" — Watched 4+ Bergman films
- etc. (10-15 badges for major directors)

*Era Exploration*:
- "Silent Film Pioneer" — Watched 5+ pre-1930 films
- "Golden Age Explorer" — Watched 10+ 1930-1960 films
- "Modern Visionary" — Watched 10+ 2010s-2020s films

*Challenge Badges*:
- "World Traveler" — Watched films from 20+ countries
- "Polyglotte" — Watched films in 10+ languages
- "Marathon Runner" — Watched 5 films in one week
- "The Long Take" — Watched a film over 3 hours
- "Century Club" — 100 films watched
- "Palme d'Or Collector" — Watched 10+ Palme d'Or winners
- "Oscar Connoisseur" — Watched 15+ Best Picture winners

---

### 3.3 Weekly Thematic Challenges

**What**: Every week, a themed challenge with 3-4 films. Complete the challenge for bonus XP and a limited badge.

**Example challenges**:
- "Cold War Cinema Week" — The Lives of Others + Dr. Strangelove + Cold War
- "Women Directors Week" — Portrait of a Lady on Fire + The Piano + Cléo from 5 to 7
- "Asian Horror Week" — Audition + Battle Royale + The Handmaiden
- "Debut Films Week" — Breathless + Reservoir Dogs + Citizen Kane

**Data model**:
```sql
CREATE TABLE challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_fr TEXT NOT NULL,
  description TEXT NOT NULL,
  movie_ids UUID[] NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  badge_key TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE user_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  challenge_id UUID REFERENCES challenges(id),
  completed_movie_ids UUID[] DEFAULT '{}',
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, challenge_id)
);
```

**Page**: `/challenges` — Current + past challenges with progress
**Home integration**: Banner showing active challenge

---

### 3.4 "Year in Cinema" Annual Recap

**What**: At year-end (or on-demand), generate a beautiful visual recap of the user's cinema journey: films watched, hours spent, countries explored, movements discovered, rarest card, favorite director, etc.

**Shareable as image/link** (like Spotify Wrapped or Letterboxd Year in Review).

---

## Phase 4: Browse & Discover
**Priority: HIGH | Complexity: LOW | Impact: HIGH**

### 4.1 Movie Catalog Page

**What**: A proper browsable catalog of all 341 films with rich filtering and sorting.

**Page**: `/catalog`

**Filters**:
- Genre (multi-select)
- Country (multi-select)
- Decade (range slider: 1920-2020)
- Director (searchable)
- Movement (dropdown)
- Runtime (max slider)
- IMDB rating (min slider)
- Watch status (unwatched / watched / all)
- Language

**Sort options**:
- Year (ascending/descending)
- Title (A-Z)
- IMDB rating (highest first)
- Recently added
- Director name

**View modes**: Grid (posters) | List (detailed) | Timeline (by year)

---

### 4.2 Search

**What**: Global search across films, directors, movements, glossary terms, journeys.

**Implementation**: Search bar in navbar, results grouped by type.

---

### 4.3 Movie Page Enhancements

Add to each movie detail page:
- **Movement badge** — Clickable, links to movement page
- **Director link** — Goes to director profile
- **"Part of X journeys"** — Shows which journeys include this film
- **Connections section** — Related films (influenced by / inspired)
- **Pre-watch context** — "What to look for" section
- **Glossary highlights** — Cinema terms in descriptions linked to glossary
- **"Films like this"** — Same director, movement, or genre suggestions

---

## Phase 5: Social & Community (Future)
**Priority: LOW | Complexity: HIGH | Impact: MEDIUM**

### 5.1 Public Profiles & Cinephile Score Leaderboard
### 5.2 Shared Lists & Recommendations
### 5.3 Discussion Threads per Film
### 5.4 Film Club (Group Journeys)

*Defer to after core education features are solid.*

---

## Phase 6: Content Generation Pipeline
**Priority: HIGH | Complexity: MEDIUM | Impact: HIGH**

### 6.1 AI Batch Enrichment

Use Gemini to generate all educational content in bulk:

1. **Pre-watch context** for all 341 films
2. **Cultural notes** for all 341 films (currently empty)
3. **Director profiles** for ~80 directors in the catalog
4. **Movement descriptions** for 22 movements
5. **Film connections** between related films (~500 connections)
6. **Glossary terms** with film examples (100+ terms)
7. **Daily facts** (365 entries)
8. **Journey intro/transition texts**

**Script**: `scripts/enrich-education.ts` — Batch processes all content types with Gemini, respects rate limits, stores in DB.

**Prompt strategy**: All prompts in French. Structured JSON output. Rich, engaging, cinephile-level writing. Cite specific scenes/shots when relevant.

---

## Implementation Roadmap

### Sprint 1 (Week 1-2): Foundation
- [ ] DB migrations: movements, directors, journeys, glossary tables
- [ ] AI batch enrichment script: pre-watch context + cultural notes for 341 films
- [ ] Director profiles generation (80 directors)
- [ ] Movement data generation (22 movements)
- [ ] Movie catalog page (`/catalog`) with filters

### Sprint 2 (Week 3-4): Education Core
- [ ] Movement pages (`/movements`, `/movements/[slug]`)
- [ ] Director pages (`/directors`, `/directors/[name]`)
- [ ] Interactive timeline (`/timeline`)
- [ ] Pre-watch context on movie pages
- [ ] Journey system: data model + 15 initial journeys
- [ ] Journey pages (`/journeys`, `/journeys/[slug]`)

### Sprint 3 (Week 5-6): Gamification
- [ ] Cinephile Score calculation + display
- [ ] Title system (Spectateur → Légende)
- [ ] 30+ new achievement badges
- [ ] Weekly challenge system
- [ ] Enhanced progress page with score + title

### Sprint 4 (Week 7-8): Knowledge Layer
- [ ] Film connections graph (data + UI)
- [ ] Glossary with contextual tooltips
- [ ] "On This Day" daily content
- [ ] Search (global across all content types)
- [ ] Movie page enhancements (connections, journey links, glossary)

### Sprint 5 (Week 9-10): Polish & Content
- [ ] 15 more journeys (30 total)
- [ ] Year in Cinema recap generator
- [ ] Performance optimization
- [ ] Mobile UX refinement
- [ ] Content review and quality pass

---

## Technical Architecture Notes

### AI Content Pipeline
- All educational content generated via Gemini 2.5 Flash (cost-effective for bulk)
- Structured JSON output with `responseMimeType: "application/json"`
- All prompts in French
- Idempotent: skip if content already exists
- Store everything in Supabase — no external CMS

### New API Routes Needed
- `GET /api/movements` — List movements
- `GET /api/movements/[slug]` — Movement details + films
- `GET /api/directors` — List directors
- `GET /api/directors/[name]` — Director profile + filmography
- `GET /api/journeys` — List journeys with user progress
- `GET /api/journeys/[slug]` — Journey details + steps
- `POST /api/journeys/[slug]/progress` — Update journey progress
- `GET /api/glossary` — All terms
- `GET /api/connections/[movieId]` — Film connections
- `GET /api/challenges` — Current + past challenges
- `GET /api/score` — Cinephile score calculation
- `GET /api/daily-fact` — Today's cinema fact
- `GET /api/catalog` — Browsable catalog with advanced filters

### Database Indexes
- `movements(slug)` — For URL lookups
- `directors(name)` — For URL lookups
- `journeys(slug)` — For URL lookups
- `film_connections(source_movie_id)`, `film_connections(target_movie_id)`
- `glossary(category, difficulty)`
- `daily_facts(month, day)`

---

## The Unfair Advantage

What makes MovieCard different from everything else:

1. **Structured learning** — Not random browsing. A curriculum that builds knowledge progressively.
2. **Context before AND after** — Pre-watch preparation + post-watch depth. No other platform does both.
3. **The connection web** — Every film links to others. You never watch in isolation.
4. **Measurable growth** — Your Cinephile Score quantifies your journey. Titles give you identity.
5. **Gamified education** — Journeys, challenges, badges make learning addictive.
6. **AI-powered personalization** — Content generated specifically for your level and interests.
7. **French-first** — The richest cinema culture in the world, served in its language.

**The value proposition**: Other platforms ask "What do you want to watch?" MovieCard asks "What do you want to learn about cinema?" — and then teaches you, one film at a time.

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Films in catalog | 500+ (from 341) |
| Learning journeys | 30+ |
| Director profiles | 80+ |
| Movement pages | 22 |
| Glossary terms | 100+ |
| Film connections | 500+ |
| Daily facts | 365 |
| Achievement badges | 50+ (from 12) |
| Avg. session duration | 8+ minutes |
| Weekly return rate | 60%+ |
