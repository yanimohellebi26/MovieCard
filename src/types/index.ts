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

export interface CardTraits {
  readonly background: string;
  readonly border: string;
  readonly palette: readonly string[];
  readonly holo_effect: string;
  readonly texture: string;
  readonly accent: string;
  readonly typography: string;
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
