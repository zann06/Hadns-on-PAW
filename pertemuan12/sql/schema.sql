-- =====================================================================
-- schema.sql — Skema basis data KRS
-- Mata kuliah: Pengembangan Aplikasi Web, Pertemuan 12
-- Nama : Farid Rizky Fauzan
-- NIM  : 124140210
--
-- Jalankan: psql -U postgres -d krs_124140210 -f schema.sql
-- =====================================================================

-- Tabel induk: data mahasiswa
CREATE TABLE IF NOT EXISTS mahasiswa (
    nim       CHAR(9)      PRIMARY KEY,
    nama      VARCHAR(100) NOT NULL,
    angkatan  SMALLINT     NOT NULL CHECK (angkatan BETWEEN 2000 AND 2100),
    kelas     VARCHAR(5)   NOT NULL
);

-- Tabel induk: daftar mata kuliah
CREATE TABLE IF NOT EXISTS matkul (
    kode  VARCHAR(8)   PRIMARY KEY,
    nama  VARCHAR(100) NOT NULL,
    sks   SMALLINT     NOT NULL CHECK (sks BETWEEN 1 AND 6)
);

-- Tabel penghubung: mahasiswa mengambil matkul pada semester tertentu
CREATE TABLE IF NOT EXISTS krs (
    id        SERIAL      PRIMARY KEY,
    nim       CHAR(9)     NOT NULL REFERENCES mahasiswa (nim) ON DELETE CASCADE,
    kode      VARCHAR(8)  NOT NULL REFERENCES matkul (kode) ON DELETE RESTRICT,
    semester  SMALLINT    NOT NULL CHECK (semester BETWEEN 1 AND 14),
    nilai     CHAR(2),
    CONSTRAINT krs_unik UNIQUE (nim, kode, semester)
);

-- Indeks untuk mempercepat query JOIN dan filter per mahasiswa
CREATE INDEX IF NOT EXISTS idx_krs_nim ON krs (nim);
CREATE INDEX IF NOT EXISTS idx_krs_semester ON krs (semester);
