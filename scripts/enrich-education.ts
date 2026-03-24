/**
 * Batch enrichment script: generates education content via Gemini 2.5 Flash.
 *
 * Usage:
 *   npx tsx scripts/enrich-education.ts [mode]
 *
 * Modes:
 *   pre-watch    — Generate pre_watch_context + cultural_note for all movies
 *   directors    — Generate director profiles for all unique directors
 *   movements    — Generate movement descriptions for all movements
 *   connections  — Generate film connections between related movies
 *   all          — Run all modes sequentially (default)
 *
 * Requires env vars: GEMINI_API_KEY, NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */

import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
const geminiKey = process.env.GEMINI_API_KEY!

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}
if (!geminiKey) {
  console.error("Missing GEMINI_API_KEY")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function callGemini(prompt: string): Promise<string | null> {
  try {
    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 4096,
          responseMimeType: "application/json",
        },
      }),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error(`  Gemini error ${response.status}:`, errText.slice(0, 200))
      return null
    }

    const data = await response.json()
    return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null
  } catch (error) {
    console.error("  Gemini call failed:", (error as Error).message)
    return null
  }
}

// ═══════════════════════════════════════════════════════════
// Pre-watch context + cultural notes for movies
// ═══════════════════════════════════════════════════════════

async function enrichPreWatch() {
  console.log("\n══════ PRE-WATCH CONTEXT & CULTURAL NOTES ══════\n")

  const { data: movies, error } = await supabase
    .from("movies")
    .select("id, title, year, director, country, genre, synopsis, main_cast, movement, cultural_note, pre_watch_context")
    .order("year", { ascending: true })

  if (error || !movies) {
    console.error("Failed to fetch movies:", error?.message)
    return
  }

  const toEnrich = movies.filter(
    (m) => !m.pre_watch_context || !m.cultural_note
  )
  console.log(`${toEnrich.length} movies need enrichment (out of ${movies.length} total)\n`)

  for (let i = 0; i < toEnrich.length; i++) {
    const movie = toEnrich[i]
    console.log(`[${i + 1}/${toEnrich.length}] ${movie.title} (${movie.year})`)

    const prompt = `Tu es un professeur de cinéma passionné. Pour le film suivant, génère du contenu éducatif en français.

Film : "${movie.title}" (${movie.year})
Réalisateur : ${movie.director}
Genre : ${(movie.genre as string[]).join(", ")}
Pays : ${(movie.country as string[]).join(", ")}
${movie.movement ? `Mouvement : ${movie.movement}` : ""}
${movie.synopsis ? `Synopsis : ${(movie.synopsis as string).slice(0, 300)}` : ""}
${movie.main_cast ? `Acteurs : ${(movie.main_cast as string[]).slice(0, 5).join(", ")}` : ""}

Réponds UNIQUEMENT en JSON valide :
{
  "cultural_note": "Pourquoi ce film est important dans l'histoire du cinéma. 3-4 phrases. Son impact culturel, ses prix, son héritage.",
  "pre_watch_context": {
    "historical_context": "Le contexte historique/politique/culturel au moment de la création du film. 2-3 phrases.",
    "what_to_look_for": ["Élément technique ou narratif à observer 1", "Élément 2", "Élément 3"],
    "viewing_tips": ["Conseil de visionnage 1", "Conseil 2"],
    "movement_context": "Comment ce film s'inscrit dans son mouvement cinématographique. 1-2 phrases. Si pas de mouvement connu, parler du contexte stylistique.",
    "director_context": "Où ce film se situe dans la carrière du réalisateur. 1-2 phrases.",
    "fun_fact": "Un fait amusant ou surprenant sur le tournage ou la production. 1-2 phrases."
  }
}

Règles :
- Tout en français, ton passionné mais accessible.
- Pas de spoilers dans le contexte pré-visionnage.
- Les "what_to_look_for" doivent être des éléments concrets (techniques de caméra, choix de montage, performances d'acteurs).
- Informations VRAIES et vérifiables uniquement.`

    const text = await callGemini(prompt)
    await delay(1500) // Rate limiting

    if (!text) {
      console.log("  SKIP: Gemini returned null")
      continue
    }

    try {
      const parsed = JSON.parse(text)

      const update: Record<string, unknown> = {}
      if (!movie.cultural_note && parsed.cultural_note) {
        update.cultural_note = parsed.cultural_note
      }
      if (!movie.pre_watch_context && parsed.pre_watch_context) {
        update.pre_watch_context = parsed.pre_watch_context
      }

      if (Object.keys(update).length === 0) {
        console.log("  SKIP: Nothing to update")
        continue
      }

      const { error: updateError } = await supabase
        .from("movies")
        .update(update)
        .eq("id", movie.id)

      if (updateError) {
        console.error("  DB error:", updateError.message)
      } else {
        console.log("  OK")
      }
    } catch (parseError) {
      console.error("  Parse error:", (parseError as Error).message)
    }
  }
}

