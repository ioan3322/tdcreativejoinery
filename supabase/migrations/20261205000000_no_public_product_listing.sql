-- The Produse bucket is public, so files are served without this policy.
-- Keeping it only let anonymous visitors list every stored object through the API.
drop policy if exists "Product images are publicly readable" on storage.objects;
