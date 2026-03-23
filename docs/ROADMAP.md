# MovieCard — Roadmap Étape par Étape

> Chaque étape est une unité livrable et testable. On ne passe à la suivante que quand la précédente fonctionne.

---

## PHASE 1 — Fondations
> Objectif : projet qui tourne, DB connectée, données prêtes

### Étape 1.1 — Init Projet
- [x] `npx create-next-app@latest` avec TypeScript + Tailwind + App Router + ESLint
- [x] Installer les dépendances : `framer-motion`, `html-to-image`, `recharts`
- [x] Configurer la structure de dossiers (src/app, components, lib, types, data)
- [x] Setup des variables d'environnement (.env.local)
- [x] Page d'accueil placeholder avec le titre "MovieCard"
- **Livrable** : app qui tourne sur localhost:3000 ✅

### Étape 1.2 — Setup Supabase
- [ ] Créer le projet Supabase
- [x] Installer `@supabase/supabase-js` et `@supabase/ssr`
- [x] Configurer le client Supabase (browser + server)
- [x] Créer les tables SQL (movies, user_profiles, user_movies, cards, streaks, achievements) → `supabase/schema.sql`
- [x] Configurer Row Level Security (RLS) pour chaque table → dans `supabase/schema.sql`
- [ ] Setup Auth Supabase (email/password + éventuellement OAuth Google)
- **Livrable** : connexion DB fonctionnelle, auth qui marche

### Étape 1.3 — Seed de Films (200+ chefs-d'œuvre)
- [x] Créer le fichier `data/seed-movies.ts` avec la liste curatée (170+ films, 30+ pays)
- [x] Script pour enrichir via TMDB API (posters, synopsis, cast, ratings) → `scripts/seed-db.ts`
- [ ] Rédiger/générer les champs spéciaux : `cultural_note`, `anecdotes_pre`, `anecdotes_post`, `analysis`
- [x] Vérifier la diversité : pays, genres, décennies, réalisateurs
- [x] Script d'insertion en DB → `npx tsx scripts/seed-db.ts`
- **Livrable** : 200+ films en DB avec données complètes

#### Liste de films cible (exemples par région) :
| Région | Exemples |
|--------|----------|
| Japon | Seven Samurai, Tokyo Story, Spirited Away, Rashomon, Perfect Blue |
| Corée du Sud | Parasite, Oldboy, Memories of Murder, Spring Summer Fall Winter, Burning |
| Iran | A Separation, Close-Up, Taste of Cherry, The Salesman |
| France | La Haine, Amélie, Les 400 Coups, La Grande Illusion, Portrait de la Jeune Fille en Feu |
| Italie | Cinema Paradiso, Bicycle Thieves, 8½, La Dolce Vita, Life Is Beautiful |
| USA | The Godfather, Taxi Driver, Mulholland Drive, No Country for Old Men, 2001 |
| UK | Trainspotting, A Clockwork Orange, 12 Years a Slave, The Third Man |
| Allemagne | Das Boot, Wings of Desire, The Lives of Others, Metropolis |
| Russie | Stalker, Come and See, Solaris, Andrei Rublev |
| Hong Kong | In the Mood for Love, Chungking Express, Infernal Affairs |
| Mexique | Amores Perros, Roma, Pan's Labyrinth (co-prod) |
| Brésil | City of God, Central Station |
| Suède | The Seventh Seal, Wild Strawberries, Let the Right One In |
| Taïwan | Yi Yi, A City of Sadness |
| Inde | Pather Panchali, Lagaan, Gangs of Wasseypur |
| Sénégal | Moolaadé, Touki Bouki |
| Turquie | Once Upon a Time in Anatolia, Winter Sleep |
| Danemark | The Hunt, Festen |
| Espagne | The Spirit of the Beehive, Volver, The Orphanage |
| Pologne | Ida, Cold War |

---

## PHASE 2 — Core : Suggestion + Fiche Film
> Objectif : tu peux demander un film, voir sa fiche, et le marquer comme vu

### Étape 2.1 — Page d'Accueil + Bouton Suggestion
- [ ] Layout global : navbar (logo, navigation), footer
- [ ] Design de la page d'accueil (hero section, titre, description)
- [ ] Bouton "Propose-moi un film ce soir" centré et stylé
- [ ] Animation au clic (loading state cinématique)
- **Livrable** : page d'accueil belle et fonctionnelle avec bouton

