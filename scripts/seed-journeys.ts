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
    description: "Plongez dans le mouvement qui a revolutionne le cinema. De Godard a Varda, decouvrez les films qui ont brise toutes les regles.",
    category: "movement",
    difficulty: "intermediate",
    estimated_hours: 12,
    steps: [
      { movie_title: "Breathless", intro_text: "Tout commence ici. En 1960, Jean-Luc Godard dynamite les conventions du cinema francais avec un premier film tourne camera a l'epaule dans les rues de Paris.", transition_text: "" },
      { movie_title: "The 400 Blows", intro_text: "Apres l'audace formelle de Godard, decouvrez la sensibilite de Truffaut. Ce film largement autobiographique est le manifeste emotionnel de la Nouvelle Vague.", transition_text: "Si Godard a detruit les regles, Truffaut les a reinventees avec le coeur." },
      { movie_title: "Jules and Jim", intro_text: "Truffaut pousse plus loin l'experimentation narrative avec ce triangle amoureux qui traverse deux guerres mondiales.", transition_text: "Apres le recit lineaire des 400 Coups, remarquez comment Truffaut fragmente ici le temps et la narration." },
      { movie_title: "Cleo from 5 to 7", intro_text: "Agnes Varda offre un regard feminin unique sur la Nouvelle Vague. Deux heures en temps reel dans la vie d'une femme qui attend un diagnostic medical.", transition_text: "Apres les heros masculins de Godard et Truffaut, Varda met une femme au centre et reinvente le temps cinematographique." },
      { movie_title: "Pierrot le Fou", intro_text: "Godard revient en couleurs flamboyantes pour ce road-movie poetique et anarchique, synthese de tout ce que la Nouvelle Vague a explore.", transition_text: "Comparez ce Godard tardif a l'urgence brute d'A Bout de souffle — cinq ans d'evolution en un seul cineaste." },
    ],
  },
  {
    slug: "italian-neorealism",
    title: "Italian Neorealism Journey",
    title_fr: "Parcours du neorealisme italien",
    description: "Decouvrez comment l'Italie d'apres-guerre a invente un cinema du reel, tourne dans les rues avec des acteurs non-professionnels.",
    category: "movement",
    difficulty: "intermediate",
    estimated_hours: 10,
    steps: [
      { movie_title: "Bicycle Thieves", intro_text: "Le film fondateur du neorealisme. Un pere et son fils parcourent Rome a la recherche d'un velo vole — et c'est toute la condition humaine qui se revele.", transition_text: "" },
      { movie_title: "Rome, Open City", intro_text: "Rossellini tourne dans les rues de Rome a peine liberee de l'occupation nazie. Le neorealisme comme acte de resistance.", transition_text: "Du desespoir quotidien du Vol de bicyclettes, passez a l'heroisme ordinaire sous l'Occupation." },
      { movie_title: "Umberto D.", intro_text: "De Sica pousse le neorealisme a son expression la plus pure : un vieil homme seul, son chien, et la dignite face a la misere.", transition_text: "Apres la resistance collective de Rome ville ouverte, De Sica isole un individu face a l'indifference sociale." },
      { movie_title: "La Strada", intro_text: "Fellini prend le neorealisme et y injecte de la poesie. Le debut de la transition vers un cinema plus onirique.", transition_text: "Remarquez comment Fellini garde les decors reels mais commence a styliser les emotions — le neorealisme evolue." },
    ],
  },
  {
    slug: "german-expressionism-to-noir",
    title: "From Expressionism to Film Noir",
    title_fr: "De l'expressionnisme au film noir",
    description: "Suivez la lignee d'ombres depuis les studios allemands des annees 1920 jusqu'aux ruelles sombres du film noir americain.",
    category: "movement",
    difficulty: "advanced",
    estimated_hours: 12,
    steps: [
      { movie_title: "The Cabinet of Dr. Caligari", intro_text: "1920 : le cinema allemand invente l'horreur psychologique. Les decors peints en diagonale, les ombres impossibles — tout est subjectivite visuelle.", transition_text: "" },
      { movie_title: "Nosferatu", intro_text: "Murnau transpose l'expressionnisme dans le monde reel — mais les ombres restent. Le premier vampire du cinema.", transition_text: "De Caligari en studio a Nosferatu en exterieur : l'angoisse s'echappe des decors peints pour envahir le monde reel." },
      { movie_title: "Metropolis", intro_text: "Fritz Lang pousse l'expressionnisme a l'echelle monumentale. Architecture, foules, machines — le futur comme cauchemar.", transition_text: "Apres l'horreur intime de Nosferatu, Lang deploie l'angoisse a l'echelle d'une civilisation entiere." },
      { movie_title: "M", intro_text: "Lang quitte les studios expressionnistes pour les rues de Berlin. Le resultat : le premier thriller moderne, ou le monstre a un visage humain.", transition_text: "De Metropolis a M : Lang passe du spectacle monumental a l'intimite terrifiante. Les ombres servent desormais un recit realiste." },
      { movie_title: "Double Indemnity", intro_text: "Hollywood, 1944 : les cineastes allemands exiles ont apporte leurs ombres. Le film noir nait de cette greffe expressionniste sur le sol americain.", transition_text: "Vingt ans apres M, retrouvez les memes ombres, les memes angles — mais dans une Amerique qui a perdu son innocence." },
    ],
  },
  {
    slug: "new-hollywood",
    title: "The New Hollywood Revolution",
    title_fr: "La revolution du Nouvel Hollywood",
    description: "Les annees 60-70 ont vu une generation de cineastes americains reinventer les regles du studio system. Voici les films qui ont tout change.",
    category: "movement",
    difficulty: "beginner",
    estimated_hours: 14,
    steps: [
      { movie_title: "Bonnie and Clyde", intro_text: "1967 : la violence explose a l'ecran comme jamais auparavant dans le cinema americain. Le Code Hays est mort — le Nouvel Hollywood est ne.", transition_text: "" },
      { movie_title: "Easy Rider", intro_text: "Deux motards, de la drogue et l'Amerique profonde. Le film qui a prouve qu'on pouvait faire du cinema independant et toucher des millions.", transition_text: "Apres la violence stylisee de Bonnie and Clyde, la contre-culture prend la route." },
      { movie_title: "The Godfather", intro_text: "Coppola transforme un roman populaire en opera shakespearien. Le studio system cede le pouvoir aux realisateurs.", transition_text: "De la rebellion d'Easy Rider a la maitrise totale de Coppola : le Nouvel Hollywood arrive a maturite." },
      { movie_title: "Taxi Driver", intro_text: "Scorsese plonge dans la psyche d'un homme seul dans New York. Le malaise d'une generation post-Vietnam.", transition_text: "Du pouvoir mafieux du Parrain a la solitude urbaine de Travis Bickle — deux visions de l'Amerique desenchantee." },
      { movie_title: "Apocalypse Now", intro_text: "Coppola pousse le cinema a ses limites absolues. Un tournage legendaire pour un film-experience sur la folie de la guerre.", transition_text: "Le Nouvel Hollywood culmine ici : Coppola met tout en jeu — sa sante, sa fortune, sa raison — pour un film total." },
    ],
  },
  {
    slug: "korean-wave",
    title: "The Korean New Wave",
    title_fr: "La vague coreenne",
    description: "De Park Chan-wook a Bong Joon-ho, la Coree du Sud est devenue une superpuissance cinematographique. Explorez les films qui ont conquis le monde.",
    category: "movement",
    difficulty: "beginner",
    estimated_hours: 10,
    steps: [
      { movie_title: "Oldboy", intro_text: "Park Chan-wook invente un cinema visceral et elegant. Un homme sequestre 15 ans sans raison — la vengeance comme art total.", transition_text: "" },
      { movie_title: "Memories of Murder", intro_text: "Bong Joon-ho avant Parasite. Un thriller base sur de vrais meurtres non-resolus qui melange humour noir et terreur rurale.", transition_text: "Apres la vengeance stylisee d'Oldboy, Bong ancre l'horreur dans le quotidien d'une province coreenne." },
      { movie_title: "The Host", intro_text: "Bong Joon-ho reinvente le film de monstre comme satire sociale. Une famille dysfonctionnelle contre une creature mutante.", transition_text: "Bong passe du thriller au fantastique, mais sa critique sociale reste la meme — le monstre, c'est le systeme." },
      { movie_title: "Parasite", intro_text: "Le film qui a tout change : premiere Palme d'Or et premier Oscar du meilleur film pour la Coree. La lutte des classes comme thriller domestique.", transition_text: "La trilogie Bong culmine : du monstre visible de The Host au monstre invisible de la hierarchie sociale." },
    ],
  },
  // ─── BY DIRECTOR ───
  {
    slug: "kurosawa-journey",
    title: "The Kurosawa Journey",
    title_fr: "Le parcours Kurosawa",
    description: "Sept films pour comprendre le plus grand cineaste japonais : du drame intimiste a l'epopee samurai, une maitrise absolue de la narration visuelle.",
    category: "director",
    difficulty: "intermediate",
    estimated_hours: 18,
    steps: [
      { movie_title: "Rashomon", intro_text: "1950 : Kurosawa reinvente la narration cinematographique. Quatre versions d'un meme meurtre — la verite est-elle accessible ?", transition_text: "" },
      { movie_title: "Ikiru", intro_text: "Un bureaucrate apprend qu'il va mourir et cherche un sens a sa vie. Le Kurosawa le plus humain et le plus bouleversant.", transition_text: "Apres les perspectives multiples de Rashomon, Kurosawa explore une seule conscience face a la mort." },
      { movie_title: "Seven Samurai", intro_text: "L'epopee ultime. Trois heures et demie de cinema parfait qui ont influence tous les films d'action a venir.", transition_text: "De l'intimite d'Ikiru a l'ampleur des Sept Samourais — Kurosawa change d'echelle sans perdre en humanite." },
      { movie_title: "Throne of Blood", intro_text: "Shakespeare rencontre le theatre No. Macbeth transpose dans le Japon feodal — Kurosawa dialogue avec l'Occident.", transition_text: "Apres l'invention pure des Sept Samourais, Kurosawa se mesure a Shakespeare et en sort vainqueur." },
      { movie_title: "Yojimbo", intro_text: "L'humour noir entre en scene. Un ronin manipule deux clans rivaux — le film qui a inspire Sergio Leone.", transition_text: "Du tragique Shakespeare de Throne of Blood, Kurosawa passe a la comedie noire. Meme maitrise, tout autre ton." },
      { movie_title: "High and Low", intro_text: "Un thriller social en deux actes : le huis-clos et la traque. Kurosawa prouve qu'il maitrise aussi le cinema contemporain.", transition_text: "Du Japon feodal de Yojimbo au Japon moderne de High and Low — Kurosawa est aussi a l'aise dans le costume que dans le polar." },
      { movie_title: "Ran", intro_text: "Le testament de Kurosawa. Le Roi Lear revu par un maitre de 75 ans — des batailles en couleurs somptueuses et une vision apocalyptique du pouvoir.", transition_text: "Trente-cinq ans de cinema culminent dans cette fresque — comparez au Kurosawa debutant de Rashomon." },
    ],
  },
  {
    slug: "kubrick-masterclass",
    title: "Kubrick: A Masterclass",
    title_fr: "Kubrick : une masterclass",
    description: "Six films pour comprendre le perfectionniste absolu du cinema. Chaque film reinvente un genre, chaque plan est une lecon de mise en scene.",
    category: "director",
    difficulty: "intermediate",
    estimated_hours: 14,
    steps: [
      { movie_title: "Dr. Strangelove", intro_text: "Kubrick prend la menace nucleaire et en fait une comedie noire absolue. Peter Sellers dans trois roles — le chaos controle.", transition_text: "" },
      { movie_title: "2001: A Space Odyssey", intro_text: "Le film qui a change le cinema de science-fiction pour toujours. Kubrick refuse d'expliquer et exige que vous ressentiez.", transition_text: "De l'humour mordant de Strangelove au silence cosmique de 2001 — le meme perfectionnisme, un tout autre registre." },
      { movie_title: "A Clockwork Orange", intro_text: "La violence comme spectacle, la rehabilitation comme torture. Kubrick provoque et ne s'excuse jamais.", transition_text: "Apres le cosmos de 2001, Kubrick revient sur Terre pour dissequer la violence de notre societe." },
      { movie_title: "Barry Lyndon", intro_text: "Chaque plan est un tableau du XVIIIe siecle, eclaire a la bougie. Le film le plus beau visuellement de toute l'histoire du cinema.", transition_text: "Du chaos d'Orange mecanique a la beaute glaciale de Barry Lyndon — Kubrick prouve qu'il peut tout filmer." },
      { movie_title: "The Shining", intro_text: "L'horreur selon Kubrick : methodique, claustrophobe, inexorable. Le Overlook Hotel est un personnage a part entiere.", transition_text: "Des salons du XVIIIe siecle aux couloirs de l'Overlook — les espaces de Kubrick deviennent des pieges." },
      { movie_title: "Full Metal Jacket", intro_text: "La guerre du Vietnam en deux actes : la deshumanisation a l'entrainement, puis l'horreur sur le terrain.", transition_text: "Kubrick termine ce parcours par la guerre — son sujet de toujours, de Strangelove a Full Metal Jacket." },
    ],
  },
  {
    slug: "wong-kar-wai-emotions",
    title: "Wong Kar-wai's Emotional Universe",
    title_fr: "L'univers emotionnel de Wong Kar-wai",
    description: "Le poete de Hong Kong cinema. Quatre films de desir inassouvi, de memoire qui s'efface et de neons dans la nuit.",
    category: "director",
    difficulty: "intermediate",
    estimated_hours: 8,
    steps: [
      { movie_title: "Chungking Express", intro_text: "Deux histoires d'amour a Hong Kong, tournees a toute vitesse avec une camera ivre de liberte. Le cinema comme chanson pop.", transition_text: "" },
      { movie_title: "Happy Together", intro_text: "Un couple homosexuel se dechire a Buenos Aires. Wong Kar-wai filme la passion comme une maladie — belle et destructrice.", transition_text: "Apres la legerete de Chungking Express, Wong Kar-wai plonge dans la douleur amoureuse sans filet." },
      { movie_title: "In the Mood for Love", intro_text: "Le chef-d'oeuvre absolu. Deux voisins decouvrent que leurs conjoints ont une liaison — et resistent a la tentation. Chaque plan est une caresse.", transition_text: "De la passion brute d'Happy Together a la retenue exquise d'In the Mood for Love — le desir comme absence." },
      { movie_title: "2046", intro_text: "La suite spirituelle d'In the Mood for Love. Wong Kar-wai melange science-fiction et nostalgie dans un kalidoscope de desirs perdus.", transition_text: "In the Mood for Love montrait l'amour retenu — 2046 montre ce qui arrive quand on ne peut plus retenir la memoire." },
    ],
  },
  {
    slug: "scorsese-saga",
    title: "The Scorsese Saga",
    title_fr: "La saga Scorsese",
    description: "De Mean Streets a The Departed, suivez le parcours du maitre du cinema americain contemporain : violence, culpabilite et redemption.",
    category: "director",
    difficulty: "beginner",
    estimated_hours: 12,
    steps: [
      { movie_title: "Mean Streets", intro_text: "Scorsese debute par un autoportrait de Little Italy — la religion, la violence, la loyaute. Tout son cinema est deja la.", transition_text: "" },
      { movie_title: "Taxi Driver", intro_text: "Travis Bickle est le personnage le plus iconique de Scorsese. Un homme seul qui decide de 'nettoyer' les rues de New York.", transition_text: "De la communaute de Mean Streets a la solitude absolue de Taxi Driver — Scorsese isole son anti-heros." },
      { movie_title: "Raging Bull", intro_text: "Le plus grand film de boxe jamais tourne — et ce n'est meme pas un film de boxe. C'est le portrait d'un homme en guerre contre lui-meme.", transition_text: "Apres la violence exterieure de Taxi Driver, Scorsese filme la violence interieure — un homme qui se detruit." },
      { movie_title: "Goodfellas", intro_text: "Le film de gangsters ultime. Trente ans de mafia a toute vitesse, narre avec une energie contagieuse et un humour noir devastateur.", transition_text: "De la tragedie intime de Raging Bull a l'epopee frenetique de Goodfellas — Scorsese change de rythme, pas d'obsessions." },
      { movie_title: "The Departed", intro_text: "Scorsese remporte enfin son Oscar avec ce thriller vertigineux sur l'infiltration croisee entre police et mafia a Boston.", transition_text: "Trente ans apres Mean Streets, Scorsese revient a la frontiere entre le crime et la loi — avec une maitrise absolue." },
    ],
  },
  // ─── BY THEME ───
  {
    slug: "cinema-and-memory",
    title: "Cinema & Memory",
    title_fr: "Cinema et memoire",
    description: "Comment le cinema explore la memoire, l'oubli et le souvenir. Cinq films qui questionnent ce que nous croyons nous rappeler.",
    category: "theme",
    difficulty: "advanced",
    estimated_hours: 10,
    steps: [
      { movie_title: "Memento", intro_text: "Un homme sans memoire a court terme traque l'assassin de sa femme. Nolan monte le film a l'envers — vous perdez la memoire avec lui.", transition_text: "" },
      { movie_title: "Eternal Sunshine of the Spotless Mind", intro_text: "Et si on pouvait effacer quelqu'un de sa memoire ? Gondry et Kaufman explorent l'amour comme empreinte indelebile.", transition_text: "Apres la memoire comme puzzle dans Memento, decouvrez la memoire comme paysage emotionnel." },
      { movie_title: "Mulholland Drive", intro_text: "Lynch brouille toute distinction entre reve, souvenir et realite. Un film qui exige qu'on renonce au controle.", transition_text: "Apres l'effacement delibere d'Eternal Sunshine, Lynch montre une memoire qui se disloque malgre nous." },
      { movie_title: "Solaris", intro_text: "Tarkovski dans l'espace : un ocean vivant materialise les souvenirs des astronautes. La science-fiction comme meditation philosophique.", transition_text: "De Los Angeles a l'espace — la memoire transcende tous les decors quand elle touche a l'amour perdu." },
      { movie_title: "The Mirror", intro_text: "Tarkovski filme sa propre memoire en fragments : enfance, guerre, nature, poesie. Le cinema comme flux de conscience.", transition_text: "Apres les souvenirs materialises de Solaris, Le Miroir EST la memoire elle-meme — sans filtre, sans intrigue." },
    ],
  },
  {
    slug: "love-in-world-cinema",
    title: "Love in World Cinema",
    title_fr: "L'amour dans le cinema mondial",
    description: "L'amour filme depuis cinq continents et cinq decennies. Des histoires qui prouvent que le cinema est le meilleur langage du coeur.",
    category: "theme",
    difficulty: "beginner",
    estimated_hours: 10,
    steps: [
      { movie_title: "In the Mood for Love", intro_text: "Hong Kong, 1962. Deux voisins tombent amoureux en silence. Wong Kar-wai filme le desir comme un parfum qu'on ne peut pas toucher.", transition_text: "" },
      { movie_title: "Amélie", intro_text: "Paris vu par une reveuse timide. Jeunet reinvente la comedie romantique avec une inventivite visuelle delirante.", transition_text: "De la retenue elegante d'In the Mood for Love a la fantaisie explosive d'Amelie — deux visions de l'amour, deux cultures." },
      { movie_title: "Cold War", intro_text: "Un amour impossible entre un musicien et une chanteuse, sur fond de guerre froide. Pawlikowski condense 15 ans en 85 minutes.", transition_text: "Apres l'optimisme d'Amelie, Cold War montre l'amour comme force politique — deux etres que l'Histoire separe." },
      { movie_title: "Portrait of a Lady on Fire", intro_text: "Bretagne, XVIIIe siecle. Une peintre tombe amoureuse de son modele. Sciamma reinvente le regard amoureux au cinema.", transition_text: "De l'amour derriere le rideau de fer a l'amour entre femmes au XVIIIe — le desir comme acte de resistance." },
    ],
  },
  {
    slug: "mind-bending-cinema",
    title: "Mind-Bending Cinema",
    title_fr: "Cinema cerebral",
    description: "Ces films brisent les lois de la narration et de la realite. Accrochez-vous — votre cerveau va etre secoue.",
    category: "theme",
    difficulty: "intermediate",
    estimated_hours: 12,
    steps: [
      { movie_title: "The Matrix", intro_text: "Et si la realite etait une simulation ? Les Wachowski mixent philosophie, arts martiaux et cyberpunk dans un cocktail revolutionnaire.", transition_text: "" },
      { movie_title: "Inception", intro_text: "Des reves dans des reves dans des reves. Nolan construit un thriller d'espionnage a l'interieur de l'inconscient.", transition_text: "Apres la simulation de Matrix, Nolan explore le reve comme espace manipulable — l'architecte du subconscient." },
      { movie_title: "Mulholland Drive", intro_text: "Lynch ne veut pas que vous compreniez — il veut que vous ressentiez. Hollywood comme miroir deforme de nos desirs.", transition_text: "Si Nolan construit des labyrinthes logiques, Lynch construit des labyrinthes emotionnels — ici la logique n'a plus cours." },
      { movie_title: "Paprika", intro_text: "Kon explore le melange reve-realite en animation. Un film qui a directement inspire Inception.", transition_text: "Comparez Paprika a Inception : le meme concept, mais en animation japonaise — plus libre, plus fou, plus beau." },
      { movie_title: "Stalker", intro_text: "Tarkovski ralentit tout. La Zone est un espace ou les desirs se realisent — mais lesquels ? La science-fiction comme voyage interieur.", transition_text: "Apres la vitesse de Paprika, Stalker exige la patience. La recompense : une experience cinematographique unique." },
    ],
  },
  // ─── BY SKILL LEVEL ───
  {
    slug: "first-10-masterpieces",
    title: "Your First 10 Masterpieces",
    title_fr: "Vos 10 premiers chefs-d'oeuvre",
    description: "Vous debutez ? Voici 10 films qui vont vous montrer pourquoi le cinema est un art. Accessibles, spectaculaires, inoubliables.",
    category: "skill",
    difficulty: "beginner",
    estimated_hours: 22,
    steps: [
      { movie_title: "Parasite", intro_text: "Commencez par le meilleur. Bong Joon-ho vous prouve qu'un film peut etre un thriller, une comedie et une tragedie en meme temps.", transition_text: "" },
      { movie_title: "The Godfather", intro_text: "Le film qui a defini le cinema moderne. Une saga familiale epique ou chaque scene est devenue iconique.", transition_text: "Apres le rythme nerveux de Parasite, laissez-vous porter par le tempo majestueux de Coppola." },
      { movie_title: "Spirited Away", intro_text: "Le chef-d'oeuvre de l'animation japonaise. Miyazaki cree un monde onirique qui fait fondre adultes et enfants.", transition_text: "Du realisme social de Parasite et The Godfather, plongez dans l'imaginaire pur de Miyazaki." },
      { movie_title: "Psycho", intro_text: "Hitchcock reinvente le thriller en 1960. Meme 65 ans plus tard, la douche du Bates Motel fait encore sursauter.", transition_text: "L'emerveillement du Voyage de Chihiro cede la place a la terreur pure de Hitchcock." },
      { movie_title: "Pulp Fiction", intro_text: "Tarantino melange les timelines, les genres et les references pop pour creer le film le plus cool des annees 90.", transition_text: "Du suspense classique de Psycho au chaos joyeux de Tarantino — le cinema s'amuse autant qu'il impressionne." },
      { movie_title: "2001: A Space Odyssey", intro_text: "Le film qui demande le plus de patience de cette liste — et qui offre la recompense la plus grande. Kubrick vous emmene aux confins de l'humanite.", transition_text: "Apres la tchatche de Pulp Fiction, Kubrick impose le silence. Faites-lui confiance." },
      { movie_title: "In the Mood for Love", intro_text: "Le film d'amour le plus elegant jamais tourne. Wong Kar-wai prouve que moins on montre, plus on ressent.", transition_text: "Du cosmos de 2001 a l'intimite d'un couloir a Hong Kong — le cinema n'a pas besoin d'espace pour etre immense." },
      { movie_title: "Goodfellas", intro_text: "Le film de gangsters le plus energique de l'histoire. Scorsese vous embarque dans 30 ans de mafia a 200 km/h.", transition_text: "Apres la retenue d'In the Mood for Love, laissez Scorsese vous electriser." },
      { movie_title: "Amélie", intro_text: "La France comme vous ne l'avez jamais vue. Jeunet reinvente Paris avec une inventivite et une tendresse contagieuses.", transition_text: "De la violence de Goodfellas a la douceur d'Amelie — le cinema peut tout, dans tous les tons." },
      { movie_title: "Seven Samurai", intro_text: "Trois heures et demie de cinema parfait. Kurosawa a invente le film d'action collectif — tout part d'ici.", transition_text: "Ce parcours se termine par le chef-d'oeuvre absolu de Kurosawa. Apres ces 10 films, vous etes un cinephile." },
    ],
  },
  {
    slug: "beyond-hollywood",
    title: "Beyond Hollywood",
    title_fr: "Au-dela d'Hollywood",
    description: "Le cinema ne se resume pas a Hollywood. Six films de six continents pour elargir votre horizon cinematographique.",
    category: "skill",
    difficulty: "beginner",
    estimated_hours: 12,
    steps: [
      { movie_title: "Cinema Paradiso", intro_text: "L'Italie et son amour du cinema. Un projectionniste initie un enfant au septieme art — une lettre d'amour au cinema lui-meme.", transition_text: "" },
      { movie_title: "Pan's Labyrinth", intro_text: "L'Espagne de Franco vue par une enfant qui se refugie dans un monde fantastique. Del Toro melange conte de fees et horreur historique.", transition_text: "De la nostalgie italienne a la cruaute espagnole — deux regards sur l'enfance, deux continents, deux tons." },
      { movie_title: "City of God", intro_text: "Les favelas de Rio comme vous ne les avez jamais vues. Un cinema bresilien electrique, brutal et poetique.", transition_text: "De la fantaisie de Del Toro a la realite explosive de Meirelles — le cinema comme miroir du monde." },
      { movie_title: "Crouching Tiger, Hidden Dragon", intro_text: "Le wuxia reinvente : Ang Lee transforme les arts martiaux en ballet aerien et en histoire d'amour", transition_text: "Du Bresil a la Chine ancienne — le cinema transcende les frontieres avec la meme grace." },
      { movie_title: "Amélie", intro_text: "Paris vu par Jeunet : une reveuse qui change la vie des autres. La comedie francaise reinventee.", transition_text: "De la Chine ancienne au Montmartre contemporain — le cinema peut rendre n'importe quel lieu magique." },
      { movie_title: "Spirited Away", intro_text: "Le Japon de Miyazaki : un monde ou les esprits tiennent un bain public et ou une fillette doit sauver ses parents.", transition_text: "Ce tour du monde se termine au Japon, avec le plus grand film d'animation de l'histoire." },
    ],
  },
  {
    slug: "war-on-screen",
    title: "The Art of War Films",
    title_fr: "L'art du film de guerre",
    description: "La guerre au cinema n'est pas un spectacle — c'est un miroir. Cinq visions de la guerre qui interrogent notre humanite.",
    category: "theme",
    difficulty: "advanced",
    estimated_hours: 12,
    steps: [
      { movie_title: "All Quiet on the Western Front", intro_text: "La Premiere Guerre mondiale vue par les soldats allemands. Un film qui a ete un choc a sa sortie et qui le reste.", transition_text: "" },
      { movie_title: "Come and See", intro_text: "Le film de guerre le plus terrifiant jamais tourne. Klimov montre l'occupation nazie en Bielorussie a travers les yeux d'un enfant.", transition_text: "Du front de 1918 aux villages bielorusses de 1943 — la guerre change de forme mais pas d'horreur." },
      { movie_title: "Apocalypse Now", intro_text: "Coppola remonte le fleuve Mekong vers la folie. Le Vietnam comme voyage au coeur des tenebres.", transition_text: "Apres l'horreur collective de Come and See, Coppola explore la folie individuelle — la guerre comme trip psychedelique." },
      { movie_title: "The Thin Red Line", intro_text: "Malick filme la bataille de Guadalcanal comme une meditation philosophique. La nature contre la destruction humaine.", transition_text: "Apres la folie d'Apocalypse Now, Malick cherche la beaute au milieu du chaos — la guerre comme question existentielle." },
      { movie_title: "Saving Private Ryan", intro_text: "Spielberg revolutionne le film de guerre avec 25 minutes de debarquement qui ont change le cinema pour toujours.", transition_text: "De la contemplation de Malick a l'immersion totale de Spielberg — deux reponses opposees a la meme question : comment filmer la guerre ?" },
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
