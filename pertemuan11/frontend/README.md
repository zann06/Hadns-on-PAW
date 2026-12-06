# frontend — Halaman KRS Next.js (lanjutan P7)

Halaman KRS yang dibangun pada hands-on **P7 (React JS)** lalu disambungkan ke
API FastAPI pada **P11**. Semua TODO P7 dikerjakan di sini, dan sumber datanya
sudah memakai API, bukan lagi `public/matkul.json`.

## Struktur

```
frontend/
├── app/
│   ├── layout.js          # root layout + KrsProvider + menu total SKS
│   ├── page.js            # beranda: kartu matkul, ambil SKS, batas SKS
│   ├── krs/page.js        # tabel + formulir terkendali + pesan 422
│   └── matkul/[kode]/page.js   # halaman detail sesuai kode di URL
├── components/
│   ├── KartuMatkul.js     # <article> bergaya kartu.module.css
│   ├── kartu.module.css   # CSS Modules untuk kartu
│   └── Navigasi.js        # menu atas + total SKS
├── context/KrsProvider.js # createContext + useReducer untuk total SKS
└── lib/api.js             # alamat API dan pembungkus fetch
```

## Menjalankan

```bash
# terminal 1 — backend
cd pertemuan11/backend
python -m uvicorn main:app --reload

# terminal 2 — frontend
cd pertemuan11/frontend
npm install
npm run dev
```

Buka <http://localhost:3000>.

Alamat API diambil dari `NEXT_PUBLIC_API_URL` dengan bawaan
`http://localhost:8000`. Salin `.env.local.example` menjadi `.env.local` bila
ingin menggantinya.

Penting: buka lewat `localhost`, bukan `127.0.0.1`. CORS di backend hanya
mengizinkan `http://localhost:3000` sesuai lembar P11 Soal 3.1.

## Nilai A dan B

NIM 124140210: digit terakhir 0 sehingga **A = 5**, digit kedua dari belakang 1
sehingga **B = 1**.

| Dipakai untuk | Nilai |
|---|---|
| Jumlah kartu di beranda, 3 + (A mod 3) | 5 kartu |
| Batas SKS, 20 + B | 21 SKS |
| Warna utama, hsl(36A, 60%, 40%) | `hsl(180, 60%, 40%)` |

## Alur Data

| Aksi | Request |
|---|---|
| Buka beranda atau KRS | `GET /matkul?limit=100` |
| Buka detail | `GET /matkul/{kode}` |
| Simpan formulir | `POST /matkul` |
| Ambil atau lepas SKS | disimpan di Context (belum dikirim ke server) |

Pesan validasi 422 dari FastAPI ditampilkan di bawah kolom yang bermasalah.
Kode yang sudah terdaftar dibalas 409 dan pesannya juga ditampilkan.

## Build

```bash
npm run build
```
