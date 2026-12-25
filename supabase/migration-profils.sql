-- Profiles readable by their owner only, and a sign-up trigger that nobody can call.
-- NOT applied yet: run it in the Supabase SQL editor. Safe to run twice.
-- The project is shared with SÉRIE, whose sign-ups fire the same trigger: it keeps working,
-- since a trigger function runs without the EXECUTE right being checked.
begin;

drop policy if exists "User profiles are viewable by everyone" on public.user_profiles;
drop policy if exists "Users can view their own profile" on public.user_profiles;
create policy "Users can view their own profile"
  on public.user_profiles for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- SECURITY DEFINER with a search_path chosen by the caller could run someone else's tables.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_profiles (user_id, display_name)
  values (new.id, new.raw_user_meta_data->>'display_name');
  insert into public.streaks (user_id) values (new.id);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

commit;

-- To check afterwards: no row without a session, and no right left on the function.
-- set local role anon; select count(*) from public.user_profiles;  -- 0
-- select has_function_privilege('anon', 'public.handle_new_user()', 'execute');  -- false
