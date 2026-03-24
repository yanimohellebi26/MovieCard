-- MovieCard Education Tables Migration
-- Run this in the Supabase SQL Editor AFTER the initial schema

-- ═══════════════════════════════════════════════════════════
-- Add pre_watch_context to movies
-- ═══════════════════════════════════════════════════════════
ALTER TABLE movies ADD COLUMN IF NOT EXISTS pre_watch_context JSONB DEFAULT NULL;

-- ═══════════════════════════════════════════════════════════
-- Film Movements (22 major cinema movements)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS movements (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                TEXT UNIQUE NOT NULL,
  name                TEXT NOT NULL,
  name_fr             TEXT NOT NULL,
  period              TEXT NOT NULL,
  country             TEXT[] NOT NULL,
  description         TEXT NOT NULL,
  key_characteristics TEXT[],
  key_directors       TEXT[],
  historical_context  TEXT,
  influenced_by       TEXT[],
  influenced          TEXT[],
  cultural_impact     TEXT,
  image_url           TEXT,
  created_at          TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════
-- Directors (filmmaker profiles)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS directors (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                  TEXT UNIQUE NOT NULL,
  name                  TEXT NOT NULL,
  birth_year            INTEGER,
  death_year            INTEGER,
  nationality           TEXT[],
  biography             TEXT,
  visual_style          TEXT,
  recurring_themes      TEXT[],
  key_collaborators     TEXT[],
  influences            TEXT[],
  influenced            TEXT[],
  signature_techniques  TEXT[],
  awards                TEXT[],
  photo_url             TEXT,
  movement_slugs        TEXT[],
  quote                 TEXT,
  created_at            TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════
-- Film Connections (influence graph)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS film_connections (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_movie_id   UUID REFERENCES movies(id) ON DELETE CASCADE,
  target_movie_id   UUID REFERENCES movies(id) ON DELETE CASCADE,
  connection_type   TEXT NOT NULL CHECK (connection_type IN (
    'inspired_by', 'remake_of', 'same_movement', 'spiritual_sequel',
    'response_to', 'technique_pioneer', 'thematic_link'
  )),
  description       TEXT,
  created_at        TIMESTAMPTZ DEFAULT now(),
  UNIQUE(source_movie_id, target_movie_id, connection_type)
);

-- ═══════════════════════════════════════════════════════════
-- Guided Journeys (curated learning paths)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS journeys (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            TEXT UNIQUE NOT NULL,
  title           TEXT NOT NULL,
  title_fr        TEXT NOT NULL,
  description     TEXT NOT NULL,
  category        TEXT NOT NULL CHECK (category IN ('movement', 'director', 'theme', 'skill')),
  difficulty      TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  estimated_hours INTEGER,
  cover_image_url TEXT,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS journey_steps (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journey_id      UUID REFERENCES journeys(id) ON DELETE CASCADE,
  movie_id        UUID REFERENCES movies(id) ON DELETE CASCADE,
  step_order      INTEGER NOT NULL,
  intro_text      TEXT,
  transition_text TEXT,
  UNIQUE(journey_id, step_order)
);

CREATE TABLE IF NOT EXISTS user_journeys (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  journey_id      UUID REFERENCES journeys(id) ON DELETE CASCADE,
  current_step    INTEGER DEFAULT 1,
  started_at      TIMESTAMPTZ DEFAULT now(),
  completed_at    TIMESTAMPTZ,
  UNIQUE(user_id, journey_id)
);

-- ═══════════════════════════════════════════════════════════
-- Cinema Glossary
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS glossary (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  term                TEXT UNIQUE NOT NULL,
  term_fr             TEXT NOT NULL,
  definition          TEXT NOT NULL,
  example_film_ids    UUID[],
  example_description TEXT,
  category            TEXT NOT NULL CHECK (category IN ('camera', 'editing', 'sound', 'narrative', 'theory', 'industry')),
  difficulty          TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  created_at          TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════
-- Daily Cinema Facts
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS daily_facts (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  month             INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  day               INTEGER NOT NULL CHECK (day BETWEEN 1 AND 31),
  year_event        INTEGER,
  fact_text         TEXT NOT NULL,
  fact_type         TEXT NOT NULL CHECK (fact_type IN ('release', 'birthday', 'award', 'event', 'death')),
  related_movie_id  UUID REFERENCES movies(id) ON DELETE SET NULL,
  related_director  TEXT,
  source            TEXT,
  created_at        TIMESTAMPTZ DEFAULT now()
);

-- ═══════════════════════════════════════════════════════════
-- Weekly Challenges
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS challenges (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  title_fr    TEXT NOT NULL,
  description TEXT NOT NULL,
  movie_ids   UUID[] NOT NULL,
  starts_at   TIMESTAMPTZ NOT NULL,
  ends_at     TIMESTAMPTZ NOT NULL,
  badge_key   TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_challenges (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id        UUID REFERENCES challenges(id) ON DELETE CASCADE,
  completed_movie_ids UUID[] DEFAULT '{}',
  completed_at        TIMESTAMPTZ,
  UNIQUE(user_id, challenge_id)
);

-- ═══════════════════════════════════════════════════════════
-- Row Level Security
-- ═══════════════════════════════════════════════════════════

-- Public read tables (educational content)
ALTER TABLE movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE directors ENABLE ROW LEVEL SECURITY;
ALTER TABLE film_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE journeys ENABLE ROW LEVEL SECURITY;
ALTER TABLE journey_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE glossary ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Movements are viewable by everyone" ON movements FOR SELECT USING (true);
CREATE POLICY "Directors are viewable by everyone" ON directors FOR SELECT USING (true);
CREATE POLICY "Film connections are viewable by everyone" ON film_connections FOR SELECT USING (true);
CREATE POLICY "Journeys are viewable by everyone" ON journeys FOR SELECT USING (true);
CREATE POLICY "Journey steps are viewable by everyone" ON journey_steps FOR SELECT USING (true);
CREATE POLICY "Glossary is viewable by everyone" ON glossary FOR SELECT USING (true);
CREATE POLICY "Daily facts are viewable by everyone" ON daily_facts FOR SELECT USING (true);
CREATE POLICY "Challenges are viewable by everyone" ON challenges FOR SELECT USING (true);

-- User-specific tables
ALTER TABLE user_journeys ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own journeys" ON user_journeys FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own journeys" ON user_journeys FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own journeys" ON user_journeys FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own challenges" ON user_challenges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own challenges" ON user_challenges FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own challenges" ON user_challenges FOR UPDATE USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- Indexes
-- ═══════════════════════════════════════════════════════════
CREATE INDEX idx_movements_slug ON movements (slug);
CREATE INDEX idx_directors_slug ON directors (slug);
CREATE INDEX idx_directors_name ON directors (name);
CREATE INDEX idx_film_connections_source ON film_connections (source_movie_id);
CREATE INDEX idx_film_connections_target ON film_connections (target_movie_id);
CREATE INDEX idx_journeys_slug ON journeys (slug);
CREATE INDEX idx_journeys_category ON journeys (category);
CREATE INDEX idx_journey_steps_journey ON journey_steps (journey_id, step_order);
CREATE INDEX idx_user_journeys_user ON user_journeys (user_id);
CREATE INDEX idx_glossary_category ON glossary (category, difficulty);
CREATE INDEX idx_daily_facts_date ON daily_facts (month, day);
CREATE INDEX idx_challenges_dates ON challenges (starts_at, ends_at);
CREATE INDEX idx_user_challenges_user ON user_challenges (user_id);
CREATE INDEX idx_movies_movement ON movies (movement);
