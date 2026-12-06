# Bukti Uji — Pertemuan 12

Semua hasil di bawah ini diambil langsung dari terminal saat pengerjaan, bukan
ditulis dari perkiraan. PostgreSQL yang dipakai adalah cluster uji di port 5433
(`trust` auth) supaya data kuliah di port 5432 tidak tersentuh.

## Ringkasan

| Bagian | Yang diuji | Hasil |
|---|---|---|
| 1 | `schema.sql` + `seed.sql` | 3 tabel, 5 mahasiswa, 12 matkul, 12 KRS |
| 1 | `query.sql` Soal 1.1 | 1 mahasiswa baru + **5** KRS (3 + (A mod 3) = 3 + 2) |
| 1 | `query.sql` Soal 1.2 | 9 matkul SKS 3 urut nama; `IF404` berubah 2 → 3 → 2 |
| 1 | `query.sql` Soal 2.1 | JOIN tiga tabel, **17 baris** |
| 1 | `query.sql` Soal 2.2 | `HAVING > 7`, **4 baris** |
| 2 | `coba.py` | 9 matkul SKS 3 urut nama, `IF405` tersimpan, idempoten |
| 2 | `tanpa_commit.py` | `IF406` **tidak** ada di database walau dijalankan 2x |
| 3 | Alembic | 2 migrasi berurutan, `current = 33b8634c638f (head)` |
| 3 | API `/matkul` | 200/201/204/400/404/409/422 semua terbukti |
| 3 | Restart server | `IF501` tetap ada setelah server dimatikan dan dinyalakan |
| 3 | `pytest` | **13 passed** |
| 4 | Alembic UTS | `current = 46cd02277451 (head)`, tabel `kategori` + `buku` |
| 4 | Seed UTS | 7 kategori, 10 buku (data asli UTS) |
| 4 | API UTS | 200/201/204/404/422 semua terbukti, `/statistik` total 10 |
| 4 | `pytest` | **9 passed** |
| 4 | UI UTS | 422 tampil di form, POST 201, DELETE 204, tanpa error JS |

---

## Bagian 1 — SQL manual

### Struktur tabel `krs`

```text
                                    Table "public.krs"
  Column  |         Type         | Nullable |             Default
----------+----------------------+----------+---------------------------------
 id       | integer              | not null | nextval('krs_id_seq'::regclass)
 nim      | character(9)         | not null |
 kode     | character varying(8) | not null |
 semester | smallint             | not null |
 nilai    | character(2)         |          |
Indexes:
    "krs_pkey" PRIMARY KEY, btree (id)
    "idx_krs_nim" btree (nim)
    "idx_krs_semester" btree (semester)
    "krs_unik" UNIQUE CONSTRAINT, btree (nim, kode, semester)
Check constraints:
    "krs_semester_check" CHECK (semester >= 1 AND semester <= 14)
Foreign-key constraints:
    "krs_kode_fkey" FOREIGN KEY (kode) REFERENCES matkul(kode) ON DELETE RESTRICT
    "krs_nim_fkey" FOREIGN KEY (nim) REFERENCES mahasiswa(nim) ON DELETE CASCADE
```

### Jumlah baris setelah `query.sql`

```text
   tabel   | jumlah
-----------+--------
 mahasiswa |      6
 matkul    |     12
 krs       |     17
(3 rows)
```

Angka 17 berasal dari 12 baris seed + 5 baris milik NIM `124140210`.

### Hasil Soal 1.1 — lima mata kuliah untuk NIM 124140210

A = 5, sehingga jumlah mata kuliah = 3 + (5 mod 3) = 3 + 2 = 5.

```text
INSERT 0 1
INSERT 0 5
    nim    |        nama        | kode  |    mata_kuliah    | sks | semester
-----------+--------------------+-------+-------------------+-----+----------
 124140210 | Farid Rizky Fauzan | IF201 | Struktur Data     |   3 |        3
 124140210 | Farid Rizky Fauzan | IF202 | Basis Data        |   3 |        3
 124140210 | Farid Rizky Fauzan | IF301 | Pemrograman Web   |   3 |        3
 124140210 | Farid Rizky Fauzan | IF302 | Jaringan Komputer |   3 |        3
 124140210 | Farid Rizky Fauzan | IF303 | Kecerdasan Buatan |   3 |        3
(5 rows)
```

