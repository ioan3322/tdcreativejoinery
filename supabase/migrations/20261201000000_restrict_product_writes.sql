-- Product changes go through the server, which checks the administrator role.
drop policy if exists "Authenticated users manage products" on public.products;
drop policy if exists "Authenticated users upload product images" on storage.objects;
drop policy if exists "Authenticated users update product images" on storage.objects;
drop policy if exists "Authenticated users delete product images" on storage.objects;

update storage.buckets
set file_size_limit = 4194304,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'Produse';