// ═══════════════════════════════════════════════════════════
// Director profiles
// ═══════════════════════════════════════════════════════════

async function enrichDirectors() {
  console.log("\n══════ DIRECTOR PROFILES ══════\n")

  // Get all unique directors from movies
  const { data: movies, error } = await supabase
    .from("movies")
    .select("director, country, genre, movement, year, title")
    .order("director")

  if (error || !movies) {
    console.error("Failed to fetch movies:", error?.message)
    return
  }

  // Group movies by director
  const directorMap = new Map<string, typeof movies>()
  for (const movie of movies) {
    const existing = directorMap.get(movie.director) ?? []
    directorMap.set(movie.director, [...existing, movie])
  }

  // Filter directors with 2+ films (or iconic single-film directors)
  const directors = Array.from(directorMap.entries())
    .filter(([, films]) => films.length >= 1)
    .sort((a, b) => b[1].length - a[1].length)

  // Check which already exist
  const { data: existingDirectors } = await supabase
    .from("directors")
    .select("name")

  const existingNames = new Set(
    (existingDirectors ?? []).map((d) => d.name)
  )

  const toCreate = directors.filter(([name]) => !existingNames.has(name))
  console.log(`${toCreate.length} directors to create (${existingNames.size} already exist)\n`)

  for (let i = 0; i < toCreate.length; i++) {
    const [name, films] = toCreate[i]
    console.log(`[${i + 1}/${toCreate.length}] ${name} (${films.length} films)`)

    const filmList = films
      .map((f) => `"${f.title}" (${f.year})`)
      .join(", ")
    const countries = [...new Set(films.flatMap((f) => f.country as string[]))]
    const movements = [...new Set(films.map((f) => f.movement).filter(Boolean))]

    const prompt = `Tu es un historien du cinéma. Génère un profil complet pour le réalisateur suivant, en français.

Réalisateur : ${name}
Nationalité probable : ${countries.join(", ")}
Films dans notre catalogue : ${filmList}
${movements.length > 0 ? `Mouvements associés : ${movements.join(", ")}` : ""}

Réponds UNIQUEMENT en JSON valide :
{
  "birth_year": 1930,
  "death_year": null,
  "nationality": ["Japonais"],
  "biography": "Biographie du réalisateur en 3-4 phrases. Sa carrière, son importance, son style.",
  "visual_style": "Description de son style visuel distinctif en 2-3 phrases.",
  "recurring_themes": ["Thème 1", "Thème 2", "Thème 3"],
  "key_collaborators": ["Acteur/trice ou collaborateur/trice clé 1", "Collaborateur 2"],
  "influences": ["Réalisateur ou mouvement qui l'a influencé 1", "Influence 2"],
  "influenced": ["Réalisateur qu'il/elle a influencé 1", "Influencé 2"],
  "signature_techniques": ["Technique de signature 1", "Technique 2"],
  "awards": ["Prix majeur 1", "Prix 2"],
  "quote": "Une citation célèbre du réalisateur ou à son sujet."
}

Règles :
- Tout en français.
- Biographie factuelle et passionnée.
- death_year = null si le réalisateur est encore vivant.
- Informations VRAIES uniquement.`

    const text = await callGemini(prompt)
    await delay(1500)

    if (!text) {
      console.log("  SKIP: Gemini returned null")
      continue
    }

    try {
      const parsed = JSON.parse(text)
      const slug = name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")

      const { error: insertError } = await supabase.from("directors").insert({
        slug,
        name,
        birth_year: parsed.birth_year ?? null,
        death_year: parsed.death_year ?? null,
        nationality: parsed.nationality ?? countries,
        biography: parsed.biography ?? null,
        visual_style: parsed.visual_style ?? null,
        recurring_themes: parsed.recurring_themes ?? [],
        key_collaborators: parsed.key_collaborators ?? [],
        influences: parsed.influences ?? [],
        influenced: parsed.influenced ?? [],
        signature_techniques: parsed.signature_techniques ?? [],
        awards: parsed.awards ?? [],
        photo_url: null,
        movement_slugs: movements.map((m) =>
          (m as string)
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")
        ),
        quote: parsed.quote ?? null,
      })

      if (insertError) {
        console.error("  DB error:", insertError.message)
      } else {
        console.log("  OK")
      }
    } catch (parseError) {
      console.error("  Parse error:", (parseError as Error).message)
    }
  }
}

