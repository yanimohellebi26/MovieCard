-- MovieCard Database Schema
-- Run this in the Supabase SQL Editor

-- Films curatés (chefs-d'œuvre du cinéma mondial)
CREATE TABLE movies (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tmdb_id         INTEGER UNIQUE,
  title           TEXT NOT NULL,
  original_title  TEXT,
  year            INTEGER NOT NULL,
  director        TEXT NOT NULL,
  country         TEXT[] NOT NULL,
  genre           TEXT[] NOT NULL,
  synopsis        TEXT,
  poster_url      TEXT,
  backdrop_url    TEXT,
  runtime         INTEGER,
  main_cast       TEXT[],
  language        TEXT,
  imdb_rating     NUMERIC(3,1),
  cultural_note   TEXT,
  anecdotes_pre   JSONB DEFAULT '[]',
  anecdotes_post  JSONB DEFAULT '[]',
  analysis        TEXT,
  influences      TEXT[],
  movement        TEXT,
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

-- Films de l'utilisateur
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

-- Cards collectibles
CREATE TABLE cards (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  movie_id      UUID REFERENCES movies(id) ON DELETE CASCADE,
  seed          BIGINT NOT NULL,
  serial_number INTEGER NOT NULL,
  rarity        TEXT CHECK (rarity IN ('common', 'uncommon', 'rare', 'epic', 'legendary')),
  traits        JSONB NOT NULL,
  image_url     TEXT,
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
  badge_key     TEXT NOT NULL,
  badge_name    TEXT NOT NULL,
  description   TEXT,
  unlocked_at   TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, badge_key)
);

-- Row Level Security

ALTER TABLE movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;

-- Movies: readable by everyone
CREATE POLICY "Movies are viewable by everyone"
  ON movies FOR SELECT
  USING (true);

-- User profiles: users can only access their own
CREATE POLICY "Users can view their own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can insert their own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- User movies: users can only access their own
CREATE POLICY "Users can view their own movies"
  ON user_movies FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own movies"
  ON user_movies FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own movies"
  ON user_movies FOR UPDATE
  USING (auth.uid() = user_id);

-- Cards: users can view their own, everyone can view for gallery
CREATE POLICY "Users can view their own cards"
  ON cards FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cards"
  ON cards FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Streaks: users can only access their own
CREATE POLICY "Users can view their own streaks"
  ON streaks FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own streaks"
  ON streaks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own streaks"
  ON streaks FOR UPDATE
  USING (auth.uid() = user_id);

-- Achievements: users can only access their own
CREATE POLICY "Users can view their own achievements"
  ON achievements FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own achievements"
  ON achievements FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Trigger: auto-create profile + streak on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.user_profiles (user_id, display_name)
  VALUES (new.id, new.raw_user_meta_data->>'display_name');
  INSERT INTO public.streaks (user_id) VALUES (new.id);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

REVOKE EXECUTE ON FUNCTION handle_new_user() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Indexes for performance
CREATE INDEX idx_movies_genre ON movies USING GIN (genre);
CREATE INDEX idx_movies_country ON movies USING GIN (country);
CREATE INDEX idx_movies_year ON movies (year);
CREATE INDEX idx_movies_director ON movies (director);
CREATE INDEX idx_user_movies_user ON user_movies (user_id);
CREATE INDEX idx_user_movies_status ON user_movies (user_id, status);
CREATE INDEX idx_cards_user ON cards (user_id);
CREATE INDEX idx_achievements_user ON achievements (user_id);
