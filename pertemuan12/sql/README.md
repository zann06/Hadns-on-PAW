# sql — Berkas SQL Bagian 1

Seluruh query Tugas Praktikum Minggu 12 dikumpulkan di
[`query.sql`](query.sql), termasuk query Bagian 1.1 sampai 1.4.

## Berkas

| Berkas | Isi |
|---|---|
| [`schema.sql`](schema.sql) | Membuat tabel `mahasiswa`, `matkul`, `krs` + constraint + indeks |
| [`seed.sql`](seed.sql) | Data awal: 5 mahasiswa, 12 matkul, 12 baris KRS |
| [`query.sql`](query.sql) | Semua query jawaban Bagian 1 dan query pengecekan |

## Urutan Menjalankan

```bash
createdb -h 127.0.0.1 -p 5432 -U postgres krs_124140210
psql -h 127.0.0.1 -p 5432 -U postgres -d krs_124140210 -f schema.sql
psql -h 127.0.0.1 -p 5432 -U postgres -d krs_124140210 -f seed.sql
psql -h 127.0.0.1 -p 5432 -U postgres -d krs_124140210 -f query.sql
```

## Skema

```text
mahasiswa                     matkul
---------                     ------
nim       CHAR(9) PK          kode  VARCHAR(8) PK
nama      VARCHAR(100)        nama  VARCHAR(100)
angkatan  SMALLINT            sks   SMALLINT
kelas     VARCHAR(5)                CHECK (sks BETWEEN 1 AND 6)
CHECK (angkatan 2000..2100)

krs
---
id        SERIAL PK
nim       CHAR(9)  FK -> mahasiswa.nim  ON DELETE CASCADE
kode      VARCHAR(8) FK -> matkul.kode  ON DELETE RESTRICT
semester  SMALLINT  CHECK (1..14)
nilai     CHAR(2) NULL
UNIQUE (nim, kode, semester)
INDEX idx_krs_nim, idx_krs_semester
```

Alasan tiap constraint:

- `CHECK sks 1..6` — SKS mata kuliah tidak mungkin 0 atau 9.
- `CHECK angkatan` dan `CHECK semester` — mencegah salah ketik tahun/semester.
- `UNIQUE (nim, kode, semester)` — satu mahasiswa tidak bisa mengambil matkul
  yang sama dua kali di semester yang sama.
- `ON DELETE CASCADE` pada `nim` — KRS tidak berguna tanpa mahasiswanya.
- `ON DELETE RESTRICT` pada `kode` — matkul yang masih dipakai tidak boleh
  dihapus agar tidak ada KRS menggantung.
- Indeks `idx_krs_nim` dan `idx_krs_semester` — query 1.3 dan 1.4 memfilter
  berdasarkan kolom itu.

## Sifat Idempoten

`schema.sql` memakai `CREATE TABLE IF NOT EXISTS` dan `seed.sql`/`query.sql`
memakai `ON CONFLICT DO NOTHING`, jadi ketiganya aman dijalankan berulang tanpa
error duplikat.

## Hasil

| Query | Hasil |
|---|---|
| 1.1 jumlah baris awal | 5 mahasiswa, 12 matkul, 12 KRS |
| 1.2 tambah diri + 3 matkul | 6 mahasiswa, 15 KRS; total SKS saya 9 |
| 1.3 JOIN semester 3 | 15 baris lengkap dengan nama mahasiswa dan nama matkul |
| 1.4 GROUP BY + HAVING > 6 | 4 mahasiswa dengan total 9 SKS |

Keluaran lengkap ada di [`../docs/bukti-uji.md`](../docs/bukti-uji.md).