// ═══════════════════════════════════════════════════════════
// Film movements
// ═══════════════════════════════════════════════════════════

const MOVEMENTS = [
  { slug: "silent-era", name: "Silent Era", name_fr: "Cinéma muet", period: "1895-1927", country: ["France", "USA", "Germany"] },
  { slug: "german-expressionism", name: "German Expressionism", name_fr: "Expressionnisme allemand", period: "1920-1930", country: ["Germany"] },
  { slug: "soviet-montage", name: "Soviet Montage", name_fr: "Montage soviétique", period: "1924-1930", country: ["Russia"] },
  { slug: "classic-hollywood", name: "Classic Hollywood", name_fr: "Hollywood classique", period: "1930-1960", country: ["USA"] },
  { slug: "film-noir", name: "Film Noir", name_fr: "Film noir", period: "1940-1958", country: ["USA"] },
  { slug: "neorealism", name: "Italian Neorealism", name_fr: "Néoréalisme italien", period: "1943-1955", country: ["Italy"] },
  { slug: "japanese-golden-age", name: "Japanese Golden Age", name_fr: "Âge d'or japonais", period: "1950-1965", country: ["Japan"] },
  { slug: "nouvelle-vague", name: "French New Wave", name_fr: "Nouvelle Vague", period: "1958-1968", country: ["France"] },
  { slug: "british-new-wave", name: "British New Wave", name_fr: "Free Cinema britannique", period: "1956-1963", country: ["UK"] },
  { slug: "czech-new-wave", name: "Czech New Wave", name_fr: "Nouvelle vague tchèque", period: "1963-1968", country: ["Czech Republic"] },
  { slug: "new-hollywood", name: "New Hollywood", name_fr: "Nouvel Hollywood", period: "1967-1980", country: ["USA"] },
  { slug: "new-german-cinema", name: "New German Cinema", name_fr: "Nouveau cinéma allemand", period: "1962-1982", country: ["Germany"] },
  { slug: "hong-kong-new-wave", name: "Hong Kong New Wave", name_fr: "Nouvelle vague hongkongaise", period: "1979-1995", country: ["Hong Kong"] },
  { slug: "iranian-new-wave", name: "Iranian New Wave", name_fr: "Nouvelle vague iranienne", period: "1960-present", country: ["Iran"] },
  { slug: "dogme-95", name: "Dogme 95", name_fr: "Dogme 95", period: "1995-2005", country: ["Denmark"] },
  { slug: "romanian-new-wave", name: "Romanian New Wave", name_fr: "Nouvelle vague roumaine", period: "2001-present", country: ["Romania"] },
  { slug: "korean-new-wave", name: "Korean New Wave", name_fr: "Nouvelle vague coréenne", period: "1998-present", country: ["South Korea"] },
  { slug: "indian-parallel-cinema", name: "Indian Parallel Cinema", name_fr: "Cinéma parallèle indien", period: "1950-1990", country: ["India"] },
  { slug: "third-cinema", name: "Third Cinema", name_fr: "Tiers-Cinéma", period: "1960-1980", country: ["Argentina", "Brazil", "Senegal"] },
  { slug: "african-cinema", name: "African Cinema", name_fr: "Cinéma africain", period: "1960-present", country: ["Senegal", "Mauritania", "Nigeria"] },
  { slug: "australian-new-wave", name: "Australian New Wave", name_fr: "Nouvelle vague australienne", period: "1970-1985", country: ["Australia"] },
  { slug: "taiwanese-new-cinema", name: "Taiwanese New Cinema", name_fr: "Nouveau cinéma taïwanais", period: "1982-present", country: ["Taiwan"] },
]