### Étape 2.2 — Algorithme de Suggestion
- [ ] API route `POST /api/suggest`
- [ ] Logique de base : random parmi les films non vus par l'utilisateur
- [ ] Pondération intelligente :
  - +poids pour genres peu explorés par l'user
  - +poids pour pays non représentés dans sa collection
  - +poids pour réalisateurs non encore découverts
  - -poids pour films similaires à ceux vus récemment
- [ ] Gestion du "passer" (exclure le film refusé de la session)
- [ ] Filtres optionnels en paramètres (genre, pays, durée max, décennie)
- **Livrable** : le bouton retourne un film pertinent

### Étape 2.3 — Animation de Révélation
- [ ] Composant `MovieReveal` avec Framer Motion
- [ ] Séquence : flou → dévoilement progressif du poster → titre → détails
- [ ] Ou alternative : card flip (dos de carte → face)
- [ ] Transition vers la page de fiche film
- **Livrable** : reveal visuellement satisfaisant

### Étape 2.4 — Page Fiche Film (Pré-visionnage)
- [ ] Route `/movie/[id]`
- [ ] Layout : poster grand format + backdrop en arrière-plan (gradient overlay)
- [ ] Infos : titre, titre original, année, pays, durée, genre
- [ ] Réalisateur + acteurs principaux
- [ ] Synopsis (sans spoiler)
- [ ] Section "Pourquoi ce film compte" (cultural_note)
- [ ] Section "Anecdotes" (anecdotes_pre, accordéon ou cards)
- [ ] Bouton "Je le regarde ce soir" → crée l'entrée user_movies (status: watching)
- **Livrable** : fiche film complète et immersive

### Étape 2.5 — Page Post-visionnage
- [ ] Route `/movie/[id]/review`
- [ ] Formulaire : rating (étoiles cliquables) + commentaire (textarea)
- [ ] Soumission → update user_movies (status: watched, rating, comment, watched_at)
- [ ] Section "Contenu débloqué" : anecdotes_post, analysis, influences
- [ ] Bouton "Générer ma Card" (placeholder pour Phase 3)
- [ ] Mise à jour du streak
- **Livrable** : tu peux noter un film et voir le contenu enrichi

---

## PHASE 3 — Cards Collectibles
> Objectif : chaque film terminé = une card unique téléchargeable

### Étape 3.1 — Moteur de Génération Procédurale
- [ ] Implémenter Mulberry32 PRNG dans `lib/card-engine/prng.ts`
- [ ] Définir les traits dans `lib/card-engine/traits.ts` :
  - Backgrounds (12+ : géométrique, noise, gradient, étoiles, vagues, art déco, circuit, nébuleuse, bois, marbre, tissu, métal)
  - Bordures (8+ : or classique, néon, holo, vintage, métal brossé, cristal, feu, glace)
  - Palettes couleur (générées en HSL depuis le seed)
  - Effets holo (6+ : rainbow, radial, shimmer, sparkle, prism, aurora)
  - Textures overlay (8+ : grain film, papier, métal, verre, hologramme, pluie, fumée, bokeh)
  - Accents (10+ : étoile, pellicule, clap, bobine, caméra, oscar, laurier, diamant, couronne, éclair)
  - Typography (5+ : serif, sans-serif, handwritten, retro, futuriste)
- [ ] Système de rareté (weighted random depuis le seed)
- [ ] Fonction `generateCard(userId, movieId, timestamp)` → retourne traits complets
- **Livrable** : moteur qui génère des combinaisons de traits uniques et déterministes

### Étape 3.2 — Templates Visuels par Rareté
- [ ] **Common** : fond uni/simple, bordure fine, pas d'effet spécial
- [ ] **Uncommon** : fond avec pattern subtil, bordure colorée, léger shimmer
- [ ] **Rare** : fond pattern riche, bordure dorée, effet holographique
- [ ] **Epic** : fond multicouche, bordure cristal/néon, holo rainbow + sparkles
- [ ] **Legendary** : full holographique, bordure animée, particules, glow pulsé
- [ ] Chaque template = composant React avec les traits en props
- **Livrable** : 5 templates visuellement distincts et impressionnants

### Étape 3.3 — Effets CSS Holographiques
- [ ] Référence : pokemon-cards-css de simeydotme
- [ ] Effet shimmer : gradient animé avec `background-position` en keyframe
- [ ] Effet holo : `mix-blend-mode: color-dodge` + gradient diagonal
- [ ] Effet 3D tilt au hover : `transform: perspective(600px) rotateX() rotateY()`
- [ ] Effet sparkle : pseudo-elements avec animation
- [ ] Effet rainbow : gradient conique avec `hue-rotate` animé
- [ ] Chaque effet paramétrable par les traits du seed
- **Livrable** : effets visuels de qualité "trading card game"

