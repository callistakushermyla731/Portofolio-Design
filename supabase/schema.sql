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
