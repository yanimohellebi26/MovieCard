# Textes générés par IA : quel taux d'erreur ?

22 décembre 2026. Les textes éducatifs des fiches film (« Why this film matters », « Avant de regarder ») ont été écrits par Gemini 2.5 Flash, sans source ni relecture. Ce rapport confronte ceux de 40 films tirés au sort à Wikipédia.

## Résultat

Sur 39 films évalués, 226 affirmations vérifiables ont été extraites. Wikipédia permet de trancher pour 196 d'entre elles :

| | Nombre | Part des 196 | Intervalle à 95 % |
|---|---|---|---|
| Erreurs confirmées | 5 | **2,6 %** | 0,5 % à 4,8 % |
| Erreurs et formulations discutables | 10 | 5,1 % | 2,4 % à 8,1 % |

Les 30 autres affirmations (13 %) sont introuvables dans les articles consultés : elles peuvent être vraies ou inventées. Cinq films sur 39 contiennent une erreur confirmée.

L'intervalle est obtenu par rééchantillonnage des films (10 000 tirages), car les affirmations d'un même film ne sont pas indépendantes. L'intervalle de Wilson, qui l'ignore, donne 1,1 % à 5,8 % et 2,8 % à 9,1 %.

### Par rubrique

| Champ | Affirmations | Confirmées | Erreurs | Discutables | Introuvables |
|---|---|---|---|---|---|
| `cultural_note` (pourquoi ce film compte) | 53 | 48 | 1 | 3 | 1 |
| `fun_fact` (le saviez-vous ?) | 58 | 42 | 3 | 1 | 12 |
| `director_context` | 37 | 33 | 0 | 1 | 3 |
| `movement_context` | 5 | 3 | 0 | 0 | 2 |
| `what_to_look_for` | 34 | 33 | 1 | 0 | 0 |
| `historical_context` | 35 | 23 | 0 | 0 | 12 |
| `viewing_tips` | 4 | 4 | 0 | 0 | 0 |

Les anecdotes de tournage sont le point faible : 3 des 5 erreurs, et une sur cinq reste introuvable. Le taux global est tiré vers le bas par des faits faciles, comme le nom d'un acteur ou une année de sortie.

## Erreurs trouvées

| Film | Ce que dit le texte | Ce que disent les articles |
|---|---|---|
| Le Pont de la rivière Kwaï | Le sifflement de Colonel Bogey a été ajouté à la dernière minute par Malcolm Arnold | La marche date de 1914 et le sifflement vient du plateau ; Arnold a écrit un contre-chant et sa propre marche |
| Hard Boiled | La fusillade a été tournée dans un hôpital désaffecté | Des scènes de l'hôpital ont été tournées dans un studio, une ancienne usine d'embouteillage de Coca-Cola |
| Léon | Le rôle de Mathilda a été écrit pour Natalie Portman | Elle a auditionné pour un rôle existant et a d'abord été refusée |
| Blade Runner 2049 | Musique de Jóhannsson, Zimmer et Wallfisch | Jóhannsson a quitté le projet |
| Princesse Mononoké | A surpassé *Titanic* au box-office japonais pour un temps | C'est *Titanic* qui l'a dépassé |

Discutables : *Persona* et *Reservoir Dogs* (« pas de grand prix »), *L'Intendant Sansho* (la nouvelle de 1915 est omise), *Intouchables* (record battu en 2014), *Star Wars* (« premier film expérimental »).

Les dix corrections sont dans [`supabase/corrections-textes-ia.sql`](../supabase/corrections-textes-ia.sql). Le site les applique à la lecture (`src/data/text-corrections.json`) ; elles ne sont pas encore écrites en base.

## Méthode

1. **Tirage.** 40 films sur 341, graine fixe (20261222).
2. **Extraction.** Gemini 3.5 Flash liste les affirmations vérifiables : prix, dates, personnes, tournage, filmographie, histoire. Les jugements et interprétations sont écartés.
3. **Sources.** Articles Wikipédia anglais et français du film, liste de ses récompenses, article anglais du réalisateur, trouvés dans Wikidata par l'identifiant TMDB. 130 articles.
4. **Verdict.** Gemini 3.5 Flash juge chaque affirmation avec ces seuls articles et doit citer un passage. Le script vérifie que la citation existe ; sinon le verdict est annulé.
5. **Relecture par un agent IA** (Claude) : les 12 contradictions, les 39 affirmations sans preuve et 44 des 175 confirmées. Elle a gardé 5 contradictions, classé 5 en « discutable », rejeté 2, et rétabli 10 affirmations dont la citation avait seulement été reformatée. Aucune erreur dans les 44 confirmées relues.

## Limites

- **Aucune relecture humaine.** L'extraction et le premier verdict viennent d'un modèle de la même famille que l'auteur des textes, et la relecture d'un autre modèle.
- **Erreurs manquées possibles.** Seul un quart des confirmées a été relu : zéro erreur sur 44 laisse possible un taux allant jusqu'à 7 % environ parmi elles. L'extraction a aussi pu oublier des affirmations.
- **Wikipédia n'est pas infaillible**, et les textes ont pu être appris sur les mêmes articles.
- **Un film non évalué.** *Printemps, été, automne, hiver... et printemps* : le filtre de contenu de l'API a refusé de répondre.
- **Périmètre.** Seules les fiches film sont mesurées. Les pages mouvements et réalisateurs, le glossaire, les faits du jour et les anecdotes générées après visionnage ne le sont pas.

## Reproduire

```bash
node scripts/eval/fact-check-report.ts                              # chiffres de ce rapport, sans réseau
node scripts/eval/export-catalog.mjs catalog.json
node --env-file=.env scripts/eval/fact-check.ts catalog.json        # environ 80 appels à Gemini
node scripts/eval/build-corrections.ts catalog.json                 # fichier SQL, avant son application
```

Une nouvelle exécution complète peut donner d'autres affirmations : il faut alors refaire la relecture. Verdicts et citations : `scripts/eval/fact-check-verdicts.json` ; relecture : `scripts/eval/fact-check-review.json`.
