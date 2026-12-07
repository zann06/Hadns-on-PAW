# Pertemuan 13 — AI pada Aplikasi Web

Hands-on Tingkat 1–3 (fitur ringkas pengumuman) dan Tugas 4 (fitur saran kategori
buku pada website UTS Rak Buku).

| Folder | Isi |
|---|---|
| `backend/` | FastAPI `POST /ringkas`, TODO 1 dan TODO 2 |
| `web/` | Next.js halaman `/ringkas`, TODO 3 |
| `docs/` | `bukti-uji.md`, `laporan.html`, `screenshots/` |
| `JAWABAN.md` | jawaban 14 kotak form penilaian |

Tugas 4 dikerjakan di `pertemuan12/uts-backend` dan `pertemuan12/uts-frontend`.

## Menjalankan hands-on

```powershell
cd pertemuan13/backend
Copy-Item .env.example .env      # lalu isi LLM_API_KEY bila memakai model sungguhan
pip install -r requirements.txt
python -m uvicorn main:app --port 8012
```

```powershell
cd pertemuan13/web
Copy-Item .env.local.example .env.local
npm install
npm run build
npm run start                     # http://localhost:3001/ringkas
```

Tanpa kunci API, isi `LLM_MODE=tiruan` pada `.env` agar endpoint membalas contoh
tetap. Untuk menguji tombol Batal, isi `LLM_TIRUAN_DELAY_MS=6000`.

## Pengujian

```powershell
python -m pytest pertemuan13/backend/test_api.py -q     # 5 passed
cd pertemuan12/uts-backend
python -m pytest test_api.py -q                          # 11 passed
```

## Catatan keamanan

`LLM_API_KEY` hanya dibaca dari `.env` di server dan tidak pernah dikirim ke
browser. Berkas `.env` diabaikan git; yang di-commit hanya `.env.example`.