### Étape 3.4 — Composant Card Renderer
- [ ] Composant `CardRenderer` qui prend (movie, traits, rarity) en props
- [ ] Composition des couches : background → image film → infos → overlay → effets
- [ ] Infos affichées : mini poster, titre, année, genre, réalisateur, acteur, note, numéro de série
- [ ] Rareté visible (icône + couleur de bordure)
- [ ] Dimensions fixes (ratio 2.5:3.5, comme les cartes réelles)
- **Livrable** : composant qui rend n'importe quelle card complètement

### Étape 3.5 — Export PNG + Sauvegarde
- [ ] Bouton "Télécharger la card" → `html-to-image` → PNG → download
- [ ] Upload du PNG vers Supabase Storage
- [ ] Sauvegarde metadata en table `cards` (seed, rarity, traits, image_url)
- [ ] Numéro de série auto-incrémenté (global ou par utilisateur)
- **Livrable** : tu peux générer et télécharger ta card en PNG

### Étape 3.6 — Galerie de Collection
- [ ] Route `/collection`
- [ ] Grille responsive de cards (masonry ou grid uniforme)
- [ ] Filtres : genre, rareté, note, pays, date
- [ ] Au clic : vue détaillée avec animation 3D tilt + holo interactif
- [ ] Compteur de collection ("47 / 200 films")
- [ ] Stats de rareté (combien de common, rare, legendary...)
- **Livrable** : galerie complète, filtrable, avec preview interactif

---

## PHASE 4 — Streaks + Progression
> Objectif : gamification pour la rétention

### Étape 4.1 — Calcul des Streaks
- [ ] Logique dans `lib/streaks/calculator.ts`
- [ ] Streak hebdo : au moins 1 film dans les 7 derniers jours
- [ ] Streak mensuel : au moins 4 films dans les 30 derniers jours
- [ ] Mise à jour automatique à chaque film marqué "watched"
- [ ] Détection de streak cassé (reset current, garde best)
- **Livrable** : streaks calculés correctement

### Étape 4.2 — Affichage des Streaks
- [ ] Composant `StreakDisplay` : flamme animée + compteur
- [ ] Affiché dans la navbar ou la page d'accueil
- [ ] Animation spéciale quand le streak augmente
- [ ] Affichage du "meilleur streak" historique
- **Livrable** : streaks visibles et motivants

### Étape 4.3 — Système d'Achievements/Badges
- [ ] Définir les badges dans un fichier de config :
  - Globe-Trotter : films de 10+ pays différents
  - Auteur : 5+ films du même réalisateur
  - Éclectique : films dans 8+ genres différents
  - Classique : 10+ films d'avant 1970
  - Marathon : 3+ films en 1 week-end
  - Centenaire : 100 films vus
  - Premier Pas : 1er film vu
  - Critique : laisser 20+ commentaires
- [ ] Vérification automatique après chaque film vu
- [ ] Notification in-app quand un badge est débloqué
- [ ] Galerie de badges sur le profil
- **Livrable** : badges qui se débloquent automatiquement

### Étape 4.4 — Dashboard Progression
- [ ] Route `/progress`
- [ ] **Radar chart** : films par genre (recharts)
- [ ] **Bar chart** : films par pays (top 10)
- [ ] **Timeline** : films vus par mois/semaine
- [ ] **Top réalisateurs** : ceux dont tu as vu le plus de films
- [ ] **Top acteurs** : acteurs les plus récurrents
- [ ] **Stats globales** : total films, temps total, note moyenne, % de la collection
- [ ] **Streaks** en gros + historique
- **Livrable** : dashboard complet avec tous les charts

---

## PHASE 5 — Chatbot Cinéma (RAG)
> Objectif : un chatbot qui connaît le cinéma ET ton historique

### Étape 5.1 — Setup Embeddings
- [ ] Activer pgvector sur Supabase
- [ ] Générer les embeddings des fiches films (cultural_note + anecdotes + analysis)
- [ ] Stocker dans la table `movie_embeddings`
- [ ] Fonction de recherche sémantique (similarity search)
- **Livrable** : base vectorielle prête pour le RAG

### Étape 5.2 — API Chatbot
- [ ] Route `POST /api/chat`
- [ ] Récupérer le contexte utilisateur (films vus, notes, commentaires)
- [ ] Recherche sémantique dans les embeddings selon la question
- [ ] Construire le prompt Claude avec : contexte films + historique user + question
- [ ] Streaming de la réponse (Server-Sent Events)
- **Livrable** : endpoint chatbot fonctionnel avec réponses contextuelles

