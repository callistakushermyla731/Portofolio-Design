# Portofolio-Design

# Callista Kushermyla — Creative World

Panduan mengedit sendiri melalui VS Code, menjalankan proyek, dan menyimpan perubahan ke GitHub tersedia di [DEVELOPMENT.md](./DEVELOPMENT.md).

## Supabase dan Vercel

1. Buat atau pilih proyek Supabase. Salin connection string PostgreSQL dari dashboard proyek ke `SUPABASE_DATABASE_URL` dalam `.env.local`.
2. Jalankan `npm run seed:supabase` untuk membuat tabel dan mengimpor konten awal. Baris yang sudah ada dipertahankan.
3. Jalankan `npm run dev`. Saat URL database tersedia, situs membaca konten dari tabel `portfolio.projects` dan `portfolio.site_profile`. Tanpa URL, situs tetap memakai Sanity jika dikonfigurasi, atau data lokal.
4. Di Vercel, impor repository ini sebagai proyek Next.js. Tambahkan `SUPABASE_DATABASE_URL` dan `NEXT_PUBLIC_SITE_URL` dengan alamat situs produksi pada environment proyek, lalu deploy.

Kolom `data` berisi konten JSON. Ubah judul dan media di JSON, serta gunakan kolom `slug`, `published`, dan `sort_order` untuk URL, visibilitas, dan urutan. Studio Sanity tetap tersedia untuk mode Sanity. Saat Supabase aktif, perubahan Studio tidak mengubah konten yang ditampilkan.

A responsive Next.js App Router portfolio with a retro scrapbook interface, searchable project archive, individual project pages and Sanity Studio integration.

## Run locally

Use Node.js 22.16 or newer (Node 24 was used for development).

```sh
npm install
npm run dev
```

Open http://localhost:3000. The included local content works immediately. The intro is shown once per browser session. Run `npm run lint`, `npm run typecheck` and `npm run build` to verify changes.

## Sanity setup

1. Create a Sanity project and a **public read** dataset. Invite the people who should edit content through Sanity project membership.
2. Copy `.env.example` to `.env.local`. Set the project ID and dataset. Add your development origin to the project’s CORS origins with credentials enabled, and add the deployed origin when deploying.
3. To import the included content, create a write token with appropriate dataset permissions and set `SANITY_WRITE_TOKEN` in `.env.local`. Run `npm run seed`. This uploads media and creates published documents only when their IDs do not already exist. Video uploads and storage are subject to your Sanity plan’s limits. If an upload fails, rerun after resolving the limit; completed documents are skipped.
4. Restart the server and open http://localhost:3000/studio. Sign in with an invited Sanity account. Remove the local write token after seeding if it is no longer needed.

The browser receives only the public project ID and dataset. Never prefix a write token with `NEXT_PUBLIC_`. When Sanity is configured, the site reads published content from that dataset. Seed it before expecting projects to appear. Only projects marked visible are returned to public pages.

## Deploy to Vercel

Import this directory as a Next.js project. Set `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` and `NEXT_PUBLIC_SITE_URL` to the deployed origin in Vercel’s environment settings. Add the deployed origin to Sanity CORS origins with credentials enabled. Deploy, then check the portfolio and Studio login. The write token is needed only for the local seed command and should stay out of the client and source control.

## Content and structure

- `src/app` contains routes, metadata, sitemap and the Studio entry point.
- `src/components` contains the interface and interactive sections.
- `src/sanity` contains content schemas.
- `src/lib/content.ts` selects Sanity or local content.
- `ASSET_INVENTORY.md` maps supplied files to projects.
- `ASSET_GUIDE.md` explains adding artwork.

Design descriptions in `src/data/projects.json` can be edited alongside project content. Review inferred descriptions and dates in Studio when using a connected content source.

## Certificates

Add genuine certificate images to `public/certificates/`, then add entries to `src/data/certificates.json`. Each entry needs a unique `id`, a `title` and an `image` path starting with `/certificates/`. Optional fields are `issuer` and `date`. The gallery stays empty until entries are added. Select a preview to open the full image.
