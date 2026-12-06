# Pertemuan 11 — Kerangka Kerja FastAPI

Folder ini berisi seluruh pengerjaan Tugas Praktikum Minggu 11: server FastAPI
pertama, routing, request/response model, CRUD `/matkul`, CORS, halaman KRS
Next.js, pengujian, dan bukti-bukti.

## Struktur

```
pertemuan11/
├── starter/            # server pertama, hanya GET / dan belum ada CORS
├── backend/            # API final: CRUD /matkul, CORS, tes pytest
├── frontend/           # halaman KRS Next.js + form + tabel (lanjutan P7)
├── docs/               # bukti uji, catatan console
├── JAWABAN.md          # jawaban lengkap 16 soal + tautan commit
└── README.md
```

## Asal Frontend

Lembar P11 Soal 3.1 meminta halaman Next.js **P7** yang diubah agar mengambil
data dari `http://localhost:8000/matkul` dan formulirnya mengirim POST. Karena
itu `frontend/` adalah proyek P7 yang dilanjutkan, bukan proyek baru:

- semua TODO P7 dikerjakan di
  `02 Hands-on/P7 - React JS - Hands-on/starter/` (JavaScript, App Router);
- hasilnya disalin ke `pertemuan11/frontend`;
- sumber data diganti dari `public/matkul.json` ke API FastAPI.

Karena data kini dari API, kode matkul yang tampil mengikuti backend (`IF101`
dan seterusnya), bukan `IF25-22014` seperti di `matkul.json` P7.

Halaman yang ada: beranda (5 kartu + total SKS), `/krs` (tabel + formulir +
pesan 422), dan `/matkul/[kode]` (detail).

## Menjalankan Cepat

### 1. Backend

```bash
cd pertemuan11/backend
pip install -r requirements.txt
uvicorn main:app --reload
```

- API: <http://localhost:8000>
- Swagger: <http://localhost:8000/docs>

### 2. Frontend

```bash
cd pertemuan11/frontend
npm install
npm run dev
```

Buka <http://localhost:3000/krs>.

Penting: buka lewat `localhost`, bukan `127.0.0.1`. CORS di backend hanya
mengizinkan `http://localhost:3000` sesuai lembar P11 Soal 3.1.

### 3. Tes

```bash
cd pertemuan11/backend
python -m pytest -v
```

## Nilai A

NIM **124140210** berakhiran **0**, sehingga **A = 5**. Batas bawaan
`GET /matkul` adalah **5 + A = 10**.

## Dokumentasi Penting

- [`JAWABAN.md`](JAWABAN.md) — jawaban semua soal dan tautan commit.
- [`docs/bukti-uji.md`](docs/bukti-uji.md) — respons HTTP setiap endpoint.
- [`docs/bukti-ui.md`](docs/bukti-ui.md) — hasil uji form dan error 422.
- [`docs/console-cors.md`](docs/console-cors.md) — pesan console sebelum/sesudah CORS.
- [`frontend/docs/screenshots/`](frontend/docs/screenshots/) — tangkapan layar halaman KRS.
