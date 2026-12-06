-- Anonymous visit log for the portfolio, shown in /admin → Visitors.
-- Run once in Supabase → SQL Editor (or `supabase db push`).
--
-- Privacy: no IP address and no cookie is ever stored. A visit keeps only the
-- country/city the edge reports, the page, the referrer's hostname, a device
-- class, and visitor_hash — a hash of IP + user-agent + the UTC date, so it
-- can count "unique visitors today" but can't follow anyone across days.
--
-- Who can do what:
--   anon          — nothing (no read, no write)
--   authenticated — the admin: read and delete
--   track-visit Edge Function (service role) — the only way to insert, through
--                   site_visit_record(), which de-duplicates and rate-limits.

create table if not exists public.site_visits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  path text not null check (char_length(path) between 1 and 300),
  country text check (country is null or char_length(country) = 2),
  region text check (region is null or char_length(region) <= 80),
  city text check (city is null or char_length(city) <= 80),
  referrer_host text check (referrer_host is null or char_length(referrer_host) <= 120),
  device text not null default 'desktop' check (device in ('desktop', 'mobile', 'tablet')),
  visitor_hash text not null
);

create index if not exists site_visits_created on public.site_visits (created_at desc);
create index if not exists site_visits_visitor on public.site_visits (visitor_hash, path, created_at desc);

alter table public.site_visits enable row level security;

drop policy if exists "admin reads visits" on public.site_visits;
drop policy if exists "admin deletes visits" on public.site_visits;

create policy "admin reads visits"
  on public.site_visits for select
  to authenticated
  using (auth.uid() is not null);

create policy "admin deletes visits"
  on public.site_visits for delete
  to authenticated
  using (auth.uid() is not null);

revoke all on table public.site_visits from anon, authenticated;
grant select, delete on public.site_visits to authenticated;

-- Stores one visit unless the same visitor already hit the same page in the
-- last 30 minutes (reloads), or the site-wide hourly cap is reached (floods).
-- Returns true when a row was stored.
create or replace function public.site_visit_record(
  p_path text,
  p_country text,
  p_region text,
  p_city text,
  p_referrer_host text,
  p_device text,
  p_visitor_hash text,
  p_hourly_max int
) returns boolean
language plpgsql
as $$
begin
  perform pg_advisory_xact_lock(hashtext('site_visit_record'));

  if exists (
    select 1 from public.site_visits
    where visitor_hash = p_visitor_hash and path = p_path
      and created_at > now() - interval '30 minutes'
  ) then
    return false;
  end if;

  if (select count(*) from public.site_visits where created_at > now() - interval '1 hour') >= p_hourly_max then
    return false;
  end if;

  insert into public.site_visits (path, country, region, city, referrer_host, device, visitor_hash)
    values (p_path, p_country, p_region, p_city, p_referrer_host, p_device, p_visitor_hash);
  return true;
end;
$$;

revoke all on function public.site_visit_record(text, text, text, text, text, text, text, int)
  from public, anon, authenticated;

-- Everything the admin Visitors tab shows, in one round trip. Runs as the
-- caller, so RLS applies: only the signed-in admin gets rows back.
create or replace function public.site_visit_stats(p_days int default 30)
returns jsonb
language sql
stable
as $$
  with v as (
    select * from public.site_visits
    where created_at > now() - make_interval(days => greatest(1, least(p_days, 365)))
  )
  select jsonb_build_object(
    'visits', (select count(*) from v),
    'visitors', (select count(distinct visitor_hash) from v),
    'countries', (select count(distinct country) from v where country is not null),
    'byDay', coalesce((
      select jsonb_agg(jsonb_build_object('day', d, 'visits', c) order by d)
      from (select (created_at at time zone 'UTC')::date as d, count(*) as c from v group by 1) x
    ), '[]'::jsonb),
    'byCountry', coalesce((
      select jsonb_agg(jsonb_build_object('country', country, 'visits', c) order by c desc)
      from (select country, count(*) as c from v where country is not null group by 1 order by c desc limit 15) x
    ), '[]'::jsonb),
    'byCity', coalesce((
      select jsonb_agg(jsonb_build_object('city', city, 'country', country, 'visits', c) order by c desc)
      from (select city, country, count(*) as c from v where city is not null group by 1, 2 order by c desc limit 10) x
    ), '[]'::jsonb),
    'byPath', coalesce((
      select jsonb_agg(jsonb_build_object('path', path, 'visits', c) order by c desc)
      from (select path, count(*) as c from v group by 1 order by c desc limit 10) x
    ), '[]'::jsonb),
    'byReferrer', coalesce((
      select jsonb_agg(jsonb_build_object('referrer', referrer_host, 'visits', c) order by c desc)
      from (select referrer_host, count(*) as c from v where referrer_host is not null group by 1 order by c desc limit 10) x
    ), '[]'::jsonb),
    'byDevice', coalesce((
      select jsonb_agg(jsonb_build_object('device', device, 'visits', c) order by c desc)
      from (select device, count(*) as c from v group by 1) x
    ), '[]'::jsonb),
    'recent', coalesce((
      select jsonb_agg(jsonb_build_object(
        'at', created_at, 'path', path, 'country', country, 'city', city,
        'referrer', referrer_host, 'device', device
      ) order by created_at desc)
      from (select * from v order by created_at desc limit 20) x
    ), '[]'::jsonb)
  );
$$;

revoke all on function public.site_visit_stats(int) from public, anon;
grant execute on function public.site_visit_stats(int) to authenticated;
