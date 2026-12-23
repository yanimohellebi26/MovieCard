/** Same TMDB picture in another width: lists do not need the 1280 px still. */
export function tmdbImage(url: string, width: "w342" | "w500" | "w780" | "w1280"): string {
  return url.replace(/\/t\/p\/w\d+\//, `/t/p/${width}/`)
}
