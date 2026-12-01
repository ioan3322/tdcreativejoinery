# TD Creative Joinery

Aplicație Next.js pentru `tdcreativejoinery.ro`.

## Dezvoltare locală

Rulează `npm ci`, copiază `.env.example` în `.env.local` și pornește aplicația cu `npm run dev`. Folosește valorile publice și cheia de server din același proiect Supabase. Păstrează `SUPABASE_SERVICE_ROLE_KEY` exclusiv pe server.

## Configurare pentru producție

1. Aplică toate migrările din `supabase/migrations/` în ordine, inclusiv migrarea care elimină permisiunile directe de scriere în catalog și în bucketul `Produse`.
2. Creează conturile de administrare în Supabase Auth și atribuie `app_metadata.role = "admin"` doar conturilor autorizate, prin Supabase Admin API sau SQL Editor. Exemplul de mai jos păstrează celelalte câmpuri de metadate. Folosește UUID-ul contului verificat.
3. Setează `APP_ORIGIN` la originea publică HTTPS exactă, de exemplu `https://tdcreativejoinery.ro`, fără slash final. Folosește aceeași origine pentru panoul de administrare.
4. Configurează o limită de cereri la nivel de hosting sau reverse proxy pentru `POST /api/quote` înainte de a activa formularul pe internet. Verifică și limitele de cereri Supabase Auth. Dacă proiectul Supabase deservește doar acest panou, dezactivează înscrierea publică.
5. După configurare, verifică accesul cu un cont obișnuit și cu un administrator, apoi verifică salvarea ofertelor într-un proiect Supabase de test.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where id = '<UUID-ul administratorului>'::uuid;
```

Imaginile noi pot fi JPEG, PNG sau WebP și pot avea cel mult 4 MB. Solicitările sunt salvate într-un tabel privat. Coșul trimite utilizatorul la formularul de ofertă. Plățile online necesită o integrare separată.

## Verificări

```bash
npm run typecheck
npm run build
npm audit
```

## SEO

Adresa canonică este definită în `lib/seo.ts`. URL-urile produselor sunt incluse automat în `/sitemap.xml`. Filtrele de categorii indică `/magazin` drept pagină canonică. După publicarea pe domeniul de producție, trimite `https://tdcreativejoinery.ro/sitemap.xml` în Google Search Console.