### Étape 5.3 — Interface Chat
- [ ] Route `/chat`
- [ ] Composant `ChatWindow` : historique de messages + input
- [ ] Messages typés (user / assistant) avec avatar
- [ ] Streaming en temps réel (texte qui apparaît progressivement)
- [ ] Suggestions de questions ("Que penses-tu de...", "Recommande-moi...")
- [ ] Référence aux films mentionnés (liens cliquables vers les fiches)
- **Livrable** : interface chat complète et fluide

---

## PHASE 6 — Polish & Nice-to-Have
> Objectif : peaufiner l'expérience et ajouter des extras

### Étape 6.1 — PWA + Mobile
- [ ] Manifest + Service Worker
- [ ] Icône d'app
- [ ] Mode hors-ligne (collection consultable sans internet)
- [ ] Responsive parfait sur mobile

### Étape 6.2 — Améliorations UX
- [ ] Dark/Light mode
- [ ] Animations de transition entre pages
- [ ] Skeleton loaders pendant les chargements
- [ ] Toast notifications (streak, badge débloqué, card générée)

### Étape 6.3 — Partage Social
- [ ] Bouton "Partager ma card" → génère une image optimisée pour Instagram Story
- [ ] Open Graph tags pour les liens partagés
- [ ] Template de partage avec branding MovieCard

### Étape 6.4 — Features Bonus
- [ ] Film Roulette (roue qui tourne visuellement)
- [ ] Mode Blind (genre + durée seulement)
- [ ] Quizz post-film
- [ ] Défis mensuels avec cards bonus
- [ ] Albums thématiques pour organiser sa collection
- [ ] Classeur virtuel 3D (style classeur Pokémon)

---

## Récapitulatif Visuel

```
PHASE 1 ─── Setup + DB + Seed ──────────────────── [FONDATION]
  │
  ├── 1.1 Init Next.js
  ├── 1.2 Supabase (DB + Auth)
  └── 1.3 Seed 200+ films
  │
PHASE 2 ─── Suggestion + Fiche Film ────────────── [CORE VALUE]
  │
  ├── 2.1 Page d'accueil + bouton
  ├── 2.2 Algorithme de suggestion
  ├── 2.3 Animation de révélation
  ├── 2.4 Fiche film (pré-visionnage)
  └── 2.5 Post-visionnage (rate + review)
  │
PHASE 3 ─── Cards Collectibles ─────────────────── [FUN / ADDICTIF]
  │
  ├── 3.1 Moteur de génération procédurale
  ├── 3.2 Templates visuels par rareté
  ├── 3.3 Effets CSS holographiques
  ├── 3.4 Composant Card Renderer
  ├── 3.5 Export PNG + sauvegarde
  └── 3.6 Galerie de collection
  │
PHASE 4 ─── Streaks + Progression ──────────────── [RÉTENTION]
  │
  ├── 4.1 Calcul des streaks
  ├── 4.2 Affichage des streaks
  ├── 4.3 Badges / Achievements
  └── 4.4 Dashboard progression
  │
PHASE 5 ─── Chatbot RAG ────────────────────────── [ENRICHISSEMENT]
  │
  ├── 5.1 Setup embeddings pgvector
  ├── 5.2 API chatbot Claude
  └── 5.3 Interface chat
  │
PHASE 6 ─── Polish & Nice-to-Have ──────────────── [BONUS]
  │
  ├── 6.1 PWA + Mobile
  ├── 6.2 UX (dark mode, animations, loaders)
  ├── 6.3 Partage social
  └── 6.4 Features bonus (roulette, quizz, défis...)
```

---

## Dépendances entre phases

```
Phase 1 (fondation) ← OBLIGATOIRE avant tout
  ↓
Phase 2 (suggestion + fiche) ← Nécessite Phase 1
  ↓
Phase 3 (cards) ← Nécessite Phase 2 (il faut pouvoir "finir" un film)
  ↓
Phase 4 (streaks) ← Nécessite Phase 2 (il faut des films vus)
  ↓                   Peut être développé en parallèle avec Phase 3
Phase 5 (chatbot) ← Nécessite Phase 1 (données films)
  ↓                   Peut être développé en parallèle avec Phase 3-4
Phase 6 (polish) ← À faire en continu + après les phases core
```

> **Note** : Les Phases 3, 4 et 5 peuvent être développées en parallèle une fois la Phase 2 terminée.