### Hasil Soal 1.2 — mata kuliah SKS 3 urut nama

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

### Hasil Soal 1.2 — SELECT sebelum dan sesudah UPDATE

```text
-- sebelum
 kode  |              nama              | sks
-------+--------------------------------+-----
 IF404 | Interaksi Manusia dan Komputer |   2
(1 row)

UPDATE matkul SET sks = 3 WHERE kode = 'IF404';
UPDATE 1

-- sesudah
 kode  |              nama              | sks
-------+--------------------------------+-----
 IF404 | Interaksi Manusia dan Komputer |   3
(1 row)
```

`UPDATE 1` menunjukkan hanya satu baris yang berubah. Tanpa `WHERE`, seluruh
baris tabel akan ikut terubah. Sesudah bukti diambil, `IF404` dikembalikan ke
2 SKS agar Soal 2.1 dan 2.2 memakai data seed yang sama.

### Hasil Soal 2.1 — JOIN tiga tabel semester 3

```text
    nim    |   nama_mahasiswa   | kelas | kode  |    nama_matkul    | sks | nilai
-----------+--------------------+-------+-------+-------------------+-----+-------
 124140001 | Andi Pratama       | RA    | IF201 | Struktur Data     |   3 | A
 124140001 | Andi Pratama       | RA    | IF202 | Basis Data        |   3 | AB
 124140001 | Andi Pratama       | RA    | IF203 | Sistem Operasi    |   3 | B
 124140002 | Bunga Lestari      | RA    | IF201 | Struktur Data     |   3 | AB
 124140002 | Bunga Lestari      | RA    | IF202 | Basis Data        |   3 | A
 124140003 | Cahyo Nugroho      | RB    | IF201 | Struktur Data     |   3 | B
 124140003 | Cahyo Nugroho      | RB    | IF202 | Basis Data        |   3 | BC
 124140003 | Cahyo Nugroho      | RB    | IF203 | Sistem Operasi    |   3 | A
 124140004 | Dewi Anggraini     | RB    | IF202 | Basis Data        |   3 | A
 124140005 | Eko Saputra        | RA    | IF201 | Struktur Data     |   3 | A
 124140005 | Eko Saputra        | RA    | IF202 | Basis Data        |   3 | AB
 124140005 | Eko Saputra        | RA    | IF203 | Sistem Operasi    |   3 | A
 124140210 | Farid Rizky Fauzan | RA    | IF201 | Struktur Data     |   3 |
 124140210 | Farid Rizky Fauzan | RA    | IF202 | Basis Data        |   3 |
 124140210 | Farid Rizky Fauzan | RA    | IF301 | Pemrograman Web   |   3 |
 124140210 | Farid Rizky Fauzan | RA    | IF302 | Jaringan Komputer |   3 |
 124140210 | Farid Rizky Fauzan | RA    | IF303 | Kecerdasan Buatan |   3 |
(17 rows)
```

### Hasil Soal 2.2 — total SKS di atas 6 + B = 7

```text
    nim    |   nama_mahasiswa   | jumlah_matkul | total_sks
-----------+--------------------+---------------+-----------
 124140210 | Farid Rizky Fauzan |             5 |        15
 124140001 | Andi Pratama       |             3 |         9
 124140003 | Cahyo Nugroho      |             3 |         9
 124140005 | Eko Saputra        |             3 |         9
(4 rows)
```

Bunga Lestari dan Dewi Anggraini tidak muncul karena total SKS-nya 6, tidak
lebih besar dari 7.

### `query.sql` aman dijalankan berulang

Dijalankan dua kali berturut-turut, jumlah baris tidak bertambah:

```text
   tabel   | jumlah
-----------+--------
 mahasiswa |      6
 matkul    |     12
 krs       |     17
(3 rows)
```

### Constraint terbukti menolak data salah

```text
-- sks 9 di luar 1..6
ERROR:  new row for relation "matkul" violates check constraint "matkul_sks_check"

-- nim tidak terdaftar di mahasiswa
ERROR:  insert or update on table "krs" violates foreign key constraint "krs_nim_fkey"

-- nim+kode+semester duplikat
ERROR:  duplicate key value violates unique constraint "krs_unik"
```

