# Bukti Pengujian UI — Halaman KRS

Pengujian dilakukan dengan **Microsoft Edge headless** (Playwright) terhadap
frontend `http://localhost:3000/krs` dan backend `http://localhost:8000`.

## Skenario dan hasil

| No | Skenario | Hasil |
|---|---|---|
| 1 | Buka halaman KRS | Tabel menampilkan 12 matkul dari `GET /matkul?limit=100`, tanpa pesan gagal |
| 2 | Submit form dengan `kode=IF`, `nama=A`, `sks=0` | HTTP 422; tiga pesan muncul tepat di bawah kolom kode, nama, dan SKS |
| 3 | Submit data valid `IF995` / `Sistem Tertanam` / `2` | HTTP 201; notifikasi “Matkul IF995 berhasil ditambahkan.” dan baris baru muncul |
| 4 | Klik **Ubah**, ubah SKS menjadi `3` | HTTP 200; notifikasi “Matkul IF995 berhasil diubah.” |
| 5 | Klik **Hapus** pada baris `IF995` | HTTP 204; notifikasi “Matkul IF995 berhasil dihapus.” dan baris hilang (kembali 12 baris) |

Urutan respons API yang tercatat saat pengujian:

```text
422 POST /matkul
201 POST /matkul
200 GET  /matkul?limit=100
200 GET  /matkul/IF995
200 GET  /matkul?limit=100
204 DELETE /matkul/IF995
200 GET  /matkul?limit=100
```

## Pesan 422 yang tampil di dekat kolom

Diambil langsung dari `detail[].msg` respons FastAPI, lalu dipetakan berdasarkan
`detail[].loc`:

```text
#kode-error  → Error kode: Teks terlalu pendek: String should have at least 5 characters
#nama-error  → Error nama: Teks terlalu pendek: String should have at least 3 characters
#sks-error   → Error SKS: Nilai terlalu kecil: Input should be greater than or equal to 1
```

Notifikasi umum di atas formulir:

```text
Data belum valid. Periksa pesan di bawah kolom yang ditandai.
```

## Tangkapan layar

- Halaman KRS yang sudah terhubung ke API:
  [`screenshots/krs-page.png`](screenshots/krs-page.png)
- Pesan validasi 422 di dekat kolom:
  [`screenshots/validasi-422.png`](screenshots/validasi-422.png)

## Catatan console

Saat submit data salah, browser mencatat:

```text
Failed to load resource: the server responded with a status of 422 (Unprocessable Entity)
```

Ini normal: browser mencatat setiap respons HTTP non-2xx. Yang penting, aplikasi
**menangkap** respons 422 tersebut dan menampilkan `detail[].msg` di dekat kolom,
bukan hanya menampilkan error generik.

Saat halaman dimuat normal, console **bersih** tanpa error. Sebelumnya ada pesan
`404` dari favicon; itu sudah hilang setelah `app/icon.svg` ditambahkan.
