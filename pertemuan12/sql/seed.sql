-- =====================================================================
-- seed.sql — Data awal
-- Jalankan setelah schema.sql:
--   psql -U postgres -d krs_124140210 -f seed.sql
-- =====================================================================

INSERT INTO mahasiswa (nim, nama, angkatan, kelas) VALUES
    ('124140001', 'Andi Pratama',       2024, 'RA'),
    ('124140002', 'Bunga Lestari',      2024, 'RA'),
    ('124140003', 'Cahyo Nugroho',      2023, 'RB'),
    ('124140004', 'Dewi Anggraini',     2024, 'RB'),
    ('124140005', 'Eko Saputra',        2023, 'RA')
ON CONFLICT (nim) DO NOTHING;

INSERT INTO matkul (kode, nama, sks) VALUES
    ('IF101', 'Algoritma dan Pemrograman',        3),
    ('IF102', 'Pemrograman Dasar',                3),
    ('IF201', 'Struktur Data',                    3),
    ('IF202', 'Basis Data',                       3),
    ('IF203', 'Sistem Operasi',                   3),
    ('IF301', 'Pemrograman Web',                  3),
    ('IF302', 'Jaringan Komputer',                3),
    ('IF303', 'Kecerdasan Buatan',                3),
    ('IF401', 'Rekayasa Perangkat Lunak',         3),
    ('IF402', 'Keamanan Informasi',               2),
    ('IF403', 'Etika Profesi',                    2),
    ('IF404', 'Interaksi Manusia dan Komputer',   2)
ON CONFLICT (kode) DO NOTHING;

-- KRS semester 3 untuk beberapa mahasiswa
INSERT INTO krs (nim, kode, semester, nilai) VALUES
    ('124140001', 'IF201', 3, 'A'),
    ('124140001', 'IF202', 3, 'AB'),
    ('124140001', 'IF203', 3, 'B'),
    ('124140002', 'IF201', 3, 'AB'),
    ('124140002', 'IF202', 3, 'A'),
    ('124140003', 'IF201', 3, 'B'),
    ('124140003', 'IF202', 3, 'BC'),
    ('124140003', 'IF203', 3, 'A'),
    ('124140004', 'IF202', 3, 'A'),
    ('124140005', 'IF201', 3, 'A'),
    ('124140005', 'IF202', 3, 'AB'),
    ('124140005', 'IF203', 3, 'A')
ON CONFLICT (nim, kode, semester) DO NOTHING;
