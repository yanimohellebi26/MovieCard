import type { LucideIcon } from "lucide-react"
import {
  Clapperboard,
  Film,
  Video,
  Trophy,
  Award,
  Globe,
  Sparkles,
  Landmark,
  Camera,
  PenLine,
  Flame,
  Layers,
  Star,
} from "lucide-react"

export interface UserStats {
  readonly totalWatched: number
  readonly uniqueCountries: number
  readonly uniqueGenres: number
  readonly pre1970Count: number
  readonly maxDirectorCount: number
  readonly maxWeekendCount: number
  readonly commentsCount: number
  readonly bestWeekly: number
  readonly totalCards: number
  readonly legendaryCards: number
}

export interface BadgeDefinition {
  readonly key: string
  readonly name: string
  readonly description: string
  readonly icon: LucideIcon
  readonly check: (stats: UserStats) => boolean
}

export const BADGES: BadgeDefinition[] = [
  // MILESTONES
  {
    key: "first_step",
    name: "First Step",
    description: "Watch your 1st film",
    icon: Clapperboard,
    check: (s) => s.totalWatched >= 1,
  },
  {
    key: "cinephile_10",
    name: "Cinephile",
    description: "10 films watched",
    icon: Film,
    check: (s) => s.totalWatched >= 10,
  },
  {
    key: "passione_25",
    name: "Passionate",
    description: "25 films watched",
    icon: Video,
    check: (s) => s.totalWatched >= 25,
  },
  {
    key: "cinephile_50",
    name: "Grand Cinephile",
    description: "50 films watched",
    icon: Trophy,
    check: (s) => s.totalWatched >= 50,
  },
  {
    key: "centenaire",
    name: "Centenarian",
    description: "100 films watched",
    icon: Award,
    check: (s) => s.totalWatched >= 100,
  },

  // EXPLORATION
  {
    key: "globe_trotter",
    name: "Globe-Trotter",
    description: "Films from 10+ countries",
    icon: Globe,
    check: (s) => s.uniqueCountries >= 10,
  },
  {
    key: "eclectique",
    name: "Eclectic",
    description: "Films in 8+ genres",
    icon: Sparkles,
    check: (s) => s.uniqueGenres >= 8,
  },
  {
    key: "classique",
    name: "Classic",
    description: "10+ pre-1970 films",
    icon: Landmark,
    check: (s) => s.pre1970Count >= 10,
  },
  {
    key: "auteur",
    name: "Auteur",
    description: "5+ films by the same director",
    icon: Camera,
    check: (s) => s.maxDirectorCount >= 5,
  },

  // ENGAGEMENT
  {
    key: "critique",
    name: "Critic",
    description: "20+ reviews written",
    icon: PenLine,
    check: (s) => s.commentsCount >= 20,
  },
  {
    key: "streak_master",
    name: "Streak Master",
    description: "10-week streak",
    icon: Flame,
    check: (s) => s.bestWeekly >= 10,
  },

  // COLLECTION
  {
    key: "collectionneur",
    name: "Collector",
    description: "50 cards in your collection",
    icon: Layers,
    check: (s) => s.totalCards >= 50,
  },
  {
    key: "legendary_hunter",
    name: "Legend Hunter",
    description: "Obtain a Legendary card",
    icon: Star,
    check: (s) => s.legendaryCards >= 1,
  },
]
