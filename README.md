# Room Planner 3D

Perencana tata letak kamar berskala nyata di browser. Masukkan ukuran kamar dalam sentimeter, pasang pintu dan jendela, lalu taruh kasur, lemari, dan meja untuk melihat apakah semuanya muat sebelum membeli atau memindahkan barang. Kalau kasur menghalangi ayunan pintu atau menabrak lemari, item itu berubah merah dan muncul peringatan, tapi tetap bisa digeser dan disimpan.

**Demo:** belum tersedia, link akan ditambahkan setelah deploy.
**API:** belum tersedia, link akan ditambahkan setelah deploy.

| Desktop | HP (375 px) |
| :---: | :---: |
| ![Editor di desktop: kamar 300 x 300 cm berisi kasur queen, lemari, rak buku, meja, kursi, dan bean bag](docs/screenshots/editor-desktop.jpg) | ![Editor di HP: kamar tampil di atas panel pengaturan](docs/screenshots/editor-mobile.jpg) |

## Yang bisa dilakukan

- Mengatur lebar, panjang, dan tinggi kamar (150 sampai 1500 cm, tinggi 200 sampai 500 cm), lalu melihatnya dari kamera 3D miring atau tampak atas.
- Menambah pintu (dengan busur ayunan 90 derajat untuk pintu yang membuka ke dalam) dan jendela di dinding mana pun.
- Memilih 11 preset furnitur kamar dan kos, menggeser di lantai dengan grid snap 5 cm dan wall snap, memutar 90 derajat (`R`), dan menghapus (`Delete`).
- Mendapat peringatan tabrakan antar furnitur, dengan dinding, dan dengan area buka pintu.
- Bekerja tanpa akun: draft tersimpan otomatis di `localStorage`, dan pindah ke akun saat login.
- Menyimpan beberapa desain ke akun dengan autosave, lalu membuka atau menghapusnya.
- Membagikan desain lewat link `/share/:slug` yang hanya bisa dilihat, tanpa login.
- Mengunduh gambar PNG dari kanvas 3D, baik di editor maupun di halaman share.

## Stack

| Bagian | Pilihan |
| :--- | :--- |
| Client (`client/`) | React 19, Vite 8, TypeScript, Tailwind CSS 4, three.js, `@react-three/fiber` 9, `@react-three/drei` 10 |
| Server (`server/`) | Express 5, TypeScript, Prisma 7, Zod, JWT (`jsonwebtoken`) dan `bcrypt` |
| Database | PostgreSQL di Neon (Supabase juga bisa) |
| Hosting | Client di Vercel atau Netlify, server di Render free tier |

Kontrak data, endpoint, dan aturan interaksi 3D ada di `PRD.md` bagian 5 dan 6. Detail endpoint API ada di [server/README.md](server/README.md).

## Menjalankan secara lokal

Butuh Node.js 20.19 atau lebih baru dan satu database PostgreSQL.

```bash
# 1. Server API
cd server
npm install
cp .env.example .env        # isi DATABASE_URL dan JWT_SECRET
npm run prisma:migrate      # membuat tabel
npm run prisma:seed         # mengisi 11 preset katalog
npm run dev                 # http://localhost:4000

# 2. Client, di terminal lain
cd client
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:4000
npm run dev                 # http://localhost:5173
```

Client tetap bisa dipakai tanpa server. Editor jalan dalam mode tamu dengan katalog bawaan, lalu fitur akun dan share aktif begitu server terjangkau.

## Deploy

Urutan yang disarankan: server dulu, karena client butuh URL API saat build.

### Server ke Render

