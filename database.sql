create table if not exists public.letters (
  id bigint generated always as identity primary key,
  telegram_user_id bigint not null unique,
  telegram_first_name text,
  telegram_last_name text,
  telegram_username text,
  sender_name varchar(60) not null,
  message varchar(5000) not null,
  created_at timestamptz not null default now()
);

alter table public.letters enable row level security;
-- Client uchun hech qanday public SELECT/INSERT policy qo‘shmang.
-- Faqat Netlify Functions ichidagi service-role key ishlatiladi.