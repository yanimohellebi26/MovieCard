/**
 * Curated list of 200+ masterpieces from world cinema.
 * These serve as the base data — TMDB API enriches with posters, backdrops, cast, etc.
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
  // ─── JAPAN ──────────────────────────────────────────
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

  // ─── SOUTH KOREA ────────────────────────────────────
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

  // ─── IRAN ───────────────────────────────────────────
  { title: "A Separation", original_title: "جدایی نادر از سیمین", year: 2011, director: "Asghar Farhadi", country: ["Iran"], genre: ["Drama"], language: "fa" },
  { title: "Close-Up", original_title: "نمای نزدیک", year: 1990, director: "Abbas Kiarostami", country: ["Iran"], genre: ["Drama"], language: "fa", movement: "Iranian New Wave" },
  { title: "Taste of Cherry", original_title: "طعم گیلاس", year: 1997, director: "Abbas Kiarostami", country: ["Iran"], genre: ["Drama"], language: "fa", movement: "Iranian New Wave" },
  { title: "The Salesman", original_title: "فروشنده", year: 2016, director: "Asghar Farhadi", country: ["Iran"], genre: ["Drama", "Thriller"], language: "fa" },
  { title: "Children of Heaven", original_title: "بچه‌های آسمان", year: 1997, director: "Majid Majidi", country: ["Iran"], genre: ["Drama", "Family"], language: "fa" },

  // ─── FRANCE ─────────────────────────────────────────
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

  // ─── ITALY ──────────────────────────────────────────
  { title: "Cinema Paradiso", original_title: "Nuovo Cinema Paradiso", year: 1988, director: "Giuseppe Tornatore", country: ["Italy"], genre: ["Drama"], language: "it" },
  { title: "Bicycle Thieves", original_title: "Ladri di biciclette", year: 1948, director: "Vittorio De Sica", country: ["Italy"], genre: ["Drama"], language: "it", movement: "Neorealism" },
  { title: "8½", original_title: "Otto e mezzo", year: 1963, director: "Federico Fellini", country: ["Italy"], genre: ["Drama", "Fantasy"], language: "it" },
  { title: "La Dolce Vita", year: 1960, director: "Federico Fellini", country: ["Italy"], genre: ["Drama", "Comedy"], language: "it" },
  { title: "Life Is Beautiful", original_title: "La vita è bella", year: 1997, director: "Roberto Benigni", country: ["Italy"], genre: ["Drama", "Comedy", "War"], language: "it" },
  { title: "The Leopard", original_title: "Il Gattopardo", year: 1963, director: "Luchino Visconti", country: ["Italy"], genre: ["Drama", "History"], language: "it" },
  { title: "The Good, the Bad and the Ugly", original_title: "Il buono, il brutto, il cattivo", year: 1966, director: "Sergio Leone", country: ["Italy"], genre: ["Western"], language: "it" },
  { title: "Suspiria", year: 1977, director: "Dario Argento", country: ["Italy"], genre: ["Horror"], language: "it" },

  // ─── USA ────────────────────────────────────────────
  { title: "The Godfather", year: 1972, director: "Francis Ford Coppola", country: ["USA"], genre: ["Crime", "Drama"], language: "en" },
  { title: "Taxi Driver", year: 1976, director: "Martin Scorsese", country: ["USA"], genre: ["Drama", "Crime"], language: "en", movement: "New Hollywood" },
  { title: "Mulholland Drive", year: 2001, director: "David Lynch", country: ["USA"], genre: ["Mystery", "Thriller"], language: "en" },
  { title: "No Country for Old Men", year: 2007, director: "Joel Coen", country: ["USA"], genre: ["Thriller", "Crime"], language: "en" },
  { title: "2001: A Space Odyssey", year: 1968, director: "Stanley Kubrick", country: ["USA", "UK"], genre: ["Sci-Fi"], language: "en" },
  { title: "The Shawshank Redemption", year: 1994, director: "Frank Darabont", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Pulp Fiction", year: 1994, director: "Quentin Tarantino", country: ["USA"], genre: ["Crime", "Drama"], language: "en" },
  { title: "There Will Be Blood", year: 2007, director: "Paul Thomas Anderson", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Schindler's List", year: 1993, director: "Steven Spielberg", country: ["USA"], genre: ["Drama", "History", "War"], language: "en" },
  { title: "The Shining", year: 1980, director: "Stanley Kubrick", country: ["USA", "UK"], genre: ["Horror"], language: "en" },
  { title: "Eternal Sunshine of the Spotless Mind", year: 2004, director: "Michel Gondry", country: ["USA"], genre: ["Drama", "Romance", "Sci-Fi"], language: "en" },
  { title: "Fight Club", year: 1999, director: "David Fincher", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "The Social Network", year: 2010, director: "David Fincher", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Moonlight", year: 2016, director: "Barry Jenkins", country: ["USA"], genre: ["Drama"], language: "en" },
  { title: "Do the Right Thing", year: 1989, director: "Spike Lee", country: ["USA"], genre: ["Drama", "Comedy"], language: "en" },
  { title: "The Tree of Life", year: 2011, director: "Terrence Malick", country: ["USA"], genre: ["Drama", "Fantasy"], language: "en" },
  { title: "Apocalypse Now", year: 1979, director: "Francis Ford Coppola", country: ["USA"], genre: ["Drama", "War"], language: "en", movement: "New Hollywood" },
  { title: "Blade Runner", year: 1982, director: "Ridley Scott", country: ["USA"], genre: ["Sci-Fi"], language: "en" },
  { title: "Goodfellas", year: 1990, director: "Martin Scorsese", country: ["USA"], genre: ["Crime", "Drama"], language: "en" },
  { title: "The Grand Budapest Hotel", year: 2014, director: "Wes Anderson", country: ["USA", "Germany"], genre: ["Comedy", "Drama"], language: "en" },
  { title: "Get Out", year: 2017, director: "Jordan Peele", country: ["USA"], genre: ["Horror", "Thriller"], language: "en" },
  { title: "Whiplash", year: 2014, director: "Damien Chazelle", country: ["USA"], genre: ["Drama", "Music"], language: "en" },
  { title: "Her", year: 2013, director: "Spike Jonze", country: ["USA"], genre: ["Drama", "Romance", "Sci-Fi"], language: "en" },
  { title: "Interstellar", year: 2014, director: "Christopher Nolan", country: ["USA", "UK"], genre: ["Sci-Fi", "Drama"], language: "en" },
  { title: "The Dark Knight", year: 2008, director: "Christopher Nolan", country: ["USA", "UK"], genre: ["Action", "Crime", "Drama"], language: "en" },

  // ─── UK ─────────────────────────────────────────────
  { title: "Trainspotting", year: 1996, director: "Danny Boyle", country: ["UK"], genre: ["Drama"], language: "en" },
  { title: "A Clockwork Orange", year: 1971, director: "Stanley Kubrick", country: ["UK"], genre: ["Sci-Fi", "Crime"], language: "en" },
  { title: "12 Years a Slave", year: 2013, director: "Steve McQueen", country: ["UK", "USA"], genre: ["Drama", "History"], language: "en" },
  { title: "The Third Man", year: 1949, director: "Carol Reed", country: ["UK"], genre: ["Mystery", "Thriller"], language: "en" },
  { title: "Lawrence of Arabia", year: 1962, director: "David Lean", country: ["UK"], genre: ["Drama", "War"], language: "en" },
  { title: "Under the Skin", year: 2013, director: "Jonathan Glazer", country: ["UK"], genre: ["Sci-Fi", "Horror"], language: "en" },
  { title: "The Zone of Interest", year: 2023, director: "Jonathan Glazer", country: ["UK", "Poland"], genre: ["Drama", "History", "War"], language: "en" },

  // ─── GERMANY ────────────────────────────────────────
  { title: "Das Boot", year: 1981, director: "Wolfgang Petersen", country: ["Germany"], genre: ["War", "Drama"], language: "de" },
  { title: "Wings of Desire", original_title: "Der Himmel über Berlin", year: 1987, director: "Wim Wenders", country: ["Germany"], genre: ["Drama", "Fantasy"], language: "de" },
  { title: "The Lives of Others", original_title: "Das Leben der Anderen", year: 2006, director: "Florian Henckel von Donnersmarck", country: ["Germany"], genre: ["Drama", "Thriller"], language: "de" },
  { title: "Metropolis", year: 1927, director: "Fritz Lang", country: ["Germany"], genre: ["Sci-Fi", "Drama"], language: "de", movement: "German Expressionism" },
  { title: "M", year: 1931, director: "Fritz Lang", country: ["Germany"], genre: ["Crime", "Thriller"], language: "de", movement: "German Expressionism" },
  { title: "Good Bye, Lenin!", year: 2003, director: "Wolfgang Becker", country: ["Germany"], genre: ["Comedy", "Drama"], language: "de" },
  { title: "The Cabinet of Dr. Caligari", original_title: "Das Cabinet des Dr. Caligari", year: 1920, director: "Robert Wiene", country: ["Germany"], genre: ["Horror", "Mystery"], language: "de", movement: "German Expressionism" },
  { title: "Nosferatu", original_title: "Nosferatu, eine Symphonie des Grauens", year: 1922, director: "F.W. Murnau", country: ["Germany"], genre: ["Horror"], language: "de", movement: "German Expressionism" },

  // ─── RUSSIA / SOVIET UNION ──────────────────────────
  { title: "Stalker", year: 1979, director: "Andrei Tarkovsky", country: ["Russia"], genre: ["Sci-Fi", "Drama"], language: "ru" },
  { title: "Come and See", original_title: "Иди и смотри", year: 1985, director: "Elem Klimov", country: ["Russia"], genre: ["Drama", "War"], language: "ru" },
  { title: "Solaris", original_title: "Солярис", year: 1972, director: "Andrei Tarkovsky", country: ["Russia"], genre: ["Sci-Fi", "Drama"], language: "ru" },
  { title: "Andrei Rublev", year: 1966, director: "Andrei Tarkovsky", country: ["Russia"], genre: ["Drama", "History"], language: "ru" },
  { title: "The Mirror", original_title: "Зеркало", year: 1975, director: "Andrei Tarkovsky", country: ["Russia"], genre: ["Drama"], language: "ru" },
  { title: "Battleship Potemkin", original_title: "Броненосец Потёмкин", year: 1925, director: "Sergei Eisenstein", country: ["Russia"], genre: ["Drama", "History"], language: "ru", movement: "Soviet Montage" },

  // ─── HONG KONG ──────────────────────────────────────
  { title: "In the Mood for Love", original_title: "花樣年華", year: 2000, director: "Wong Kar-wai", country: ["Hong Kong"], genre: ["Drama", "Romance"], language: "zh" },
  { title: "Chungking Express", original_title: "重慶森林", year: 1994, director: "Wong Kar-wai", country: ["Hong Kong"], genre: ["Drama", "Romance"], language: "zh" },
  { title: "Infernal Affairs", original_title: "無間道", year: 2002, director: "Andrew Lau", country: ["Hong Kong"], genre: ["Crime", "Thriller"], language: "zh" },
  { title: "A Better Tomorrow", original_title: "英雄本色", year: 1986, director: "John Woo", country: ["Hong Kong"], genre: ["Action", "Crime"], language: "zh" },
  { title: "Happy Together", original_title: "春光乍洩", year: 1997, director: "Wong Kar-wai", country: ["Hong Kong"], genre: ["Drama", "Romance"], language: "zh" },

  // ─── MEXICO ─────────────────────────────────────────
  { title: "Amores Perros", year: 2000, director: "Alejandro González Iñárritu", country: ["Mexico"], genre: ["Drama", "Thriller"], language: "es" },
  { title: "Roma", year: 2018, director: "Alfonso Cuarón", country: ["Mexico"], genre: ["Drama"], language: "es" },
  { title: "Pan's Labyrinth", original_title: "El laberinto del fauno", year: 2006, director: "Guillermo del Toro", country: ["Mexico", "Spain"], genre: ["Fantasy", "Drama", "War"], language: "es" },
  { title: "Y Tu Mamá También", year: 2001, director: "Alfonso Cuarón", country: ["Mexico"], genre: ["Drama", "Romance"], language: "es" },

  // ─── BRAZIL ─────────────────────────────────────────
  { title: "City of God", original_title: "Cidade de Deus", year: 2002, director: "Fernando Meirelles", country: ["Brazil"], genre: ["Crime", "Drama"], language: "pt" },
  { title: "Central Station", original_title: "Central do Brasil", year: 1998, director: "Walter Salles", country: ["Brazil"], genre: ["Drama"], language: "pt" },
  { title: "Bacurau", year: 2019, director: "Kleber Mendonça Filho", country: ["Brazil"], genre: ["Thriller", "Western"], language: "pt" },

  // ─── SWEDEN ─────────────────────────────────────────
  { title: "The Seventh Seal", original_title: "Det sjunde inseglet", year: 1957, director: "Ingmar Bergman", country: ["Sweden"], genre: ["Drama", "Fantasy"], language: "sv" },
  { title: "Wild Strawberries", original_title: "Smultronstället", year: 1957, director: "Ingmar Bergman", country: ["Sweden"], genre: ["Drama"], language: "sv" },
  { title: "Let the Right One In", original_title: "Låt den rätte komma in", year: 2008, director: "Tomas Alfredson", country: ["Sweden"], genre: ["Horror", "Drama"], language: "sv" },
  { title: "Persona", year: 1966, director: "Ingmar Bergman", country: ["Sweden"], genre: ["Drama"], language: "sv" },
  { title: "The Square", year: 2017, director: "Ruben Östlund", country: ["Sweden"], genre: ["Drama", "Comedy"], language: "sv" },

  // ─── TAIWAN ─────────────────────────────────────────
  { title: "Yi Yi", year: 2000, director: "Edward Yang", country: ["Taiwan"], genre: ["Drama"], language: "zh" },
  { title: "A City of Sadness", original_title: "悲情城市", year: 1989, director: "Hou Hsiao-hsien", country: ["Taiwan"], genre: ["Drama", "History"], language: "zh" },
  { title: "A Brighter Summer Day", original_title: "牯嶺街少年殺人事件", year: 1991, director: "Edward Yang", country: ["Taiwan"], genre: ["Drama", "Crime"], language: "zh" },

  // ─── INDIA ──────────────────────────────────────────
  { title: "Pather Panchali", year: 1955, director: "Satyajit Ray", country: ["India"], genre: ["Drama"], language: "bn", movement: "Indian Parallel Cinema" },
  { title: "Lagaan", year: 2001, director: "Ashutosh Gowariker", country: ["India"], genre: ["Drama", "Sport"], language: "hi" },
  { title: "Gangs of Wasseypur", year: 2012, director: "Anurag Kashyap", country: ["India"], genre: ["Crime", "Drama"], language: "hi" },
  { title: "The Lunchbox", year: 2013, director: "Ritesh Batra", country: ["India"], genre: ["Drama", "Romance"], language: "hi" },
  { title: "Tumbbad", year: 2018, director: "Rahi Anil Barve", country: ["India"], genre: ["Horror", "Fantasy"], language: "hi" },

  // ─── SENEGAL ────────────────────────────────────────
  { title: "Moolaadé", year: 2004, director: "Ousmane Sembène", country: ["Senegal"], genre: ["Drama"], language: "fr" },
  { title: "Touki Bouki", year: 1973, director: "Djibril Diop Mambéty", country: ["Senegal"], genre: ["Drama"], language: "fr" },
  { title: "Black Girl", original_title: "La Noire de...", year: 1966, director: "Ousmane Sembène", country: ["Senegal", "France"], genre: ["Drama"], language: "fr" },

  // ─── TURKEY ─────────────────────────────────────────
  { title: "Once Upon a Time in Anatolia", original_title: "Bir Zamanlar Anadolu'da", year: 2011, director: "Nuri Bilge Ceylan", country: ["Turkey"], genre: ["Drama", "Crime"], language: "tr" },
  { title: "Winter Sleep", original_title: "Kış Uykusu", year: 2014, director: "Nuri Bilge Ceylan", country: ["Turkey"], genre: ["Drama"], language: "tr" },

  // ─── DENMARK ────────────────────────────────────────
  { title: "The Hunt", original_title: "Jagten", year: 2012, director: "Thomas Vinterberg", country: ["Denmark"], genre: ["Drama"], language: "da" },
  { title: "Festen", original_title: "The Celebration", year: 1998, director: "Thomas Vinterberg", country: ["Denmark"], genre: ["Drama"], language: "da", movement: "Dogme 95" },
  { title: "Another Round", original_title: "Druk", year: 2020, director: "Thomas Vinterberg", country: ["Denmark"], genre: ["Drama", "Comedy"], language: "da" },
  { title: "The Passion of Joan of Arc", original_title: "La Passion de Jeanne d'Arc", year: 1928, director: "Carl Theodor Dreyer", country: ["Denmark", "France"], genre: ["Drama", "History"], language: "fr" },

  // ─── SPAIN ──────────────────────────────────────────
  { title: "The Spirit of the Beehive", original_title: "El espíritu de la colmena", year: 1973, director: "Víctor Erice", country: ["Spain"], genre: ["Drama"], language: "es" },
  { title: "Volver", year: 2006, director: "Pedro Almodóvar", country: ["Spain"], genre: ["Comedy", "Drama"], language: "es" },
  { title: "The Orphanage", original_title: "El orfanato", year: 2007, director: "J.A. Bayona", country: ["Spain"], genre: ["Horror", "Mystery"], language: "es" },
  { title: "All About My Mother", original_title: "Todo sobre mi madre", year: 1999, director: "Pedro Almodóvar", country: ["Spain"], genre: ["Drama"], language: "es" },
  { title: "Pain and Glory", original_title: "Dolor y gloria", year: 2019, director: "Pedro Almodóvar", country: ["Spain"], genre: ["Drama"], language: "es" },

  // ─── POLAND ─────────────────────────────────────────
  { title: "Ida", year: 2013, director: "Paweł Pawlikowski", country: ["Poland"], genre: ["Drama"], language: "pl" },
  { title: "Cold War", original_title: "Zimna wojna", year: 2018, director: "Paweł Pawlikowski", country: ["Poland"], genre: ["Drama", "Romance"], language: "pl" },
  { title: "Dekalog", year: 1989, director: "Krzysztof Kieślowski", country: ["Poland"], genre: ["Drama"], language: "pl" },

  // ─── CHINA ──────────────────────────────────────────
  { title: "Farewell My Concubine", original_title: "霸王别姬", year: 1993, director: "Chen Kaige", country: ["China", "Hong Kong"], genre: ["Drama", "Romance"], language: "zh" },
  { title: "Raise the Red Lantern", original_title: "大红灯笼高高挂", year: 1991, director: "Zhang Yimou", country: ["China"], genre: ["Drama"], language: "zh" },
  { title: "Hero", original_title: "英雄", year: 2002, director: "Zhang Yimou", country: ["China"], genre: ["Action", "Drama"], language: "zh" },
  { title: "Still Life", original_title: "三峡好人", year: 2006, director: "Jia Zhangke", country: ["China"], genre: ["Drama"], language: "zh" },

  // ─── ARGENTINA ──────────────────────────────────────
  { title: "The Secret in Their Eyes", original_title: "El secreto de sus ojos", year: 2009, director: "Juan José Campanella", country: ["Argentina"], genre: ["Drama", "Mystery"], language: "es" },
  { title: "Wild Tales", original_title: "Relatos salvajes", year: 2014, director: "Damián Szifron", country: ["Argentina"], genre: ["Comedy", "Drama", "Thriller"], language: "es" },

  // ─── GREECE ─────────────────────────────────────────
  { title: "Dogtooth", original_title: "Κυνόδοντας", year: 2009, director: "Yorgos Lanthimos", country: ["Greece"], genre: ["Drama", "Thriller"], language: "el" },
  { title: "The Lobster", year: 2015, director: "Yorgos Lanthimos", country: ["Greece", "UK", "Ireland"], genre: ["Drama", "Sci-Fi"], language: "en" },
  { title: "Poor Things", year: 2023, director: "Yorgos Lanthimos", country: ["Ireland", "UK", "USA"], genre: ["Comedy", "Drama", "Sci-Fi"], language: "en" },

  // ─── ROMANIA ────────────────────────────────────────
  { title: "4 Months, 3 Weeks and 2 Days", original_title: "4 luni, 3 săptămâni și 2 zile", year: 2007, director: "Cristian Mungiu", country: ["Romania"], genre: ["Drama"], language: "ro", movement: "Romanian New Wave" },

  // ─── THAILAND ───────────────────────────────────────
  { title: "Uncle Boonmee Who Can Recall His Past Lives", year: 2010, director: "Apichatpong Weerasethakul", country: ["Thailand"], genre: ["Drama", "Fantasy"], language: "th" },

  // ─── AUSTRALIA ──────────────────────────────────────
  { title: "Mad Max: Fury Road", year: 2015, director: "George Miller", country: ["Australia"], genre: ["Action", "Sci-Fi"], language: "en" },
  { title: "Babadook", year: 2014, director: "Jennifer Kent", country: ["Australia"], genre: ["Horror", "Drama"], language: "en" },

  // ─── COLOMBIA ───────────────────────────────────────
  { title: "Embrace of the Serpent", original_title: "El abrazo de la serpiente", year: 2015, director: "Ciro Guerra", country: ["Colombia"], genre: ["Drama", "Adventure"], language: "es" },

  // ─── LEBANON ────────────────────────────────────────
  { title: "Capernaum", original_title: "كفرناحوم", year: 2018, director: "Nadine Labaki", country: ["Lebanon"], genre: ["Drama"], language: "ar" },

  // ─── SOUTH AFRICA ───────────────────────────────────
  { title: "Tsotsi", year: 2005, director: "Gavin Hood", country: ["South Africa"], genre: ["Crime", "Drama"], language: "zu" },

  // ─── CANADA ─────────────────────────────────────────
  { title: "Incendies", year: 2010, director: "Denis Villeneuve", country: ["Canada"], genre: ["Drama", "War"], language: "fr" },

  // ─── HUNGARY ────────────────────────────────────────
  { title: "Son of Saul", original_title: "Saul fia", year: 2015, director: "László Nemes", country: ["Hungary"], genre: ["Drama", "War"], language: "hu" },

  // ─── AUSTRIA ────────────────────────────────────────
  { title: "Amour", year: 2012, director: "Michael Haneke", country: ["Austria", "France"], genre: ["Drama"], language: "fr" },
  { title: "The White Ribbon", original_title: "Das weiße Band", year: 2009, director: "Michael Haneke", country: ["Austria", "Germany"], genre: ["Drama", "Mystery"], language: "de" },

  // ─── NIGERIA ────────────────────────────────────────
  { title: "Lionheart", year: 2018, director: "Genevieve Nnaji", country: ["Nigeria"], genre: ["Comedy", "Drama"], language: "en" },

  // ─── ICELAND ────────────────────────────────────────
  { title: "Rams", original_title: "Hrútar", year: 2015, director: "Grímur Hákonarson", country: ["Iceland"], genre: ["Drama", "Comedy"], language: "is" },

  // ─── FINLAND ────────────────────────────────────────
  { title: "The Man Without a Past", original_title: "Mies vailla menneisyyttä", year: 2002, director: "Aki Kaurismäki", country: ["Finland"], genre: ["Comedy", "Drama"], language: "fi" },
  { title: "Fallen Leaves", original_title: "Kuolleet lehdet", year: 2023, director: "Aki Kaurismäki", country: ["Finland"], genre: ["Comedy", "Drama", "Romance"], language: "fi" },

  // ─── BELGIUM ────────────────────────────────────────
  { title: "The Kid with a Bike", original_title: "Le Gamin au vélo", year: 2011, director: "Jean-Pierre Dardenne", country: ["Belgium"], genre: ["Drama"], language: "fr" },

  // ─── CZECH REPUBLIC ─────────────────────────────────
  { title: "Closely Watched Trains", original_title: "Ostře sledované vlaky", year: 1966, director: "Jiří Menzel", country: ["Czech Republic"], genre: ["Comedy", "Drama", "War"], language: "cs", movement: "Czech New Wave" },

  // ─── VIETNAM ────────────────────────────────────────
  { title: "The Scent of Green Papaya", original_title: "Mùi đu đủ xanh", year: 1993, director: "Trần Anh Hùng", country: ["Vietnam", "France"], genre: ["Drama"], language: "vi" },

  // ─── BOSNIA ─────────────────────────────────────────
  { title: "No Man's Land", original_title: "Ničija zemlja", year: 2001, director: "Danis Tanović", country: ["Bosnia and Herzegovina"], genre: ["Drama", "War", "Comedy"], language: "bs" },

  // ─── PHILIPPINES ────────────────────────────────────
  { title: "Manila in the Claws of Light", original_title: "Maynila: Sa mga Kuko ng Liwanag", year: 1975, director: "Lino Brocka", country: ["Philippines"], genre: ["Drama"], language: "tl" },

  // ─── RECENT MASTERPIECES (2020s) ────────────────────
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