async function enrichMovements() {
  console.log("\n══════ FILM MOVEMENTS ══════\n")

  const { data: existing } = await supabase.from("movements").select("slug")
  const existingSlugs = new Set((existing ?? []).map((m) => m.slug))

  const toCreate = MOVEMENTS.filter((m) => !existingSlugs.has(m.slug))
  console.log(`${toCreate.length} movements to create (${existingSlugs.size} already exist)\n`)

  for (let i = 0; i < toCreate.length; i++) {
    const movement = toCreate[i]
    console.log(`[${i + 1}/${toCreate.length}] ${movement.name_fr}`)

    const prompt = `Tu es un historien du cinéma. Génère une description complète du mouvement cinématographique suivant, en français.

Mouvement : ${movement.name_fr} (${movement.name})
Période : ${movement.period}
Pays : ${movement.country.join(", ")}

Réponds UNIQUEMENT en JSON valide :
{
  "description": "Description riche du mouvement en 3-4 paragraphes. Origines, caractéristiques, films clés, héritage. Ton passionné et accessible.",
  "key_characteristics": ["Caractéristique 1", "Caractéristique 2", "Caractéristique 3", "Caractéristique 4", "Caractéristique 5"],
  "key_directors": ["Réalisateur clé 1", "Réalisateur 2", "Réalisateur 3"],
  "historical_context": "Le contexte historique et social qui a donné naissance à ce mouvement. 2-3 phrases.",
  "influenced_by": ["Mouvement ou courant précédent qui a influencé celui-ci"],
  "influenced": ["Mouvement ou courant postérieur influencé par celui-ci"],
  "cultural_impact": "L'impact durable de ce mouvement sur le cinéma mondial. 2-3 phrases."
}

Règles :
- Tout en français, ton de professeur passionné.
- Description riche avec exemples concrets de films.
- Informations VRAIES uniquement.
- influenced_by et influenced doivent être des noms de mouvements, pas de films.`

    const text = await callGemini(prompt)
    await delay(1500)

    if (!text) {
      console.log("  SKIP: Gemini returned null")
      continue
    }

    try {
      const parsed = JSON.parse(text)

      const { error: insertError } = await supabase.from("movements").insert({
        ...movement,
        description: parsed.description ?? "",
        key_characteristics: parsed.key_characteristics ?? [],
        key_directors: parsed.key_directors ?? [],
        historical_context: parsed.historical_context ?? null,
        influenced_by: parsed.influenced_by ?? [],
        influenced: parsed.influenced ?? [],
        cultural_impact: parsed.cultural_impact ?? null,
        image_url: null,
      })

      if (insertError) {
        console.error("  DB error:", insertError.message)
      } else {
        console.log("  OK")
      }
    } catch (parseError) {
      console.error("  Parse error:", (parseError as Error).message)
    }
  }
}

