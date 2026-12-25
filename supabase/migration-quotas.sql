-- Call limits shared by every server instance (src/lib/quota.ts): CinéBot messages per
-- visitor, per day and in total. NOT applied yet: run it in the Supabase SQL editor.
-- Until then each instance counts in memory, which resets when it restarts.
-- Safe to run twice.

create table if not exists public.quotas (
  key text not null,
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);

-- No policy: neither a visitor nor an account can read or write it.
alter table public.quotas enable row level security;
revoke all on public.quotas from anon, authenticated;

-- Counts one call. Returns 0 when it is allowed, otherwise the seconds left to wait.
create or replace function public.consume_quota(p_key text, p_limit integer, p_window_seconds integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_start timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  v_hits integer;
begin
  -- Rows are only useful during their window: old ones go, a few at a time.
  delete from public.quotas
  where ctid in (select ctid from public.quotas where window_start < now() - interval '2 days' limit 50);

  insert into public.quotas as q (key, window_start, hits)
  values (p_key, v_start, 1)
  on conflict (key, window_start) do update set hits = q.hits + 1
  returning q.hits into v_hits;

  if v_hits <= p_limit then
    return 0;
  end if;
  return greatest(1, ceil(extract(epoch from v_start + make_interval(secs => p_window_seconds) - now()))::integer);
end;
$$;

revoke execute on function public.consume_quota(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_quota(text, integer, integer) to service_role;
