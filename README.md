# PAW Hands-on — Pertemuan 11, 12, & 13

Repository latihan pribadi untuk hands-on **Pengembangan Aplikasi Web (PAW)**.

- **Pertemuan 7** — React JS: komponen, props, CSS Modules, state, routing,
  formulir terkendali, dan Context. Semua TODO dikerjakan di
  `02 Hands-on/P7 - React JS - Hands-on/starter/`, lalu dipakai ulang sebagai
  frontend Pertemuan 11.
- **Pertemuan 11** — FastAPI: server pertama, routing, request/response model,
  REST, CORS, dan halaman KRS Next.js.
- **Pertemuan 12** — PostgreSQL: SQL manual, SQLAlchemy, migrasi Alembic, API
  CRUD dari basis data, dan studi kasus UTS **Rak Buku Pribadi** yang website-nya
  dipindahkan dari `localStorage` ke PostgreSQL.
- **Pertemuan 13** — AI pada aplikasi web: endpoint ringkas pengumuman yang
  memanggil model bahasa lewat API dengan kunci di `.env`, keluaran divalidasi
  Pydantic, lalu halaman Next.js dengan keadaan memuat, tombol Batal, label AI,
  dan hasil yang bisa diedit. Ditutup dengan Tugas 4: fitur **saran kategori
  buku** pada website UTS Rak Buku.

| | |
|---|---|
| **Nama** | Farid Rizky Fauzan |
| **NIM** | 124140210 |
| **Kelas** | RA |
| **Mata Kuliah** | Pengembangan Aplikasi Web |

## Isi Repository

```
02 Hands-on/                 # lembar hands-on + hasil kerja tiap pertemuan
└── P7 - React JS - Hands-on/
    └── starter/             # TODO P7 selesai + tersambung ke API P11

pertemuan11/                 # FastAPI (tanpa basis data, data di list Python)
├── starter/                 # server pertama
├── backend/                 # API CRUD /matkul + CORS + pytest
├── frontend/                # halaman KRS Next.js (lanjutan proyek P7)
├── docs/                    # bukti uji, catatan console, screenshot
└── JAWABAN.md

pertemuan12/                 # PostgreSQL + SQLAlchemy + Alembic
├── sql/                     # Bagian 1: schema, seed, seluruh query
├── starter/                 # Bagian 2: latihan SQLAlchemy
├── backend/                 # Bagian 3: Alembic + API CRUD dari PostgreSQL
├── uts-backend/             # Bagian 4: API Rak Buku + POST /saran-kategori (AI)
├── uts-frontend/            # Bagian 4: website UTS memakai API
├── docs/                    # bukti uji + screenshot
└── JAWABAN.md

pertemuan13/                 # AI: model bahasa lewat API + Tugas 4
├── backend/                 # POST /ringkas, tanya_llm, validasi Pydantic
├── web/                     # halaman Next.js /ringkas
├── docs/                    # bukti uji, laporan.html, screenshot
├── JAWABAN.md
└── 124140210_TUGAS4_PEMWEB.pdf
```

## Cara Menjalankan

### Pertemuan 7

```bash
cd "02 Hands-on/P7 - React JS - Hands-on/starter"
npm install && npm run dev
# Butuh backend P11 di http://localhost:8000
```

### Pertemuan 11

```bash
cd pertemuan11/backend
pip install -r requirements.txt
uvicorn main:app --reload
# Swagger: http://localhost:8000/docs

cd pertemuan11/frontend
npm install && npm run dev
# Buka http://localhost:3000/krs
```

### Pertemuan 12

```bash
# Bagian 1 — SQL manual
createdb krs_124140210
psql -d krs_124140210 -f pertemuan12/sql/schema.sql
psql -d krs_124140210 -f pertemuan12/sql/seed.sql
psql -d krs_124140210 -f pertemuan12/sql/query.sql

# Bagian 3 — API KRS dari PostgreSQL
cd pertemuan12/backend
cp .env.example .env          # sesuaikan kredensial
pip install -r requirements.txt
python -m alembic upgrade head
python -m uvicorn main:app --reload --port 8010

# Bagian 4 — API + website UTS
cd pertemuan12/uts-backend
cp .env.example .env
pip install -r requirements.txt
python -m alembic upgrade head && python seed.py
python -m uvicorn main:app --reload --port 8011

cd pertemuan12/uts-frontend
npm install && npm run dev    # http://localhost:5173
```

### Pertemuan 13

```bash
# Backend — endpoint ringkas pengumuman
cd pertemuan13/backend
cp .env.example .env          # isi LLM_API_KEY bila memakai model sungguhan
pip install -r requirements.txt
python -m uvicorn main:app --port 8012
# Swagger: http://127.0.0.1:8012/docs

# Frontend — halaman Ringkas
cd pertemuan13/web
cp .env.local.example .env.local
npm install
npm run build && npm run start
# Buka http://localhost:3001/ringkas
```