// ═══════════════════════════════════════════════════════════
// Film connections
// ═══════════════════════════════════════════════════════════

async function enrichConnections() {
  console.log("\n══════ FILM CONNECTIONS ══════\n")

  const { data: movies, error } = await supabase
    .from("movies")
    .select("id, title, year, director, genre, country, movement")
    .order("year")

  if (error || !movies) {
    console.error("Failed to fetch movies:", error?.message)
    return
  }

  // Check existing connections count
  const { count } = await supabase
    .from("film_connections")
    .select("id", { count: "exact", head: true })

  if ((count ?? 0) > 100) {
    console.log(`Already have ${count} connections. Skipping.\n`)
    return
  }

  // Process in batches of 10 films at a time
  const batchSize = 10
  for (let batch = 0; batch < movies.length; batch += batchSize) {
    const batchMovies = movies.slice(batch, batch + batchSize)
    const movieList = batchMovies
      .map((m) => `- ID:${m.id} "${m.title}" (${m.year}) dir:${m.director} [${(m.genre as string[]).join(",")}] ${m.movement ?? ""}`)
      .join("\n")

    const allMoviesTitles = movies
      .map((m) => `ID:${m.id} "${m.title}" (${m.year}) dir:${m.director}`)
      .join("\n")

    console.log(`[Batch ${Math.floor(batch / batchSize) + 1}/${Math.ceil(movies.length / batchSize)}] Processing ${batchMovies.map((m) => m.title).join(", ")}`)

    const prompt = `Tu es un expert en histoire du cinéma. Pour les films suivants, identifie les connexions (influences, remakes, liens thématiques) avec TOUS les autres films de notre catalogue.

FILMS À ANALYSER :
${movieList}

CATALOGUE COMPLET :
${allMoviesTitles}

Réponds UNIQUEMENT en JSON valide — un tableau de connexions :
[
  {
    "source_id": "uuid-du-film-source",
    "target_id": "uuid-du-film-cible",
    "type": "inspired_by",
    "description": "Description courte de la connexion en français"
  }
]

Types de connexion possibles :
- "inspired_by" : le film source est inspiré par le film cible
- "remake_of" : le film source est un remake du film cible
- "spiritual_sequel" : suite spirituelle ou continuation thématique
- "response_to" : réponse artistique ou culturelle
- "technique_pioneer" : le film source a innové une technique reprise par le cible
- "thematic_link" : lien thématique fort

Règles :
- UTILISE UNIQUEMENT les IDs exacts du catalogue ci-dessus.
- Maximum 5 connexions par film analysé.
- Connexions VRAIES et documentées uniquement.
- Si un film n'a pas de connexion évidente dans le catalogue, ne force pas.
- description en français, 1 phrase max.`

    const text = await callGemini(prompt)
    await delay(2000)

    if (!text) {
      console.log("  SKIP: Gemini returned null")
      continue
    }

    try {
      const connections = JSON.parse(text) as Array<{
        source_id: string
        target_id: string
        type: string
        description: string
      }>

      if (!Array.isArray(connections)) {
        console.log("  SKIP: Not an array")
        continue
      }

      const validTypes = new Set([
        "inspired_by", "remake_of", "same_movement", "spiritual_sequel",
        "response_to", "technique_pioneer", "thematic_link",
      ])
      const movieIds = new Set(movies.map((m) => m.id))

      let inserted = 0
      for (const conn of connections) {
        if (
          !movieIds.has(conn.source_id) ||
          !movieIds.has(conn.target_id) ||
          !validTypes.has(conn.type) ||
          conn.source_id === conn.target_id
        ) {
          continue
        }

        const { error: insertError } = await supabase
          .from("film_connections")
          .upsert(
            {
              source_movie_id: conn.source_id,
              target_movie_id: conn.target_id,
              connection_type: conn.type,
              description: conn.description ?? null,
            },
            { onConflict: "source_movie_id,target_movie_id,connection_type" }
          )

        if (!insertError) inserted++
      }

      console.log(`  OK: ${inserted} connections inserted`)
    } catch (parseError) {
      console.error("  Parse error:", (parseError as Error).message)
    }
  }
}

