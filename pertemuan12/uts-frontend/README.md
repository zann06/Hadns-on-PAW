# uts-frontend — Website Rak Buku Pribadi

Website UTS (Vite + React) yang sebelumnya menyimpan koleksi di `localStorage`.
Pada Pertemuan 12 sumber datanya diganti ke API FastAPI (`uts-backend`) yang
membaca PostgreSQL, sehingga data tetap ada walaupun browser dibersihkan atau
dibuka di perangkat lain.

## Struktur yang Berubah

```
src/
├── api/koleksi.js               # BARU: pembungkus fetch + penerjemah error 422
├── context/KoleksiProvider.jsx  # DIUBAH: fetch API, bukan useLocalStorage
├── pages/Beranda.jsx            # DIUBAH: jumlah buku/kategori dari API
├── pages/Tambah.jsx             # DIUBAH: POST /buku
├── pages/Detail.jsx             # DIUBAH: DELETE /buku/{id}
└── pages/Statistik.jsx          # DIUBAH: dari data API
```

`hooks/useLocalStorage.js` masih ada di repo karena merupakan bagian dari kode
UTS asli, tetapi **sudah tidak dipakai** oleh `KoleksiProvider`.

## Menjalankan

```bash
# terminal 1 — backend
cd pertemuan12/uts-backend
python -m uvicorn main:app --port 8011

# terminal 2 — frontend
cd pertemuan12/uts-frontend
npm install
npm run dev
```

Buka <http://localhost:5173>.

## Alamat API

Alamat API diambil dari `VITE_API_URL` dengan fallback `http://127.0.0.1:8011`:

```js
export const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8011'
).replace(/\/$/, '')
```

Kalau backend berjalan di alamat lain, salin `.env.local.example` menjadi
`.env.local` lalu ubah nilainya. `.env.local` sudah masuk `.gitignore`.

CORS di backend sudah mengizinkan `http://localhost:5173` dan
`http://127.0.0.1:5173`.

## Alur Data

| Aksi di UI | Request ke API |
|---|---|
| Buka halaman mana pun | `GET /buku` + `GET /kategori` |
| Isi formulir Tambah lalu simpan | `POST /buku` |
| Buka detail buku | dari data yang sudah dimuat |
| Klik Hapus di detail | `DELETE /buku/{id}` |
| Buka halaman Statistik | dihitung dari data yang sudah dimuat |

Setiap perubahan diikuti pemuatan ulang daftar dari server, jadi tampilan selalu
sama dengan isi tabel di PostgreSQL.

## Penanganan Error Validasi

FastAPI membalas **422** dengan `detail` berupa array. `pesanError()` di
`src/api/koleksi.js` mengubahnya menjadi satu kalimat yang bisa ditampilkan:

```js
if (body && Array.isArray(body.detail)) {
  return body.detail
    .map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`)
    .join('; ')
}
```

Contoh hasil di formulir saat dikirim kosong:

```text
judul: String should have at least 1 character; penulis: String should have at
least 1 character; kategori_id: Input should be greater than or equal to 1
```

## Build Produksi

```bash
npm run build
# 43 modules transformed, dist/ siap
```
