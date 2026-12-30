# Panduan pengembangan

## Menjalankan di komputer

1. Instal Node.js 22.16 atau lebih baru dan buka folder proyek di Visual Studio Code.
2. Jalankan `npm install` di terminal.
3. Jalankan `npm run dev` dan buka http://localhost:3000.
4. Gunakan `npm run lint`, `npm run typecheck`, dan `npm run build` untuk memeriksa perubahan. Jalankan `npm run start` setelah build untuk mencoba versi produksi.

## Mengubah tampilan

| Bagian | Lokasi |
| --- | --- |
| Susunan halaman utama | `src/app/page.tsx` |
| Hero dan animasi | `src/components/Hero.tsx` |
| Navigasi, galeri, dan bagian lain | `src/components/` |
| Warna, font, layout, responsivitas | `src/app/globals.css` |
| Halaman detail karya | `src/app/projects/[slug]/page.tsx` |
| Profil, kontak, dan pengalaman awal | `src/config/profile.ts` |
| Data karya awal | `src/data/projects.json` |

Warna utama dan font tersedia sebagai variabel CSS di bagian atas `globals.css`.

## Menambah atau menghapus karya

Dalam mode lokal, letakkan gambar di `public/assets/`, lalu tambahkan entri di `src/data/projects.json`. Gunakan `id` dan `slug` unik, kategori dari `src/lib/types.ts`, serta alamat media seperti `/assets/karya-baru.webp`. Atur `featured`, `published`, dan `order` sesuai kebutuhan. Untuk menyembunyikan karya, ubah `published` menjadi `false`. Untuk menghapus entri dari daftar lokal, hapus objek terkait setelah memastikan perubahan yang diinginkan.

Jika Sanity sudah dikonfigurasi, kelola karya melalui `/studio`. Data publik berasal dari Sanity. Panduan koneksi dan impor tersedia di README, sementara panduan aset tersedia di `ASSET_GUIDE.md`.

## Menyimpan perubahan ke GitHub

Lihat perubahan dengan `git status` dan `git diff`. Setelah memeriksa berkas yang ingin disimpan, jalankan `git add nama-berkas` untuk setiap berkas terkait, lalu `git commit -m "Deskripsi perubahan"`.

Setelah repository GitHub tersedia dan remote `origin` terhubung, gunakan `git push -u origin main` untuk pengiriman pertama dari branch `main`. Untuk pengiriman berikutnya gunakan `git push`. Jika Git menolak karena riwayat berbeda, hentikan dan periksa riwayat kedua repository sebelum menggabungkannya.
