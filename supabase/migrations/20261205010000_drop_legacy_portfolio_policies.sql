-- Policies created by hand for the unused legacy "portfolio" bucket let any signed-in user
-- upload, replace or delete files of any type and size. The app writes only through the server.
drop policy if exists "Authenticated users upload portfolio images" on storage.objects;
drop policy if exists "Authenticated users update portfolio images" on storage.objects;
drop policy if exists "Authenticated users delete portfolio images" on storage.objects;
drop policy if exists "Portfolio images are publicly readable" on storage.objects;
