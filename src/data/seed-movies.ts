/**
 * Curated list of 300+ masterpieces from world cinema.
 * These serve as the base data — TMDB API enriches with posters, backdrops, cast, etc.
 *
 * The ultimate cinephile collection: award winners, genre-defining landmarks,
 * culturally transformative films, and artistic masterpieces spanning 100+ years.
 */

export interface SeedMovie {
  readonly title: string;
  readonly original_title?: string;
  readonly year: number;
  readonly director: string;
  readonly country: readonly string[];
  readonly genre: readonly string[];
  readonly tmdb_id?: number;
  readonly language?: string;
  readonly movement?: string;
}

export const seedMovies: readonly SeedMovie[] = [
  // ═══════════════════════════════════════════════════════════
  // ─── JAPAN ─────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Seven Samurai", original_title: "七人の侍", year: 1954, director: "Akira Kurosawa", country: ["Japan"], genre: ["Drama", "Action"], language: "ja", movement: "Japanese Golden Age" },
  { title: "Tokyo Story", original_title: "東京物語", year: 1953, director: "Yasujirō Ozu", country: ["Japan"], genre: ["Drama"], language: "ja", movement: "Japanese Golden Age" },
  { title: "Spirited Away", original_title: "千と千尋の神隠し", year: 2001, director: "Hayao Miyazaki", country: ["Japan"], genre: ["Animation", "Fantasy"], language: "ja" },
  { title: "Rashomon", original_title: "羅生門", year: 1950, director: "Akira Kurosawa", country: ["Japan"], genre: ["Drama", "Mystery"], language: "ja", movement: "Japanese Golden Age" },
  { title: "Perfect Blue", original_title: "パーフェクトブルー", year: 1997, director: "Satoshi Kon", country: ["Japan"], genre: ["Animation", "Thriller"], language: "ja" },
  { title: "Ikiru", original_title: "生きる", year: 1952, director: "Akira Kurosawa", country: ["Japan"], genre: ["Drama"], language: "ja", movement: "Japanese Golden Age" },
  { title: "Princess Mononoke", original_title: "もののけ姫", year: 1997, director: "Hayao Miyazaki", country: ["Japan"], genre: ["Animation", "Fantasy"], language: "ja" },
  { title: "Tampopo", original_title: "タンポポ", year: 1985, director: "Jūzō Itami", country: ["Japan"], genre: ["Comedy", "Drama"], language: "ja" },
  { title: "Grave of the Fireflies", original_title: "火垂るの墓", year: 1988, director: "Isao Takahata", country: ["Japan"], genre: ["Animation", "Drama", "War"], language: "ja" },
  { title: "Harakiri", original_title: "切腹", year: 1962, director: "Masaki Kobayashi", country: ["Japan"], genre: ["Drama", "Action"], language: "ja" },
  { title: "Paprika", original_title: "パプリカ", year: 2006, director: "Satoshi Kon", country: ["Japan"], genre: ["Animation", "Sci-Fi"], language: "ja" },
  { title: "Akira", original_title: "アキラ", year: 1988, director: "Katsuhiro Otomo", country: ["Japan"], genre: ["Animation", "Sci-Fi"], language: "ja" },
  // New additions
  { title: "Yojimbo", original_title: "用心棒", year: 1961, director: "Akira Kurosawa", country: ["Japan"], genre: ["Action", "Drama"], language: "ja", movement: "Japanese Golden Age" },
  { title: "Ran", original_title: "乱", year: 1985, director: "Akira Kurosawa", country: ["Japan"], genre: ["Drama", "War"], language: "ja" },
  { title: "Throne of Blood", original_title: "蜘蛛巣城", year: 1957, director: "Akira Kurosawa", country: ["Japan"], genre: ["Drama", "War"], language: "ja", movement: "Japanese Golden Age" },
  { title: "High and Low", original_title: "天国と地獄", year: 1963, director: "Akira Kurosawa", country: ["Japan"], genre: ["Crime", "Drama", "Thriller"], language: "ja" },
  { title: "Ugetsu", original_title: "雨月物語", year: 1953, director: "Kenji Mizoguchi", country: ["Japan"], genre: ["Drama", "Fantasy"], language: "ja", movement: "Japanese Golden Age" },
  { title: "Sansho the Bailiff", original_title: "山椒大夫", year: 1954, director: "Kenji Mizoguchi", country: ["Japan"], genre: ["Drama"], language: "ja", movement: "Japanese Golden Age" },
  { title: "Late Spring", original_title: "晩春", year: 1949, director: "Yasujirō Ozu", country: ["Japan"], genre: ["Drama"], language: "ja", movement: "Japanese Golden Age" },
  { title: "Woman in the Dunes", original_title: "砂の女", year: 1964, director: "Hiroshi Teshigahara", country: ["Japan"], genre: ["Drama"], language: "ja" },
  { title: "My Neighbor Totoro", original_title: "となりのトトロ", year: 1988, director: "Hayao Miyazaki", country: ["Japan"], genre: ["Animation", "Fantasy", "Family"], language: "ja" },
  { title: "Shoplifters", original_title: "万引き家族", year: 2018, director: "Hirokazu Kore-eda", country: ["Japan"], genre: ["Drama", "Crime"], language: "ja" },
  { title: "Still Walking", original_title: "歩いても 歩いても", year: 2008, director: "Hirokazu Kore-eda", country: ["Japan"], genre: ["Drama"], language: "ja" },
  { title: "Nobody Knows", original_title: "誰も知らない", year: 2004, director: "Hirokazu Kore-eda", country: ["Japan"], genre: ["Drama"], language: "ja" },
  { title: "Battle Royale", original_title: "バトル・ロワイアル", year: 2000, director: "Kinji Fukasaku", country: ["Japan"], genre: ["Action", "Thriller"], language: "ja" },
  { title: "Kagemusha", original_title: "影武者", year: 1980, director: "Akira Kurosawa", country: ["Japan"], genre: ["Drama", "War", "History"], language: "ja" },

  // ═══════════════════════════════════════════════════════════
  // ─── SOUTH KOREA ───────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Parasite", original_title: "기생충", year: 2019, director: "Bong Joon-ho", country: ["South Korea"], genre: ["Drama", "Thriller"], language: "ko" },
  { title: "Oldboy", original_title: "올드보이", year: 2003, director: "Park Chan-wook", country: ["South Korea"], genre: ["Thriller", "Mystery"], language: "ko" },
  { title: "Memories of Murder", original_title: "살인의 추억", year: 2003, director: "Bong Joon-ho", country: ["South Korea"], genre: ["Crime", "Drama"], language: "ko" },
  { title: "Spring, Summer, Fall, Winter... and Spring", original_title: "봄 여름 가을 겨울 그리고 봄", year: 2003, director: "Kim Ki-duk", country: ["South Korea"], genre: ["Drama"], language: "ko" },
  { title: "Burning", original_title: "버닝", year: 2018, director: "Lee Chang-dong", country: ["South Korea"], genre: ["Drama", "Mystery"], language: "ko" },
  { title: "The Handmaiden", original_title: "아가씨", year: 2016, director: "Park Chan-wook", country: ["South Korea"], genre: ["Thriller", "Drama", "Romance"], language: "ko" },
  { title: "A Taxi Driver", original_title: "택시운전사", year: 2017, director: "Jang Hoon", country: ["South Korea"], genre: ["Drama", "History"], language: "ko" },
  { title: "Mother", original_title: "마더", year: 2009, director: "Bong Joon-ho", country: ["South Korea"], genre: ["Drama", "Thriller"], language: "ko" },
  { title: "Poetry", original_title: "시", year: 2010, director: "Lee Chang-dong", country: ["South Korea"], genre: ["Drama"], language: "ko" },
  { title: "Decision to Leave", original_title: "헤어질 결심", year: 2022, director: "Park Chan-wook", country: ["South Korea"], genre: ["Romance", "Thriller"], language: "ko" },
  // New additions
  { title: "The Host", original_title: "괴물", year: 2006, director: "Bong Joon-ho", country: ["South Korea"], genre: ["Sci-Fi", "Drama", "Horror"], language: "ko" },
  { title: "Peppermint Candy", original_title: "박하사탕", year: 1999, director: "Lee Chang-dong", country: ["South Korea"], genre: ["Drama"], language: "ko" },
  { title: "Sympathy for Mr. Vengeance", original_title: "복수는 나의 것", year: 2002, director: "Park Chan-wook", country: ["South Korea"], genre: ["Thriller", "Crime"], language: "ko" },
  { title: "Joint Security Area", original_title: "공동경비구역 JSA", year: 2000, director: "Park Chan-wook", country: ["South Korea"], genre: ["Drama", "Thriller", "War"], language: "ko" },
  { title: "Train to Busan", original_title: "부산행", year: 2016, director: "Yeon Sang-ho", country: ["South Korea"], genre: ["Action", "Horror", "Thriller"], language: "ko" },

  // ═══════════════════════════════════════════════════════════
  // ─── IRAN ──────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "A Separation", original_title: "جدایی نادر از سیمین", year: 2011, director: "Asghar Farhadi", country: ["Iran"], genre: ["Drama"], language: "fa" },
  { title: "Close-Up", original_title: "نمای نزدیک", year: 1990, director: "Abbas Kiarostami", country: ["Iran"], genre: ["Drama"], language: "fa", movement: "Iranian New Wave" },
  { title: "Taste of Cherry", original_title: "طعم گیلاس", year: 1997, director: "Abbas Kiarostami", country: ["Iran"], genre: ["Drama"], language: "fa", movement: "Iranian New Wave" },
  { title: "The Salesman", original_title: "فروشنده", year: 2016, director: "Asghar Farhadi", country: ["Iran"], genre: ["Drama", "Thriller"], language: "fa" },
  { title: "Children of Heaven", original_title: "بچه‌های آسمان", year: 1997, director: "Majid Majidi", country: ["Iran"], genre: ["Drama", "Family"], language: "fa" },

  // ═══════════════════════════════════════════════════════════
  // ─── FRANCE ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "La Haine", year: 1995, director: "Mathieu Kassovitz", country: ["France"], genre: ["Drama", "Crime"], language: "fr" },
  { title: "Amélie", original_title: "Le Fabuleux Destin d'Amélie Poulain", year: 2001, director: "Jean-Pierre Jeunet", country: ["France"], genre: ["Comedy", "Romance"], language: "fr" },
  { title: "The 400 Blows", original_title: "Les Quatre Cents Coups", year: 1959, director: "François Truffaut", country: ["France"], genre: ["Drama"], language: "fr", movement: "Nouvelle Vague" },
  { title: "La Grande Illusion", year: 1937, director: "Jean Renoir", country: ["France"], genre: ["Drama", "War"], language: "fr" },
  { title: "Portrait of a Lady on Fire", original_title: "Portrait de la Jeune Fille en Feu", year: 2019, director: "Céline Sciamma", country: ["France"], genre: ["Drama", "Romance"], language: "fr" },
  { title: "Breathless", original_title: "À bout de souffle", year: 1960, director: "Jean-Luc Godard", country: ["France"], genre: ["Crime", "Drama"], language: "fr", movement: "Nouvelle Vague" },
  { title: "The Class", original_title: "Entre les murs", year: 2008, director: "Laurent Cantet", country: ["France"], genre: ["Drama"], language: "fr" },
  { title: "Blue Is the Warmest Color", original_title: "La Vie d'Adèle", year: 2013, director: "Abdellatif Kechiche", country: ["France"], genre: ["Drama", "Romance"], language: "fr" },
  { title: "Caché", year: 2005, director: "Michael Haneke", country: ["France", "Austria"], genre: ["Drama", "Thriller"], language: "fr" },
  { title: "Les Diaboliques", year: 1955, director: "Henri-Georges Clouzot", country: ["France"], genre: ["Thriller", "Horror"], language: "fr" },
  { title: "The Intouchables", original_title: "Intouchables", year: 2011, director: "Olivier Nakache", country: ["France"], genre: ["Comedy", "Drama"], language: "fr" },
  { title: "Anatomy of a Fall", original_title: "Anatomie d'une chute", year: 2023, director: "Justine Triet", country: ["France"], genre: ["Drama", "Thriller"], language: "fr" },
  // New additions
  { title: "The Rules of the Game", original_title: "La Règle du jeu", year: 1939, director: "Jean Renoir", country: ["France"], genre: ["Comedy", "Drama"], language: "fr" },
  { title: "Children of Paradise", original_title: "Les Enfants du paradis", year: 1945, director: "Marcel Carné", country: ["France"], genre: ["Drama", "Romance"], language: "fr" },
  { title: "Jules and Jim", original_title: "Jules et Jim", year: 1962, director: "François Truffaut", country: ["France"], genre: ["Drama", "Romance"], language: "fr", movement: "Nouvelle Vague" },
  { title: "Cléo from 5 to 7", original_title: "Cléo de 5 à 7", year: 1962, director: "Agnès Varda", country: ["France"], genre: ["Drama"], language: "fr", movement: "Nouvelle Vague" },
  { title: "The Umbrellas of Cherbourg", original_title: "Les Parapluies de Cherbourg", year: 1964, director: "Jacques Demy", country: ["France"], genre: ["Musical", "Romance", "Drama"], language: "fr", movement: "Nouvelle Vague" },
  { title: "Pierrot le Fou", year: 1965, director: "Jean-Luc Godard", country: ["France"], genre: ["Crime", "Drama"], language: "fr", movement: "Nouvelle Vague" },
  { title: "Au Hasard Balthazar", year: 1966, director: "Robert Bresson", country: ["France"], genre: ["Drama"], language: "fr" },
  { title: "La Jetée", year: 1962, director: "Chris Marker", country: ["France"], genre: ["Sci-Fi", "Romance"], language: "fr" },
  { title: "A Prophet", original_title: "Un prophète", year: 2009, director: "Jacques Audiard", country: ["France"], genre: ["Crime", "Drama"], language: "fr" },
  { title: "Léon: The Professional", original_title: "Léon", year: 1994, director: "Luc Besson", country: ["France"], genre: ["Action", "Crime", "Drama"], language: "fr" },
  { title: "The Wages of Fear", original_title: "Le Salaire de la peur", year: 1953, director: "Henri-Georges Clouzot", country: ["France"], genre: ["Thriller", "Drama"], language: "fr" },
  { title: "Eyes Without a Face", original_title: "Les Yeux sans visage", year: 1960, director: "Georges Franju", country: ["France"], genre: ["Horror", "Drama"], language: "fr" },
  { title: "The Diving Bell and the Butterfly", original_title: "Le Scaphandre et le papillon", year: 2007, director: "Julian Schnabel", country: ["France", "USA"], genre: ["Drama"], language: "fr" },

  // ═══════════════════════════════════════════════════════════
  // ─── ITALY ─────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Cinema Paradiso", original_title: "Nuovo Cinema Paradiso", year: 1988, director: "Giuseppe Tornatore", country: ["Italy"], genre: ["Drama"], language: "it" },
  { title: "Bicycle Thieves", original_title: "Ladri di biciclette", year: 1948, director: "Vittorio De Sica", country: ["Italy"], genre: ["Drama"], language: "it", movement: "Neorealism" },
  { title: "8½", original_title: "Otto e mezzo", year: 1963, director: "Federico Fellini", country: ["Italy"], genre: ["Drama", "Fantasy"], language: "it" },
  { title: "La Dolce Vita", year: 1960, director: "Federico Fellini", country: ["Italy"], genre: ["Drama", "Comedy"], language: "it" },
  { title: "Life Is Beautiful", original_title: "La vita è bella", year: 1997, director: "Roberto Benigni", country: ["Italy"], genre: ["Drama", "Comedy", "War"], language: "it" },
  { title: "The Leopard", original_title: "Il Gattopardo", year: 1963, director: "Luchino Visconti", country: ["Italy"], genre: ["Drama", "History"], language: "it" },
  { title: "The Good, the Bad and the Ugly", original_title: "Il buono, il brutto, il cattivo", year: 1966, director: "Sergio Leone", country: ["Italy"], genre: ["Western"], language: "it" },
  { title: "Suspiria", year: 1977, director: "Dario Argento", country: ["Italy"], genre: ["Horror"], language: "it" },
  // New additions
  { title: "Rome, Open City", original_title: "Roma città aperta", year: 1945, director: "Roberto Rossellini", country: ["Italy"], genre: ["Drama", "War"], language: "it", movement: "Neorealism" },
  { title: "La Strada", year: 1954, director: "Federico Fellini", country: ["Italy"], genre: ["Drama"], language: "it", movement: "Neorealism" },
  { title: "Nights of Cabiria", original_title: "Le notti di Cabiria", year: 1957, director: "Federico Fellini", country: ["Italy"], genre: ["Drama", "Comedy"], language: "it" },
  { title: "L'Avventura", year: 1960, director: "Michelangelo Antonioni", country: ["Italy"], genre: ["Drama", "Mystery"], language: "it" },
  { title: "Blow-Up", year: 1966, director: "Michelangelo Antonioni", country: ["Italy", "UK"], genre: ["Mystery", "Thriller"], language: "en" },
  { title: "The Conformist", original_title: "Il conformista", year: 1970, director: "Bernardo Bertolucci", country: ["Italy"], genre: ["Drama", "Thriller"], language: "it" },
  { title: "Once Upon a Time in the West", original_title: "C'era una volta il West", year: 1968, director: "Sergio Leone", country: ["Italy", "USA"], genre: ["Western"], language: "it" },
  { title: "Once Upon a Time in America", original_title: "C'era una volta in America", year: 1984, director: "Sergio Leone", country: ["Italy", "USA"], genre: ["Crime", "Drama"], language: "en" },
  { title: "Umberto D.", year: 1952, director: "Vittorio De Sica", country: ["Italy"], genre: ["Drama"], language: "it", movement: "Neorealism" },
  { title: "A Fistful of Dollars", original_title: "Per un pugno di dollari", year: 1964, director: "Sergio Leone", country: ["Italy"], genre: ["Western"], language: "it" },
  { title: "Investigation of a Citizen Above Suspicion", original_title: "Indagine su un cittadino al di sopra di ogni sospetto", year: 1970, director: "Elio Petri", country: ["Italy"], genre: ["Crime", "Drama", "Thriller"], language: "it" },
  { title: "The Battle of Algiers", original_title: "La battaglia di Algeri", year: 1966, director: "Gillo Pontecorvo", country: ["Italy", "Algeria"], genre: ["Drama", "War", "History"], language: "fr" },

  // ═══════════════════════════════════════════════════════════
  // ─── USA — CLASSIC HOLLYWOOD (1930s–1960s) ─────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Citizen Kane", year: 1941, director: "Orson Welles", country: ["USA"], genre: ["Drama", "Mystery"], language: "en" },
  { title: "Casablanca", year: 1942, director: "Michael Curtiz", country: ["USA"], genre: ["Drama", "Romance", "War"], language: "en" },
  { title: "Vertigo", year: 1958, director: "Alfred Hitchcock", country: ["USA"], genre: ["Mystery", "Romance", "Thriller"], language: "en" },
  { title: "Psycho", year: 1960, director: "Alfred Hitchcock", country: ["USA"], genre: ["Horror", "Mystery", "Thriller"], language: "en" },
  { title: "Rear Window", year: 1954, director: "Alfred Hitchcock", country: ["USA"], genre: ["Mystery", "Thriller"], language: "en" },
  { title: "North by Northwest", year: 1959, director: "Alfred Hitchcock", country: ["USA"], genre: ["Action", "Thriller"], language: "en" },
  { title: "Sunset Boulevard", year: 1950, director: "Billy Wilder", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Some Like It Hot", year: 1959, director: "Billy Wilder", country: ["USA"], genre: ["Comedy", "Romance"], language: "en" },
  { title: "Double Indemnity", year: 1944, director: "Billy Wilder", country: ["USA"], genre: ["Crime", "Drama", "Thriller"], language: "en", movement: "Film Noir" },
  { title: "The Apartment", year: 1960, director: "Billy Wilder", country: ["USA"], genre: ["Comedy", "Drama", "Romance"], language: "en" },
  { title: "12 Angry Men", year: 1957, director: "Sidney Lumet", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Singin' in the Rain", year: 1952, director: "Stanley Donen", country: ["USA"], genre: ["Musical", "Comedy", "Romance"], language: "en" },
  { title: "It's a Wonderful Life", year: 1946, director: "Frank Capra", country: ["USA"], genre: ["Drama", "Fantasy"], language: "en" },
  { title: "The Maltese Falcon", year: 1941, director: "John Huston", country: ["USA"], genre: ["Crime", "Mystery"], language: "en", movement: "Film Noir" },
  { title: "The Treasure of the Sierra Madre", year: 1948, director: "John Huston", country: ["USA"], genre: ["Adventure", "Drama"], language: "en" },
  { title: "All About Eve", year: 1950, director: "Joseph L. Mankiewicz", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "On the Waterfront", year: 1954, director: "Elia Kazan", country: ["USA"], genre: ["Crime", "Drama"], language: "en" },
  { title: "A Streetcar Named Desire", year: 1951, director: "Elia Kazan", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Rebel Without a Cause", year: 1955, director: "Nicholas Ray", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "The Wizard of Oz", year: 1939, director: "Victor Fleming", country: ["USA"], genre: ["Fantasy", "Musical", "Family"], language: "en" },
  { title: "Gone with the Wind", year: 1939, director: "Victor Fleming", country: ["USA"], genre: ["Drama", "History", "Romance"], language: "en" },
  { title: "The Night of the Hunter", year: 1955, director: "Charles Laughton", country: ["USA"], genre: ["Thriller", "Drama"], language: "en" },
  { title: "Touch of Evil", year: 1958, director: "Orson Welles", country: ["USA"], genre: ["Crime", "Thriller"], language: "en", movement: "Film Noir" },

  // ═══════════════════════════════════════════════════════════
  // ─── USA — NEW HOLLYWOOD & 1970s–1980s ─────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "The Godfather", year: 1972, director: "Francis Ford Coppola", country: ["USA"], genre: ["Crime", "Drama"], language: "en" },
  { title: "The Godfather Part II", year: 1974, director: "Francis Ford Coppola", country: ["USA"], genre: ["Crime", "Drama"], language: "en", movement: "New Hollywood" },
  { title: "Taxi Driver", year: 1976, director: "Martin Scorsese", country: ["USA"], genre: ["Drama", "Crime"], language: "en", movement: "New Hollywood" },
  { title: "Apocalypse Now", year: 1979, director: "Francis Ford Coppola", country: ["USA"], genre: ["Drama", "War"], language: "en", movement: "New Hollywood" },
  { title: "2001: A Space Odyssey", year: 1968, director: "Stanley Kubrick", country: ["USA", "UK"], genre: ["Sci-Fi"], language: "en" },
  { title: "The Shining", year: 1980, director: "Stanley Kubrick", country: ["USA", "UK"], genre: ["Horror"], language: "en" },
  { title: "Chinatown", year: 1974, director: "Roman Polanski", country: ["USA"], genre: ["Crime", "Mystery", "Thriller"], language: "en", movement: "New Hollywood" },
  { title: "One Flew Over the Cuckoo's Nest", year: 1975, director: "Miloš Forman", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Jaws", year: 1975, director: "Steven Spielberg", country: ["USA"], genre: ["Thriller", "Horror"], language: "en" },
  { title: "Star Wars", year: 1977, director: "George Lucas", country: ["USA"], genre: ["Sci-Fi", "Action", "Adventure"], language: "en" },
  { title: "The Deer Hunter", year: 1978, director: "Michael Cimino", country: ["USA"], genre: ["Drama", "War"], language: "en", movement: "New Hollywood" },
  { title: "Raging Bull", year: 1980, director: "Martin Scorsese", country: ["USA"], genre: ["Drama", "Sport"], language: "en" },
  { title: "Blade Runner", year: 1982, director: "Ridley Scott", country: ["USA"], genre: ["Sci-Fi"], language: "en" },
  { title: "Alien", year: 1979, director: "Ridley Scott", country: ["USA", "UK"], genre: ["Horror", "Sci-Fi"], language: "en" },
  { title: "Annie Hall", year: 1977, director: "Woody Allen", country: ["USA"], genre: ["Comedy", "Romance"], language: "en" },
  { title: "Network", year: 1976, director: "Sidney Lumet", country: ["USA"], genre: ["Drama"], language: "en", movement: "New Hollywood" },
  { title: "Dog Day Afternoon", year: 1975, director: "Sidney Lumet", country: ["USA"], genre: ["Crime", "Drama"], language: "en", movement: "New Hollywood" },
  { title: "The Exorcist", year: 1973, director: "William Friedkin", country: ["USA"], genre: ["Horror"], language: "en" },
  { title: "The French Connection", year: 1971, director: "William Friedkin", country: ["USA"], genre: ["Action", "Crime", "Thriller"], language: "en", movement: "New Hollywood" },
  { title: "Bonnie and Clyde", year: 1967, director: "Arthur Penn", country: ["USA"], genre: ["Crime", "Drama"], language: "en", movement: "New Hollywood" },
  { title: "The Graduate", year: 1967, director: "Mike Nichols", country: ["USA"], genre: ["Comedy", "Drama", "Romance"], language: "en" },
  { title: "Easy Rider", year: 1969, director: "Dennis Hopper", country: ["USA"], genre: ["Drama", "Adventure"], language: "en", movement: "New Hollywood" },
  { title: "Mean Streets", year: 1973, director: "Martin Scorsese", country: ["USA"], genre: ["Crime", "Drama"], language: "en", movement: "New Hollywood" },
  { title: "Blue Velvet", year: 1986, director: "David Lynch", country: ["USA"], genre: ["Mystery", "Thriller"], language: "en" },
  { title: "Scarface", year: 1983, director: "Brian De Palma", country: ["USA"], genre: ["Crime", "Drama"], language: "en" },
  { title: "Full Metal Jacket", year: 1987, director: "Stanley Kubrick", country: ["USA", "UK"], genre: ["Drama", "War"], language: "en" },
  { title: "Badlands", year: 1973, director: "Terrence Malick", country: ["USA"], genre: ["Crime", "Drama"], language: "en", movement: "New Hollywood" },
  { title: "The Thin Red Line", year: 1998, director: "Terrence Malick", country: ["USA"], genre: ["Drama", "War"], language: "en" },
  { title: "Do the Right Thing", year: 1989, director: "Spike Lee", country: ["USA"], genre: ["Drama", "Comedy"], language: "en" },

  // ═══════════════════════════════════════════════════════════
  // ─── USA — 1990s RENAISSANCE ───────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "The Shawshank Redemption", year: 1994, director: "Frank Darabont", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Pulp Fiction", year: 1994, director: "Quentin Tarantino", country: ["USA"], genre: ["Crime", "Drama"], language: "en" },
  { title: "Schindler's List", year: 1993, director: "Steven Spielberg", country: ["USA"], genre: ["Drama", "History", "War"], language: "en" },
  { title: "Goodfellas", year: 1990, director: "Martin Scorsese", country: ["USA"], genre: ["Crime", "Drama"], language: "en" },
  { title: "Fight Club", year: 1999, director: "David Fincher", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "The Silence of the Lambs", year: 1991, director: "Jonathan Demme", country: ["USA"], genre: ["Crime", "Horror", "Thriller"], language: "en" },
  { title: "Se7en", year: 1995, director: "David Fincher", country: ["USA"], genre: ["Crime", "Mystery", "Thriller"], language: "en" },
  { title: "Fargo", year: 1996, director: "Joel Coen", country: ["USA"], genre: ["Crime", "Drama", "Thriller"], language: "en" },
  { title: "The Big Lebowski", year: 1998, director: "Joel Coen", country: ["USA"], genre: ["Comedy", "Crime"], language: "en" },
  { title: "The Matrix", year: 1999, director: "Lana Wachowski", country: ["USA"], genre: ["Action", "Sci-Fi"], language: "en" },
  { title: "American Beauty", year: 1999, director: "Sam Mendes", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Saving Private Ryan", year: 1998, director: "Steven Spielberg", country: ["USA"], genre: ["Drama", "War"], language: "en" },
  { title: "Reservoir Dogs", year: 1992, director: "Quentin Tarantino", country: ["USA"], genre: ["Crime", "Thriller"], language: "en" },
  { title: "Magnolia", year: 1999, director: "Paul Thomas Anderson", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Boogie Nights", year: 1997, director: "Paul Thomas Anderson", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "The Truman Show", year: 1998, director: "Peter Weir", country: ["USA"], genre: ["Comedy", "Drama", "Sci-Fi"], language: "en" },
  { title: "Good Will Hunting", year: 1997, director: "Gus Van Sant", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Heat", year: 1995, director: "Michael Mann", country: ["USA"], genre: ["Action", "Crime", "Drama"], language: "en" },
  { title: "The Usual Suspects", year: 1995, director: "Bryan Singer", country: ["USA"], genre: ["Crime", "Mystery", "Thriller"], language: "en" },
  { title: "Requiem for a Dream", year: 2000, director: "Darren Aronofsky", country: ["USA"], genre: ["Drama"], language: "en" },

  // ═══════════════════════════════════════════════════════════
  // ─── USA — 2000s & 2010s ───────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Mulholland Drive", year: 2001, director: "David Lynch", country: ["USA"], genre: ["Mystery", "Thriller"], language: "en" },
  { title: "No Country for Old Men", year: 2007, director: "Joel Coen", country: ["USA"], genre: ["Thriller", "Crime"], language: "en" },
  { title: "There Will Be Blood", year: 2007, director: "Paul Thomas Anderson", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Eternal Sunshine of the Spotless Mind", year: 2004, director: "Michel Gondry", country: ["USA"], genre: ["Drama", "Romance", "Sci-Fi"], language: "en" },
  { title: "The Social Network", year: 2010, director: "David Fincher", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Moonlight", year: 2016, director: "Barry Jenkins", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "The Tree of Life", year: 2011, director: "Terrence Malick", country: ["USA"], genre: ["Drama", "Fantasy"], language: "en" },
  { title: "The Grand Budapest Hotel", year: 2014, director: "Wes Anderson", country: ["USA", "Germany"], genre: ["Comedy", "Drama"], language: "en" },
  { title: "Get Out", year: 2017, director: "Jordan Peele", country: ["USA"], genre: ["Horror", "Thriller"], language: "en" },
  { title: "Whiplash", year: 2014, director: "Damien Chazelle", country: ["USA"], genre: ["Drama", "Music"], language: "en" },
  { title: "Her", year: 2013, director: "Spike Jonze", country: ["USA"], genre: ["Drama", "Romance", "Sci-Fi"], language: "en" },
  { title: "Interstellar", year: 2014, director: "Christopher Nolan", country: ["USA", "UK"], genre: ["Sci-Fi", "Drama"], language: "en" },
  { title: "The Dark Knight", year: 2008, director: "Christopher Nolan", country: ["USA", "UK"], genre: ["Action", "Crime", "Drama"], language: "en" },
  { title: "Memento", year: 2000, director: "Christopher Nolan", country: ["USA"], genre: ["Mystery", "Thriller"], language: "en" },
  { title: "Inception", year: 2010, director: "Christopher Nolan", country: ["USA", "UK"], genre: ["Action", "Sci-Fi", "Thriller"], language: "en" },
  { title: "Lost in Translation", year: 2003, director: "Sofia Coppola", country: ["USA", "Japan"], genre: ["Comedy", "Drama"], language: "en" },
  { title: "Kill Bill: Volume 1", year: 2003, director: "Quentin Tarantino", country: ["USA"], genre: ["Action", "Crime", "Thriller"], language: "en" },
  { title: "Inglourious Basterds", year: 2009, director: "Quentin Tarantino", country: ["USA", "Germany"], genre: ["Drama", "War"], language: "en" },
  { title: "Django Unchained", year: 2012, director: "Quentin Tarantino", country: ["USA"], genre: ["Drama", "Western"], language: "en" },
  { title: "The Departed", year: 2006, director: "Martin Scorsese", country: ["USA"], genre: ["Crime", "Drama", "Thriller"], language: "en" },
  { title: "Zodiac", year: 2007, director: "David Fincher", country: ["USA"], genre: ["Crime", "Mystery", "Thriller"], language: "en" },
  { title: "Black Swan", year: 2010, director: "Darren Aronofsky", country: ["USA"], genre: ["Drama", "Thriller"], language: "en" },
  { title: "The Master", year: 2012, director: "Paul Thomas Anderson", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Phantom Thread", year: 2017, director: "Paul Thomas Anderson", country: ["USA", "UK"], genre: ["Drama", "Romance"], language: "en" },
  { title: "Birdman", year: 2014, director: "Alejandro González Iñárritu", country: ["USA"], genre: ["Comedy", "Drama"], language: "en" },
  { title: "The Revenant", year: 2015, director: "Alejandro González Iñárritu", country: ["USA"], genre: ["Action", "Drama", "Adventure"], language: "en" },
  { title: "Boyhood", year: 2014, director: "Richard Linklater", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Arrival", year: 2016, director: "Denis Villeneuve", country: ["USA"], genre: ["Sci-Fi", "Drama"], language: "en" },
  { title: "Blade Runner 2049", year: 2017, director: "Denis Villeneuve", country: ["USA"], genre: ["Sci-Fi", "Drama"], language: "en" },
  { title: "La La Land", year: 2016, director: "Damien Chazelle", country: ["USA"], genre: ["Musical", "Comedy", "Drama", "Romance"], language: "en" },
  { title: "Gravity", year: 2013, director: "Alfonso Cuarón", country: ["USA", "UK"], genre: ["Sci-Fi", "Thriller"], language: "en" },
  { title: "Nomadland", year: 2020, director: "Chloé Zhao", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "The Wrestler", year: 2008, director: "Darren Aronofsky", country: ["USA"], genre: ["Drama", "Sport"], language: "en" },
  { title: "Eraserhead", year: 1977, director: "David Lynch", country: ["USA"], genre: ["Horror", "Fantasy"], language: "en" },

  // ═══════════════════════════════════════════════════════════
  // ─── UK ────────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Trainspotting", year: 1996, director: "Danny Boyle", country: ["UK"], genre: ["Drama"], language: "en" },
  { title: "A Clockwork Orange", year: 1971, director: "Stanley Kubrick", country: ["UK"], genre: ["Sci-Fi", "Crime"], language: "en" },
  { title: "12 Years a Slave", year: 2013, director: "Steve McQueen", country: ["UK", "USA"], genre: ["Drama", "History"], language: "en" },
  { title: "The Third Man", year: 1949, director: "Carol Reed", country: ["UK"], genre: ["Mystery", "Thriller"], language: "en" },
  { title: "Lawrence of Arabia", year: 1962, director: "David Lean", country: ["UK"], genre: ["Drama", "War"], language: "en" },
  { title: "Under the Skin", year: 2013, director: "Jonathan Glazer", country: ["UK"], genre: ["Sci-Fi", "Horror"], language: "en" },
  { title: "The Zone of Interest", year: 2023, director: "Jonathan Glazer", country: ["UK", "Poland"], genre: ["Drama", "History", "War"], language: "en" },
  // New additions
  { title: "Brief Encounter", year: 1945, director: "David Lean", country: ["UK"], genre: ["Drama", "Romance"], language: "en" },
  { title: "The Bridge on the River Kwai", year: 1957, director: "David Lean", country: ["UK", "USA"], genre: ["Drama", "War"], language: "en" },
  { title: "Barry Lyndon", year: 1975, director: "Stanley Kubrick", country: ["UK"], genre: ["Drama", "History"], language: "en" },
  { title: "Monty Python and the Holy Grail", year: 1975, director: "Terry Gilliam", country: ["UK"], genre: ["Comedy", "Fantasy"], language: "en" },
  { title: "The King's Speech", year: 2010, director: "Tom Hooper", country: ["UK"], genre: ["Drama", "History"], language: "en" },
  { title: "Doctor Zhivago", year: 1965, director: "David Lean", country: ["UK", "USA"], genre: ["Drama", "Romance", "War"], language: "en" },
  { title: "Gandhi", year: 1982, director: "Richard Attenborough", country: ["UK", "India"], genre: ["Drama", "History"], language: "en" },
  { title: "Hunger", year: 2008, director: "Steve McQueen", country: ["UK", "Ireland"], genre: ["Drama", "History"], language: "en" },

  // ═══════════════════════════════════════════════════════════
  // ─── GERMANY ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Das Boot", year: 1981, director: "Wolfgang Petersen", country: ["Germany"], genre: ["War", "Drama"], language: "de" },
  { title: "Wings of Desire", original_title: "Der Himmel über Berlin", year: 1987, director: "Wim Wenders", country: ["Germany"], genre: ["Drama", "Fantasy"], language: "de" },
  { title: "The Lives of Others", original_title: "Das Leben der Anderen", year: 2006, director: "Florian Henckel von Donnersmarck", country: ["Germany"], genre: ["Drama", "Thriller"], language: "de" },
  { title: "Metropolis", year: 1927, director: "Fritz Lang", country: ["Germany"], genre: ["Sci-Fi", "Drama"], language: "de", movement: "German Expressionism" },
  { title: "M", year: 1931, director: "Fritz Lang", country: ["Germany"], genre: ["Crime", "Thriller"], language: "de", movement: "German Expressionism" },
  { title: "Good Bye, Lenin!", year: 2003, director: "Wolfgang Becker", country: ["Germany"], genre: ["Comedy", "Drama"], language: "de" },
  { title: "The Cabinet of Dr. Caligari", original_title: "Das Cabinet des Dr. Caligari", year: 1920, director: "Robert Wiene", country: ["Germany"], genre: ["Horror", "Mystery"], language: "de", movement: "German Expressionism" },
  { title: "Nosferatu", original_title: "Nosferatu, eine Symphonie des Grauens", year: 1922, director: "F.W. Murnau", country: ["Germany"], genre: ["Horror"], language: "de", movement: "German Expressionism" },
  // New additions
  { title: "The Tin Drum", original_title: "Die Blechtrommel", year: 1979, director: "Volker Schlöndorff", country: ["Germany"], genre: ["Drama", "War"], language: "de", movement: "New German Cinema" },
  { title: "Aguirre, the Wrath of God", original_title: "Aguirre, der Zorn Gottes", year: 1972, director: "Werner Herzog", country: ["Germany"], genre: ["Adventure", "Drama", "History"], language: "de", movement: "New German Cinema" },
  { title: "Fitzcarraldo", year: 1982, director: "Werner Herzog", country: ["Germany"], genre: ["Adventure", "Drama"], language: "de", movement: "New German Cinema" },

  // ═══════════════════════════════════════════════════════════
  // ─── RUSSIA / SOVIET UNION ─────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Stalker", year: 1979, director: "Andrei Tarkovsky", country: ["Russia"], genre: ["Sci-Fi", "Drama"], language: "ru" },
  { title: "Come and See", original_title: "Иди и смотри", year: 1985, director: "Elem Klimov", country: ["Russia"], genre: ["Drama", "War"], language: "ru" },
  { title: "Solaris", original_title: "Солярис", year: 1972, director: "Andrei Tarkovsky", country: ["Russia"], genre: ["Sci-Fi", "Drama"], language: "ru" },
  { title: "Andrei Rublev", year: 1966, director: "Andrei Tarkovsky", country: ["Russia"], genre: ["Drama", "History"], language: "ru" },
  { title: "The Mirror", original_title: "Зеркало", year: 1975, director: "Andrei Tarkovsky", country: ["Russia"], genre: ["Drama"], language: "ru" },
  { title: "Battleship Potemkin", original_title: "Броненосец Потёмкин", year: 1925, director: "Sergei Eisenstein", country: ["Russia"], genre: ["Drama", "History"], language: "ru", movement: "Soviet Montage" },
  // New additions
  { title: "Man with a Movie Camera", original_title: "Человек с киноаппаратом", year: 1929, director: "Dziga Vertov", country: ["Russia"], genre: ["Documentary"], language: "ru", movement: "Soviet Montage" },
  { title: "Ivan the Terrible, Part I", original_title: "Иван Грозный", year: 1944, director: "Sergei Eisenstein", country: ["Russia"], genre: ["Drama", "History"], language: "ru" },
  { title: "Leviathan", original_title: "Левиафан", year: 2014, director: "Andrey Zvyagintsev", country: ["Russia"], genre: ["Drama"], language: "ru" },

  // ═══════════════════════════════════════════════════════════
  // ─── HONG KONG ─────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "In the Mood for Love", original_title: "花樣年華", year: 2000, director: "Wong Kar-wai", country: ["Hong Kong"], genre: ["Drama", "Romance"], language: "zh" },
  { title: "Chungking Express", original_title: "重慶森林", year: 1994, director: "Wong Kar-wai", country: ["Hong Kong"], genre: ["Drama", "Romance"], language: "zh" },
  { title: "Infernal Affairs", original_title: "無間道", year: 2002, director: "Andrew Lau", country: ["Hong Kong"], genre: ["Crime", "Thriller"], language: "zh" },
  { title: "A Better Tomorrow", original_title: "英雄本色", year: 1986, director: "John Woo", country: ["Hong Kong"], genre: ["Action", "Crime"], language: "zh" },
  { title: "Happy Together", original_title: "春光乍洩", year: 1997, director: "Wong Kar-wai", country: ["Hong Kong"], genre: ["Drama", "Romance"], language: "zh" },
  // New additions
  { title: "Days of Being Wild", original_title: "阿飛正傳", year: 1990, director: "Wong Kar-wai", country: ["Hong Kong"], genre: ["Drama", "Romance"], language: "zh" },
  { title: "Hard Boiled", original_title: "辣手神探", year: 1992, director: "John Woo", country: ["Hong Kong"], genre: ["Action", "Crime", "Thriller"], language: "zh" },
  { title: "The Killer", original_title: "喋血雙雄", year: 1989, director: "John Woo", country: ["Hong Kong"], genre: ["Action", "Crime", "Thriller"], language: "zh" },

  // ═══════════════════════════════════════════════════════════
  // ─── MEXICO ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Amores Perros", year: 2000, director: "Alejandro González Iñárritu", country: ["Mexico"], genre: ["Drama", "Thriller"], language: "es" },
  { title: "Roma", year: 2018, director: "Alfonso Cuarón", country: ["Mexico"], genre: ["Drama"], language: "es" },
  { title: "Pan's Labyrinth", original_title: "El laberinto del fauno", year: 2006, director: "Guillermo del Toro", country: ["Mexico", "Spain"], genre: ["Fantasy", "Drama", "War"], language: "es" },
  { title: "Y Tu Mamá También", year: 2001, director: "Alfonso Cuarón", country: ["Mexico"], genre: ["Drama", "Romance"], language: "es" },

  // ═══════════════════════════════════════════════════════════
  // ─── BRAZIL ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "City of God", original_title: "Cidade de Deus", year: 2002, director: "Fernando Meirelles", country: ["Brazil"], genre: ["Crime", "Drama"], language: "pt" },
  { title: "Central Station", original_title: "Central do Brasil", year: 1998, director: "Walter Salles", country: ["Brazil"], genre: ["Drama"], language: "pt" },
  { title: "Bacurau", year: 2019, director: "Kleber Mendonça Filho", country: ["Brazil"], genre: ["Thriller", "Western"], language: "pt" },
  // New addition
  { title: "Black Orpheus", original_title: "Orfeu Negro", year: 1959, director: "Marcel Camus", country: ["Brazil", "France"], genre: ["Drama", "Fantasy", "Romance"], language: "pt" },

  // ═══════════════════════════════════════════════════════════
  // ─── SWEDEN ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "The Seventh Seal", original_title: "Det sjunde inseglet", year: 1957, director: "Ingmar Bergman", country: ["Sweden"], genre: ["Drama", "Fantasy"], language: "sv" },
  { title: "Wild Strawberries", original_title: "Smultronstället", year: 1957, director: "Ingmar Bergman", country: ["Sweden"], genre: ["Drama"], language: "sv" },
  { title: "Let the Right One In", original_title: "Låt den rätte komma in", year: 2008, director: "Tomas Alfredson", country: ["Sweden"], genre: ["Horror", "Drama"], language: "sv" },
  { title: "Persona", year: 1966, director: "Ingmar Bergman", country: ["Sweden"], genre: ["Drama"], language: "sv" },
  { title: "The Square", year: 2017, director: "Ruben Östlund", country: ["Sweden"], genre: ["Drama", "Comedy"], language: "sv" },
  // New additions
  { title: "Fanny and Alexander", original_title: "Fanny och Alexander", year: 1982, director: "Ingmar Bergman", country: ["Sweden"], genre: ["Drama"], language: "sv" },
  { title: "Cries and Whispers", original_title: "Viskningar och rop", year: 1972, director: "Ingmar Bergman", country: ["Sweden"], genre: ["Drama"], language: "sv" },

  // ═══════════════════════════════════════════════════════════
  // ─── TAIWAN ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Yi Yi", year: 2000, director: "Edward Yang", country: ["Taiwan"], genre: ["Drama"], language: "zh" },
  { title: "A City of Sadness", original_title: "悲情城市", year: 1989, director: "Hou Hsiao-hsien", country: ["Taiwan"], genre: ["Drama", "History"], language: "zh" },
  { title: "A Brighter Summer Day", original_title: "牯嶺街少年殺人事件", year: 1991, director: "Edward Yang", country: ["Taiwan"], genre: ["Drama", "Crime"], language: "zh" },
  // New addition
  { title: "Crouching Tiger, Hidden Dragon", original_title: "臥虎藏龍", year: 2000, director: "Ang Lee", country: ["Taiwan", "China", "USA"], genre: ["Action", "Drama", "Fantasy"], language: "zh" },

  // ═══════════════════════════════════════════════════════════
  // ─── INDIA ─────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Pather Panchali", year: 1955, director: "Satyajit Ray", country: ["India"], genre: ["Drama"], language: "bn", movement: "Indian Parallel Cinema" },
  { title: "Lagaan", year: 2001, director: "Ashutosh Gowariker", country: ["India"], genre: ["Drama", "Sport"], language: "hi" },
  { title: "Gangs of Wasseypur", year: 2012, director: "Anurag Kashyap", country: ["India"], genre: ["Crime", "Drama"], language: "hi" },
  { title: "The Lunchbox", year: 2013, director: "Ritesh Batra", country: ["India"], genre: ["Drama", "Romance"], language: "hi" },
  { title: "Tumbbad", year: 2018, director: "Rahi Anil Barve", country: ["India"], genre: ["Horror", "Fantasy"], language: "hi" },
  // New additions
  { title: "Aparajito", year: 1956, director: "Satyajit Ray", country: ["India"], genre: ["Drama"], language: "bn", movement: "Indian Parallel Cinema" },
  { title: "The World of Apu", original_title: "Apur Sansar", year: 1959, director: "Satyajit Ray", country: ["India"], genre: ["Drama", "Romance"], language: "bn", movement: "Indian Parallel Cinema" },
  { title: "Sholay", year: 1975, director: "Ramesh Sippy", country: ["India"], genre: ["Action", "Adventure", "Drama"], language: "hi" },
  { title: "Dil Chahta Hai", year: 2001, director: "Farhan Akhtar", country: ["India"], genre: ["Comedy", "Drama", "Romance"], language: "hi" },

  // ═══════════════════════════════════════════════════════════
  // ─── SENEGAL ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Moolaadé", year: 2004, director: "Ousmane Sembène", country: ["Senegal"], genre: ["Drama"], language: "fr" },
  { title: "Touki Bouki", year: 1973, director: "Djibril Diop Mambéty", country: ["Senegal"], genre: ["Drama"], language: "fr" },
  { title: "Black Girl", original_title: "La Noire de...", year: 1966, director: "Ousmane Sembène", country: ["Senegal", "France"], genre: ["Drama"], language: "fr" },

  // ═══════════════════════════════════════════════════════════
  // ─── TURKEY ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Once Upon a Time in Anatolia", original_title: "Bir Zamanlar Anadolu'da", year: 2011, director: "Nuri Bilge Ceylan", country: ["Turkey"], genre: ["Drama", "Crime"], language: "tr" },
  { title: "Winter Sleep", original_title: "Kış Uykusu", year: 2014, director: "Nuri Bilge Ceylan", country: ["Turkey"], genre: ["Drama"], language: "tr" },

  // ═══════════════════════════════════════════════════════════
  // ─── DENMARK ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "The Hunt", original_title: "Jagten", year: 2012, director: "Thomas Vinterberg", country: ["Denmark"], genre: ["Drama"], language: "da" },
  { title: "Festen", original_title: "The Celebration", year: 1998, director: "Thomas Vinterberg", country: ["Denmark"], genre: ["Drama"], language: "da", movement: "Dogme 95" },
  { title: "Another Round", original_title: "Druk", year: 2020, director: "Thomas Vinterberg", country: ["Denmark"], genre: ["Drama", "Comedy"], language: "da" },
  { title: "The Passion of Joan of Arc", original_title: "La Passion de Jeanne d'Arc", year: 1928, director: "Carl Theodor Dreyer", country: ["Denmark", "France"], genre: ["Drama", "History"], language: "fr" },
  // New addition
  { title: "Ordet", year: 1955, director: "Carl Theodor Dreyer", country: ["Denmark"], genre: ["Drama"], language: "da" },

  // ═══════════════════════════════════════════════════════════
  // ─── SPAIN ─────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "The Spirit of the Beehive", original_title: "El espíritu de la colmena", year: 1973, director: "Víctor Erice", country: ["Spain"], genre: ["Drama"], language: "es" },
  { title: "Volver", year: 2006, director: "Pedro Almodóvar", country: ["Spain"], genre: ["Comedy", "Drama"], language: "es" },
  { title: "The Orphanage", original_title: "El orfanato", year: 2007, director: "J.A. Bayona", country: ["Spain"], genre: ["Horror", "Mystery"], language: "es" },
  { title: "All About My Mother", original_title: "Todo sobre mi madre", year: 1999, director: "Pedro Almodóvar", country: ["Spain"], genre: ["Drama"], language: "es" },
  { title: "Pain and Glory", original_title: "Dolor y gloria", year: 2019, director: "Pedro Almodóvar", country: ["Spain"], genre: ["Drama"], language: "es" },
  // New additions
  { title: "Talk to Her", original_title: "Hable con ella", year: 2002, director: "Pedro Almodóvar", country: ["Spain"], genre: ["Drama", "Romance"], language: "es" },
  { title: "The Skin I Live In", original_title: "La piel que habito", year: 2011, director: "Pedro Almodóvar", country: ["Spain"], genre: ["Drama", "Horror", "Thriller"], language: "es" },
  { title: "Belle Époque", year: 1992, director: "Fernando Trueba", country: ["Spain"], genre: ["Comedy", "Drama", "Romance"], language: "es" },

  // ═══════════════════════════════════════════════════════════
  // ─── POLAND ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Ida", year: 2013, director: "Paweł Pawlikowski", country: ["Poland"], genre: ["Drama"], language: "pl" },
  { title: "Cold War", original_title: "Zimna wojna", year: 2018, director: "Paweł Pawlikowski", country: ["Poland"], genre: ["Drama", "Romance"], language: "pl" },
  { title: "Dekalog", year: 1989, director: "Krzysztof Kieślowski", country: ["Poland"], genre: ["Drama"], language: "pl" },
  // New additions
  { title: "Three Colors: Blue", original_title: "Trois couleurs: Bleu", year: 1993, director: "Krzysztof Kieślowski", country: ["Poland", "France"], genre: ["Drama"], language: "fr" },
  { title: "Three Colors: Red", original_title: "Trois couleurs: Rouge", year: 1994, director: "Krzysztof Kieślowski", country: ["Poland", "France"], genre: ["Drama", "Romance"], language: "fr" },
  { title: "The Double Life of Véronique", original_title: "La Double Vie de Véronique", year: 1991, director: "Krzysztof Kieślowski", country: ["Poland", "France"], genre: ["Drama", "Fantasy", "Romance"], language: "fr" },
  { title: "Kanal", year: 1957, director: "Andrzej Wajda", country: ["Poland"], genre: ["Drama", "War"], language: "pl" },

  // ═══════════════════════════════════════════════════════════
  // ─── CHINA ─────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Farewell My Concubine", original_title: "霸王别姬", year: 1993, director: "Chen Kaige", country: ["China", "Hong Kong"], genre: ["Drama", "Romance"], language: "zh" },
  { title: "Raise the Red Lantern", original_title: "大红灯笼高高挂", year: 1991, director: "Zhang Yimou", country: ["China"], genre: ["Drama"], language: "zh" },
  { title: "Hero", original_title: "英雄", year: 2002, director: "Zhang Yimou", country: ["China"], genre: ["Action", "Drama"], language: "zh" },
  { title: "Still Life", original_title: "三峡好人", year: 2006, director: "Jia Zhangke", country: ["China"], genre: ["Drama"], language: "zh" },
  // New additions
  { title: "To Live", original_title: "活着", year: 1994, director: "Zhang Yimou", country: ["China"], genre: ["Drama", "History"], language: "zh" },
  { title: "House of Flying Daggers", original_title: "十面埋伏", year: 2004, director: "Zhang Yimou", country: ["China"], genre: ["Action", "Drama", "Romance"], language: "zh" },
  { title: "Spring in a Small Town", original_title: "小城之春", year: 1948, director: "Fei Mu", country: ["China"], genre: ["Drama", "Romance"], language: "zh" },

  // ═══════════════════════════════════════════════════════════
  // ─── ARGENTINA ─────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "The Secret in Their Eyes", original_title: "El secreto de sus ojos", year: 2009, director: "Juan José Campanella", country: ["Argentina"], genre: ["Drama", "Mystery"], language: "es" },
  { title: "Wild Tales", original_title: "Relatos salvajes", year: 2014, director: "Damián Szifron", country: ["Argentina"], genre: ["Comedy", "Drama", "Thriller"], language: "es" },

  // ═══════════════════════════════════════════════════════════
  // ─── GREECE ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Dogtooth", original_title: "Κυνόδοντας", year: 2009, director: "Yorgos Lanthimos", country: ["Greece"], genre: ["Drama", "Thriller"], language: "el" },
  { title: "The Lobster", year: 2015, director: "Yorgos Lanthimos", country: ["Greece", "UK", "Ireland"], genre: ["Drama", "Sci-Fi"], language: "en" },
  { title: "Poor Things", year: 2023, director: "Yorgos Lanthimos", country: ["Ireland", "UK", "USA"], genre: ["Comedy", "Drama", "Sci-Fi"], language: "en" },
  // New addition
  { title: "The Favourite", year: 2018, director: "Yorgos Lanthimos", country: ["UK", "Ireland", "USA"], genre: ["Comedy", "Drama", "History"], language: "en" },

  // ═══════════════════════════════════════════════════════════
  // ─── ROMANIA ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "4 Months, 3 Weeks and 2 Days", original_title: "4 luni, 3 săptămâni și 2 zile", year: 2007, director: "Cristian Mungiu", country: ["Romania"], genre: ["Drama"], language: "ro", movement: "Romanian New Wave" },

  // ═══════════════════════════════════════════════════════════
  // ─── THAILAND ──────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Uncle Boonmee Who Can Recall His Past Lives", year: 2010, director: "Apichatpong Weerasethakul", country: ["Thailand"], genre: ["Drama", "Fantasy"], language: "th" },

  // ═══════════════════════════════════════════════════════════
  // ─── AUSTRALIA / NEW ZEALAND ───────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Mad Max: Fury Road", year: 2015, director: "George Miller", country: ["Australia"], genre: ["Action", "Sci-Fi"], language: "en" },
  { title: "Babadook", year: 2014, director: "Jennifer Kent", country: ["Australia"], genre: ["Horror", "Drama"], language: "en" },
  // New additions
  { title: "The Piano", year: 1993, director: "Jane Campion", country: ["New Zealand", "Australia"], genre: ["Drama", "Romance"], language: "en" },
  { title: "Picnic at Hanging Rock", year: 1975, director: "Peter Weir", country: ["Australia"], genre: ["Drama", "Mystery"], language: "en" },
  { title: "The Power of the Dog", year: 2021, director: "Jane Campion", country: ["New Zealand", "Australia"], genre: ["Drama", "Western"], language: "en" },

  // ═══════════════════════════════════════════════════════════
  // ─── COLOMBIA ──────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Embrace of the Serpent", original_title: "El abrazo de la serpiente", year: 2015, director: "Ciro Guerra", country: ["Colombia"], genre: ["Drama", "Adventure"], language: "es" },

  // ═══════════════════════════════════════════════════════════
  // ─── LEBANON ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Capernaum", original_title: "كفرناحوم", year: 2018, director: "Nadine Labaki", country: ["Lebanon"], genre: ["Drama"], language: "ar" },

  // ═══════════════════════════════════════════════════════════
  // ─── SOUTH AFRICA ──────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Tsotsi", year: 2005, director: "Gavin Hood", country: ["South Africa"], genre: ["Crime", "Drama"], language: "zu" },

  // ═══════════════════════════════════════════════════════════
  // ─── CANADA ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Incendies", year: 2010, director: "Denis Villeneuve", country: ["Canada"], genre: ["Drama", "War"], language: "fr" },

  // ═══════════════════════════════════════════════════════════
  // ─── HUNGARY ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Son of Saul", original_title: "Saul fia", year: 2015, director: "László Nemes", country: ["Hungary"], genre: ["Drama", "War"], language: "hu" },
  // New addition
  { title: "Satantango", original_title: "Sátántangó", year: 1994, director: "Béla Tarr", country: ["Hungary"], genre: ["Drama"], language: "hu" },

  // ═══════════════════════════════════════════════════════════
  // ─── AUSTRIA ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Amour", year: 2012, director: "Michael Haneke", country: ["Austria", "France"], genre: ["Drama"], language: "fr" },
  { title: "The White Ribbon", original_title: "Das weiße Band", year: 2009, director: "Michael Haneke", country: ["Austria", "Germany"], genre: ["Drama", "Mystery"], language: "de" },

  // ═══════════════════════════════════════════════════════════
  // ─── NIGERIA ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Lionheart", year: 2018, director: "Genevieve Nnaji", country: ["Nigeria"], genre: ["Comedy", "Drama"], language: "en" },

  // ═══════════════════════════════════════════════════════════
  // ─── ICELAND ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Rams", original_title: "Hrútar", year: 2015, director: "Grímur Hákonarson", country: ["Iceland"], genre: ["Drama", "Comedy"], language: "is" },

  // ═══════════════════════════════════════════════════════════
  // ─── FINLAND ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "The Man Without a Past", original_title: "Mies vailla menneisyyttä", year: 2002, director: "Aki Kaurismäki", country: ["Finland"], genre: ["Comedy", "Drama"], language: "fi" },
  { title: "Fallen Leaves", original_title: "Kuolleet lehdet", year: 2023, director: "Aki Kaurismäki", country: ["Finland"], genre: ["Comedy", "Drama", "Romance"], language: "fi" },

  // ═══════════════════════════════════════════════════════════
  // ─── BELGIUM ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "The Kid with a Bike", original_title: "Le Gamin au vélo", year: 2011, director: "Jean-Pierre Dardenne", country: ["Belgium"], genre: ["Drama"], language: "fr" },

  // ═══════════════════════════════════════════════════════════
  // ─── CZECH REPUBLIC ────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Closely Watched Trains", original_title: "Ostře sledované vlaky", year: 1966, director: "Jiří Menzel", country: ["Czech Republic"], genre: ["Comedy", "Drama", "War"], language: "cs", movement: "Czech New Wave" },

  // ═══════════════════════════════════════════════════════════
  // ─── VIETNAM ───────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "The Scent of Green Papaya", original_title: "Mùi đu đủ xanh", year: 1993, director: "Trần Anh Hùng", country: ["Vietnam", "France"], genre: ["Drama"], language: "vi" },

  // ═══════════════════════════════════════════════════════════
  // ─── BOSNIA ────────────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "No Man's Land", original_title: "Ničija zemlja", year: 2001, director: "Danis Tanović", country: ["Bosnia and Herzegovina"], genre: ["Drama", "War", "Comedy"], language: "bs" },

  // ═══════════════════════════════════════════════════════════
  // ─── PHILIPPINES ───────────────────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Manila in the Claws of Light", original_title: "Maynila: Sa mga Kuko ng Liwanag", year: 1975, director: "Lino Brocka", country: ["Philippines"], genre: ["Drama"], language: "tl" },

  // ═══════════════════════════════════════════════════════════
  // ─── MAURITANIA / WEST AFRICA ──────────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Timbuktu", year: 2014, director: "Abderrahmane Sissako", country: ["Mauritania", "France"], genre: ["Drama"], language: "fr" },

  // ═══════════════════════════════════════════════════════════
  // ─── RECENT MASTERPIECES (2020s) ───────────────────────────
  // ═══════════════════════════════════════════════════════════
  { title: "Drive My Car", original_title: "ドライブ・マイ・カー", year: 2021, director: "Ryusuke Hamaguchi", country: ["Japan"], genre: ["Drama"], language: "ja" },
  { title: "Past Lives", year: 2023, director: "Celine Song", country: ["USA", "South Korea"], genre: ["Drama", "Romance"], language: "en" },
  { title: "Everything Everywhere All at Once", year: 2022, director: "Daniel Kwan", country: ["USA"], genre: ["Action", "Sci-Fi", "Comedy"], language: "en" },
  { title: "Triangle of Sadness", year: 2022, director: "Ruben Östlund", country: ["Sweden"], genre: ["Comedy", "Drama"], language: "en" },
  { title: "All Quiet on the Western Front", original_title: "Im Westen nichts Neues", year: 2022, director: "Edward Berger", country: ["Germany"], genre: ["War", "Drama"], language: "de" },
  { title: "RRR", year: 2022, director: "S.S. Rajamouli", country: ["India"], genre: ["Action", "Drama"], language: "te" },
  { title: "Aftersun", year: 2022, director: "Charlotte Wells", country: ["UK"], genre: ["Drama"], language: "en" },
  { title: "The Banshees of Inisherin", year: 2022, director: "Martin McDonagh", country: ["Ireland", "UK", "USA"], genre: ["Drama", "Comedy"], language: "en" },
  { title: "Oppenheimer", year: 2023, director: "Christopher Nolan", country: ["USA", "UK"], genre: ["Drama", "History"], language: "en" },
  { title: "Killers of the Flower Moon", year: 2023, director: "Martin Scorsese", country: ["USA"], genre: ["Crime", "Drama", "History"], language: "en" },
] as const;
