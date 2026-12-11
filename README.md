# AURELIA Atelier Jewellery Catalogue

A premium jewellery image catalogue with a public gallery and protected admin dashboard.

## Run locally

1. Install dependencies:
   npm install
2. Start the app:
   npm run dev
3. Open http://localhost:3000

## Admin routes

- /admin
- /admin/dashboard

## Features

- Public jewellery collection with category filters
- Search by the complete admin image code
- Public gallery displays category short codes such as R1 and AT1
- Light luxury design theme
- Signed admin sessions and protected image mutations
- Category-specific sequential image codes
- Supabase Storage uploads and PostgreSQL catalogue persistence
- Local persistent upload fallback for development without Supabase

## Environment

Create `.env.local` from `.env.local.example`.

For local development without Supabase, the app persists catalogue metadata in `.catalog-data/` and uploaded files in `public/uploads/`. These are local-only and are ignored by Git. Production uploads require Supabase; the filesystem fallback is disabled in production.

For Supabase-backed storage and database records:

1. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`. The service-role key is server-only and must never use a `NEXT_PUBLIC_` prefix.
2. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and a long random `ADMIN_SESSION_SECRET`. Production login returns an error until these are configured.
3. Run `supabase/schema.sql` in the Supabase SQL Editor for a fresh database. To upgrade an existing installation, run the applicable SQL files in `supabase/migrations/` instead; the latest migration adds supplier/cost fields, ensures the image-supplier foreign key, and installs the matching preview/create/update RPCs without recreating image records. Legacy images remain intact; their cost and supplier fields are unset until edited.
4. Restart the Next.js server after updating environment variables.

Category serials are allocated by PostgreSQL when the image record is created. Product codes use the category prefix and serial (for example `TXR1`) and no longer depend on a manually entered image number. The upload-form preview is advisory; the successful upload response contains the authoritative generated code. Deleting an image does not decrement its category counter.