Tanpa kunci API, isi `LLM_MODE=tiruan` pada `.env` agar endpoint membalas contoh
tetap. Untuk menguji tombol Batal, isi `LLM_TIRUAN_DELAY_MS=6000` sehingga ada
jeda buatan sebelum jawaban dikembalikan.

Tugas 4 memakai ulang `pertemuan12/uts-backend` dan `pertemuan12/uts-frontend`.
Endpoint `POST /saran-kategori` ikut terbaca `LLM_MODE` yang sama, jadi isi
konfigurasi LLM di `pertemuan12/uts-backend/.env` juga.

## Soal Password Basis Data

Password **tidak pernah ditulis di kode maupun di README**. Semua bagian yang
butuh koneksi database membaca kredensial dari `.env`:

```
DB_USER=postgres
DB_PASSWORD=
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=krs_124140210
```

`.env` sudah masuk `.gitignore`. Yang di-commit hanya `.env.example` sebagai
contoh. URL database untuk Alembic juga diambil dari `.env` saat runtime,
bukan ditulis di `alembic.ini`.

## Soal Kunci API

Kunci API layanan AI juga **tidak pernah ditulis di kode, README, maupun
tangkapan layar**. Server membacanya dari `.env` lewat `llm.py`, dan browser
hanya berbicara dengan server FastAPI sendiri:

```
LLM_MODE=tiruan
LLM_BASE_URL=http://127.0.0.1:20128/v1
LLM_MODEL=oc/deepseek-v4.1-flash-free
LLM_API_KEY=
LLM_TIRUAN_DELAY_MS=0
```

`.env` dan `.env.local` diabaikan git. Yang di-commit hanya `.env.example` dan
`.env.local.example`.

## Catatan NIM

Digit terakhir NIM **124140210** adalah **0**, sehingga nilai **A = 5**.
Batas bawaan endpoint `GET /matkul` adalah **5 + A = 10** data, berlaku di P11
dan P12.

Di P13, nilai A yang sama dipakai untuk batas `TeksIn`: 4000 + 100×A =
**4500 karakter**.

## Hasil Pengujian

| Folder | Perintah | Hasil |
|---|---|---|
| `02 Hands-on/P7 .../starter` | `npm run build` | 6 rute, sukses |
| `pertemuan11/backend` | `pytest -v` | 23 passed |
| `pertemuan11/frontend` | `npm run build` | 6 rute, sukses |
| `pertemuan12/backend` | `pytest -q` | 13 passed |
| `pertemuan12/uts-backend` | `pytest -q` | 11 passed |
| `pertemuan12/uts-frontend` | `npm run build` | 43 modul, sukses |
| `pertemuan13/backend` | `pytest -q` | 5 passed |
| `pertemuan13/web` | `npm run build` | rute `/` dan `/ringkas`, sukses |

Catatan: `npm test` di `pertemuan12/uts-frontend` masih 5 lulus 1 gagal pada uji
"Statistik menampilkan judul". Kegagalan itu sudah ada sebelum P13 karena
komponen Statistik menampilkan "Memuat statistik..." lebih dulu, dan tidak
diubah pada pertemuan ini.

## Tautan Penting

- Hasil P7: [`02 Hands-on/P7 - React JS - Hands-on/starter/`](<02 Hands-on/P7 - React JS - Hands-on/starter/>)
- Jawaban P11: [`pertemuan11/JAWABAN.md`](pertemuan11/JAWABAN.md)
- Bukti uji P11: [`pertemuan11/docs/bukti-ui.md`](pertemuan11/docs/bukti-ui.md)
- Jawaban P12: [`pertemuan12/JAWABAN.md`](pertemuan12/JAWABAN.md)
- Bukti uji P12: [`pertemuan12/docs/bukti-uji.md`](pertemuan12/docs/bukti-uji.md)
- Tangkapan layar P12: [`pertemuan12/docs/screenshots/`](pertemuan12/docs/screenshots/)
- Catatan CORS P11: [`pertemuan11/docs/console-cors.md`](pertemuan11/docs/console-cors.md)
- Jawaban P13: [`pertemuan13/JAWABAN.md`](pertemuan13/JAWABAN.md)
- Bukti uji P13: [`pertemuan13/docs/bukti-uji.md`](pertemuan13/docs/bukti-uji.md)
- Tangkapan layar P13: [`pertemuan13/docs/screenshots/`](pertemuan13/docs/screenshots/)
- Laporan Tugas 4: [`pertemuan13/124140210_TUGAS4_PEMWEB.pdf`](pertemuan13/124140210_TUGAS4_PEMWEB.pdf)
