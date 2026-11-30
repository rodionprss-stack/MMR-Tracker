-- Dota Tracker database schema (Supabase / PostgreSQL)
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  steam_id text unique,
  display_name text,
  avatar_url text,
  is_public boolean not null default false,
  initial_mmr integer check (initial_mmr is null or initial_mmr >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  match_id text not null,
  hero_name text not null,
  kills integer not null default 0 check (kills >= 0),
  deaths integer not null default 0 check (deaths >= 0),
  assists integer not null default 0 check (assists >= 0),
  won boolean not null,
  mmr_change integer,
  played_at timestamptz not null,
  source text not null default 'manual' check (source in ('manual','stratz','opendota')),
  created_at timestamptz not null default now(),
  unique(user_id, match_id)
);

create index if not exists matches_user_played_idx on public.matches(user_id, played_at desc);
create index if not exists profiles_steam_id_idx on public.profiles(steam_id);

alter table public.profiles enable row level security;
alter table public.matches enable row level security;

create policy "Profiles are readable by owner or public"
on public.profiles for select
using (auth.uid() = id or is_public = true);

create policy "Users can create their own profile"
on public.profiles for insert
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Matches readable by owner or public profile"
on public.matches for select
using (
  auth.uid() = user_id or exists (
    select 1 from public.profiles p where p.id = user_id and p.is_public = true
  )
);

create policy "Users can add own matches"
on public.matches for insert
with check (auth.uid() = user_id);

create policy "Users can update own matches"
on public.matches for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete own matches"
on public.matches for delete
using (auth.uid() = user_id);

-- Create a profile row automatically after a new Supabase Auth user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();
