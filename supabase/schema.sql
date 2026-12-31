create schema if not exists portfolio;

create table if not exists portfolio.projects (
  id text primary key,
  slug text not null unique,
  published boolean not null default false,
  sort_order integer not null default 100,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists portfolio.site_profile (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists portfolio.certificates (
  id text primary key,
  published boolean not null default true,
  sort_order integer not null default 100,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists portfolio.media (
  id text primary key,
  mime text not null,
  size integer not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);

-- The app talks to Postgres directly with the table owner role. RLS with no
-- policies keeps these tables closed if the Data API ever gains access.
alter table portfolio.projects enable row level security;
alter table portfolio.site_profile enable row level security;
alter table portfolio.certificates enable row level security;
alter table portfolio.media enable row level security;