---

## Bagian 2 — SQLAlchemy

### `coba.py` dijalankan pertama kali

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

### `coba.py` dijalankan ulang (idempoten)

```text
Sudah ada, tidak digandakan: <Matkul IF405 Pemrograman Mobile (3 SKS)>
Dibaca ulang dari DB: <Matkul IF405 Pemrograman Mobile (3 SKS)>
Jumlah matkul sekarang: 13
```

### `tanpa_commit.py` dijalankan dua kali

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

Kesimpulan: tanpa `db.commit()`, PostgreSQL tidak pernah menerima `IF406`.
Angka 13 hanya menunjukkan objek *pending* di dalam sesi.

---

## Bagian 3 — Alembic + FastAPI

### Riwayat migrasi

```text
$ python -m alembic history
2123484d955b -> 33b8634c638f (head), tambah kolom deskripsi
<base> -> 2123484d955b, buat tabel matkul

$ python -m alembic current
33b8634c638f (head)
```

### Struktur tabel hasil migrasi

```text
                        Table "public.matkul"
  Column   |          Type          | Nullable
-----------+------------------------+----------
 kode      | character varying(8)   | not null
 nama      | character varying(100) | not null
 sks       | integer                | not null
 deskripsi | text                   |
Indexes:
    "matkul_pkey" PRIMARY KEY, btree (kode)
```

### Status setiap endpoint

```text
GET /                       200  {'pesan': 'Server FastAPI berjalan'}
GET /matkul                 200  4 data
GET /matkul?sks=2           200  [{'kode': 'IF402', ...}]
GET /matkul/IF101           200  {'kode': 'IF101', ...}
GET /matkul/IF999           404  {'detail': 'Matkul dengan kode IF999 tidak ditemukan.'}
POST /matkul (valid)        201  {'kode': 'IF777', ...}
POST /matkul (duplikat)     409  {'detail': 'Matkul dengan kode IF777 sudah terdaftar.'}
PUT /matkul/IF777           200  {'kode': 'IF777', 'sks': 4, ...}
PUT /matkul/IF888           404  {'detail': 'Matkul dengan kode IF888 tidak ditemukan.'}
DELETE /matkul/IF777        204  b''
DELETE /matkul/IF777 (lagi) 404  {'detail': 'Matkul dengan kode IF777 tidak ditemukan.'}
POST /matkul (body salah)   422  3 error: kode, nama, sks
```

### Bukti data bertahan setelah restart

Langkah yang dilakukan:

1. `POST /matkul` dengan `{"kode":"IF501","nama":"Data Mining","sks":3}` → **201**.
2. Server dimatikan (`Stop-Process` pada proses yang memegang port 8010).
3. Cek langsung ke database tanpa server:

```text
 kode  |           nama            | sks
-------+---------------------------+-----
 IF101 | Algoritma dan Pemrograman |   3
 IF202 | Basis Data                |   3
 IF301 | Pemrograman Web           |   3
 IF402 | Keamanan Informasi        |   2
 IF501 | Data Mining               |   3
(5 rows)
```

4. Server dinyalakan ulang, lalu `GET /matkul`:

```text
SETELAH RESTART: [
  {"kode":"IF101","nama":"Algoritma dan Pemrograman","sks":3,...},
  {"kode":"IF202","nama":"Basis Data","sks":3,...},
  {"kode":"IF301","nama":"Pemrograman Web","sks":3,...},
  {"kode":"IF402","nama":"Keamanan Informasi","sks":2,...},
  {"kode":"IF501","nama":"Data Mining","sks":3,...}
]
```

`IF501` tetap ada. Berbeda dari P11, data tidak hilang saat proses berhenti.

### `pytest`

```text
$ python -m pytest -q
.............                                                            [100%]
13 passed in 6.91s
```

---

## Bagian 4 — API dan UI studi kasus UTS

### Migrasi dan isi database

```text
$ python -m alembic current
46cd02277451 (head)

$ psql -d uts_paw_124140210 -c "\dt"
 Schema |      Name       | Type  |  Owner
--------+-----------------+-------+----------
 public | alembic_version | table | postgres
 public | buku            | table | postgres
 public | kategori        | table | postgres
(3 rows)

$ psql -d uts_paw_124140210 -c "SELECT COUNT(*) FROM kategori;"
 kategori
----------
        7

$ psql -d uts_paw_124140210 -c "SELECT COUNT(*) FROM buku;"
 buku
------
   10
```

