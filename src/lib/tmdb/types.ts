export interface TmdbSearchResult {
  readonly id: number;
  readonly title: string;
  readonly original_title: string;
  readonly overview: string;
  readonly poster_path: string | null;
  readonly backdrop_path: string | null;
  readonly release_date: string;
  readonly vote_average: number;
  readonly genre_ids: readonly number[];
  readonly original_language: string;
}

export interface TmdbMovieDetails {
  readonly id: number;
  readonly title: string;
  readonly original_title: string;
  readonly overview: string;
  readonly poster_path: string | null;
  readonly backdrop_path: string | null;
  readonly release_date: string;
  readonly runtime: number | null;
  readonly vote_average: number;
  readonly genres: readonly { id: number; name: string }[];
  readonly production_countries: readonly { iso_3166_1: string; name: string }[];
  readonly original_language: string;
  readonly credits?: {
    readonly cast: readonly TmdbCastMember[];
    readonly crew: readonly TmdbCrewMember[];
  };
}

export interface TmdbCastMember {
  readonly id: number;
  readonly name: string;
  readonly character: string;
  readonly order: number;
}

export interface TmdbCrewMember {
  readonly id: number;
  readonly name: string;
  readonly job: string;
  readonly department: string;
}

export interface TmdbSearchResponse {
  readonly results: readonly TmdbSearchResult[];
  readonly total_results: number;
}
