-- Client reviews sent from the Servicii page. Published at once; an admin can hide or delete them.
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  order_number text not null check (char_length(order_number) between 1 and 50),
  rating smallint not null check (rating between 1 and 5),
  message text not null check (char_length(message) between 10 and 2000),
  status text not null default 'approved' check (status in ('approved', 'hidden')),
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

drop policy if exists "No public access to reviews" on public.reviews;
create policy "No public access to reviews"
  on public.reviews for all
  using (false)
  with check (false);

comment on table public.reviews is 'Client reviews inserted and read by a trusted server-side client.';
