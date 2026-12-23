export interface UserStats {
  readonly totalWatched: number
  readonly uniqueCountries: number
  readonly uniqueGenres: number
  readonly uniqueLanguages: number
  readonly pre1970Count: number
  readonly pre1930Count: number
  readonly post2010Count: number
  readonly maxDirectorCount: number
  readonly maxWeekendCount: number
  readonly commentsCount: number
  readonly bestWeekly: number
  readonly totalCards: number
  readonly legendaryCards: number
  readonly epicCards: number
  readonly rareCards: number
  // Movement counts
  readonly movementCounts: ReadonlyMap<string, number>
  // Director counts
  readonly directorCounts: ReadonlyMap<string, number>
  // Era/decade counts
  readonly decadeCounts: ReadonlyMap<number, number>
  // Journey stats
  readonly completedJourneys: number
  readonly startedJourneys: number
  // Runtime
  readonly longestFilmRuntime: number
  readonly totalRuntimeMinutes: number
  // Challenge stats
  readonly completedChallenges: number
  // Weekly binge
  readonly maxFilmsInWeek: number
}

export interface BadgeDefinition {
  readonly key: string
  readonly name: string
  readonly description: string
  readonly check: (stats: UserStats) => boolean
  readonly category: "milestone" | "exploration" | "movement" | "director" | "era" | "engagement" | "collection" | "challenge"
}

// ─── Helper to check movement count ────────────────────
function hasMovement(stats: UserStats, slug: string, min: number): boolean {
  return (stats.movementCounts.get(slug) ?? 0) >= min
}

function hasDirector(stats: UserStats, name: string, min: number): boolean {
  return (stats.directorCounts.get(name) ?? 0) >= min
}

