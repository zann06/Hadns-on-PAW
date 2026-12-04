# uts-backend — API Rak Buku Pribadi

API FastAPI untuk studi kasus UTS PAW. Data disimpan di PostgreSQL, skema
dikelola Alembic, dan akses data lewat SQLAlchemy. Ini adalah kelanjutan
Bagian 4 Pertemuan 12: sumber data website UTS yang tadinya `localStorage`
dipindahkan ke basis data.

## Struktur

```
uts-backend/
├── database.py              # engine, SessionLocal, Base, get_db
├── models.py                # tabel kategori + buku (relasi one-to-many)
├── main.py                  # endpoint CRUD + /statistik
├── seed.py                  # 7 kategori + 10 buku (data asli UTS)
├── test_api.py              # 9 tes pytest
├── alembic.ini
└── alembic/
    ├── env.py               # URL diambil dari .env
    └── versions/
        └── 46cd02277451_buat_tabel_kategori_dan_buku.py
```

## Menjalankan

```bash
cd pertemuan12/uts-backend
cp .env.example .env        # isi DB_PORT/DB_PASSWORD sesuai server
pip install -r requirements.txt

createdb uts_paw_124140210
python -m alembic upgrade head
python seed.py

python -m uvicorn main:app --reload --port 8011
```

Swagger: <http://127.0.0.1:8011/docs>

## Endpoint

| Method | Path | Sukses | Error | Keterangan |
|---|---|---|---|---|
| GET | `/` | 200 | — | Cek server |
| GET | `/kategori` | 200 | — | Semua kategori, urut nama |
| GET | `/buku` | 200 | 422 | Filter `kategori_id`, `status` |
| GET | `/buku/{id}` | 200 | 404 | Detail buku |
| POST | `/buku` | 201 | 404, 422 | Tambah buku |
| PUT | `/buku/{id}` | 200 | 404, 422 | Ubah buku |
| DELETE | `/buku/{id}` | 204 | 404 | Hapus buku |
| GET | `/statistik` | 200 | — | Jumlah buku per kategori |

`POST`/`PUT` membalas **404** bila `kategori_id` tidak ada, agar pesannya jelas
dan bukan error 500 dari pelanggaran foreign key.

## Aturan Validasi

| Field | Aturan |
|---|---|
| `judul` | 1–150 karakter, spasi awal/akhir dibuang |
| `penulis` | 1–100 karakter, spasi awal/akhir dibuang |
| `tahun` | 1900–2100 |
| `status` | salah satu dari `dimiliki`, `sudah dibaca`, `sedang dibaca`, `ingin dibeli` |
| `kategori_id` | bilangan bulat ≥ 1 dan harus ada di tabel `kategori` |
| `catatan` | opsional, maksimal 500 karakter |

## Skema Basis Data

```text
kategori                     buku
--------                     ----
id       SERIAL PK           id           SERIAL PK
nama     VARCHAR(50) UNIQUE  judul        VARCHAR(150) NOT NULL
                             penulis      VARCHAR(100) NOT NULL
                             tahun        INTEGER NOT NULL
                             status       VARCHAR(20) NOT NULL
                             kategori_id  INTEGER FK -> kategori.id
                                          ON DELETE RESTRICT
                             catatan      TEXT NULL
                             UNIQUE (judul, penulis)
```

Relasi: satu kategori punya banyak buku. Kategori yang masih dipakai tidak bisa
dihapus (`ON DELETE RESTRICT`).

## Pengujian

```bash
python -m pytest -q
# 9 passed
```

Tes memakai database yang sama dengan aplikasi, menambah satu buku uji, lalu
menghapusnya lagi di akhir, sehingga 10 buku asli tetap utuh.

## Password

Password hanya ada di `.env` (tidak di-commit). Lihat `.env.example` untuk
daftar variabel yang dibutuhkan. `alembic/env.py` membaca URL dari `database.py`
sehingga password tidak pernah masuk ke `alembic.ini`.
