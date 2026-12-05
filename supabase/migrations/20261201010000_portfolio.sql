begin;

create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 150),
  category text not null check (category in ('bucatarii', 'dormitoare', 'livinguri', 'spatii-comerciale', 'bai', 'holuri', 'dressinguri')),
  description text not null check (char_length(description) between 10 and 3000),
  image_paths text[] not null default '{}' check (cardinality(image_paths) <= 8),
  example_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (cardinality(image_paths) > 0 or example_image_url is not null)
);

alter table public.portfolio_projects enable row level security;
revoke all on public.portfolio_projects from public, anon, authenticated;
grant select, insert, update, delete on public.portfolio_projects to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portofoliu', 'portofoliu', true, 491520, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 491520, allowed_mime_types = array['image/jpeg'];

insert into public.portfolio_projects (id, title, category, description, example_image_url)
values
  ('afa8c235-2969-42a4-8902-6880a05ecd3c', 'Casa cu lumină', 'bucatarii', 'Bucătărie calmă, proiectată în jurul luminii naturale.', 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1400&q=85'),
  ('b8a9936a-a12a-4979-92af-7c074990d872', 'Apartament 48', 'livinguri', 'Depozitare integrată și proporții care lasă spațiul să respire.', 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85'),
  ('d1b14efe-26d9-4aec-a68f-fe208ac0dcc8', 'Dressing Atelier', 'dressinguri', 'Fiecare obiect își găsește locul într-o compoziție clară.', 'https://images.unsplash.com/photo-1558997519-83ea9252edf8?auto=format&fit=crop&w=1400&q=85')
on conflict (id) do nothing;

notify pgrst, 'reload schema';
commit;
