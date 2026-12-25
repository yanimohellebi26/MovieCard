-- Corrections of award, prize and festival claims in the AI-written film texts.
-- Evidence and verdict for every claim: scripts/eval/award-check.json.
-- NOT applied yet: run it in the Supabase SQL editor. Safe to run twice, before or after
-- corrections-textes-ia.sql: a text that no longer contains the wrong passage is left alone.
begin;

-- Easy Rider: one Oscar nomination -> two (supporting actor, original screenplay).
-- Source: https://en.wikipedia.org/wiki/Easy_Rider
update public.movies
set cultural_note = replace(cultural_note, 'une nomination aux Oscars et le Prix', 'deux nominations aux Oscars et le Prix')
where id = '042c0585-2e83-4603-aa88-3cb80c469b9a'
  and position('une nomination aux Oscars et le Prix' in cultural_note::text) > 0;

-- Festen: Cannes 1998 gave it the Prix du Jury (tied), not a "special" jury prize.
-- Source: https://fr.wikipedia.org/wiki/Festival_de_Cannes_1998
update public.movies
set cultural_note = replace(cultural_note, 'remporté le Prix Spécial du Jury au Festival', 'remporté le Prix du Jury au Festival')
where id = '22f73048-48cd-408e-82ac-0f0280fefb70'
  and position('remporté le Prix Spécial du Jury au Festival' in cultural_note::text) > 0;

-- Blade Runner: "no major prize": it won three BAFTAs (cinematography, costume design, production design).
-- Source: https://en.wikipedia.org/wiki/36th_British_Academy_Film_Awards
update public.movies
set cultural_note = replace(cultural_note, 'Bien qu''il n''ait pas remporté de prix majeurs à sa sortie', 'Bien qu''il n''ait remporté aucun Oscar à sa sortie (mais trois BAFTA)')
where id = '26090720-0103-4075-ad81-1224f29e10db'
  and position('Bien qu''il n''ait pas remporté de prix majeurs à sa sortie' in cultural_note::text) > 0;

-- Ikiru: Golden Bear -> Special Prize of the Senate of Berlin, 1954.
-- Source: https://en.wikipedia.org/wiki/Ikiru
update public.movies
set cultural_note = replace(cultural_note, 'qui a valu à Kurosawa l''Ours d''Or à la Berlinale', 'qui a valu à Kurosawa un Prix spécial du Sénat de Berlin à la Berlinale de 1954')
where id = '26461e39-da65-46bb-8887-c5458493ec65'
  and position('qui a valu à Kurosawa l''Ours d''Or à la Berlinale' in cultural_note::text) > 0;

-- Fallen Leaves: the 2023 Palm Dog went to Messi (Anatomy of a Fall); Alma got its Grand Jury Prize.
-- Source: https://en.wikipedia.org/wiki/2023_Cannes_Film_Festival
update public.movies
set pre_watch_context = replace(pre_watch_context::text, 'a remporté la Palm Dog Award au Festival de Cannes 2023, une récompense décernée à la meilleure performance canine', 'a remporté le Grand Prix du jury de la Palm Dog au Festival de Cannes 2023, une récompense décernée aux meilleures performances canines')::jsonb
where id = '4ce4eb78-18ce-42e4-a362-b882c3a565d7'
  and position('a remporté la Palm Dog Award au Festival de Cannes 2023, une récompense décernée à la meilleure performance canine' in pre_watch_context::text) > 0;

-- La Grande Illusion: Mussolini Cup -> prize for best artistic ensemble.
-- Source: https://en.wikipedia.org/wiki/La_Grande_Illusion
update public.movies
set cultural_note = replace(cultural_note, 'a remporté la Coupe Mussolini à la Mostra', 'a remporté le prix du meilleur ensemble artistique à la Mostra')
where id = '6ad1e864-ced1-4d68-8212-662757053451'
  and position('a remporté la Coupe Mussolini à la Mostra' in cultural_note::text) > 0;

-- Eyes Without a Face: the fainting happened at the 1960 Edinburgh Film Festival, not at Cannes.
-- Source: https://en.wikipedia.org/wiki/Eyes_Without_a_Face_(film)
update public.movies
set pre_watch_context = replace(pre_watch_context::text, 'au Festival de Cannes, avec des spectateurs s''évanouissant ou quittant la salle', 'au Festival d''Édimbourg, où sept spectateurs se sont évanouis')::jsonb
where id = '74330f1b-c25c-4ad7-98e8-ba7371b7389a'
  and position('au Festival de Cannes, avec des spectateurs s''évanouissant ou quittant la salle' in pre_watch_context::text) > 0;

-- The Piano: not the only woman (Ducournau 2021, Triet 2023), and the 1993 prize was shared with Farewell My Concubine.
-- Source: https://en.wikipedia.org/wiki/Palme_d'Or
update public.movies
set cultural_note = replace(cultural_note, 'la première et seule femme réalisatrice à recevoir ce prix en solo', 'la première femme réalisatrice à recevoir ce prix')
where id = '76276472-f6ed-43c6-aa44-eb0230b8e1b6'
  and position('la première et seule femme réalisatrice à recevoir ce prix en solo' in cultural_note::text) > 0;

