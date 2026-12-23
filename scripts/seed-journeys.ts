/**
 * Seed script: Creates 15+ guided learning journeys with steps.
 * Links to movies already in the database by title matching.
 *
 * Usage: npx tsx scripts/seed-journeys.ts
 */

import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

interface JourneyDef {
  readonly slug: string
  readonly title: string
  readonly title_fr: string
  readonly description: string
  readonly category: "movement" | "director" | "theme" | "skill"
  readonly difficulty: "beginner" | "intermediate" | "advanced"
  readonly estimated_hours: number
  readonly steps: readonly {
    readonly movie_title: string
    readonly intro_text: string
    readonly transition_text: string
  }[]
}

const JOURNEYS: readonly JourneyDef[] = [
  // ─── BY MOVEMENT ───
  {
    slug: "nouvelle-vague-essentials",
    title: "French New Wave Essentials",
    title_fr: "Les essentiels de la Nouvelle Vague",
    description: "Plongez dans le mouvement qui a révolutionné le cinéma. De Godard à Varda, découvrez les films qui ont brisé toutes les règles.",
    category: "movement",
    difficulty: "intermediate",
    estimated_hours: 12,
    steps: [
      { movie_title: "Breathless", intro_text: "Tout commence ici. En 1960, Jean-Luc Godard dynamite les conventions du cinéma français avec un premier film tourné caméra à l'épaule dans les rues de Paris.", transition_text: "" },
      { movie_title: "The 400 Blows", intro_text: "Après l'audace formelle de Godard, découvrez la sensibilité de Truffaut. Ce film largement autobiographique est le manifeste émotionnel de la Nouvelle Vague.", transition_text: "Si Godard a détruit les règles, Truffaut les a réinventées avec le cœur." },
      { movie_title: "Jules and Jim", intro_text: "Truffaut pousse plus loin l'expérimentation narrative avec ce triangle amoureux qui traverse deux guerres mondiales.", transition_text: "Après le récit linéaire des 400 Coups, remarquez comment Truffaut fragmente ici le temps et la narration." },
      { movie_title: "Cleo from 5 to 7", intro_text: "Agnès Varda offre un regard féminin unique sur la Nouvelle Vague. Deux heures en temps réel dans la vie d'une femme qui attend un diagnostic médical.", transition_text: "Après les héros masculins de Godard et Truffaut, Varda met une femme au centre et réinvente le temps cinématographique." },
      { movie_title: "Pierrot le Fou", intro_text: "Godard revient en couleurs flamboyantes pour ce road-movie poétique et anarchique, synthèse de tout ce que la Nouvelle Vague a exploré.", transition_text: "Comparez ce Godard tardif à l'urgence brute d'À Bout de souffle — cinq ans d'évolution en un seul cinéaste." },
    ],
  },
  {
    slug: "italian-neorealism",
    title: "Italian Neorealism Journey",
    title_fr: "Parcours du néoréalisme italien",
    description: "Découvrez comment l'Italie d'après-guerre a inventé un cinéma du réel, tourné dans les rues avec des acteurs non-professionnels.",
    category: "movement",
    difficulty: "intermediate",
    estimated_hours: 10,
    steps: [
      { movie_title: "Bicycle Thieves", intro_text: "Le film fondateur du néoréalisme. Un père et son fils parcourent Rome à la recherche d'un vélo volé — et c'est toute la condition humaine qui se révèle.", transition_text: "" },
      { movie_title: "Rome, Open City", intro_text: "Rossellini tourne dans les rues de Rome à peine libérée de l'occupation nazie. Le néoréalisme comme acte de résistance.", transition_text: "Du désespoir quotidien du Vol de bicyclettes, passez à l'héroïsme ordinaire sous l'Occupation." },
      { movie_title: "Umberto D.", intro_text: "De Sica pousse le néoréalisme à son expression la plus pure : un vieil homme seul, son chien, et la dignité face à la misère.", transition_text: "Après la résistance collective de Rome ville ouverte, De Sica isole un individu face à l'indifférence sociale." },
      { movie_title: "La Strada", intro_text: "Fellini prend le néoréalisme et y injecte de la poésie. Le début de la transition vers un cinéma plus onirique.", transition_text: "Remarquez comment Fellini garde les décors réels mais commence à styliser les émotions — le néoréalisme évolue." },
    ],
  },
  {
    slug: "german-expressionism-to-noir",
    title: "From Expressionism to Film Noir",
    title_fr: "De l'expressionnisme au film noir",
    description: "Suivez la lignée d'ombres depuis les studios allemands des années 1920 jusqu'aux ruelles sombres du film noir américain.",
    category: "movement",
    difficulty: "advanced",
    estimated_hours: 12,
    steps: [
      { movie_title: "The Cabinet of Dr. Caligari", intro_text: "1920 : le cinéma allemand invente l'horreur psychologique. Les décors peints en diagonale, les ombres impossibles — tout est subjectivité visuelle.", transition_text: "" },
      { movie_title: "Nosferatu", intro_text: "Murnau transpose l'expressionnisme dans le monde réel — mais les ombres restent. Le premier vampire du cinéma.", transition_text: "De Caligari en studio à Nosferatu en extérieur : l'angoisse s'échappe des décors peints pour envahir le monde réel." },
      { movie_title: "Metropolis", intro_text: "Fritz Lang pousse l'expressionnisme à l'échelle monumentale. Architecture, foules, machines — le futur comme cauchemar.", transition_text: "Après l'horreur intime de Nosferatu, Lang déploie l'angoisse à l'échelle d'une civilisation entière." },
      { movie_title: "M", intro_text: "Lang quitte les studios expressionnistes pour les rues de Berlin. Le résultat : le premier thriller moderne, où le monstre a un visage humain.", transition_text: "De Metropolis à M : Lang passe du spectacle monumental à l'intimité terrifiante. Les ombres servent désormais un récit réaliste." },
      { movie_title: "Double Indemnity", intro_text: "Hollywood, 1944 : les cinéastes allemands exilés ont apporté leurs ombres. Le film noir naît de cette greffe expressionniste sur le sol américain.", transition_text: "Vingt ans après M, retrouvez les mêmes ombres, les mêmes angles — mais dans une Amérique qui a perdu son innocence." },
    ],
  },
  {
    slug: "new-hollywood",
    title: "The New Hollywood Revolution",
    title_fr: "La révolution du Nouvel Hollywood",
    description: "Les années 60-70 ont vu une génération de cinéastes américains réinventer les règles du studio system. Voici les films qui ont tout changé.",
    category: "movement",
    difficulty: "beginner",
    estimated_hours: 14,
    steps: [
      { movie_title: "Bonnie and Clyde", intro_text: "1967 : la violence explose à l'écran comme jamais auparavant dans le cinéma américain. Le Code Hays est mort — le Nouvel Hollywood est né.", transition_text: "" },
      { movie_title: "Easy Rider", intro_text: "Deux motards, de la drogue et l'Amérique profonde. Le film qui a prouvé qu'on pouvait faire du cinéma indépendant et toucher des millions.", transition_text: "Après la violence stylisée de Bonnie and Clyde, la contre-culture prend la route." },
      { movie_title: "The Godfather", intro_text: "Coppola transforme un roman populaire en opéra shakespearien. Le studio system cède le pouvoir aux réalisateurs.", transition_text: "De la rébellion d'Easy Rider à la maîtrise totale de Coppola : le Nouvel Hollywood arrive à maturité." },
      { movie_title: "Taxi Driver", intro_text: "Scorsese plonge dans la psyché d'un homme seul dans New York. Le malaise d'une génération post-Vietnam.", transition_text: "Du pouvoir mafieux du Parrain à la solitude urbaine de Travis Bickle — deux visions de l'Amérique désenchantée." },
      { movie_title: "Apocalypse Now", intro_text: "Coppola pousse le cinéma à ses limites absolues. Un tournage légendaire pour un film-expérience sur la folie de la guerre.", transition_text: "Le Nouvel Hollywood culmine ici : Coppola met tout en jeu — sa santé, sa fortune, sa raison — pour un film total." },
    ],
  },
  {
    slug: "korean-wave",
    title: "The Korean New Wave",
    title_fr: "La vague coréenne",
    description: "De Park Chan-wook à Bong Joon-ho, la Corée du Sud est devenue une superpuissance cinématographique. Explorez les films qui ont conquis le monde.",
    category: "movement",
    difficulty: "beginner",
    estimated_hours: 10,
    steps: [
      { movie_title: "Oldboy", intro_text: "Park Chan-wook invente un cinéma viscéral et élégant. Un homme séquestré 15 ans sans raison — la vengeance comme art total.", transition_text: "" },
      { movie_title: "Memories of Murder", intro_text: "Bong Joon-ho avant Parasite. Un thriller basé sur de vrais meurtres non-résolus qui mélange humour noir et terreur rurale.", transition_text: "Après la vengeance stylisée d'Oldboy, Bong ancre l'horreur dans le quotidien d'une province coréenne." },
      { movie_title: "The Host", intro_text: "Bong Joon-ho réinvente le film de monstre comme satire sociale. Une famille dysfonctionnelle contre une créature mutante.", transition_text: "Bong passe du thriller au fantastique, mais sa critique sociale reste la même — le monstre, c'est le système." },
      { movie_title: "Parasite", intro_text: "Le film qui a tout changé : première Palme d'Or et premier Oscar du meilleur film pour la Corée. La lutte des classes comme thriller domestique.", transition_text: "La trilogie Bong culmine : du monstre visible de The Host au monstre invisible de la hiérarchie sociale." },
    ],
  },
  // ─── BY DIRECTOR ───
  {
    slug: "kurosawa-journey",
    title: "The Kurosawa Journey",
    title_fr: "Le parcours Kurosawa",
    description: "Sept films pour comprendre le plus grand cinéaste japonais : du drame intimiste à l'épopée samouraï, une maîtrise absolue de la narration visuelle.",
    category: "director",
    difficulty: "intermediate",
    estimated_hours: 18,
    steps: [
      { movie_title: "Rashomon", intro_text: "1950 : Kurosawa réinvente la narration cinématographique. Quatre versions d'un même meurtre — la vérité est-elle accessible ?", transition_text: "" },
      { movie_title: "Ikiru", intro_text: "Un bureaucrate apprend qu'il va mourir et cherche un sens à sa vie. Le Kurosawa le plus humain et le plus bouleversant.", transition_text: "Après les perspectives multiples de Rashomon, Kurosawa explore une seule conscience face à la mort." },
      { movie_title: "Seven Samurai", intro_text: "L'épopée ultime. Trois heures et demie de cinéma parfait qui ont influencé tous les films d'action à venir.", transition_text: "De l'intimité d'Ikiru à l'ampleur des Sept Samouraïs — Kurosawa change d'échelle sans perdre en humanité." },
      { movie_title: "Throne of Blood", intro_text: "Shakespeare rencontre le théâtre Nô. Macbeth transposé dans le Japon féodal — Kurosawa dialogue avec l'Occident.", transition_text: "Après l'invention pure des Sept Samouraïs, Kurosawa se mesure à Shakespeare et en sort vainqueur." },
      { movie_title: "Yojimbo", intro_text: "L'humour noir entre en scène. Un ronin manipule deux clans rivaux — le film qui a inspiré Sergio Leone.", transition_text: "Du tragique Shakespeare de Throne of Blood, Kurosawa passe à la comédie noire. Même maîtrise, tout autre ton." },
      { movie_title: "High and Low", intro_text: "Un thriller social en deux actes : le huis-clos et la traque. Kurosawa prouve qu'il maîtrise aussi le cinéma contemporain.", transition_text: "Du Japon féodal de Yojimbo au Japon moderne de High and Low — Kurosawa est aussi à l'aise dans le costume que dans le polar." },
      { movie_title: "Ran", intro_text: "Le testament de Kurosawa. Le Roi Lear revu par un maître de 75 ans — des batailles en couleurs somptueuses et une vision apocalyptique du pouvoir.", transition_text: "Trente-cinq ans de cinéma culminent dans cette fresque — comparez au Kurosawa débutant de Rashomon." },
    ],
  },
  {
    slug: "kubrick-masterclass",
    title: "Kubrick: A Masterclass",
    title_fr: "Kubrick : une masterclass",
    description: "Six films pour comprendre le perfectionniste absolu du cinéma. Chaque film réinvente un genre, chaque plan est une leçon de mise en scène.",
    category: "director",
    difficulty: "intermediate",
    estimated_hours: 14,
    steps: [
      { movie_title: "Dr. Strangelove", intro_text: "Kubrick prend la menace nucleaire et en fait une comedie noire absolue. Peter Sellers dans trois roles — le chaos controle.", transition_text: "" },
      { movie_title: "2001: A Space Odyssey", intro_text: "Le film qui a changé le cinéma de science-fiction pour toujours. Kubrick refuse d'expliquer et exige que vous ressentiez.", transition_text: "De l'humour mordant de Strangelove au silence cosmique de 2001 — le même perfectionnisme, un tout autre registre." },
      { movie_title: "A Clockwork Orange", intro_text: "La violence comme spectacle, la réhabilitation comme torture. Kubrick provoque et ne s'excuse jamais.", transition_text: "Après le cosmos de 2001, Kubrick revient sur Terre pour disséquer la violence de notre société." },
      { movie_title: "Barry Lyndon", intro_text: "Chaque plan est un tableau du XVIIIe siècle, éclairé à la bougie. Le film le plus beau visuellement de toute l'histoire du cinéma.", transition_text: "Du chaos d'Orange mécanique à la beauté glaciale de Barry Lyndon — Kubrick prouve qu'il peut tout filmer." },
      { movie_title: "The Shining", intro_text: "L'horreur selon Kubrick : méthodique, claustrophobe, inexorable. Le Overlook Hotel est un personnage à part entière.", transition_text: "Des salons du XVIIIe siècle aux couloirs de l'Overlook — les espaces de Kubrick deviennent des pièges." },
      { movie_title: "Full Metal Jacket", intro_text: "La guerre du Vietnam en deux actes : la déshumanisation à l'entraînement, puis l'horreur sur le terrain.", transition_text: "Kubrick termine ce parcours par la guerre — son sujet de toujours, de Strangelove à Full Metal Jacket." },
    ],
  },
  {
    slug: "wong-kar-wai-emotions",
    title: "Wong Kar-wai's Emotional Universe",
    title_fr: "L'univers émotionnel de Wong Kar-wai",
    description: "Le poète du cinéma de Hong Kong. Quatre films de désir inassouvi, de mémoire qui s'efface et de néons dans la nuit.",
    category: "director",
    difficulty: "intermediate",
    estimated_hours: 8,
    steps: [
      { movie_title: "Chungking Express", intro_text: "Deux histoires d'amour à Hong Kong, tournées à toute vitesse avec une caméra ivre de liberté. Le cinéma comme chanson pop.", transition_text: "" },
      { movie_title: "Happy Together", intro_text: "Un couple homosexuel se déchire à Buenos Aires. Wong Kar-wai filme la passion comme une maladie — belle et destructrice.", transition_text: "Après la légèreté de Chungking Express, Wong Kar-wai plonge dans la douleur amoureuse sans filet." },
      { movie_title: "In the Mood for Love", intro_text: "Le chef-d'œuvre absolu. Deux voisins découvrent que leurs conjoints ont une liaison — et résistent à la tentation. Chaque plan est une caresse.", transition_text: "De la passion brute d'Happy Together à la retenue exquise d'In the Mood for Love — le désir comme absence." },
      { movie_title: "2046", intro_text: "La suite spirituelle d'In the Mood for Love. Wong Kar-wai melange science-fiction et nostalgie dans un kalidoscope de desirs perdus.", transition_text: "In the Mood for Love montrait l'amour retenu — 2046 montre ce qui arrive quand on ne peut plus retenir la memoire." },
    ],
  },
  {
    slug: "scorsese-saga",
    title: "The Scorsese Saga",
    title_fr: "La saga Scorsese",
    description: "De Mean Streets à The Departed, suivez le parcours du maître du cinéma américain contemporain : violence, culpabilité et rédemption.",
    category: "director",
    difficulty: "beginner",
    estimated_hours: 12,
    steps: [
      { movie_title: "Mean Streets", intro_text: "Scorsese débute par un autoportrait de Little Italy — la religion, la violence, la loyauté. Tout son cinéma est déjà là.", transition_text: "" },
      { movie_title: "Taxi Driver", intro_text: "Travis Bickle est le personnage le plus iconique de Scorsese. Un homme seul qui décide de 'nettoyer' les rues de New York.", transition_text: "De la communauté de Mean Streets à la solitude absolue de Taxi Driver — Scorsese isole son anti-héros." },
      { movie_title: "Raging Bull", intro_text: "Le plus grand film de boxe jamais tourné — et ce n'est même pas un film de boxe. C'est le portrait d'un homme en guerre contre lui-même.", transition_text: "Après la violence extérieure de Taxi Driver, Scorsese filme la violence intérieure — un homme qui se détruit." },
      { movie_title: "Goodfellas", intro_text: "Le film de gangsters ultime. Trente ans de mafia à toute vitesse, narré avec une énergie contagieuse et un humour noir dévastateur.", transition_text: "De la tragédie intime de Raging Bull à l'épopée frénétique de Goodfellas — Scorsese change de rythme, pas d'obsessions." },
      { movie_title: "The Departed", intro_text: "Scorsese remporte enfin son Oscar avec ce thriller vertigineux sur l'infiltration croisée entre police et mafia à Boston.", transition_text: "Trente ans après Mean Streets, Scorsese revient à la frontière entre le crime et la loi — avec une maîtrise absolue." },
    ],
  },
  // ─── BY THEME ───
  {
    slug: "cinema-and-memory",
    title: "Cinema & Memory",
    title_fr: "Cinéma et mémoire",
    description: "Comment le cinéma explore la mémoire, l'oubli et le souvenir. Cinq films qui questionnent ce que nous croyons nous rappeler.",
    category: "theme",
    difficulty: "advanced",
    estimated_hours: 10,
    steps: [
      { movie_title: "Memento", intro_text: "Un homme sans mémoire à court terme traque l'assassin de sa femme. Nolan monte le film à l'envers — vous perdez la mémoire avec lui.", transition_text: "" },
      { movie_title: "Eternal Sunshine of the Spotless Mind", intro_text: "Et si on pouvait effacer quelqu'un de sa mémoire ? Gondry et Kaufman explorent l'amour comme empreinte indélébile.", transition_text: "Après la mémoire comme puzzle dans Memento, découvrez la mémoire comme paysage émotionnel." },
      { movie_title: "Mulholland Drive", intro_text: "Lynch brouille toute distinction entre rêve, souvenir et réalité. Un film qui exige qu'on renonce au contrôle.", transition_text: "Après l'effacement délibéré d'Eternal Sunshine, Lynch montre une mémoire qui se disloque malgré nous." },
      { movie_title: "Solaris", intro_text: "Tarkovski dans l'espace : un océan vivant matérialise les souvenirs des astronautes. La science-fiction comme méditation philosophique.", transition_text: "De Los Angeles à l'espace — la mémoire transcende tous les décors quand elle touche à l'amour perdu." },
      { movie_title: "The Mirror", intro_text: "Tarkovski filme sa propre mémoire en fragments : enfance, guerre, nature, poésie. Le cinéma comme flux de conscience.", transition_text: "Après les souvenirs matérialisés de Solaris, Le Miroir EST la mémoire elle-même — sans filtre, sans intrigue." },
    ],
  },
  {
    slug: "love-in-world-cinema",
    title: "Love in World Cinema",
    title_fr: "L'amour dans le cinéma mondial",
    description: "L'amour filmé depuis cinq continents et cinq décennies. Des histoires qui prouvent que le cinéma est le meilleur langage du cœur.",
    category: "theme",
    difficulty: "beginner",
    estimated_hours: 10,
    steps: [
      { movie_title: "In the Mood for Love", intro_text: "Hong Kong, 1962. Deux voisins tombent amoureux en silence. Wong Kar-wai filme le désir comme un parfum qu'on ne peut pas toucher.", transition_text: "" },
      { movie_title: "Amélie", intro_text: "Paris vu par une rêveuse timide. Jeunet réinvente la comédie romantique avec une inventivité visuelle délirante.", transition_text: "De la retenue élégante d'In the Mood for Love à la fantaisie explosive d'Amélie — deux visions de l'amour, deux cultures." },
      { movie_title: "Cold War", intro_text: "Un amour impossible entre un musicien et une chanteuse, sur fond de guerre froide. Pawlikowski condense 15 ans en 85 minutes.", transition_text: "Après l'optimisme d'Amélie, Cold War montre l'amour comme force politique — deux êtres que l'Histoire sépare." },
      { movie_title: "Portrait of a Lady on Fire", intro_text: "Bretagne, XVIIIe siècle. Une peintre tombe amoureuse de son modèle. Sciamma réinvente le regard amoureux au cinéma.", transition_text: "De l'amour derrière le rideau de fer à l'amour entre femmes au XVIIIe — le désir comme acte de résistance." },
    ],
  },
  {
    slug: "mind-bending-cinema",
    title: "Mind-Bending Cinema",
    title_fr: "Cinéma cérébral",
    description: "Ces films brisent les lois de la narration et de la réalité. Accrochez-vous — votre cerveau va être secoué.",
    category: "theme",
    difficulty: "intermediate",
    estimated_hours: 12,
    steps: [
      { movie_title: "The Matrix", intro_text: "Et si la réalité était une simulation ? Les Wachowski mixent philosophie, arts martiaux et cyberpunk dans un cocktail révolutionnaire.", transition_text: "" },
      { movie_title: "Inception", intro_text: "Des rêves dans des rêves dans des rêves. Nolan construit un thriller d'espionnage à l'intérieur de l'inconscient.", transition_text: "Après la simulation de Matrix, Nolan explore le rêve comme espace manipulable — l'architecte du subconscient." },
      { movie_title: "Mulholland Drive", intro_text: "Lynch ne veut pas que vous compreniez — il veut que vous ressentiez. Hollywood comme miroir déformé de nos désirs.", transition_text: "Si Nolan construit des labyrinthes logiques, Lynch construit des labyrinthes émotionnels — ici la logique n'a plus cours." },
      { movie_title: "Paprika", intro_text: "Kon explore le mélange rêve-réalité en animation. Un film qui a directement inspiré Inception.", transition_text: "Comparez Paprika à Inception : le même concept, mais en animation japonaise — plus libre, plus fou, plus beau." },
      { movie_title: "Stalker", intro_text: "Tarkovski ralentit tout. La Zone est un espace où les désirs se réalisent — mais lesquels ? La science-fiction comme voyage intérieur.", transition_text: "Après la vitesse de Paprika, Stalker exige la patience. La récompense : une expérience cinématographique unique." },
    ],
  },
  // ─── BY SKILL LEVEL ───
  {
    slug: "first-10-masterpieces",
    title: "Your First 10 Masterpieces",
    title_fr: "Vos 10 premiers chefs-d'œuvre",
    description: "Vous débutez ? Voici 10 films qui vont vous montrer pourquoi le cinéma est un art. Accessibles, spectaculaires, inoubliables.",
    category: "skill",
    difficulty: "beginner",
    estimated_hours: 22,
    steps: [
      { movie_title: "Parasite", intro_text: "Commencez par le meilleur. Bong Joon-ho vous prouve qu'un film peut être un thriller, une comédie et une tragédie en même temps.", transition_text: "" },
      { movie_title: "The Godfather", intro_text: "Le film qui a défini le cinéma moderne. Une saga familiale épique où chaque scène est devenue iconique.", transition_text: "Après le rythme nerveux de Parasite, laissez-vous porter par le tempo majestueux de Coppola." },
      { movie_title: "Spirited Away", intro_text: "Le chef-d'œuvre de l'animation japonaise. Miyazaki crée un monde onirique qui fait fondre adultes et enfants.", transition_text: "Du réalisme social de Parasite et The Godfather, plongez dans l'imaginaire pur de Miyazaki." },
      { movie_title: "Psycho", intro_text: "Hitchcock réinvente le thriller en 1960. Même 65 ans plus tard, la douche du Bates Motel fait encore sursauter.", transition_text: "L'émerveillement du Voyage de Chihiro cède la place à la terreur pure de Hitchcock." },
      { movie_title: "Pulp Fiction", intro_text: "Tarantino mélange les timelines, les genres et les références pop pour créer le film le plus cool des années 90.", transition_text: "Du suspense classique de Psycho au chaos joyeux de Tarantino — le cinéma s'amuse autant qu'il impressionne." },
      { movie_title: "2001: A Space Odyssey", intro_text: "Le film qui demande le plus de patience de cette liste — et qui offre la récompense la plus grande. Kubrick vous emmène aux confins de l'humanité.", transition_text: "Après la tchatche de Pulp Fiction, Kubrick impose le silence. Faites-lui confiance." },
      { movie_title: "In the Mood for Love", intro_text: "Le film d'amour le plus élégant jamais tourné. Wong Kar-wai prouve que moins on montre, plus on ressent.", transition_text: "Du cosmos de 2001 à l'intimité d'un couloir à Hong Kong — le cinéma n'a pas besoin d'espace pour être immense." },
      { movie_title: "Goodfellas", intro_text: "Le film de gangsters le plus énergique de l'histoire. Scorsese vous embarque dans 30 ans de mafia à 200 km/h.", transition_text: "Après la retenue d'In the Mood for Love, laissez Scorsese vous électriser." },
      { movie_title: "Amélie", intro_text: "La France comme vous ne l'avez jamais vue. Jeunet réinvente Paris avec une inventivité et une tendresse contagieuses.", transition_text: "De la violence de Goodfellas à la douceur d'Amélie — le cinéma peut tout, dans tous les tons." },
      { movie_title: "Seven Samurai", intro_text: "Trois heures et demie de cinéma parfait. Kurosawa a inventé le film d'action collectif — tout part d'ici.", transition_text: "Ce parcours se termine par le chef-d'œuvre absolu de Kurosawa. Après ces 10 films, vous êtes un cinéphile." },
    ],
  },
  {
    slug: "beyond-hollywood",
    title: "Beyond Hollywood",
    title_fr: "Au-delà d'Hollywood",
    description: "Le cinéma ne se résume pas à Hollywood. Six films de six continents pour élargir votre horizon cinématographique.",
    category: "skill",
    difficulty: "beginner",
    estimated_hours: 12,
    steps: [
      { movie_title: "Cinema Paradiso", intro_text: "L'Italie et son amour du cinéma. Un projectionniste initie un enfant au septième art — une lettre d'amour au cinéma lui-même.", transition_text: "" },
      { movie_title: "Pan's Labyrinth", intro_text: "L'Espagne de Franco vue par une enfant qui se réfugie dans un monde fantastique. Del Toro mélange conte de fées et horreur historique.", transition_text: "De la nostalgie italienne à la cruauté espagnole — deux regards sur l'enfance, deux continents, deux tons." },
      { movie_title: "City of God", intro_text: "Les favelas de Rio comme vous ne les avez jamais vues. Un cinéma brésilien électrique, brutal et poétique.", transition_text: "De la fantaisie de Del Toro à la réalité explosive de Meirelles — le cinéma comme miroir du monde." },
      { movie_title: "Crouching Tiger, Hidden Dragon", intro_text: "Le wuxia réinventé : Ang Lee transforme les arts martiaux en ballet aérien et en histoire d'amour", transition_text: "Du Brésil à la Chine ancienne — le cinéma transcende les frontières avec la même grâce." },
      { movie_title: "Amélie", intro_text: "Paris vu par Jeunet : une rêveuse qui change la vie des autres. La comédie française réinventée.", transition_text: "De la Chine ancienne au Montmartre contemporain — le cinéma peut rendre n'importe quel lieu magique." },
      { movie_title: "Spirited Away", intro_text: "Le Japon de Miyazaki : un monde où les esprits tiennent un bain public et où une fillette doit sauver ses parents.", transition_text: "Ce tour du monde se termine au Japon, avec le plus grand film d'animation de l'histoire." },
    ],
  },
  {
    slug: "war-on-screen",
    title: "The Art of War Films",
    title_fr: "L'art du film de guerre",
    description: "La guerre au cinéma n'est pas un spectacle — c'est un miroir. Cinq visions de la guerre qui interrogent notre humanité.",
    category: "theme",
    difficulty: "advanced",
    estimated_hours: 12,
    steps: [
      { movie_title: "All Quiet on the Western Front", intro_text: "La Première Guerre mondiale vue par les soldats allemands. Un film qui a été un choc à sa sortie et qui le reste.", transition_text: "" },
      { movie_title: "Come and See", intro_text: "Le film de guerre le plus terrifiant jamais tourné. Klimov montre l'occupation nazie en Biélorussie à travers les yeux d'un enfant.", transition_text: "Du front de 1918 aux villages biélorusses de 1943 — la guerre change de forme mais pas d'horreur." },
      { movie_title: "Apocalypse Now", intro_text: "Coppola remonte le fleuve Mékong vers la folie. Le Vietnam comme voyage au cœur des ténèbres.", transition_text: "Après l'horreur collective de Come and See, Coppola explore la folie individuelle — la guerre comme trip psychédélique." },
      { movie_title: "The Thin Red Line", intro_text: "Malick filme la bataille de Guadalcanal comme une méditation philosophique. La nature contre la destruction humaine.", transition_text: "Après la folie d'Apocalypse Now, Malick cherche la beauté au milieu du chaos — la guerre comme question existentielle." },
      { movie_title: "Saving Private Ryan", intro_text: "Spielberg révolutionne le film de guerre avec 25 minutes de débarquement qui ont changé le cinéma pour toujours.", transition_text: "De la contemplation de Malick à l'immersion totale de Spielberg — deux réponses opposées à la même question : comment filmer la guerre ?" },
    ],
  },
]