export const BADGES: BadgeDefinition[] = [
  // ═══════════════════════════════════════════════════════
  // MILESTONES (5)
  // ═══════════════════════════════════════════════════════
  {
    key: "first_step",
    name: "Premier pas",
    description: "Regarder son 1er film",
    category: "milestone",
    check: (s) => s.totalWatched >= 1,
  },
  {
    key: "cinephile_10",
    name: "Cinéphile",
    description: "10 films vus",
    category: "milestone",
    check: (s) => s.totalWatched >= 10,
  },
  {
    key: "passione_25",
    name: "Passion cinéma",
    description: "25 films vus",
    category: "milestone",
    check: (s) => s.totalWatched >= 25,
  },
  {
    key: "cinephile_50",
    name: "Grand cinéphile",
    description: "50 films vus",
    category: "milestone",
    check: (s) => s.totalWatched >= 50,
  },
  {
    key: "centenaire",
    name: "Club des 100",
    description: "100 films vus",
    category: "milestone",
    check: (s) => s.totalWatched >= 100,
  },

  // ═══════════════════════════════════════════════════════
  // EXPLORATION (8)
  // ═══════════════════════════════════════════════════════
  {
    key: "globe_trotter",
    name: "Globe-Trotter",
    description: "Des films de 10 pays",
    category: "exploration",
    check: (s) => s.uniqueCountries >= 10,
  },
  {
    key: "world_traveler",
    name: "Voyageur du monde",
    description: "Des films de 20 pays",
    category: "exploration",
    check: (s) => s.uniqueCountries >= 20,
  },
  {
    key: "eclectique",
    name: "Éclectique",
    description: "Des films dans 8 genres",
    category: "exploration",
    check: (s) => s.uniqueGenres >= 8,
  },
  {
    key: "polyglotte",
    name: "Polyglotte",
    description: "Des films en 10 langues",
    category: "exploration",
    check: (s) => s.uniqueLanguages >= 10,
  },
  {
    key: "classique",
    name: "Classique",
    description: "10 films d'avant 1970",
    category: "exploration",
    check: (s) => s.pre1970Count >= 10,
  },
  {
    key: "auteur",
    name: "Auteur",
    description: "5 films de la même personne",
    category: "exploration",
    check: (s) => s.maxDirectorCount >= 5,
  },
  {
    key: "beyond_hollywood",
    name: "Au-delà d'Hollywood",
    description: "20 films vus, venus de 10 pays",
    category: "exploration",
    check: (s) => {
      let nonUS = 0
      for (const [, count] of s.decadeCounts) nonUS += count // placeholder
      // Actually check from movementCounts data? We'll compute separately
      return s.uniqueCountries >= 10 && s.totalWatched >= 20
    },
  },
  {
    key: "marathon_runner",
    name: "Marathonien",
    description: "5 films en une semaine",
    category: "exploration",
    check: (s) => s.maxFilmsInWeek >= 5,
  },

  // ═══════════════════════════════════════════════════════
  // MOVEMENT MASTERY (12 key movements)
  // ═══════════════════════════════════════════════════════
  {
    key: "mv_neorealism",
    name: "Néoréaliste",
    description: "3 films du néoréalisme italien",
    category: "movement",
    check: (s) => hasMovement(s, "neorealism", 3),
  },
  {
    key: "mv_nouvelle_vague",
    name: "Nouvelle Vague",
    description: "4 films de la Nouvelle Vague",
    category: "movement",
    check: (s) => hasMovement(s, "nouvelle-vague", 4),
  },
  {
    key: "mv_expressionism",
    name: "Expressionniste",
    description: "3 films de l'expressionnisme allemand",
    category: "movement",
    check: (s) => hasMovement(s, "german-expressionism", 3),
  },
  {
    key: "mv_film_noir",
    name: "Noir",
    description: "3 films noirs",
    category: "movement",
    check: (s) => hasMovement(s, "film-noir", 3),
  },
  {
    key: "mv_new_hollywood",
    name: "Nouvel Hollywood",
    description: "4 films du Nouvel Hollywood",
    category: "movement",
    check: (s) => hasMovement(s, "new-hollywood", 4),
  },
  {
    key: "mv_korean_wave",
    name: "Vague coréenne",
    description: "3 films de la nouvelle vague coréenne",
    category: "movement",
    check: (s) => hasMovement(s, "korean-new-wave", 3),
  },
  {
    key: "mv_soviet_montage",
    name: "Montage soviétique",
    description: "2 films du montage soviétique",
    category: "movement",
    check: (s) => hasMovement(s, "soviet-montage", 2),
  },
  {
    key: "mv_japanese",
    name: "Âge d'or japonais",
    description: "3 films de l'âge d'or japonais",
    category: "movement",
    check: (s) => hasMovement(s, "japanese-golden-age", 3),
  },
  {
    key: "mv_iranian",
    name: "Vague iranienne",
    description: "2 films de la nouvelle vague iranienne",
    category: "movement",
    check: (s) => hasMovement(s, "iranian-new-wave", 2),
  },
  {
    key: "mv_dogme",
    name: "Dogme 95",
    description: "Un film du Dogme 95",
    category: "movement",
    check: (s) => hasMovement(s, "dogme-95", 1),
  },
  {
    key: "mv_hong_kong",
    name: "Vague hongkongaise",
    description: "3 films de la nouvelle vague hongkongaise",
    category: "movement",
    check: (s) => hasMovement(s, "hong-kong-new-wave", 3),
  },
  {
    key: "mv_german_new",
    name: "Nouveau cinéma allemand",
    description: "2 films du nouveau cinéma allemand",
    category: "movement",
    check: (s) => hasMovement(s, "new-german-cinema", 2),
  },

  // ═══════════════════════════════════════════════════════
  // DIRECTOR DEEP-DIVES (10)
  // ═══════════════════════════════════════════════════════
  {
    key: "dir_kurosawa",
    name: "Disciple de Kurosawa",
    description: "5 films d'Akira Kurosawa",
    category: "director",
    check: (s) => hasDirector(s, "Akira Kurosawa", 5),
  },
  {
    key: "dir_kubrick",
    name: "Méthode Kubrick",
    description: "5 films de Stanley Kubrick",
    category: "director",
    check: (s) => hasDirector(s, "Stanley Kubrick", 5),
  },
  {
    key: "dir_bergman",
    name: "Visages de Bergman",
    description: "4 films d'Ingmar Bergman",
    category: "director",
    check: (s) => hasDirector(s, "Ingmar Bergman", 4),
  },
  {
    key: "dir_hitchcock",
    name: "Maître du suspense",
    description: "4 films d'Alfred Hitchcock",
    category: "director",
    check: (s) => hasDirector(s, "Alfred Hitchcock", 4),
  },
  {
    key: "dir_scorsese",
    name: "Saga Scorsese",
    description: "4 films de Martin Scorsese",
    category: "director",
    check: (s) => hasDirector(s, "Martin Scorsese", 4),
  },
  {
    key: "dir_wong_kar_wai",
    name: "Univers Wong Kar-wai",
    description: "3 films de Wong Kar-wai",
    category: "director",
    check: (s) => hasDirector(s, "Wong Kar-wai", 3),
  },
  {
    key: "dir_fellini",
    name: "Fellinien",
    description: "3 films de Federico Fellini",
    category: "director",
    check: (s) => hasDirector(s, "Federico Fellini", 3),
  },
  {
    key: "dir_tarkovsky",
    name: "Monde de Tarkovski",
    description: "3 films d'Andrei Tarkovski",
    category: "director",
    check: (s) => hasDirector(s, "Andrei Tarkovsky", 3),
  },
  {
    key: "dir_godard",
    name: "Esprit Godard",
    description: "3 films de Jean-Luc Godard",
    category: "director",
    check: (s) => hasDirector(s, "Jean-Luc Godard", 3),
  },
  {
    key: "dir_coppola",
    name: "Famille Coppola",
    description: "3 films de Francis Ford Coppola",
    category: "director",
    check: (s) => hasDirector(s, "Francis Ford Coppola", 3),
  },

  // ═══════════════════════════════════════════════════════
  // ERA EXPLORATION (4)
  // ═══════════════════════════════════════════════════════
  {
    key: "era_silent",
    name: "Ère du muet",
    description: "5 films d'avant 1930",
    category: "era",
    check: (s) => s.pre1930Count >= 5,
  },
  {
    key: "era_golden",
    name: "Âge d'or",
    description: "10 films de 1930-1960",
    category: "era",
    check: (s) => {
      let count = 0
      for (const [decade, n] of s.decadeCounts) {
        if (decade >= 1930 && decade <= 1950) count += n
      }
      return count >= 10
    },
  },
  {
    key: "era_modern",
    name: "Visionnaire moderne",
    description: "10 films des années 2010 et 2020",
    category: "era",
    check: (s) => s.post2010Count >= 10,
  },
  {
    key: "era_all_decades",
    name: "Traversée des époques",
    description: "Des films dans 8 décennies différentes",
    category: "era",
    check: (s) => s.decadeCounts.size >= 8,
  },

  // ═══════════════════════════════════════════════════════
  // ENGAGEMENT (5)
  // ═══════════════════════════════════════════════════════
  {
    key: "critique",
    name: "Critique",
    description: "20 critiques écrites",
    category: "engagement",
    check: (s) => s.commentsCount >= 20,
  },
  {
    key: "streak_master",
    name: "Dix semaines de suite",
    description: "Un film par semaine pendant 10 semaines",
    category: "engagement",
    check: (s) => s.bestWeekly >= 10,
  },
  {
    key: "long_take",
    name: "Le plan-séquence",
    description: "Un film de 3 h ou plus",
    category: "engagement",
    check: (s) => s.longestFilmRuntime >= 180,
  },
  {
    key: "journey_starter",
    name: "Explorateur",
    description: "Commencer 3 parcours",
    category: "engagement",
    check: (s) => s.startedJourneys >= 3,
  },
  {
    key: "journey_master",
    name: "Grand voyage",
    description: "Terminer 5 parcours",
    category: "engagement",
    check: (s) => s.completedJourneys >= 5,
  },

  // ═══════════════════════════════════════════════════════
  // COLLECTION (4)
  // ═══════════════════════════════════════════════════════
  {
    key: "collectionneur",
    name: "Collectionneur",
    description: "50 cartes dans la collection",
    category: "collection",
    check: (s) => s.totalCards >= 50,
  },
  {
    key: "legendary_hunter",
    name: "Pièce rare",
    description: "Une carte retouchée à filet laiton",
    category: "collection",
    check: (s) => s.legendaryCards >= 1,
  },
  {
    key: "epic_collector",
    name: "Coloriste",
    description: "5 cartes retouchées à la main",
    category: "collection",
    check: (s) => s.epicCards >= 5,
  },
  {
    key: "rare_hoard",
    name: "Tout en couleurs",
    description: "10 cartes en couleurs",
    category: "collection",
    check: (s) => s.rareCards >= 10,
  },

  // ═══════════════════════════════════════════════════════
  // CHALLENGE (2)
  // ═══════════════════════════════════════════════════════
  {
    key: "challenger",
    name: "Challenger",
    description: "Terminer un défi hebdomadaire",
    category: "challenge",
    check: (s) => s.completedChallenges >= 1,
  },
  {
    key: "challenge_veteran",
    name: "Cinq défis",
    description: "Terminer 5 défis",
    category: "challenge",
    check: (s) => s.completedChallenges >= 5,
  },
]
