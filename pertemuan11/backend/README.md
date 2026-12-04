# Backend — API KRS FastAPI

API untuk halaman KRS Pertemuan 11. Data disimpan di `list` Python (in-memory),
jadi data akan kembali ke kondisi awal setiap server dimatikan. Pemindahan ke
PostgreSQL dilakukan pada Pertemuan 12.

## Menjalankan

```bash
cd pertemuan11/backend
python -m venv .venv
# Windows
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

- API: <http://localhost:8000>
- Swagger UI: <http://localhost:8000/docs>
- ReDoc: <http://localhost:8000/redoc>

## Konfigurasi CORS

Origin yang diizinkan: `http://localhost:3000` (halaman KRS Next.js).
Ubah daftar `allow_origins` di `main.py` bila port frontend berbeda.

## Aturan Validasi

| Field | Aturan |
|---|---|
| `kode` | 5–8 karakter, pola `^[A-Z]{2,3}\d{3}$` (contoh `IF101`), otomatis di-uppercase |
| `nama` | 3–100 karakter setelah spasi di awal/akhir dibuang |
| `sks` | bilangan bulat 1–6 |

## Endpoint

| Method | Path | Status sukses | Keterangan |
|---|---|---|---|
| GET | `/` | 200 | Beranda |
| GET | `/halo/{nama}` | 200 | Sapaan |
| GET | `/matkul` | 200 | Daftar matkul, query `sks` opsional, `limit` bawaan 10 |
| GET | `/matkul/{kode}` | 200 | Detail matkul, 404 bila tidak ada |
| POST | `/matkul` | 201 | Tambah matkul, 409 bila kode duplikat |
| PUT | `/matkul/{kode}` | 200 | Ubah matkul, 404 bila tidak ada |
| DELETE | `/matkul/{kode}` | 204 | Hapus matkul, 404 bila tidak ada |

Batas bawaan `limit` adalah **5 + A**. NIM `124140210` berakhiran `0`, sehingga
**A = 5** dan batas bawaannya **10**.

## Pengujian

```bash
python -m pytest -v
```

Tes mencakup beranda, CORS, limit bawaan, filter SKS, detail 404, POST 201/409,
validasi 422, PUT 200/404, DELETE 204/404, dan kelengkapan OpenAPI.
