# Starter — Server FastAPI Pertama

Folder ini berisi versi awal server FastAPI untuk **Bagian 1** tugas:

- Hanya ada endpoint `GET /`.
- Belum ada CORS.
- Belum ada CRUD `/matkul`.

Implementasi TODO 1 (`GET /matkul`), TODO 2 (`GET /matkul/{kode}`), model
Pydantic, dan CRUD lengkap ada di [`../backend/main.py`](../backend/main.py).
Folder ini sengaja dipertahankan sebagai titik awal sesuai instruksi
"jalankan server FastAPI pertama dari folder starter".

## Menjalankan

```bash
cd pertemuan11/starter
uvicorn main:app --reload
```

Buka:

- <http://localhost:8000> — respons JSON endpoint beranda.
- <http://localhost:8000/docs> — Swagger UI, klik **Try it out → Execute**.

## Kenapa tanpa CORS?

Versi ini dipakai untuk membuktikan masalah CORS: ketika halaman KRS di
`http://localhost:3000` memanggil API di `http://localhost:8000`, browser akan
memblokir respons karena server tidak mengirim header
`Access-Control-Allow-Origin`. Setelah pindah ke `backend/main.py` yang sudah
memasang `CORSMiddleware`, permintaan dari halaman KRS berhasil.

Catatan console browser ada di [`../docs/console-cors.md`](../docs/console-cors.md).
