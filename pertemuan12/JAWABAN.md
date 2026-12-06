# Jawaban Tugas Praktikum Minggu 12 — PostgreSQL, SQLAlchemy, Alembic, dan Studi Kasus UTS

| | |
|---|---|
| **Nama** | Farid Rizky Fauzan |
| **NIM** | 124140210 |
| **Kelas** | RA |
| **Mata Kuliah** | Pengembangan Aplikasi Web |
| **Pertemuan** | 12 — Basis Data PostgreSQL, SQLAlchemy, Alembic |
| **Repository** | <https://github.com/zann06/Hadns-on-PAW> |
| **Folder tugas** | `pertemuan12/` |

Digit terakhir NIM **124140210** adalah **0**, sehingga **A = 5**. Digit kedua
dari belakang adalah **1**, sehingga **B = 1**. Keduanya dipakai di dua tempat:
batas bawaan `GET /matkul` adalah **5 + A = 10** data, jumlah mata kuliah yang
saya ambil adalah **3 + (A mod 3) = 3 + 2 = 5**, dan batas `HAVING` adalah
**6 + B = 7**.

## Peta Cakupan Soal

| Soal di lembar | Judul soal | Bagian di dokumen ini |
|---|---|---|
| 1.1 | Data diri | [1.1](#11-membuat-basis-data-krs_124140210-menjalankan-schemasql-dan-seedsql) dan [1.2](#12-menambahkan-diri-sendiri-sebagai-mahasiswa-lalu-mengambil-lima-matkul) |
| 1.2 | Tanya data | [1.3](#13-tanya-data-mata-kuliah-ber-sks-3-urut-nama-lalu-update-sks) |
| 2.1 | KRS lengkap | [1.4](#14-krs-lengkap-join-tiga-tabel-untuk-semester-3) |
| 2.2 | Rekap | [1.5](#15-rekap-total-sks-per-mahasiswa-dengan-group-by-dan-having-di-atas-7) |
| 3.1 | Sambung API | [3.1](#31-inisialisasi-alembic-dan-mengarahkannya-ke-model-sendiri) sampai [3.4](#34-api-crud-matkul-dari-postgresql-dan-bukti-data-bertahan-setelah-restart) |
| 3.2 | Bukti permanen | [3.4](#34-api-crud-matkul-dari-postgresql-dan-bukti-data-bertahan-setelah-restart) |
| 4 | Migrasi | [3.3](#33-migrasi-kedua-menambah-kolom-deskripsi) |

Semua query SQL dari Tingkat 1 dan 2 dikumpulkan di satu berkas,
[`pertemuan12/sql/query.sql`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/sql/query.sql).

## Ringkasan Commit

| Bagian | Commit | Perubahan utama |
|---|---|---|
| 1.1–1.5 | [`47b11b6`](https://github.com/zann06/Hadns-on-PAW/commit/47b11b6) | `schema.sql`, `seed.sql`, dan seluruh query di `query.sql` |
| 2.1–2.4 | [`e361a3e`](https://github.com/zann06/Hadns-on-PAW/commit/e361a3e) | `database.py`, `models.py`, `coba.py`, `tanpa_commit.py` |
| 3.1–3.4 | [`53a38bb`](https://github.com/zann06/Hadns-on-PAW/commit/53a38bb) | Dua migrasi Alembic + API CRUD `matkul` dari PostgreSQL |
| 4.1–4.3 | [`3b5c794`](https://github.com/zann06/Hadns-on-PAW/commit/3b5c794) | API Rak Buku Pribadi (kategori + buku + statistik) |
| 4.4 | [`20e83a3`](https://github.com/zann06/Hadns-on-PAW/commit/20e83a3) | Website UTS pindah dari `localStorage` ke API |

## Catatan Cara Menjalankan

Semua pengujian di jawaban ini dijalankan pada PostgreSQL lokal. Di laptop saya,
PostgreSQL bawaan berjalan di port **5432**, tetapi saya memakai cluster terpisah
di port **5433** supaya bisa diuji tanpa mengubah data kuliah. Semua kredensial
hanya ada di `.env` (tidak di-commit).

```bash
# contoh menjalankan psql untuk cluster uji
psql -h 127.0.0.1 -p 5433 -U postgres -d krs_124140210
```

---

# Bagian 1: Basis Data PostgreSQL dan SQL Manual

## 1.1 Membuat basis data `krs_124140210`, menjalankan `schema.sql` dan `seed.sql`

Basis data dibuat dengan `createdb`, lalu dua berkas SQL dijalankan berurutan.
Skema ada di
[`pertemuan12/sql/schema.sql`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/sql/schema.sql)
dan data awal di
[`pertemuan12/sql/seed.sql`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/sql/seed.sql).

Skema terdiri dari tiga tabel:

| Tabel | Kolom | Keterangan |
|---|---|---|
| `mahasiswa` | `nim` (PK), `nama`, `angkatan`, `kelas` | Data induk mahasiswa |
| `matkul` | `kode` (PK), `nama`, `sks` | Data induk mata kuliah |
| `krs` | `id` (PK), `nim` (FK), `kode` (FK), `semester`, `nilai` | Tabel penghubung |

Constraint yang saya pasang:

- `CHECK (sks BETWEEN 1 AND 6)` pada `matkul.sks`;
- `CHECK (angkatan BETWEEN 2000 AND 2100)` pada `mahasiswa.angkatan`;
- `CHECK (semester BETWEEN 1 AND 14)` pada `krs.semester`;
- `UNIQUE (nim, kode, semester)` pada `krs` supaya satu mahasiswa tidak bisa
  mengambil matkul yang sama dua kali di semester yang sama;
- `FOREIGN KEY nim ... ON DELETE CASCADE` — kalau mahasiswa dihapus, KRS-nya
  ikut terhapus;
- `FOREIGN KEY kode ... ON DELETE RESTRICT` — matkul yang masih dipakai di KRS
  tidak boleh dihapus;
- indeks `idx_krs_nim` dan `idx_krs_semester` untuk mempercepat JOIN dan filter.

Perintah yang saya jalankan:

```bash
createdb -h 127.0.0.1 -p 5433 -U postgres krs_124140210
psql -h 127.0.0.1 -p 5433 -U postgres -d krs_124140210 -f schema.sql
psql -h 127.0.0.1 -p 5433 -U postgres -d krs_124140210 -f seed.sql
```

Hasilnya:

```text
CREATE TABLE
CREATE TABLE
CREATE TABLE
CREATE INDEX
CREATE INDEX
INSERT 0 5
INSERT 0 12
INSERT 0 12
```

Artinya 5 mahasiswa, 12 matkul, dan 12 baris KRS berhasil masuk. Query
penghitungnya saya taruh di bagian awal
[`query.sql`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/sql/query.sql).

**Commit:** [`47b11b6` — skema, seed, dan query](https://github.com/zann06/Hadns-on-PAW/commit/47b11b6)

## 1.2 Menambahkan diri sendiri sebagai mahasiswa lalu mengambil lima matkul

Soal 1.1 meminta **3 + (A mod 3)** mata kuliah. Karena A = 5, hasilnya
3 + (5 mod 3) = 3 + 2 = **5 mata kuliah**. Saya menambah satu baris di
`mahasiswa` dengan NIM sendiri, lalu lima baris di `krs` untuk semester 3.
Keduanya memakai `ON CONFLICT DO NOTHING` supaya berkas `query.sql` aman
dijalankan berulang kali tanpa error duplikat.

```sql
INSERT INTO mahasiswa (nim, nama, angkatan, kelas)
VALUES ('124140210', 'Farid Rizky Fauzan', 2024, 'RA')
ON CONFLICT (nim) DO NOTHING;

INSERT INTO krs (nim, kode, semester, nilai) VALUES
    ('124140210', 'IF301', 3, NULL),
    ('124140210', 'IF302', 3, NULL),
    ('124140210', 'IF303', 3, NULL),
    ('124140210', 'IF201', 3, NULL),
    ('124140210', 'IF202', 3, NULL)
ON CONFLICT (nim, kode, semester) DO NOTHING;
```

Hasil query pengecekan:

```text
    nim    |        nama        | kode  |    mata_kuliah    | sks | semester
-----------+--------------------+-------+-------------------+-----+----------
 124140210 | Farid Rizky Fauzan | IF201 | Struktur Data     |   3 |        3
 124140210 | Farid Rizky Fauzan | IF202 | Basis Data        |   3 |        3
 124140210 | Farid Rizky Fauzan | IF301 | Pemrograman Web   |   3 |        3
 124140210 | Farid Rizky Fauzan | IF302 | Jaringan Komputer |   3 |        3
 124140210 | Farid Rizky Fauzan | IF303 | Kecerdasan Buatan |   3 |        3
(5 rows)
```

Jumlah baris berubah dari 5 → 6 mahasiswa dan 12 → 17 baris KRS.

**Commit:** [`47b11b6` — insert diri sendiri + 5 matkul](https://github.com/zann06/Hadns-on-PAW/commit/47b11b6)

## 1.3 Tanya data: mata kuliah ber-SKS 3 urut nama, lalu UPDATE SKS

Soal 1.2 meminta dua hal: menampilkan mata kuliah ber-SKS 3 urut nama, lalu
mengubah SKS satu mata kuliah pilihan dengan `UPDATE ... WHERE` disertai
`SELECT` sebelum dan sesudah.

**a) Mata kuliah ber-SKS 3, urut nama**

```sql
SELECT kode, nama, sks
FROM matkul
WHERE sks = 3
ORDER BY nama;
```

```text
 kode  |           nama            | sks
-------+---------------------------+-----
 IF101 | Algoritma dan Pemrograman |   3
 IF202 | Basis Data                |   3
 IF302 | Jaringan Komputer         |   3
 IF303 | Kecerdasan Buatan         |   3
 IF102 | Pemrograman Dasar         |   3
 IF301 | Pemrograman Web           |   3
 IF401 | Rekayasa Perangkat Lunak  |   3
 IF203 | Sistem Operasi            |   3
 IF201 | Struktur Data             |   3
(9 rows)
```

`WHERE sks = 3` menyaring baris sebelum diurutkan, sedangkan `ORDER BY nama`
mengurutkan berdasarkan abjad nama mata kuliah. Urutan `kode` tidak dipakai
karena hasilnya akan berbeda dari urutan nama.

**b) `SELECT` sebelum `UPDATE`**

Mata kuliah yang saya pilih adalah `IF404` (Interaksi Manusia dan Komputer)
yang semula ber-SKS 2.

```sql
SELECT kode, nama, sks
FROM matkul
WHERE kode = 'IF404';
```

```text
 kode  |              nama              | sks
-------+--------------------------------+-----
 IF404 | Interaksi Manusia dan Komputer |   2
(1 row)
```

**c) `UPDATE` dengan `WHERE`**

```sql
UPDATE matkul
SET sks = 3
WHERE kode = 'IF404';
```

```text
UPDATE 1
```

**d) `SELECT` sesudah `UPDATE`**

```sql
SELECT kode, nama, sks
FROM matkul
WHERE kode = 'IF404';
```

```text
 kode  |              nama              | sks
-------+--------------------------------+-----
 IF404 | Interaksi Manusia dan Komputer |   3
(1 row)
```

`WHERE kode = 'IF404'` wajib ada. Tanpa `WHERE`, perintah `UPDATE` akan
mengubah SKS **semua** baris di tabel `matkul`, bukan hanya satu mata kuliah
yang dipilih. Angka `UPDATE 1` menegaskan hanya satu baris yang terkena.

**e) Dikembalikan ke 2 SKS**

Setelah bukti diambil, `IF404` saya kembalikan ke 2 SKS. Tujuannya agar data
seed tetap sama saat Soal 2.1 dan 2.2 dijalankan, dan agar `query.sql` aman
dijalankan berulang kali tanpa membuat total SKS terus bertambah.

```text
 kode  |              nama              | sks
-------+--------------------------------+-----
 IF404 | Interaksi Manusia dan Komputer |   2
(1 row)
```

**Commit:** [`47b11b6` — SELECT sks 3 + UPDATE](https://github.com/zann06/Hadns-on-PAW/commit/47b11b6)

## 1.4 KRS lengkap: JOIN tiga tabel untuk semester 3

Soal 2.1 meminta nama mahasiswa, nama mata kuliah, dan SKS untuk semester 3.

```sql
SELECT
    m.nim,
    m.nama          AS nama_mahasiswa,
    m.kelas,
    k.kode,
    mk.nama         AS nama_matkul,
    mk.sks,
    k.nilai
FROM krs k
JOIN mahasiswa m  ON m.nim  = k.nim
JOIN matkul mk    ON mk.kode = k.kode
WHERE k.semester = 3
ORDER BY m.nim, k.kode;
```

`JOIN` dipakai karena data yang dibutuhkan tersebar di tiga tabel: nama
mahasiswa ada di `mahasiswa`, nama matkul dan SKS ada di `matkul`, sedangkan
`krs` hanya menyimpan `nim` dan `kode`. Tanpa JOIN, hasilnya hanya berisi kode
tanpa keterangan. Hasilnya 17 baris, termasuk lima baris milik NIM saya.

**Commit:** [`47b11b6` — query JOIN](https://github.com/zann06/Hadns-on-PAW/commit/47b11b6)

## 1.5 Rekap: total SKS per mahasiswa dengan GROUP BY dan HAVING di atas 7

Soal 2.2 meminta total SKS setiap mahasiswa, lalu hanya yang totalnya **di atas
6 + B**. Karena B = 1, batasnya menjadi **> 7**.

```sql
SELECT
    m.nim,
    m.nama AS nama_mahasiswa,
    COUNT(k.kode)  AS jumlah_matkul,
    SUM(mk.sks)    AS total_sks
FROM krs k
JOIN mahasiswa m ON m.nim  = k.nim
JOIN matkul mk   ON mk.kode = k.kode
GROUP BY m.nim, m.nama
HAVING SUM(mk.sks) > 7
ORDER BY total_sks DESC, m.nim;
```

`GROUP BY` mengelompokkan baris per mahasiswa, `SUM(mk.sks)` menjumlahkan SKS,
lalu `HAVING` menyaring kelompok yang totalnya lebih dari 7. `HAVING` dipakai,
bukan `WHERE`, karena penyaringan dilakukan pada hasil agregat — `WHERE` tidak
boleh memakai fungsi agregat. Hasilnya:

```text
    nim    |   nama_mahasiswa   | jumlah_matkul | total_sks
-----------+--------------------+---------------+-----------
 124140210 | Farid Rizky Fauzan |             5 |        15
 124140001 | Andi Pratama       |             3 |         9
 124140003 | Cahyo Nugroho      |             3 |         9
 124140005 | Eko Saputra        |             3 |         9
(4 rows)
```

Bunga Lestari dan Dewi Anggraini tidak muncul karena total SKS-nya hanya 6,
tidak lebih besar dari 7. Baris NIM saya muncul paling atas dengan total 15 SKS
karena lima mata kuliah yang saya ambil semuanya ber-SKS 3.

**Commit:** [`47b11b6` — GROUP BY + HAVING](https://github.com/zann06/Hadns-on-PAW/commit/47b11b6)

---

# Bagian 2: SQLAlchemy

## 2.1 Membuat `database.py` dan menyimpan kredensial di `.env`

[`pertemuan12/starter/database.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/starter/database.py)
bertugas membuat koneksi. Bagian pentingnya:

```python
load_dotenv()

DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_NAME = os.getenv("DB_NAME", "krs_124140210")

DATABASE_URL = (
    f"postgresql+psycopg2://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

engine = create_engine(DATABASE_URL, echo=False, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
```

Penjelasan tiap bagian:

- `load_dotenv()` membaca berkas `.env` di folder yang sama, sehingga password
  tidak perlu ditulis di kode.
- `create_engine()` membuat *connection pool* ke PostgreSQL. Driver yang dipakai
  adalah `psycopg2`, ditandai oleh `postgresql+psycopg2://`.
- `sessionmaker()` membuat pabrik sesi. `autoflush=False` mencegah SQL dikirim
  diam-diam sebelum kita minta, dan `expire_on_commit=False` membuat objek tetap
  bisa dibaca setelah `commit()` tanpa query ulang.
- `get_db()` adalah dependency FastAPI: satu sesi per request, dan sesi selalu
  ditutup di blok `finally` walaupun terjadi error.

Berkas `.env.example` ikut di-commit sebagai contoh, sedangkan `.env` asli masuk
`.gitignore` sehingga password tidak pernah sampai ke GitHub. Saya sudah
memastikan dengan `git ls-files | grep .env` — hasilnya kosong.

**Commit:** [`e361a3e` — database.py + .env](https://github.com/zann06/Hadns-on-PAW/commit/e361a3e)

## 2.2 Mengubah tabel menjadi class di `models.py`

[`pertemuan12/starter/models.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/starter/models.py):

```python
class Matkul(Base):
    __tablename__ = "matkul"

    kode: Mapped[str] = mapped_column(String(8), primary_key=True)
    nama: Mapped[str] = mapped_column(String(100), nullable=False)
    sks: Mapped[int] = mapped_column(Integer, nullable=False)
```

Pemetaannya satu-satu: satu class = satu tabel, satu atribut = satu kolom.
`__tablename__` memberi tahu SQLAlchemy nama tabel sebenarnya di PostgreSQL,
karena nama class (`Matkul`) tidak otomatis sama dengan nama tabel (`matkul`).
`Mapped[...]` adalah anotasi tipe gaya SQLAlchemy 2.0 yang sekaligus menjadi
tipe Python saat objek dipakai. `primary_key=True` menandai kolom `kode` sebagai
kunci utama, dan `nullable=False` menjaga kolom wajib terisi.

**Commit:** [`e361a3e` — models.py](https://github.com/zann06/Hadns-on-PAW/commit/e361a3e)

## 2.3 `coba.py`: membaca data dan menambah satu mata kuliah

[`pertemuan12/starter/coba.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/starter/coba.py)
melakukan tiga hal: membaca semua matkul ber-SKS 3 urut nama, menambah satu
matkul baru, lalu membacanya ulang dari database.

```python
stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama.asc())
hasil = db.scalars(stmt).all()

kode_baru = "IF405"
if db.get(Matkul, kode_baru) is None:
    db.add(Matkul(kode=kode_baru, nama="Pemrograman Mobile", sks=3))
    db.commit()
```

Hasil keluaran:

```text
== Matkul SKS 3 (urut nama) ==
IF101    Algoritma dan Pemrograman           3 SKS
IF202    Basis Data                          3 SKS
IF302    Jaringan Komputer                   3 SKS
IF303    Kecerdasan Buatan                   3 SKS
IF102    Pemrograman Dasar                   3 SKS
IF301    Pemrograman Web                     3 SKS
IF401    Rekayasa Perangkat Lunak            3 SKS
IF203    Sistem Operasi                      3 SKS
IF201    Struktur Data                       3 SKS
Total: 9 matkul

Ditambahkan: IF405 - Pemrograman Mobile
Dibaca ulang dari DB: <Matkul IF405 Pemrograman Mobile (3 SKS)>
Jumlah matkul sekarang: 13
```

`select()` adalah cara SQLAlchemy 2.0 menulis query. `db.scalars()` mengambil
kolom pertama tiap baris sehingga hasilnya langsung objek `Matkul`, bukan tuple.
`db.get()` mencari berdasarkan primary key dan memanfaatkan identitas objek yang
sudah ada di sesi. Pengecekan `if db.get(...) is None` membuat skrip aman
dijalankan berkali-kali: saat dijalankan ulang, keluarannya menjadi
`Sudah ada, tidak digandakan` dan jumlah tetap 13.

**Commit:** [`e361a3e` — coba.py](https://github.com/zann06/Hadns-on-PAW/commit/e361a3e)

## 2.4 Membuktikan data tidak tersimpan bila `db.commit()` dihapus

[`pertemuan12/starter/tanpa_commit.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/starter/tanpa_commit.py)
sama seperti `coba.py`, tetapi baris `db.commit()` sengaja dihapus dan diberi
komentar:

```python
db.add(Matkul(kode=kode_baru, nama="Cloud Computing", sks=3))
# db.commit()  <-- SENGAJA DIHAPUS
```

Saya jalankan dua kali, lalu memeriksa isi tabel langsung lewat `psql`:

```text
db.add() dipanggil untuk IF406, TANPA commit
Jumlah matkul di sesi ini: 13
--- run kedua ---
db.add() dipanggil untuk IF406, TANPA commit
Jumlah matkul di sesi ini: 13
--- cek DB ---
 kode | nama
------+------
(0 rows)
```

Kesimpulan: `db.add()` hanya menandai objek sebagai *pending* di dalam sesi.
Data baru benar-benar dikirim ke PostgreSQL saat `db.commit()` dipanggil. Tanpa
commit, perubahan dibatalkan saat sesi ditutup (implisit *rollback*), sehingga
`IF406` tidak pernah ada di database. Angka 13 pada keluaran berasal dari sesi
itu sendiri yang masih melihat objek pending, bukan dari isi tabel.

**Commit:** [`e361a3e` — tanpa_commit.py](https://github.com/zann06/Hadns-on-PAW/commit/e361a3e)

---

# Bagian 3: Alembic dan API FastAPI dengan PostgreSQL

## 3.1 Inisialisasi Alembic dan mengarahkannya ke model sendiri

Alembic dijalankan di folder `backend`:

```bash
cd pertemuan12/backend
python -m alembic init alembic
```

Perintah itu membuat `alembic.ini`, folder `alembic/`, dan `alembic/env.py`.
Bawaan Alembic membaca URL database dari `alembic.ini`. Saya tidak memakai cara
itu karena URL berisi password. Jadi `alembic.ini` dibiarkan, lalu
[`alembic/env.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/backend/alembic/env.py)
mengambil URL dari `database.py` yang membaca `.env`:

```python
from database import DATABASE_URL, Base
import models  # noqa: F401  (wajib diimpor agar model terdaftar di Base.metadata)

config = context.config
config.set_main_option("sqlalchemy.url", DATABASE_URL)

target_metadata = Base.metadata
```

Dua hal penting:

1. `config.set_main_option("sqlalchemy.url", DATABASE_URL)` menimpa isi
   `alembic.ini` saat runtime, sehingga password tidak pernah tertulis di berkas
   yang di-commit.
2. `import models` wajib. Tanpa impor itu, `Base.metadata` kosong dan
   `--autogenerate` akan mengira semua tabel harus dihapus.

`target_metadata` adalah daftar model yang menjadi acuan pembanding. Alembic
membandingkan `Base.metadata` (keinginan) dengan isi database sungguhan (kenyataan)
lalu membuat selisihnya sebagai berkas migrasi.

**Commit:** [`53a38bb` — konfigurasi Alembic](https://github.com/zann06/Hadns-on-PAW/commit/53a38bb)

## 3.2 Migrasi pertama: membuat tabel `matkul`

Model awal hanya punya `kode`, `nama`, dan `sks`. Migrasi dibuat otomatis:

```bash
python -m alembic revision --autogenerate -m "buat tabel matkul"
python -m alembic upgrade head
```

Alembic melaporkan `Detected added table 'matkul'` dan membuat berkas
`alembic/versions/2123484d955b_buat_tabel_matkul.py`:

```python
def upgrade() -> None:
    op.create_table('matkul',
    sa.Column('kode', sa.String(length=8), nullable=False),
    sa.Column('nama', sa.String(length=100), nullable=False),
    sa.Column('sks', sa.Integer(), nullable=False),
    sa.PrimaryKeyConstraint('kode')
    )

def downgrade() -> None:
    op.drop_table('matkul')
```

Setelah `upgrade head`, struktur tabel di database:

```text
                      Table "public.matkul"
 Column |          Type          | Collation | Nullable | Default
--------+------------------------+-----------+----------+---------
 kode   | character varying(8)   |           | not null |
 nama   | character varying(100) |           | not null |
 sks    | integer                |           | not null |
Indexes:
    "matkul_pkey" PRIMARY KEY, btree (kode)
```

`upgrade()` adalah langkah maju, `downgrade()` adalah langkah mundur. Keduanya
harus ditulis supaya migrasi bisa dibatalkan dengan
`python -m alembic downgrade -1`.

**Commit:** [`53a38bb` — migrasi tabel matkul](https://github.com/zann06/Hadns-on-PAW/commit/53a38bb)

## 3.3 Migrasi kedua: menambah kolom `deskripsi`

Saya menambahkan satu baris di `models.py`:

```python
deskripsi: Mapped[str | None] = mapped_column(Text, nullable=True)
```

Lalu membuat migrasi kedua:

```bash
python -m alembic revision --autogenerate -m "tambah kolom deskripsi"
python -m alembic upgrade head
```

Alembic mendeteksi `Detected added column 'matkul.deskripsi'` dan membuat
`alembic/versions/33b8634c638f_tambah_kolom_deskripsi.py`:

```python
def upgrade() -> None:
    op.add_column('matkul', sa.Column('deskripsi', sa.Text(), nullable=True))

def downgrade() -> None:
    op.drop_column('matkul', 'deskripsi')
```

Riwayat migrasi menjadi berurutan:

```text
2123484d955b -> 33b8634c638f (head), tambah kolom deskripsi
<base> -> 2123484d955b, buat tabel matkul
```

`nullable=True` dipilih karena tabel sudah berisi data; kolom baru yang wajib
diisi akan membuat migrasi gagal pada baris lama. `python -m alembic current`
menunjukkan `33b8634c638f (head)`, artinya database sudah mengikuti migrasi
terakhir.

**Commit:** [`53a38bb` — migrasi kolom deskripsi](https://github.com/zann06/Hadns-on-PAW/commit/53a38bb)

## 3.4 API CRUD `/matkul` dari PostgreSQL dan bukti data bertahan setelah restart

[`pertemuan12/backend/main.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/backend/main.py)
menyediakan lima endpoint yang seluruhnya membaca dan menulis tabel `matkul`
lewat SQLAlchemy. Contoh `GET /matkul`:

```python
@app.get("/matkul", response_model=list[MatkulOut], tags=["Matkul"])
def daftar_matkul(
    sks: int | None = Query(default=None, ge=1, le=6),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
) -> list[Matkul]:
    stmt = select(Matkul)
    if sks is not None:
        stmt = stmt.where(Matkul.sks == sks)
    stmt = stmt.order_by(Matkul.kode).limit(limit)
    return list(db.scalars(stmt).all())
```

Perbedaan penting dari P11: tidak ada lagi `matkul_list` di memori. Filter `sks`
diterjemahkan menjadi klausa `WHERE`, dan `limit` menjadi `LIMIT` di SQL. Jadi
penyaringan dilakukan oleh PostgreSQL, bukan oleh Python.

Status yang terbukti saat diuji:

| Uji | Status | Catatan |
|---|---|---|
| `GET /` | 200 | `{"pesan": "Server FastAPI berjalan"}` |
| `GET /matkul` | 200 | 4 data awal dari database |
| `GET /matkul?sks=2` | 200 | hanya matkul SKS 2 |
| `GET /matkul/IF101` | 200 | detail |
| `GET /matkul/IF999` | 404 | `Matkul dengan kode IF999 tidak ditemukan.` |
| `POST /matkul` valid | 201 | data baru |
| `POST /matkul` duplikat | 409 | kode sudah terdaftar |
| `PUT /matkul/IF777` | 200 | data berubah |
| `PUT /matkul/IF888` | 404 | kode tidak ada |
| `DELETE /matkul/IF777` | 204 | body kosong |
| `DELETE /matkul/IF777` lagi | 404 | sudah terhapus |
| `POST /matkul` body salah | 422 | tiga field error sekaligus |

**Bukti data bertahan setelah restart.** Saya mengirim `POST /matkul` dengan
`IF501 Data Mining`, lalu mematikan server, menyalakan ulang, dan memanggil
`GET /matkul` lagi:

```text
SETELAH RESTART: [
  {"kode":"IF101","nama":"Algoritma dan Pemrograman","sks":3,...},
  {"kode":"IF202","nama":"Basis Data","sks":3,...},
  {"kode":"IF301","nama":"Pemrograman Web","sks":3,...},
  {"kode":"IF402","nama":"Keamanan Informasi","sks":2,...},
  {"kode":"IF501","nama":"Data Mining","sks":3,...}
]
```

`IF501` masih ada. Ini membuktikan data benar-benar tersimpan di PostgreSQL,
bukan di memori proses seperti pada P11. Pengujian otomatisnya ada di
[`backend/test_api.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/backend/test_api.py)
dan hasilnya **13 passed**.

**Commit:** [`53a38bb` — API CRUD PostgreSQL](https://github.com/zann06/Hadns-on-PAW/commit/53a38bb)

---

# Bagian 4: Studi Kasus UTS — Rak Buku Pribadi

Tema UTS saya adalah **Rak Buku Pribadi**, sama dengan website UTS yang sudah
dibuat sebelumnya. Pada bagian ini website tersebut dipindahkan sumber datanya
dari `localStorage` ke PostgreSQL.

## 4.1 Merancang tabel `kategori` dan `buku`

[`pertemuan12/uts-backend/models.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/uts-backend/models.py):

```python
class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    nama: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)

    buku: Mapped[list["Buku"]] = relationship(
        back_populates="kategori", cascade="all, delete-orphan"
    )


class Buku(Base):
    __tablename__ = "buku"
    __table_args__ = (
        UniqueConstraint("judul", "penulis", name="buku_judul_penulis_unik"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    judul: Mapped[str] = mapped_column(String(150), nullable=False)
    penulis: Mapped[str] = mapped_column(String(100), nullable=False)
    tahun: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="belum")
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False
    )
    catatan: Mapped[str | None] = mapped_column(Text, nullable=True)

    kategori: Mapped[Kategori] = relationship(back_populates="buku")
```

Alasan rancangannya:

- **Dua tabel, bukan satu.** Kategori dipisah karena satu kategori dipakai
  banyak buku. Kalau nama kategori ditulis langsung di tabel `buku`, terjadi
  duplikasi dan salah ketik yang sulit diperbaiki.
- **Relasi one-to-many.** `Kategori.buku` dan `Buku.kategori` dihubungkan
  `relationship(back_populates=...)`, sehingga dari objek buku bisa langsung
  mengakses `buku.kategori.nama`.
- **`UNIQUE (judul, penulis)`.** Mencegah buku yang sama dimasukkan dua kali,
  tetapi masih mengizinkan dua buku berjudul sama dari penulis berbeda.
- **`ON DELETE RESTRICT`.** Kategori yang masih punya buku tidak boleh dihapus,
  supaya tidak ada buku yang kehilangan kategorinya.
- **`status` divalidasi di Pydantic**, bukan hanya di database, agar pesan
  errornya rapi dan bisa ditampilkan ke pengguna.

**Commit:** [`3b5c794` — model kategori & buku](https://github.com/zann06/Hadns-on-PAW/commit/3b5c794)

## 4.2 Migrasi Alembic dan pengisian data UTS asli

Migrasi dibuat dengan autogenerate lalu dijalankan:

```bash
python -m alembic revision --autogenerate -m "buat tabel kategori dan buku"
python -m alembic upgrade head
```

Alembic mendeteksi dua tabel baru dan menghasilkan
`alembic/versions/46cd02277451_buat_tabel_kategori_dan_buku.py`. Isi database
setelah migrasi:

```text
 Schema |      Name       | Type  |  Owner
--------+-----------------+-------+----------
 public | alembic_version | table | postgres
 public | buku            | table | postgres
 public | kategori        | table | postgres
```

Lalu data diisi lewat
[`uts-backend/seed.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/uts-backend/seed.py).
Saya memakai **data asli dari website UTS** (`public/data/koleksi.json`) supaya
perpindahan sumber data terlihat jelas: 7 kategori dan 10 buku yang sama persis.

```text
Seed selesai: 7 kategori, 10 buku.
```

`seed.py` memeriksa dulu apakah kategori atau buku sudah ada sebelum menambah,
jadi aman dijalankan berulang. Untuk mengulang dari nol saya memakai
`TRUNCATE buku, kategori RESTART IDENTITY CASCADE;`.

**Commit:** [`3b5c794` — migrasi + seed UTS](https://github.com/zann06/Hadns-on-PAW/commit/3b5c794)

## 4.3 Endpoint CRUD dan statistik

[`pertemuan12/uts-backend/main.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/uts-backend/main.py)
menyediakan:

| Method | Path | Status sukses | Status error | Fungsi |
|---|---|---|---|---|
| GET | `/kategori` | 200 | — | Daftar kategori |
| GET | `/buku` | 200 | 422 | Daftar buku, filter `kategori_id` dan `status` |
| GET | `/buku/{id}` | 200 | 404 | Detail buku |
| POST | `/buku` | 201 | 404, 422 | Tambah buku |
| PUT | `/buku/{id}` | 200 | 404, 422 | Ubah buku |
| DELETE | `/buku/{id}` | 204 | 404 | Hapus buku |
| GET | `/statistik` | 200 | — | Jumlah buku per kategori |

Endpoint `/statistik` memakai agregasi di sisi database, bukan menghitung di
Python:

```python
stmt = (
    select(
        Kategori.id.label("kategori_id"),
        Kategori.nama.label("kategori"),
        func.count(Buku.id).label("jumlah_buku"),
    )
    .join(Buku, Buku.kategori_id == Kategori.id, isouter=True)
    .group_by(Kategori.id, Kategori.nama)
    .order_by(Kategori.nama)
)
```

`isouter=True` menghasilkan `LEFT JOIN`, sehingga kategori yang belum punya
buku tetap muncul dengan jumlah 0. Kalau memakai `JOIN` biasa, kategori kosong
akan hilang dari statistik.

Hasil pengujian:

```text
GET /            200 {'pesan': 'Server FastAPI berjalan'}
GET /kategori    200 7 kategori
GET /buku        200 10 buku
GET /buku?kategori_id=1  200 2 buku
GET /buku/1      200 Bumi Manusia
GET /buku/999    404
POST /buku       201
PUT /buku/6      200
PUT /buku/999    404
DELETE /buku/6   204
DELETE /buku/6   404
POST /buku body salah  422 (5 field error)
GET /statistik   200 [Fiksi 2, Sains 0, Sejarah 1, Teknologi 2, ...]
```

`POST /buku` juga menolak `kategori_id` yang tidak ada dengan **404**, karena
foreign key saja akan menghasilkan error 500 yang tidak informatif bagi
pengguna. Pengujian otomatis ada di
[`uts-backend/test_api.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/uts-backend/test_api.py)
dan hasilnya **9 passed**.

**Commit:** [`3b5c794` — endpoint UTS](https://github.com/zann06/Hadns-on-PAW/commit/3b5c794)

## 4.4 Menyambungkan website UTS ke API, mengganti `localStorage`

Versi UTS sebelumnya menyimpan koleksi di browser lewat hook `useLocalStorage`,
dan data awalnya dibaca dari `public/data/koleksi.json`. Sekarang keduanya
diganti panggilan API.

**Sebelum** (`KoleksiProvider.jsx` versi lama):

```jsx
const [items, setItems] = useLocalStorage('uts-paw-koleksi', null)
// ...
const res = await fetch(`${import.meta.env.BASE_URL}data/koleksi.json`)
```

**Sesudah**
([`uts-frontend/src/context/KoleksiProvider.jsx`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan12/uts-frontend/src/context/KoleksiProvider.jsx)):

```jsx
const muatUlang = useCallback(async () => {
  setLoading(true)
  setError(null)
  try {
    const [dataBuku, dataKategori] = await Promise.all([
      ambilBuku(),
      ambilKategori(),
    ])
    setBuku(dataBuku)
    setKategori(dataKategori)
  } catch (err) {
    setError(err.message)
  } finally {
    setLoading(false)
  }
}, [])

const tambah = async (data) => {
  await apiTambahBuku(data)
  await muatUlang()
}
```

Perubahan yang saya lakukan:

1. **`src/api/koleksi.js` (baru)** — pembungkus `fetch` untuk semua endpoint.
   Semua request ke server lewat satu tempat, sehingga alamat API cukup diubah
   di satu berkas (`VITE_API_URL`).
2. **`KoleksiProvider.jsx`** — tidak lagi memakai `useLocalStorage`. Setiap
   `tambah`, `ubah`, dan `hapus` mengirim request lalu memuat ulang daftar dari
   database, jadi tampilan selalu sama dengan isi tabel.
3. **Pemetaan bentuk data** — API memakai `tahun` dan `kategori_id`, sedangkan
   komponen lama memakai `tahunTerbit` dan `kategori` (nama). Saya menambahkan
   `useMemo` untuk menerjemahkan bentuk API ke bentuk lama supaya komponen
   tampilan tidak perlu diubah semua.
4. **`Tambah.jsx`** — formulir mengirim `POST /buku` dengan `kategori_id` dari
   dropdown yang diisi `GET /kategori`.
5. **`Detail.jsx`** — tombol hapus memanggil `DELETE /buku/{id}`.
6. **`Statistik.jsx`** — tetap menghitung dari data yang sudah dimuat API, dan
   totalnya cocok dengan `/statistik` di backend.

Penanganan error 422 juga dibuat khusus. FastAPI mengembalikan `detail` berupa
array, jadi `pesanError()` di `api/koleksi.js` menggabungkannya menjadi kalimat:

```js
if (body && Array.isArray(body.detail)) {
  return body.detail
    .map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`)
    .join('; ')
}
```

Hasil uji di browser (Playwright, Edge headless):

```text
pesanGalat422: "judul: String should have at least 1 character;
                penulis: String should have at least 1 character;
                kategori_id: Input should be greater than or equal to 1"
bukuBaruMunculDiKoleksi: true
setelahHapusMasihAda: false
permintaanTulis: ["POST 422 ...", "POST 201 ...", "DELETE 204 ..."]
consoleErrors: ["Failed to load resource: ... 422"]   <- dari respons 422 yang memang disengaja
```

Artinya seluruh alur berjalan: validasi dari server tampil di form, buku baru
tersimpan (201) dan langsung muncul di halaman koleksi, lalu terhapus (204) dan
hilang dari daftar. Tidak ada error JavaScript; satu pesan console yang muncul
adalah log bawaan browser untuk respons 422 yang memang saya picu.

Cara menjalankan:

```bash
# terminal 1
cd pertemuan12/uts-backend
python -m uvicorn main:app --host 127.0.0.1 --port 8011

# terminal 2
cd pertemuan12/uts-frontend
npm install
npm run dev
```

Buka <http://localhost:5173>. Tangkapan layar ada di
[`docs/screenshots/`](https://github.com/zann06/Hadns-on-PAW/tree/main/pertemuan12/docs/screenshots).

**Commit:** [`20e83a3` — frontend UTS memakai API](https://github.com/zann06/Hadns-on-PAW/commit/20e83a3)

---

## Catatan Penutup

Perbedaan paling terasa dibanding Pertemuan 11: data tidak lagi hilang saat
server dimatikan. Di P11 semua data ada di `matkul_list` (list Python), sehingga
restart berarti kembali ke data awal. Di P12 data ada di PostgreSQL, dan yang
menjaga bentuk tabel tetap konsisten adalah migrasi Alembic, bukan
`Base.metadata.create_all()`.

Password database hanya ada di `.env` pada masing-masing folder
(`starter/`, `backend/`, `uts-backend/`), dan sudah dipastikan tidak ada satu pun
berkas `.env` yang masuk repository.
