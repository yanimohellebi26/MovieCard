// Pondérations pour l'algorithme de suggestion
// Ajuster ces valeurs pour changer le comportement

export const WEIGHTS = {
  /** Bonus par genre jamais exploré */
  newGenre: 3,
  /** Bonus par pays jamais représenté */
  newCountry: 3,
  /** Bonus par réalisateur jamais découvert */
  newDirector: 2,
  /** Bonus par décennie sous-représentée */
  underrepresentedDecade: 1,
  /** Malus si même genre que les N derniers films */
  recentGenrePenalty: -2,
  /** Malus si même pays que les N derniers films */
  recentCountryPenalty: -1,
  /** Nombre de films récents à considérer pour le malus genre */
  recentGenreWindow: 3,
  /** Nombre de films récents à considérer pour le malus pays */
  recentCountryWindow: 2,
  /** Bonus aléatoire max pour la variété (0 à randomBonus) */
  randomBonus: 2,
  /** Score minimum pour qu'un film soit candidat */
  minScore: 0,
} as const
