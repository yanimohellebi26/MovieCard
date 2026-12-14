-- Visitor mode: a demo account anyone can open from the login page (/visiteur).
-- Run once in the SQL editor, after schema.sql and migration-education.sql.
-- The password set here is random and unknown: /visiteur sets the real one
-- (DEMO_USER_PASSWORD, server environment only) with the service role.
-- Keep the id and email in sync with src/lib/demo.ts.

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  email_change_token_current, phone_change, phone_change_token, reauthentication_token
) values (
  '00000000-0000-0000-0000-000000000000', '0d3e0000-0000-4000-8000-00000000d3e0',
  'authenticated', 'authenticated', 'visiteur@moviecard.example',
  extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', '{"display_name": "Visitor"}', now(), now(),
  '', '', '', '', '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
values (
  '0d3e0000-0000-4000-8000-00000000d3e0', '0d3e0000-0000-4000-8000-00000000d3e0',
  '{"sub": "0d3e0000-0000-4000-8000-00000000d3e0", "email": "visiteur@moviecard.example", "email_verified": true, "phone_verified": false}',
  'email', now(), now(), now()
) on conflict do nothing;

-- The on_auth_user_created trigger made the profile and streak rows.
update public.user_profiles set display_name = 'Visitor'
where user_id = '0d3e0000-0000-4000-8000-00000000d3e0';

-- The demo account can read everything it owns but write nothing.
create or replace function public.is_visitor()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce((select auth.uid()) = '0d3e0000-0000-4000-8000-00000000d3e0'::uuid, false)
$$;

do $$
declare
  t text;
begin
  foreach t in array array['user_movies', 'cards', 'streaks', 'achievements', 'user_profiles', 'user_journeys', 'user_challenges'] loop
    execute format('drop policy if exists "Visitor is read-only (insert)" on public.%I', t);
    execute format('drop policy if exists "Visitor is read-only (update)" on public.%I', t);
    execute format('drop policy if exists "Visitor is read-only (delete)" on public.%I', t);
    execute format('create policy "Visitor is read-only (insert)" on public.%I as restrictive for insert to authenticated with check (not public.is_visitor())', t);
    execute format('create policy "Visitor is read-only (update)" on public.%I as restrictive for update to authenticated using (not public.is_visitor()) with check (not public.is_visitor())', t);
    execute format('create policy "Visitor is read-only (delete)" on public.%I as restrictive for delete to authenticated using (not public.is_visitor())', t);
  end loop;
end $$;

-- The demo collection itself (films, cards, streak, badges) comes from
-- scripts/seed-visitor.ts, which writes the SQL with the app's own generators.
