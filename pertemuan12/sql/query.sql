-- =====================================================================
-- query.sql — Kumpulan query Tugas Praktikum Minggu 12
-- Nama : Farid Rizky Fauzan
-- NIM  : 124140210
--
-- A = digit terakhir NIM      = 0 -> dipakai 5
-- B = digit kedua dari belakang = 1
-- Jumlah matkul Soal 1.1 = 3 + (A mod 3) = 3 + (5 mod 3) = 5
-- Batas HAVING Soal 2.2  = 6 + B         = 6 + 1           = 7
--
-- Cara pakai (contoh di PostgreSQL lokal port 5433):
--   createdb -h 127.0.0.1 -p 5433 -U postgres krs_124140210
--   psql -h 127.0.0.1 -p 5433 -U postgres -d krs_124140210 -f schema.sql
--   psql -h 127.0.0.1 -p 5433 -U postgres -d krs_124140210 -f seed.sql
--   psql -h 127.0.0.1 -p 5433 -U postgres -d krs_124140210 -f query.sql
-- =====================================================================


-- ---------------------------------------------------------------------
-- BAGIAN 1.1 — Data diri
-- Tambah diri sendiri ke tabel mahasiswa, lalu ambil 3 + (A mod 3) = 5
-- mata kuliah lewat INSERT ke krs semester 3.
-- ---------------------------------------------------------------------

-- Isi tabel setelah seed:
SELECT 'mahasiswa' AS tabel, COUNT(*) AS jumlah FROM mahasiswa
UNION ALL
SELECT 'matkul', COUNT(*) FROM matkul
UNION ALL
SELECT 'krs', COUNT(*) FROM krs;

-- a) Tambah diri sendiri sebagai mahasiswa
INSERT INTO mahasiswa (nim, nama, angkatan, kelas)
VALUES ('124140210', 'Farid Rizky Fauzan', 2024, 'RA')
ON CONFLICT (nim) DO NOTHING;

-- b) Ambil 5 mata kuliah semester 3 lewat INSERT ke tabel krs
INSERT INTO krs (nim, kode, semester, nilai) VALUES
    ('124140210', 'IF301', 3, NULL),
    ('124140210', 'IF302', 3, NULL),
    ('124140210', 'IF303', 3, NULL),
    ('124140210', 'IF201', 3, NULL),
    ('124140210', 'IF202', 3, NULL)
ON CONFLICT (nim, kode, semester) DO NOTHING;

-- c) Cek hasilnya
SELECT m.nim, m.nama, k.kode, mk.nama AS mata_kuliah, mk.sks, k.semester
FROM krs k
JOIN mahasiswa m ON m.nim = k.nim
JOIN matkul mk ON mk.kode = k.kode
WHERE m.nim = '124140210'
ORDER BY k.kode;


-- ---------------------------------------------------------------------
-- BAGIAN 1.2 — Tanya data
-- Tampilkan mata kuliah ber-SKS 3 urut nama, lalu ubah SKS satu mata
-- kuliah pilihan dengan UPDATE ... WHERE. Tunjukkan SELECT sebelum
-- dan sesudah.
-- ---------------------------------------------------------------------

-- a) Mata kuliah ber-SKS 3, urut nama
SELECT kode, nama, sks
FROM matkul
WHERE sks = 3
ORDER BY nama;

-- b) SELECT sebelum UPDATE (mata kuliah pilihan: IF404)
SELECT kode, nama, sks
FROM matkul
WHERE kode = 'IF404';

-- c) UPDATE SKS satu mata kuliah pilihan
UPDATE matkul
SET sks = 3
WHERE kode = 'IF404';

-- d) SELECT sesudah UPDATE
SELECT kode, nama, sks
FROM matkul
WHERE kode = 'IF404';

-- e) Dikembalikan ke 2 SKS supaya data seed tetap sama untuk Soal 2.1
--    dan 2.2 (query.sql jadi aman dijalankan berulang).
UPDATE matkul
SET sks = 2
WHERE kode = 'IF404';

SELECT kode, nama, sks
FROM matkul
WHERE kode = 'IF404';


-- ---------------------------------------------------------------------
-- BAGIAN 2.1 — KRS lengkap
-- Nama mahasiswa, nama mata kuliah, dan SKS untuk semester 3
-- (JOIN tiga tabel).
-- ---------------------------------------------------------------------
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


-- ---------------------------------------------------------------------
-- BAGIAN 2.2 — Rekap
-- Total SKS setiap mahasiswa, hanya yang totalnya di atas 6 + B = 7
-- (GROUP BY + HAVING).
-- ---------------------------------------------------------------------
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


-- ---------------------------------------------------------------------
-- TAMBAHAN — Verifikasi constraint dan relasi
-- ---------------------------------------------------------------------
-- Constraint CHECK SKS: perintah berikut sengaja gagal (sks 9 tidak valid)
-- INSERT INTO matkul (kode, nama, sks) VALUES ('IF999', 'Uji Check', 9);

-- Foreign key: perintah berikut sengaja gagal (nim tidak terdaftar)
-- INSERT INTO krs (nim, kode, semester) VALUES ('999999999', 'IF301', 3);

-- UNIQUE: perintah berikut sengaja gagal (duplikat nim+kode+semester)
-- INSERT INTO krs (nim, kode, semester) VALUES ('124140210', 'IF301', 3);
