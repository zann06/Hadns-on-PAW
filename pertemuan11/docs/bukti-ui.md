# Bukti Pengujian UI — Halaman KRS

Pengujian dilakukan dengan **Microsoft Edge headless** (Playwright) terhadap
frontend `http://localhost:3000` dan backend `http://localhost:8000`. Frontend
yang diuji adalah proyek P7 (`pertemuan11/frontend`) dalam mode produksi
(`npm run build` lalu `npm start`).

## Skenario dan hasil

| No | Skenario | Hasil |
|---|---|---|
| 1 | Buka beranda | 5 kartu matkul dari `GET /matkul?limit=100`, total awal `0 / 21 SKS` |
| 2 | Klik **Ambil mata kuliah** pada kartu pertama | Total menjadi `3 / 21 SKS`, label tombol berubah menjadi **Sudah diambil** |
| 3 | Ambil kelima kartu di beranda | Total `15 / 21 SKS` |
| 4 | Buka halaman KRS lalu ambil matkul sampai batas | Total `21 / 21 SKS`, muncul pesan **Batas SKS tercapai**, 5 tombol Ambil nonaktif |
| 5 | Submit form dengan `kode=IF`, `nama=A`, `sks=9` | Tidak dikirim ke server; tiga pesan validasi lokal muncul di bawah kolom masing-masing |
| 6 | Submit `kode=IF-101` / `Pemrograman Web` / `3` | HTTP 422; pesan pola dari FastAPI muncul di bawah kolom kode saja |
| 7 | Submit data valid `IF501` / `Data Mining` / `3` | HTTP 201; pesan “Matkul IF501 berhasil ditambahkan.”, baris baru muncul, form kosong lagi |
| 8 | Klik judul kartu di beranda | Pindah ke `/matkul/IF101`, tampil nama, kode, dan beban SKS |

Urutan respons API yang tercatat saat pengujian:

```text
200 GET  /matkul?limit=100
200 GET  /matkul?limit=100
422 POST /matkul
201 POST /matkul
200 GET  /matkul?limit=100
200 GET  /matkul/IF101
```

## Pesan 422 yang tampil di dekat kolom

Diambil langsung dari `detail[].msg` respons FastAPI, lalu dipetakan berdasarkan
`detail[].loc`:

```text
#kode  → String should match pattern '^[A-Z]{2,3}\d{3}$'
```

Pesan itu hanya dirender di bawah kolom kode. Tidak ada ringkasan yang
mengulang pesan yang sama di atas formulir.

Pesan validasi lokal (sebelum dikirim ke server):

```text
#kode  → Kode minimal 5 karakter.
#nama  → Nama minimal 3 karakter.
#sks   → SKS harus bilangan bulat 1 sampai 6.
```

## Tangkapan layar

Semua ada di [`frontend/docs/screenshots/`](../frontend/docs/screenshots/):

- `beranda.png` — beranda dengan 5 kartu dan total SKS
- `krs-batas.png` — total 21 SKS dan pesan batas tercapai
- `krs-validasi.png` — pesan validasi lokal
- `krs-422.png` — pesan 422 dari FastAPI di bawah kolom kode
- `krs-tambah.png` — pesan berhasil dan baris baru
- `detail.png` — halaman detail `/matkul/IF101`

## Catatan console

Saat submit data yang ditolak server, browser mencatat:

```text
Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
```

Ini normal: browser mencatat setiap respons HTTP non-2xx. Yang penting, aplikasi
**menangkap** respons 422 tersebut dan menampilkan `detail[].msg` di dekat kolom,
bukan hanya menampilkan error generik. Pada pengujian terakhir, itu satu-satunya
error konsol; saat halaman dimuat normal console bersih.

## Catatan versi

`package.json` meminta `next: ^15.0.0`, jadi yang terpasang adalah Next
**15.5.29**. Pada Next 15/16, `params` di halaman dinamis adalah Promise sehingga
wajib dibaca dengan `use(params)`; akses langsung masih jalan tetapi memunculkan
peringatan.