// ═══════════════════════════════════════════════════════════
// Glossary — 100+ cinema terms
// ═══════════════════════════════════════════════════════════

const GLOSSARY_CATEGORIES = [
  {
    category: "camera",
    terms: [
      "Mise en scène", "Plan-séquence", "Champ/contre-champ", "Plongée", "Contre-plongée",
      "Travelling", "Panoramique", "Steadicam", "Profondeur de champ", "Cadrage",
      "Hors-champ", "Point de vue subjectif", "Gros plan", "Plan américain", "Plan d'ensemble",
      "Objectif grand-angle", "Téléobjectif", "Caméra épaule", "Dolly zoom", "Plan zénithal",
    ],
  },
  {
    category: "editing",
    terms: [
      "Montage", "Montage parallèle", "Faux raccord", "Jump cut", "Match cut",
      "Fondu enchaîné", "Fondu au noir", "Ellipse", "Flash-back", "Flash-forward",
      "Split screen", "Montage alterné", "Raccord regard", "Raccord mouvement",
      "Montage rythmique", "Cross-cutting", "Smash cut", "Montage soviétique", "Kuleshov effect",
    ],
  },
  {
    category: "sound",
    terms: [
      "Son diégétique", "Son extra-diégétique", "Voix off", "Bande sonore", "Leitmotiv",
      "Son direct", "Bruitage", "Sound design", "Musique d'ambiance", "Silence dramatique",
      "Son synchrone", "Foley",
    ],
  },
  {
    category: "narrative",
    terms: [
      "MacGuffin", "Deus ex machina", "Twist", "Red herring", "Narrateur non fiable",
      "Quatrième mur", "Mise en abyme", "In medias res", "Arc narratif", "Sous-texte",
      "Flashback non linéaire", "Voix over", "Storyline", "Climax", "Dénouement",
      "Foreshadowing", "Motif récurrent",
    ],
  },
  {
    category: "theory",
    terms: [
      "Théorie des auteurs", "Male gaze", "Diégèse", "Cinéma vérité",
      "Réalisme", "Formalisme", "Néo-formalisme", "Sémiotique du cinéma",
      "Effet de réel", "Distanciation brechtienne", "Surcadrage", "Haptique",
    ],
  },
  {
    category: "industry",
    terms: [
      "Rushes", "Director's cut", "Final cut", "Storyboard",
      "Pré-production", "Post-production", "Étalonnage", "Mixage",
      "Box-office", "Festival", "Distribution", "Premier plan",
      "Casting", "Screenplay", "Pitch", "Blockbuster", "Film indépendant",
    ],
  },
]

