# starter — Latihan SQLAlchemy

Bagian 2 Pertemuan 12. Latihan memetakan tabel PostgreSQL menjadi class Python
dan membuktikan peran `db.commit()`.

## Berkas

| Berkas | Isi |
|---|---|
| `database.py` | `engine`, `SessionLocal`, `Base`, `get_db()`; kredensial dari `.env` |
| `models.py` | `class Matkul` → tabel `matkul` |
| `coba.py` | Baca matkul SKS 3 urut nama, tambah `IF405`, baca ulang dari DB |
| `tanpa_commit.py` | Sama, tetapi `db.commit()` dihapus untuk membuktikan data tidak tersimpan |
| `requirements.txt` | Versi paket yang dipakai |
| `.env.example` | Contoh isi `.env` (yang asli tidak di-commit) |

## Menjalankan

```bash
cd pertemuan12/starter
cp .env.example .env      # sesuaikan DB_PORT/DB_PASSWORD/DB_NAME
pip install -r requirements.txt

python coba.py
python tanpa_commit.py
python tanpa_commit.py    # jalankan dua kali
```

## Hasil `coba.py`

```text
== Matkul SKS 3 (urut nama) ==
IF101    Algoritma dan Pemrograman           3 SKS
...
Total: 9 matkul

Ditambahkan: IF405 - Pemrograman Mobile
Dibaca ulang dari DB: <Matkul IF405 Pemrograman Mobile (3 SKS)>
Jumlah matkul sekarang: 13
```

Dijalankan ulang akan mencetak `Sudah ada, tidak digandakan` — skripnya
idempoten.

## Hasil `tanpa_commit.py`

```text
db.add() dipanggil untuk IF406, TANPA commit
Jumlah matkul di sesi ini: 13
```

Setelah dicek langsung dengan `psql`, `IF406` **tidak ada** di tabel:

```text
 kode | nama
------+------
(0 rows)
```

Artinya `db.add()` hanya menandai objek sebagai *pending*. Data baru benar-benar
dikirim ke PostgreSQL saat `db.commit()` dipanggil; tanpa itu, sesi ditutup dan
perubahan dibatalkan.

## Password

`database.py` membaca `DB_PASSWORD` dari `.env` lewat `load_dotenv()`. Tidak ada
password yang ditulis di kode.