-- The Piano: 11 is her age when she won the Oscar, not during the 1992 shoot.
-- Source: https://en.wikipedia.org/wiki/The_Piano
update public.movies
set pre_watch_context = replace(pre_watch_context::text, 'n''avait que 11 ans au moment du tournage et a remporté', 'n''avait que 11 ans lorsqu''elle a remporté')::jsonb
where id = '76276472-f6ed-43c6-aa44-eb0230b8e1b6'
  and position('n''avait que 11 ans au moment du tournage et a remporté' in pre_watch_context::text) > 0;

-- Stalker: FIPRESCI prize -> Prize of the Ecumenical Jury.
-- Source: https://en.wikipedia.org/wiki/Stalker_(1979_film)
update public.movies
set cultural_note = replace(cultural_note, 'le Prix FIPRESCI au Festival de Cannes', 'le Prix du Jury œcuménique au Festival de Cannes')
where id = 'a05e49ec-e61d-4b8f-aded-4d311333007e'
  and position('le Prix FIPRESCI au Festival de Cannes' in cultural_note::text) > 0;

-- Raise the Red Lantern: Golden Lion -> Silver Lion.
-- Source: https://en.wikipedia.org/wiki/Raise_the_Red_Lantern
update public.movies
set cultural_note = replace(cultural_note, 'le prestigieux Lion d''Or à la Mostra', 'le prestigieux Lion d''Argent à la Mostra')
where id = 'bd555709-27ee-4e72-b3f1-7910007158dd'
  and position('le prestigieux Lion d''Or à la Mostra' in cultural_note::text) > 0;

-- Spring, Summer, Fall, Winter... and Spring: Grand Prix -> audience award.
-- Source: https://fr.wikipedia.org/wiki/Printemps,_%C3%A9t%C3%A9,_automne,_hiver%E2%80%A6_et_printemps
update public.movies
set cultural_note = replace(cultural_note, 'comme le Grand Prix du Festival de San Sebastián', 'comme le Prix du public du Festival de San Sebastián')
where id = 'c24c0130-96f7-47d7-a09c-051bcf77f8d8'
  and position('comme le Grand Prix du Festival de San Sebastián' in cultural_note::text) > 0;

-- Blade Runner 2049: the second Oscar was for visual effects, not production design.
-- Source: https://en.wikipedia.org/wiki/Blade_Runner_2049
update public.movies
set cultural_note = replace(cultural_note, 'sa direction artistique époustouflante et sa cinématographie magistrale – récompensées par', 'ses effets visuels époustouflants et sa cinématographie magistrale – récompensés par')
where id = 'df73adeb-c065-43b0-af81-a6f8ed24aa37'
  and position('sa direction artistique époustouflante et sa cinématographie magistrale – récompensées par' in cultural_note::text) > 0;

-- Pain and Glory: Banderas got one Oscar nomination; the only other one was for the film (international feature).
-- Source: https://en.wikipedia.org/wiki/Pain_and_Glory
update public.movies
set cultural_note = replace(cultural_note, 'et plusieurs nominations aux Oscars', 'et une nomination à l''Oscar du Meilleur Acteur')
where id = 'e270b3e0-931b-4e75-944c-da467c1f63c8'
  and position('et plusieurs nominations aux Oscars' in cultural_note::text) > 0;

-- L'Avventura: Cannes 1960 gave it the Prix du Jury, not a "special" jury prize.
-- Source: https://fr.wikipedia.org/wiki/L'avventura
update public.movies
set cultural_note = replace(cultural_note, 'le Prix Spécial du Jury à Cannes', 'le Prix du Jury à Cannes')
where id = 'e706e6ed-5850-43f8-b8a6-9dd14c9eaaba'
  and position('le Prix Spécial du Jury à Cannes' in cultural_note::text) > 0;

-- L'Avventura: same prize name as above.
-- Source: https://fr.wikipedia.org/wiki/L'avventura
update public.movies
set pre_watch_context = replace(pre_watch_context::text, 'obtenir le Prix Spécial du Jury', 'obtenir le Prix du Jury')::jsonb
where id = 'e706e6ed-5850-43f8-b8a6-9dd14c9eaaba'
  and position('obtenir le Prix Spécial du Jury' in pre_watch_context::text) > 0;

-- My Neighbor Totoro: "no major prize": it won the Mainichi and Kinema Junpo awards for best film.
-- Source: https://en.wikipedia.org/wiki/My_Neighbor_Totoro
update public.movies
set cultural_note = replace(cultural_note, 'Bien qu''il n''ait pas remporté de prix majeurs à sa sortie, son impact culturel est immense', 'Élu meilleur film de l''année au Japon (prix Mainichi et Kinema Junpo), il a un impact culturel immense')
where id = 'ed7d5963-3fbd-44a8-8ae3-93a4d2dffb30'
  and position('Bien qu''il n''ait pas remporté de prix majeurs à sa sortie, son impact culturel est immense' in cultural_note::text) > 0;

commit;