async function enrichGlossary() {
  console.log("\n══════ CINEMA GLOSSARY ══════\n")

  // Check how many terms already exist
  const { count } = await supabase
    .from("glossary")
    .select("id", { count: "exact", head: true })

  if ((count ?? 0) > 50) {
    console.log(`Already have ${count} glossary terms. Skipping.\n`)
    return
  }

  // Fetch films for examples
  const { data: movies } = await supabase
    .from("movies")
    .select("id, title, year, director")
    .order("year")

  const movieList = (movies ?? [])
    .map((m) => `ID:${m.id} "${m.title}" (${m.year}) dir:${m.director}`)
    .join("\n")

  for (const cat of GLOSSARY_CATEGORIES) {
    console.log(`\n--- Category: ${cat.category} (${cat.terms.length} terms) ---\n`)

    // Process terms in batches of 8
    for (let i = 0; i < cat.terms.length; i += 8) {
      const batchTerms = cat.terms.slice(i, i + 8)
      console.log(`[${i + 1}-${Math.min(i + 8, cat.terms.length)}/${cat.terms.length}] ${batchTerms.join(", ")}`)

      const prompt = `Tu es un professeur de cinéma. Génère les définitions pour ces termes de vocabulaire cinématographique.

TERMES : ${batchTerms.join(", ")}
CATÉGORIE : ${cat.category}

CATALOGUE DE FILMS (pour les exemples) :
${movieList}

Réponds UNIQUEMENT en JSON valide — un tableau :
[
  {
    "term": "Nom du terme en anglais/français standard",
    "term_fr": "Nom du terme en français",
    "definition": "Définition claire et pédagogique en français (2-3 phrases). Accessible mais précise. Inclure un exemple concret tiré du cinéma.",
    "example_film_ids": ["uuid-1", "uuid-2"],
    "example_description": "Explication de comment le terme s'applique dans ces films (en français, 1-2 phrases)",
    "difficulty": "beginner|intermediate|advanced"
  }
]

Règles :
- Définitions en français, engageantes et instructives
- UTILISE UNIQUEMENT les IDs de films du catalogue ci-dessus pour example_film_ids
- 1 à 3 films exemples par terme
- difficulty : beginner pour les termes courants, intermediate pour les techniques, advanced pour la théorie
- Si un terme n'a pas d'exemple évident dans le catalogue, utilise un tableau vide pour example_film_ids`

      const text = await callGemini(prompt)
      await delay(2000)

      if (!text) {
        console.log("  SKIP: Gemini returned null")
        continue
      }

      try {
        const terms = JSON.parse(text) as Array<{
          term: string
          term_fr: string
          definition: string
          example_film_ids: string[]
          example_description: string
          difficulty: string
        }>

        if (!Array.isArray(terms)) {
          console.log("  SKIP: Not an array")
          continue
        }

        let inserted = 0
        for (const t of terms) {
          const { error: insertError } = await supabase
            .from("glossary")
            .upsert(
              {
                term: t.term,
                term_fr: t.term_fr ?? t.term,
                definition: t.definition,
                example_film_ids: t.example_film_ids ?? [],
                example_description: t.example_description ?? null,
                category: cat.category,
                difficulty: ["beginner", "intermediate", "advanced"].includes(t.difficulty) ? t.difficulty : "intermediate",
              },
              { onConflict: "term" }
            )

          if (!insertError) inserted++
          else console.log(`  DB error for "${t.term}": ${insertError.message}`)
        }

        console.log(`  OK: ${inserted} terms inserted`)
      } catch (parseError) {
        console.error("  Parse error:", (parseError as Error).message)
      }
    }
  }
}

// ═══════════════════════════════════════════════════════════
// Daily Facts — 365 cinema facts
// ═══════════════════════════════════════════════════════════

