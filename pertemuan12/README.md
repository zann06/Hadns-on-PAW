# Pertemuan 12 — PostgreSQL, SQLAlchemy, Alembic, dan Studi Kasus UTS

Folder ini berisi pengerjaan Tugas Praktikum Minggu 12: basis data PostgreSQL
lewat SQL manual, pemetaan tabel ke class SQLAlchemy, migrasi skema dengan
Alembic, API FastAPI yang membaca/menulis PostgreSQL, dan studi kasus UTS
(**Rak Buku Pribadi**) yang website-nya dipindahkan dari `localStorage` ke API.

## Struktur

```
pertemuan12/
├── sql/                  # Bagian 1: schema.sql, seed.sql, query.sql
├── starter/              # Bagian 2: latihan SQLAlchemy (coba.py, tanpa_commit.py)
├── backend/              # Bagian 3: Alembic + API CRUD /matkul dari PostgreSQL
├── uts-backend/          # Bagian 4: API Rak Buku (kategori, buku, statistik)
├── uts-frontend/         # Bagian 4: website UTS (Vite + React) memakai API
├── docs/                 # bukti uji dan tangkapan layar
├── JAWABAN.md            # jawaban tiap soal + tautan commit
└── README.md
```

## Prasyarat

- PostgreSQL 14 atau lebih baru
- Python 3.10+
- Node.js 18+ (untuk `uts-frontend`)

## Menjalankan Cepat

### Bagian 1 — SQL manual

```bash
createdb krs_124140210
psql -d krs_124140210 -f sql/schema.sql
psql -d krs_124140210 -f sql/seed.sql
psql -d krs_124140210 -f sql/query.sql
```

### Bagian 2 — SQLAlchemy

```bash
cd starter
cp .env.example .env      # sesuaikan DB_PORT, DB_PASSWORD, DB_NAME
pip install -r requirements.txt
python coba.py
python tanpa_commit.py
```

### Bagian 3 — Alembic + API KRS

```bash
cd backend
cp .env.example .env      # DB_NAME=krs_app_124140210
pip install -r requirements.txt
python -m alembic upgrade head
python -m uvicorn main:app --reload --port 8010
python -m pytest -v
```

- API: <http://127.0.0.1:8010>
- Swagger: <http://127.0.0.1:8010/docs>

### Bagian 4 — API Rak Buku

```bash
cd uts-backend
cp .env.example .env      # DB_NAME=uts_paw_124140210
pip install -r requirements.txt
python -m alembic upgrade head
python seed.py            # 7 kategori + 10 buku
python -m uvicorn main:app --reload --port 8011
python -m pytest -v
```

- API: <http://127.0.0.1:8011>
- Swagger: <http://127.0.0.1:8011/docs>

### Bagian 4 — Website UTS

```bash
cd uts-frontend
npm install
npm run dev
```

Buka <http://localhost:5173>. Pastikan `uts-backend` berjalan di port 8011
(atau ubah `VITE_API_URL` lewat `.env.local`).

## Soal Password Basis Data

Password **tidak ditulis di kode maupun di README**. Semua folder yang butuh
koneksi (`starter/`, `backend/`, `uts-backend/`) membaca kredensial dari `.env`:

```
DB_USER=postgres
DB_PASSWORD=
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=krs_124140210
```

`.env` sudah masuk `.gitignore`, jadi tidak ikut ter-commit. Yang di-commit
hanya `.env.example` sebagai contoh. URL database di Alembic juga diambil dari
`.env` saat runtime (`alembic/env.py`), bukan ditulis di `alembic.ini`.

## Nilai A dan B

Digit terakhir NIM **124140210** adalah **0**, sehingga **A = 5**. Batas bawaan
`GET /matkul` adalah **5 + A = 10** data.

Digit kedua dari belakang adalah **1**, sehingga **B = 1**. Keduanya dipakai di
Tingkat 1 dan 2:

| Soal | Aturan di lembar | Nilai untuk NIM ini |
|---|---|---|
| 1.1 | 3 + (A mod 3) mata kuliah | 3 + (5 mod 3) = **5** |
| 2.2 | total SKS di atas 6 + B | `HAVING SUM(mk.sks) > 7` |

## Hasil Pengujian

| Bagian | Perintah | Hasil |
|---|---|---|
| 3 | `python -m pytest -q` di `backend/` | 13 passed |
| 4 | `python -m pytest -q` di `uts-backend/` | 9 passed |
| 4 | `npm run build` di `uts-frontend/` | 43 modul, sukses |

## Dokumentasi Penting

- [`JAWABAN.md`](JAWABAN.md) — jawaban tiap soal lembar P12 beserta tautan commit.
- [`docs/bukti-uji.md`](docs/bukti-uji.md) — keluaran terminal setiap pengujian.
- [`docs/screenshots/`](docs/screenshots/) — Swagger, halaman koleksi, form, dan statistik.

## Catatan Lingkungan Uji

Di laptop saya, PostgreSQL bawaan berjalan di port **5432**, tetapi passwordnya
tidak saya ketahui. Supaya tugas bisa dijalankan dan dibuktikan tanpa mengubah
instalasi kuliah, saya membuat cluster PostgreSQL terpisah di port **5433**
dengan autentikasi `trust`. Semua keluaran di `docs/bukti-uji.md` berasal dari
cluster itu. Kalau ingin memakai server 5432, cukup ubah `DB_PORT` dan
`DB_PASSWORD` di `.env` — kode tidak perlu diubah.
