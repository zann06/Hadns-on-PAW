# Pertemuan 11 — Kerangka Kerja FastAPI

Folder ini berisi seluruh pengerjaan Tugas Praktikum Minggu 11: server FastAPI
pertama, routing, request/response model, CRUD `/matkul`, CORS, halaman KRS
Next.js, pengujian, dan bukti-bukti.

## Struktur

```
pertemuan11/
├── starter/            # server pertama, hanya GET / dan belum ada CORS
├── backend/            # API final: CRUD /matkul, CORS, tes pytest
├── frontend/           # halaman KRS Next.js + form + tabel
├── docs/               # bukti uji, catatan console, screenshot
├── JAWABAN.md          # jawaban lengkap 16 soal + tautan commit
└── README.md
```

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
- [`docs/screenshots/`](docs/screenshots/) — tangkapan layar halaman KRS.
