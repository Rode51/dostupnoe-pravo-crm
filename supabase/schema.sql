create extension if not exists pgcrypto;

create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  status text not null default 'Новый' check (status in ('Новый', 'В работе', 'Закрыт')),
  case_description text,
  notes text,
  created_at timestamptz not null default now()
);

alter table clients enable row level security;

create table telegram_subscribers (
  id uuid primary key default gen_random_uuid(),
  chat_id bigint not null unique,
  created_at timestamptz not null default now()
);

alter table telegram_subscribers enable row level security;