### Status setiap endpoint UTS

```text
GET /                        200  {'pesan': 'Server FastAPI berjalan'}
GET /kategori                200  7 kategori
GET /buku                    200  10 buku
GET /buku?kategori_id=1      200  2 buku
GET /buku/1                  200  Bumi Manusia
GET /buku/9999               404  {'detail': 'Buku dengan id 9999 tidak ditemukan.'}
POST /buku                   201  {'id': 11, ...}
PUT /buku/11                 200  status berubah
PUT /buku/9999               404
DELETE /buku/11              204  b''
DELETE /buku/11 (lagi)       404
POST /buku (kategori 9999)   404  kategori tidak ditemukan
POST /buku (body salah)      422  5 error: judul, penulis, tahun, status, kategori_id
GET /statistik               200  total 10 buku di 7 kategori
```

Contoh `/statistik`:

```json
[
  {"kategori_id": 7, "kategori": "Fantasi", "jumlah_buku": 1},
  {"kategori_id": 2, "kategori": "Filsafat", "jumlah_buku": 1},
  {"kategori_id": 3, "kategori": "Keuangan", "jumlah_buku": 2},
  {"kategori_id": 1, "kategori": "Pengembangan Diri", "jumlah_buku": 2},
  {"kategori_id": 5, "kategori": "Produktivitas", "jumlah_buku": 1},
  {"kategori_id": 4, "kategori": "Sejarah", "jumlah_buku": 1},
  {"kategori_id": 6, "kategori": "Teknologi", "jumlah_buku": 2}
]
```

Total 1+1+2+2+1+1+2 = **10 buku**, sama dengan `SELECT COUNT(*) FROM buku`.

### `pytest` UTS

```text
$ python -m pytest -q
.........                                                                [100%]
9 passed in 4.27s
```

### Uji UI lewat browser (Edge headless, Playwright)

```json
{
  "pesanGalat422": [
    "judul: String should have at least 1 character; penulis: String should have at least 1 character; kategori_id: Input should be greater than or equal to 1"
  ],
  "bukuBaruMunculDiKoleksi": true,
  "urlDetail": "http://127.0.0.1:5173/koleksi/12",
  "setelahHapusMasihAda": false,
  "permintaanTulis": [
    "POST 422 http://127.0.0.1:8011/buku",
    "POST 201 http://127.0.0.1:8011/buku",
    "DELETE 204 http://127.0.0.1:8011/buku/12"
  ],
  "consoleErrors": [
    "Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)"
  ]
}
```

Catatan: satu-satunya pesan di console adalah log bawaan browser untuk respons
422 yang memang sengaja dipicu (formulir dikirim kosong). Tidak ada error
JavaScript, dan tidak ada pesan CORS.

### Halaman beranda UTS memuat dari API

```text
Rak Buku Pribadi
Tema: Rak Buku Pribadi
Ada 10 buku dalam 7 kategori.
Lihat semua buku
```

Angka 10 dan 7 berasal dari `GET /buku` dan `GET /kategori`, bukan dari
`localStorage` atau `koleksi.json`.

---

## Berkas tangkapan layar

| Berkas | Isi |
|---|---|
| [`screenshots/docs-krs.png`](screenshots/docs-krs.png) | Swagger API KRS (5 endpoint `/matkul`) |
| [`screenshots/docs-uts.png`](screenshots/docs-uts.png) | Swagger API Rak Buku (7 endpoint) |
| [`screenshots/uts-koleksi.png`](screenshots/uts-koleksi.png) | Halaman koleksi berisi 10 buku dari database |
| [`screenshots/uts-tambah.png`](screenshots/uts-tambah.png) | Formulir tambah buku |
| [`screenshots/uts-validasi-422.png`](screenshots/uts-validasi-422.png) | Pesan error 422 dari FastAPI di formulir |
| [`screenshots/uts-detail.png`](screenshots/uts-detail.png) | Halaman detail buku |
| [`screenshots/uts-statistik.png`](screenshots/uts-statistik.png) | Tabel statistik per kategori |
