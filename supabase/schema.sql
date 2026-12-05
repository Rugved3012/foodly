-- FoOdLY production schema (Supabase / Postgres).
-- Each table keeps the full record in `doc` (jsonb) and promotes the columns
-- used for filtering and joins. RLS: public read on published data, writes only
-- with the service role (the Next.js server), never from the browser.

create table if not exists cities (
  id text primary key,
  doc jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists dishes (
  id text primary key,
  doc jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists restaurants (
  id text primary key,
  city_id text not null references cities(id),
  doc jsonb not null,
  updated_at timestamptz not null default now()
);
create index if not exists restaurants_city on restaurants(city_id);

-- One row per (restaurant, dish): rankings are dish-specific, not restaurant-wide.
create table if not exists dish_listings (
  id text primary key,
  restaurant_id text not null references restaurants(id) on delete cascade,
  dish_id text not null references dishes(id),
  city_id text not null references cities(id),
  doc jsonb not null, -- includes evidence[] with source URLs, capture dates, verified flags
  updated_at timestamptz not null default now(),
  unique (restaurant_id, dish_id)
);
create index if not exists listings_city_dish on dish_listings(city_id, dish_id);

create table if not exists submissions (
  id text primary key,
  status text not null check (status in ('pending','approved','rejected')),
  doc jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists ranking_config (
  id text primary key,
  doc jsonb not null
);

-- Research queue: candidate evidence gathered by scripts/research (Reddit API etc.)
-- waits here until a human verifies it and attaches it to a listing.
create table if not exists evidence_queue (
  id bigserial primary key,
  city_id text not null,
  dish_id text not null,
  source_type text not null,
  url text not null unique,
  title text,
  excerpt text,
  place_guess text,
  captured_on date not null default current_date,
  reviewed boolean not null default false
);

alter table cities enable row level security;
alter table dishes enable row level security;
alter table restaurants enable row level security;
alter table dish_listings enable row level security;
alter table submissions enable row level security;
alter table ranking_config enable row level security;
alter table evidence_queue enable row level security;

create policy "public read cities" on cities for select using (true);
create policy "public read dishes" on dishes for select using (true);
create policy "public read restaurants" on restaurants for select using (true);
create policy "public read listings" on dish_listings for select using (true);