1. Di Render, pilih **New > Blueprint** dan arahkan ke repo ini. `render.yaml` di root membuat satu web service gratis bernama `room-planner-3d-api` di region Singapore, dengan `rootDir: server`.
2. Isi variabel yang ditandai manual:
   - `DATABASE_URL`: URL Neon versi pooled.
   - `DIRECT_URL`: URL Neon tanpa `-pooler` di host, dipakai `prisma migrate deploy`.
   - `CORS_ORIGIN`: origin client setelah di-deploy, misalnya `https://nama-proyek.vercel.app`. Pisahkan dengan koma bila lebih dari satu.
   - `JWT_SECRET` dibuat otomatis oleh Render.
3. Setiap build menjalankan `npm ci --include=dev`, `npm run build`, migrasi, dan seed katalog. Seed memakai upsert, jadi aman diulang.
4. Cek `https://<service>.onrender.com/health`. Jawabannya harus `{"status":"ok",...}`.

### Client ke Vercel atau Netlify

- **Vercel:** impor repo, set **Root Directory** ke `client`, tambahkan env `VITE_API_URL=https://<service>.onrender.com`. `client/vercel.json` sudah berisi rewrite `/share/:slug` dan cache panjang untuk `/assets`.
- **Netlify:** set **Base directory** ke `client`. `client/netlify.toml` mengatur build, dan `client/public/_redirects` menangani `/share/*`. Tambahkan env `VITE_API_URL` yang sama.

Setelah client punya domain, pastikan domain itu sudah masuk `CORS_ORIGIN` di Render, lalu deploy ulang server.

## Catatan cold start Render free tier

Render menidurkan web service gratis yang tidak menerima request selama 15 menit. Request berikutnya membangunkannya lagi, dan itu butuh sekitar satu menit ([dokumentasi Render](https://render.com/docs/free#spinning-down-on-idle)). Akibatnya di demo:

- Request pertama setelah lama sepi (login, daftar desain, membuka link share) bisa menunggu sampai sekitar satu menit.
- Setelah 5 detik menunggu, aplikasi menampilkan pesan bahwa server sedang bangun, jadi pengunjung tidak mengira aplikasinya rusak.
- Editor tetap bisa dipakai selama menunggu: katalog bawaan dan draft lokal tidak bergantung pada server.

## Performa

Diukur pada build produksi (`vite build` lalu `vite preview`) di browser desktop dengan GPU Intel UHD Graphics 630, kamar 300 x 300 cm berisi 7 furnitur.

| Ukuran | Hasil |
| :--- | :--- |
| Bundle JS (gzip) | aplikasi 34 kB, react 68 kB, react-three 90 kB, three.js 187 kB. CSS 6 kB. |
| Viewport 1440 x 900, kamera diputar terus 2 detik | 121 fps, median 8,3 ms per frame, sekitar 200 draw call per frame |
| Viewport 375 x 812 (emulasi HP, DPR 2) | 121 fps, median 8,3 ms per frame |
| Scene diam | 0 draw call: kanvas hanya menggambar ulang saat ada perubahan (`frameloop="demand"`) |

Angka fps di atas dibatasi refresh rate layar 120 Hz dan belum diukur di HP sungguhan.

Keputusan yang memengaruhi performa:

- Library dipisah ke chunk sendiri (`react`, `react-three`, `three`), jadi perubahan kode aplikasi hanya membuat browser mengunduh ulang chunk sekitar 127 kB (34 kB gzip).
- Hanya satu lampu yang memberi bayangan, dengan peta bayangan 1024 px yang ukurannya mengikuti kamar.
- Pantulan untuk logam dan kayu dibuat sekali dari bidang cahaya lokal, tanpa mengunduh file HDR.

## Struktur repo

```
client/            Aplikasi React (editor, dialog akun, viewer share)
  src/components/  scene/ untuk kanvas 3D, ui/ untuk panel, account/ dan share/
  src/state/       Hook state: planner, akun, autosave, ukuran panel
  src/utils/       Matematika kamera, tabrakan, snap, dinding
server/            API Express + Prisma
  prisma/          Skema, migrasi, dan data katalog
render.yaml        Blueprint Render untuk server
docs/screenshots/  Gambar untuk README ini
```