async function main() {
  console.log("\n🎬 Seeding Learning Journeys\n")

  // Fetch all movies to match by title
  const { data: movies, error } = await supabase
    .from("movies")
    .select("id, title")

  if (error || !movies) {
    console.error("Failed to fetch movies:", error?.message)
    process.exit(1)
  }

  const movieByTitle = new Map<string, string>()
  for (const m of movies) {
    movieByTitle.set(m.title.toLowerCase(), m.id)
  }

  let journeysCreated = 0
  let stepsCreated = 0

  for (const journey of JOURNEYS) {
    console.log(`\n[${journey.slug}] ${journey.title_fr}`)

    // Check if journey already exists
    const { data: existing } = await supabase
      .from("journeys")
      .select("id")
      .eq("slug", journey.slug)
      .single()

    if (existing) {
      console.log("  Already exists, skipping")
      continue
    }

    // Create journey
    const { data: created, error: createError } = await supabase
      .from("journeys")
      .insert({
        slug: journey.slug,
        title: journey.title,
        title_fr: journey.title_fr,
        description: journey.description,
        category: journey.category,
        difficulty: journey.difficulty,
        estimated_hours: journey.estimated_hours,
      })
      .select("id")
      .single()

    if (createError || !created) {
      console.error(`  Error creating journey: ${createError?.message}`)
      continue
    }

    journeysCreated++

    // Create steps
    for (let i = 0; i < journey.steps.length; i++) {
      const step = journey.steps[i]
      const movieId = movieByTitle.get(step.movie_title.toLowerCase())

      if (!movieId) {
        console.log(`  ⚠ Movie not found: "${step.movie_title}"`)
        continue
      }

      const { error: stepError } = await supabase
        .from("journey_steps")
        .insert({
          journey_id: created.id,
          movie_id: movieId,
          step_order: i + 1,
          intro_text: step.intro_text,
          transition_text: step.transition_text || null,
        })

      if (stepError) {
        console.log(`  ⚠ Step error: ${stepError.message}`)
      } else {
        stepsCreated++
      }
    }

    console.log(`  OK: ${journey.steps.length} steps`)
  }

  console.log(`\n✅ Done! ${journeysCreated} journeys, ${stepsCreated} steps created\n`)
}

main().catch(console.error)
