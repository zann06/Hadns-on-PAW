# backend — Alembic + API CRUD `/matkul` dari PostgreSQL

Bagian 3 Pertemuan 12. Berbeda dari P11 yang menyimpan data di list Python,
API ini membaca dan menulis tabel `matkul` di PostgreSQL lewat SQLAlchemy.
Bentuk tabel dikelola migrasi Alembic, bukan `Base.metadata.create_all()`.

## Struktur

```
backend/
├── database.py          # engine, SessionLocal, Base, get_db (baca .env)
├── models.py            # class Matkul -> tabel matkul
├── main.py              # 5 endpoint CRUD
├── test_api.py          # 13 tes pytest
├── requirements.txt
├── alembic.ini
└── alembic/
    ├── env.py           # URL diambil dari .env, metadata dari models
    └── versions/
        ├── 2123484d955b_buat_tabel_matkul.py
        └── 33b8634c638f_tambah_kolom_deskripsi.py
```

## Menjalankan

```bash
cd pertemuan12/backend
cp .env.example .env        # DB_NAME=krs_app_124140210
pip install -r requirements.txt

createdb krs_app_124140210
python -m alembic upgrade head
python -m uvicorn main:app --reload --port 8010
```

Swagger: <http://127.0.0.1:8010/docs>

## Migrasi

```bash
python -m alembic current    # 33b8634c638f (head)
python -m alembic history    # dua revisi berurutan
python -m alembic downgrade -1   # batalkan migrasi terakhir
```

`alembic.ini` sengaja tidak berisi URL database. `alembic/env.py` mengambil
`DATABASE_URL` dari `database.py` yang membaca `.env`, sehingga password tidak
pernah masuk ke berkas yang di-commit.

## Endpoint

| Method | Path | Sukses | Error | Keterangan |
|---|---|---|---|---|
| GET | `/` | 200 | — | Cek server |
| GET | `/matkul` | 200 | 422 | Filter `sks`, `limit` (bawaan 10) |
| GET | `/matkul/{kode}` | 200 | 404 | Detail matkul |
| POST | `/matkul` | 201 | 409, 422 | Tambah matkul |
| PUT | `/matkul/{kode}` | 200 | 400, 404, 422 | Ubah matkul |
| DELETE | `/matkul/{kode}` | 204 | 404 | Hapus matkul |

Batas bawaan `limit` adalah **10**, berasal dari `5 + A` dengan A = 5 (digit
terakhir NIM 124140210 adalah 0).

## Aturan Validasi

| Field | Aturan |
|---|---|
| `kode` | 5–8 karakter, pola `^[A-Z]{2,3}\d{3}$`, otomatis uppercase |
| `nama` | 3–100 karakter, spasi awal/akhir dibuang |
| `sks` | bilangan bulat 1–6 |
| `deskripsi` | opsional, maksimal 500 karakter |

## Bukti Data Bertahan

Setelah `POST /matkul` dengan `IF501`, server dimatikan, lalu dinyalakan ulang.
`GET /matkul` masih mengembalikan `IF501`. Ini berbeda dari P11 yang datanya
hilang saat proses berhenti. Detail keluaran ada di
[`../docs/bukti-uji.md`](../docs/bukti-uji.md).

## Pengujian

```bash
python -m pytest -q
# 13 passed
```
