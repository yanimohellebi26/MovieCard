export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";

export type MovieStatus = "suggested" | "watching" | "watched";

export interface Movie {
  readonly id: string;
  readonly tmdb_id: number | null;
  readonly title: string;
  readonly original_title: string | null;
  readonly year: number;
  readonly director: string;
  readonly country: readonly string[];
  readonly genre: readonly string[];
  readonly synopsis: string | null;
  readonly poster_url: string | null;
  readonly backdrop_url: string | null;
  readonly runtime: number | null;
  readonly main_cast: readonly string[];
  readonly language: string | null;
  readonly imdb_rating: number | null;
  readonly cultural_note: string | null;
  readonly anecdotes_pre: readonly string[];
  readonly anecdotes_post: readonly string[];
  readonly analysis: string | null;
  readonly influences: readonly string[];
  readonly movement: string | null;
  readonly created_at: string;
}

export interface UserMovie {
  readonly id: string;
  readonly user_id: string;
  readonly movie_id: string;
  readonly status: MovieStatus;
  readonly rating: number | null;
  readonly comment: string | null;
  readonly suggested_at: string;
  readonly watched_at: string | null;
  readonly created_at: string;
}

export interface Card {
  readonly id: string;
  readonly user_id: string;
  readonly movie_id: string;
  readonly seed: number;
  readonly serial_number: number;
  readonly rarity: Rarity;
  readonly traits: CardTraits;
  readonly image_url: string | null;
  readonly created_at: string;
}

/** How the card was printed. Cards made before December 2026 hold older keys: read the seed instead. */
export interface CardTraits {
  readonly print?: string;
  readonly composition?: string;
  readonly paper?: string;
  readonly ink?: string;
}

export interface UserProfile {
  readonly id: string;
  readonly user_id: string;
  readonly display_name: string | null;
  readonly avatar_url: string | null;
  readonly created_at: string;
}

export interface Streak {
  readonly id: string;
  readonly user_id: string;
  readonly current_weekly: number;
  readonly best_weekly: number;
  readonly current_monthly: number;
  readonly best_monthly: number;
  readonly last_watched_at: string | null;
  readonly updated_at: string;
}

export interface Achievement {
  readonly id: string;
  readonly user_id: string;
  readonly badge_key: string;
  readonly badge_name: string;
  readonly description: string | null;
  readonly unlocked_at: string;
}

// ─── Education Types ─────────────────────────────────────

export interface PreWatchContext {
  readonly historical_context: string;
  readonly what_to_look_for: readonly string[];
  readonly viewing_tips: readonly string[];
  readonly movement_context: string;
  readonly director_context: string;
  readonly fun_fact: string;
}

export interface Movement {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly name_fr: string;
  readonly period: string;
  readonly country: readonly string[];
  readonly description: string;
  readonly key_characteristics: readonly string[];
  readonly key_directors: readonly string[];
  readonly historical_context: string | null;
  readonly influenced_by: readonly string[];
  readonly influenced: readonly string[];
  readonly cultural_impact: string | null;
  readonly image_url: string | null;
  readonly created_at: string;
}

export interface Director {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly birth_year: number | null;
  readonly death_year: number | null;
  readonly nationality: readonly string[];
  readonly biography: string | null;
  readonly visual_style: string | null;
  readonly recurring_themes: readonly string[];
  readonly key_collaborators: readonly string[];
  readonly influences: readonly string[];
  readonly influenced: readonly string[];
  readonly signature_techniques: readonly string[];
  readonly awards: readonly string[];
  readonly photo_url: string | null;
  readonly movement_slugs: readonly string[];
  readonly quote: string | null;
  readonly created_at: string;
}

export type ConnectionType =
  | "inspired_by"
  | "remake_of"
  | "same_movement"
  | "spiritual_sequel"
  | "response_to"
  | "technique_pioneer"
  | "thematic_link";

export interface FilmConnection {
  readonly id: string;
  readonly source_movie_id: string;
  readonly target_movie_id: string;
  readonly connection_type: ConnectionType;
  readonly description: string | null;
  readonly created_at: string;
}

export type JourneyCategory = "movement" | "director" | "theme" | "skill";
export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface Journey {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly title_fr: string;
  readonly description: string;
  readonly category: JourneyCategory;
  readonly difficulty: Difficulty;
  readonly estimated_hours: number | null;
  readonly cover_image_url: string | null;
  readonly created_at: string;
}

export interface JourneyStep {
  readonly id: string;
  readonly journey_id: string;
  readonly movie_id: string;
  readonly step_order: number;
  readonly intro_text: string | null;
  readonly transition_text: string | null;
}

export interface UserJourney {
  readonly id: string;
  readonly user_id: string;
  readonly journey_id: string;
  readonly current_step: number;
  readonly started_at: string;
  readonly completed_at: string | null;
}

export type GlossaryCategory = "camera" | "editing" | "sound" | "narrative" | "theory" | "industry";

export interface GlossaryTerm {
  readonly id: string;
  readonly term: string;
  readonly term_fr: string;
  readonly definition: string;
  readonly example_film_ids: readonly string[];
  readonly example_description: string | null;
  readonly category: GlossaryCategory;
  readonly difficulty: Difficulty;
  readonly created_at: string;
}

export type FactType = "release" | "birthday" | "award" | "event" | "death";

export interface DailyFact {
  readonly id: string;
  readonly month: number;
  readonly day: number;
  readonly year_event: number | null;
  readonly fact_text: string;
  readonly fact_type: FactType;
  readonly related_movie_id: string | null;
  readonly related_director: string | null;
  readonly source: string | null;
  readonly created_at: string;
}

export interface Challenge {
  readonly id: string;
  readonly title: string;
  readonly title_fr: string;
  readonly description: string;
  readonly movie_ids: readonly string[];
  readonly starts_at: string;
  readonly ends_at: string;
  readonly badge_key: string | null;
  readonly created_at: string;
}

export interface UserChallenge {
  readonly id: string;
  readonly user_id: string;
  readonly challenge_id: string;
  readonly completed_movie_ids: readonly string[];
  readonly completed_at: string | null;
}
