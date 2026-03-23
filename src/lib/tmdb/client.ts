import type { TmdbMovieDetails, TmdbSearchResponse } from "./types";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

function getHeaders(): HeadersInit {
  const token = process.env.TMDB_ACCESS_TOKEN;
  if (!token) {
    throw new Error("TMDB_ACCESS_TOKEN is not set");
  }
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export async function searchMovie(
  title: string,
  year?: number
): Promise<TmdbSearchResponse> {
  const params = new URLSearchParams({ query: title });
  if (year) {
    params.set("year", String(year));
  }
  const res = await fetch(
    `${TMDB_BASE_URL}/search/movie?${params.toString()}`,
    { headers: getHeaders() }
  );
  if (!res.ok) {
    throw new Error(`TMDB search failed: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

export async function getMovieDetails(
  tmdbId: number
): Promise<TmdbMovieDetails> {
  const res = await fetch(
    `${TMDB_BASE_URL}/movie/${tmdbId}?append_to_response=credits`,
    { headers: getHeaders() }
  );
  if (!res.ok) {
    throw new Error(
      `TMDB movie details failed: ${res.status} ${res.statusText}`
    );
  }
  return res.json();
}

export function getPosterUrl(
  path: string | null,
  size: "w185" | "w342" | "w500" | "w780" | "original" = "w500"
): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getBackdropUrl(
  path: string | null,
  size: "w780" | "w1280" | "original" = "w1280"
): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}
