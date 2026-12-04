# Frontend — Halaman KRS Next.js

Halaman KRS (Pertemuan 7) yang sudah disambungkan ke API FastAPI Pertemuan 11.
Dibuat dengan Next.js App Router + TypeScript, tanpa library UI tambahan.

## Menjalankan

```bash
cd pertemuan11/frontend
npm install
npm run dev
```

Buka <http://localhost:3000/krs>. Pastikan backend FastAPI berjalan di
<http://localhost:8000>.

Jika alamat API berbeda, salin `.env.local.example` menjadi `.env.local` lalu
ubah `NEXT_PUBLIC_API_URL`.

## Fitur

- Memuat daftar matkul dari `GET /matkul?limit=100`.
- Menambah matkul lewat `POST /matkul` (status 201).
- Mengubah matkul lewat `PUT /matkul/{kode}`.
- Menghapus matkul lewat `DELETE /matkul/{kode}` (status 204).
- Menampilkan pesan validasi dari respons **422** tepat di bawah kolom yang
  bermasalah. Field dipetakan dari `detail[].loc`, pesan diambil dari
  `detail[].msg`.
- Menampilkan pesan 409 (kode duplikat) di kolom kode.
- Menampilkan pesan koneksi bila backend belum berjalan.

## Kenapa `noValidate`?

Form sengaja memakai `noValidate` agar validasi HTML bawaan browser tidak
memblokir pengiriman. Dengan begitu, data yang salah tetap dikirim ke FastAPI
dan respons 422 dari Pydantic bisa ditampilkan di dekat kolom. Ini yang diminta
pada tugas Bagian 4 nomor 4.

## Struktur

```
frontend/
├── app/
│   ├── layout.tsx       # layout root
│   ├── page.tsx         # beranda
│   └── krs/page.tsx     # halaman KRS + formulir + tabel
├── lib/api.ts           # alamat API, tipe data, fetch daftar matkul
├── next.config.ts
├── package.json
└── tsconfig.json
```

Tidak ada file CSS tambahan. Tampilan memakai style bawaan browser supaya
fokus tugas tetap pada FastAPI dan alur request/response, bukan desain.
