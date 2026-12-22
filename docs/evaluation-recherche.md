# Recherche du CineBot : évaluation

22 décembre 2026. Avant de répondre, le CineBot cherche cinq films du catalogue et les donne au modèle. Ce rapport mesure cette recherche, pas la qualité des réponses rédigées ensuite.

## Résultat

Rappel@5 moyen sur 50 questions annotées, catalogue de 341 films :

| Type | n | previous | lexical | embeddings | hybrid |
|---|---|---|---|---|---|
| title | 12 | 0.25 | 1.00 | 1.00 | 1.00 |
| person | 9 | 0.11 | 0.92 | 0.98 | 0.97 |
| facet | 14 | 0.04 | 0.93 | 0.89 | 0.96 |
| plot | 15 | 0.33 | 0.87 | 1.00 | 1.00 |
| all | 50 | 0.19 | 0.93 | 0.96 | 0.98 |

Colonnes :

- **previous** : la version en ligne jusqu'ici. Elle supprimait les lettres accentuées et ne cherchait que le premier mot utile, dans le titre, le réalisateur et le synopsis.
- **lexical** : tous les mots utiles, accents repliés, pondérés par leur rareté, dans le titre, le titre original, le réalisateur, le casting et le synopsis ; pays, genre, décennie, mouvement et langue sont lus dans la question.
- **embeddings** : similarité cosinus entre la question et une fiche du film, avec `gemini-embedding-001` (768 dimensions).
- **hybrid** : fusion des deux classements précédents par rangs réciproques (k = 60).

**Décision.** La version hybride est déployée. Elle fait mieux que la recherche lexicale sur 4 questions et moins bien sur aucune. Si la question ne peut pas être vectorisée (pas de clé, erreur, plus de 3 secondes), la recherche lexicale répond seule.

## Méthode

- **Questions.** 12 sur un titre, 9 sur une personne, 14 sur des critères (pays, genre, époque), 15 qui décrivent une intrigue sans nommer le film. Trois sont en français (34, 35 et 49) et une contient une faute de frappe (12).
- **Films attendus.** Un titre précis, ou tous les films du catalogue qui remplissent une règle (par exemple Corée du Sud et thriller).
- **Mesure.** Films attendus présents parmi les 5 premiers, divisés par le plus petit de 5 et du nombre de films attendus.
- **Ordre du travail.** Les questions ont été écrites avant l'algorithme. Les chiffres sont ceux du premier passage : ni les poids ni les listes de mots n'ont été ajustés ensuite.

## Limites

- Les questions, les annotations et l'algorithme ont le même auteur, un agent IA (Claude), sans relecture humaine. Ce ne sont pas des questions d'utilisateurs réels, et les scores sont sans doute optimistes.
- 50 questions, c'est peu. L'écart entre lexical et hybride (4 questions contre 0) n'est pas significatif à 5 % (test des signes bilatéral, p = 0,125). Celui avec l'ancienne version ne fait pas de doute.
- Pour les critères, la règle d'annotation lit les mêmes colonnes que la recherche lexicale, ce qui avantage cette dernière.
- L'ancienne version ne triait pas ses résultats : Postgres pouvait en renvoyer d'autres. L'ordre d'insertion est utilisé ici.
- La négation n'est pas comprise (« a western that isn't American »).
- L'historique de l'utilisateur n'entre pas dans la mesure. L'exclusion des films vus pour une recommandation est couverte par les tests unitaires.

## Reproduire

```bash
node scripts/eval/export-catalog.mjs catalog.json      # catalogue public de la démo, sans clé
node scripts/eval/cinebot-search.ts catalog.json       # Node 22.18 ou plus, aucun appel réseau
```

Les vecteurs sont versionnés : `src/data/film-embeddings.json` et `scripts/eval/cinebot-question-embeddings.json`. Pour les recalculer (391 appels à Vertex AI, environ 154 000 caractères) : `node --env-file=.env scripts/eval/build-embeddings.ts catalog.json`. À refaire quand un film est ajouté : un film sans vecteur n'est trouvé que par la recherche lexicale.

## Détail par question