async function enrichDailyFacts() {
  console.log("\n══════ DAILY CINEMA FACTS ══════\n")

  const { count } = await supabase
    .from("daily_facts")
    .select("id", { count: "exact", head: true })

  if ((count ?? 0) > 100) {
    console.log(`Already have ${count} daily facts. Skipping.\n`)
    return
  }

  // Fetch films for linking
  const { data: movies } = await supabase
    .from("movies")
    .select("id, title, year, director")
    .order("year")

  const movieList = (movies ?? [])
    .map((m) => `ID:${m.id} "${m.title}" (${m.year}) dir:${m.director}`)
    .join("\n")

  // Generate facts month by month
  const MONTHS = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
  ]

  for (let month = 1; month <= 12; month++) {
    const daysInMonth = new Date(2024, month, 0).getDate()

    console.log(`\n--- ${MONTHS[month - 1]} (${daysInMonth} jours) ---\n`)

    // Process in batches of ~10 days
    for (let startDay = 1; startDay <= daysInMonth; startDay += 10) {
      const endDay = Math.min(startDay + 9, daysInMonth)
      console.log(`[${MONTHS[month - 1]} ${startDay}-${endDay}]`)

      const prompt = `Tu es un historien du cinéma. Génère un fait cinématographique marquant pour chaque jour du ${startDay} au ${endDay} ${MONTHS[month - 1]}.

CATALOGUE DE FILMS (pour lier si possible) :
${movieList}

Réponds UNIQUEMENT en JSON valide — un tableau :
[
  {
    "month": ${month},
    "day": 1,
    "year_event": 1960,
    "fact_text": "Le fait en français, engageant et instructif (2-3 phrases)",
    "fact_type": "release|birthday|award|event|death",
    "related_movie_id": "uuid-ou-null",
    "related_director": "Nom du réalisateur concerné ou null",
    "source": "Source ou contexte historique court"
  }
]

Règles :
- Un fait par jour, du ${startDay} au ${endDay} ${MONTHS[month - 1]}
- Mélange les types : sorties de films, naissances de réalisateurs, remises de prix, événements historiques du cinéma, décès
- fact_text en français, captivant, 2-3 phrases
- Si un film de notre catalogue est lié, utilise son ID exact
- Si aucun film n'est lié, mets null pour related_movie_id
- Privilégie les événements réels et vérifiables
- Inclure des événements de toutes les époques (pas seulement récents)`

      const text = await callGemini(prompt)
      await delay(2500)

      if (!text) {
        console.log("  SKIP: Gemini returned null")
        continue
      }

      try {
        const facts = JSON.parse(text) as Array<{
          month: number
          day: number
          year_event: number | null
          fact_text: string
          fact_type: string
          related_movie_id: string | null
          related_director: string | null
          source: string | null
        }>

        if (!Array.isArray(facts)) {
          console.log("  SKIP: Not an array")
          continue
        }

        const validTypes = new Set(["release", "birthday", "award", "event", "death"])
        const movieIds = new Set((movies ?? []).map((m) => m.id))
        let inserted = 0

        for (const fact of facts) {
          const relatedId = fact.related_movie_id && movieIds.has(fact.related_movie_id)
            ? fact.related_movie_id
            : null

          const { error: insertError } = await supabase
            .from("daily_facts")
            .insert({
              month: fact.month ?? month,
              day: fact.day,
              year_event: fact.year_event ?? null,
              fact_text: fact.fact_text,
              fact_type: validTypes.has(fact.fact_type) ? fact.fact_type : "event",
              related_movie_id: relatedId,
              related_director: fact.related_director ?? null,
              source: fact.source ?? null,
            })

          if (!insertError) inserted++
          else if (!insertError.message.includes("duplicate")) {
            console.log(`  DB error: ${insertError.message}`)
          }
        }

        console.log(`  OK: ${inserted} facts inserted`)
      } catch (parseError) {
        console.error("  Parse error:", (parseError as Error).message)
      }
    }
  }
}

// ═══════════════════════════════════════════════════════════
// Main
// ═══════════════════════════════════════════════════════════

async function main() {
  const mode = process.argv[2] ?? "all"

  console.log(`\n🎬 MovieCard Education Enrichment — Mode: ${mode}\n`)

  switch (mode) {
    case "pre-watch":
      await enrichPreWatch()
      break
    case "directors":
      await enrichDirectors()
      break
    case "movements":
      await enrichMovements()
      break
    case "connections":
      await enrichConnections()
      break
    case "glossary":
      await enrichGlossary()
      break
    case "daily-facts":
      await enrichDailyFacts()
      break
    case "all":
      await enrichMovements()
      await enrichDirectors()
      await enrichPreWatch()
      await enrichConnections()
      await enrichGlossary()
      await enrichDailyFacts()
      break
    default:
      console.error(`Unknown mode: ${mode}`)
      console.log("Usage: npx tsx scripts/enrich-education.ts [pre-watch|directors|movements|connections|glossary|daily-facts|all]")
      process.exit(1)
  }

  console.log("\n✅ Done!\n")
}

main().catch(console.error)
