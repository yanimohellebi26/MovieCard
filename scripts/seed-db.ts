/**
 * Seed script: enriches movies via TMDB API and inserts into Supabase.
 *
 * Usage:
 *   npx tsx scripts/seed-db.ts
 *
 * Requires env vars: TMDB_ACCESS_TOKEN, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from "@supabase/supabase-js";
import { seedMovies, type SeedMovie } from "../src/data/seed-movies";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const tmdbToken = process.env.TMDB_ACCESS_TOKEN;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}
if (!tmdbToken) {
  console.error("Missing TMDB_ACCESS_TOKEN");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const tmdbHeaders: HeadersInit = {
  Authorization: `Bearer ${tmdbToken}`,
  "Content-Type": "application/json",
};

async function searchTmdb(title: string, year: number) {
  const params = new URLSearchParams({ query: title, year: String(year) });
  const res = await fetch(`${TMDB_BASE_URL}/search/movie?${params}`, {
    headers: tmdbHeaders,
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.results?.[0] ?? null;
}

async function getTmdbDetails(tmdbId: number) {
  const res = await fetch(
    `${TMDB_BASE_URL}/movie/${tmdbId}?append_to_response=credits`,
    { headers: tmdbHeaders }
  );
  if (!res.ok) return null;
  return res.json();
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function enrichAndInsert(seed: SeedMovie, index: number) {
  console.log(`[${index + 1}/${seedMovies.length}] ${seed.title} (${seed.year})`);

  const searchResult = await searchTmdb(seed.title, seed.year);
  await delay(250); // respect TMDB rate limits

  let details = null;
  if (searchResult?.id) {
    details = await getTmdbDetails(searchResult.id);
    await delay(250);
  }

  const mainCast = details?.credits?.cast
    ?.slice(0, 5)
    .map((c: { name: string }) => c.name) ?? [];

  const movie = {
    tmdb_id: details?.id ?? seed.tmdb_id ?? null,
    title: seed.title,
    original_title: seed.original_title ?? details?.original_title ?? null,
    year: seed.year,
    director: seed.director,
    country: seed.country,
    genre: seed.genre,
    synopsis: details?.overview ?? null,
    poster_url: details?.poster_path
      ? `${TMDB_IMAGE_BASE}/w500${details.poster_path}`
      : null,
    backdrop_url: details?.backdrop_path
      ? `${TMDB_IMAGE_BASE}/w1280${details.backdrop_path}`
      : null,
    runtime: details?.runtime ?? null,
    main_cast: mainCast,
    language: seed.language ?? details?.original_language ?? null,
    imdb_rating: details?.vote_average
      ? Math.round(details.vote_average * 10) / 10
      : null,
    movement: seed.movement ?? null,
  };

  // If we have a tmdb_id, upsert on that. Otherwise check if title+year already exists.
  if (movie.tmdb_id) {
    const { error } = await supabase
      .from("movies")
      .upsert(movie, { onConflict: "tmdb_id" });

    if (error) {
      console.error(`  Error inserting ${seed.title}:`, error.message);
    } else {
      console.log(`  OK: ${seed.title} (TMDB: ${movie.tmdb_id})`);
    }
  } else {
    // Check for existing movie by title + year to avoid duplicates
    const { data: existing } = await supabase
      .from("movies")
      .select("id")
      .eq("title", seed.title)
      .eq("year", seed.year)
      .limit(1);

    if (existing && existing.length > 0) {
      console.log(`  SKIP (exists): ${seed.title}`);
    } else {
      const { error } = await supabase.from("movies").insert(movie);
      if (error) {
        console.error(`  Error inserting ${seed.title}:`, error.message);
      } else {
        console.log(`  OK: ${seed.title} (no TMDB match)`);
      }
    }
  }
}

async function main() {
  console.log(`Seeding ${seedMovies.length} movies...\n`);

  for (let i = 0; i < seedMovies.length; i++) {
    await enrichAndInsert(seedMovies[i], i);
  }

  console.log("\nDone!");
}

main().catch(console.error);