| # | Question | Relevant | previous | lexical | embeddings | hybrid |
|---|---|---|---|---|---|---|
| 1 | Tell me about Amélie | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 2 | What is Cléo from 5 to 7 about? | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 3 | Is Se7en worth watching? | 1 | 1.00 | 1.00 | 1.00 | 1.00 |
| 4 | Who directed Seven Samurai? | 1 | 1.00 | 1.00 | 1.00 | 1.00 |
| 5 | Why is 8½ considered a masterpiece? | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 6 | Tell me about La Vie d'Adèle | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 7 | What happens in Le Salaire de la peur? | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 8 | Tell me about the movie M by Fritz Lang | 1 | 1.00 | 1.00 | 1.00 | 1.00 |
| 9 | What do you think of Leon the Professional? | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 10 | Can you explain the ending of 2001? | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 11 | Is Hable con ella a good film? | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 12 | Who stars in The Shawshank Redemtion? | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 13 | Which Agnès Varda film should I start with? | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 14 | What films by Kurosawa do you have? | 8 | 1.00 | 1.00 | 1.00 | 1.00 |
| 15 | I love Wong Kar Wai, what else should I see? | 4 | 0.00 | 1.00 | 1.00 | 1.00 |
| 16 | Something by Almodovar please | 5 | 0.00 | 1.00 | 1.00 | 1.00 |
| 17 | Do you have films with Tony Leung? | 7 | 0.00 | 1.00 | 0.80 | 1.00 |
| 18 | What is the best Bergman movie for a beginner? | 5 | 0.00 | 1.00 | 1.00 | 1.00 |
| 19 | What did Céline Sciamma direct? | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 20 | Does Audrey Tautou play in any of these films? | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 21 | Show me another film from the director of Parasite | 4 | 0.00 | 0.25 | 1.00 | 0.75 |
| 22 | Recommend a Korean thriller | 8 | 0.20 | 1.00 | 1.00 | 1.00 |
| 23 | Recommend an Italian film from the 1960s | 9 | 0.00 | 1.00 | 1.00 | 1.00 |
| 24 | I want a Japanese animated movie | 7 | 0.00 | 1.00 | 1.00 | 1.00 |
| 25 | Give me a French New Wave classic | 6 | 0.00 | 1.00 | 1.00 | 1.00 |
| 26 | A good horror film from the 70s | 5 | 0.00 | 1.00 | 0.60 | 1.00 |
| 27 | I'd like to watch something Iranian | 5 | 0.00 | 1.00 | 1.00 | 1.00 |
| 28 | Suggest a Danish drama | 5 | 0.00 | 1.00 | 0.80 | 1.00 |
| 29 | A western that isn't American | 4 | 0.00 | 0.00 | 0.75 | 0.50 |
| 30 | Science fiction from the 80s | 2 | 0.00 | 1.00 | 0.50 | 1.00 |
| 31 | Can you recommend an African film? | 7 | 0.20 | 1.00 | 1.00 | 1.00 |
| 32 | A Spanish-language film from Latin America | 7 | 0.00 | 1.00 | 0.80 | 1.00 |
| 33 | A silent film from the 1920s | 6 | 0.20 | 1.00 | 1.00 | 1.00 |
| 34 | Un film polonais à voir ? | 8 | 0.00 | 1.00 | 1.00 | 1.00 |
| 35 | Je cherche une comédie française | 3 | 0.00 | 1.00 | 1.00 | 1.00 |
| 36 | The film where a man has no short-term memory | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 37 | A movie about a jury that has to reach a verdict | 1 | 1.00 | 1.00 | 1.00 | 1.00 |
| 38 | A girl is trapped in a world of spirits and works in a bathhouse | 1 | 1.00 | 1.00 | 1.00 | 1.00 |
| 39 | Secret police officer spying on a playwright in East Berlin | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 40 | A drummer pushed to the limit by his teacher | 1 | 1.00 | 1.00 | 1.00 | 1.00 |
| 41 | Someone falls in love with an operating system | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 42 | Two neighbours suspect their spouses are having an affair | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 43 | A man looks for someone to bury him after his suicide | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 44 | A poor family slowly infiltrates a rich household | 1 | 0.00 | 0.00 | 1.00 | 1.00 |
| 45 | A knight plays chess with Death | 1 | 1.00 | 1.00 | 1.00 | 1.00 |
| 46 | Teachers who decide to drink alcohol all day | 1 | 1.00 | 1.00 | 1.00 | 1.00 |
| 47 | The life of a mistreated donkey | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 48 | A man discovers his whole life is a TV show | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 49 | Des enfants abandonnés par leur mère dans un appartement à Tokyo | 1 | 0.00 | 1.00 | 1.00 | 1.00 |
| 50 | Something sad about an old couple facing illness | 1 | 0.00 | 0.00 | 1.00 | 1.00 |
