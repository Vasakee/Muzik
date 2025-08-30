-- Profiles
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  wallet_address text unique,
  user_type text check (user_type in ('artist','listener')) not null,
  display_name text,
  created_at timestamp with time zone default now()
);

-- Tracks
create table if not exists tracks (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references profiles(id) on delete cascade,
  title text not null,
  description text,
  genre text,
  audio_url text not null,
  cover_url text,
  created_at timestamp with time zone default now()
);

-- Streams
create table if not exists streams (
  id uuid primary key default gen_random_uuid(),
  track_id uuid references tracks(id) on delete cascade,
  listener_id uuid references profiles(id) on delete set null,
  played_at timestamp with time zone default now(),
  duration_seconds int
);

-- Artist earnings (off-chain accounting)
create table if not exists artist_earnings (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references profiles(id) on delete cascade,
  amount_wei numeric not null,
  reason text,
  created_at timestamp with time zone default now()
);

-- RLS
alter table profiles enable row level security;
create policy "profiles self" on profiles for select using (auth.uid()::text = id::text);

alter table tracks enable row level security;
create policy "tracks by artist" on tracks for all using (
  exists(select 1 from profiles p where p.id = artist_id and p.id::text = auth.uid()::text)
);

alter table streams enable row level security;
create policy "streams by listener" on streams for select using (
  listener_id::text = auth.uid()::text
);

alter table artist_earnings enable row level security;
create policy "earnings by artist" on artist_earnings for select using (
  artist_id::text = auth.uid()::text
);
