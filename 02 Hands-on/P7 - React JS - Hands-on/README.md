# Hands-on Pertemuan 7: Kerangka Kerja React JS

Membangun aplikasi KRS kecil dengan React di Next.js (App Router): komponen kartu dengan props dan CSS Modules, state total SKS, pengambilan data dengan keadaan memuat dan gagal, routing ke halaman detail, formulir terkendali, dan Context.

| Tingkat | Waktu | Yang dilatih | Sub-CPMK |
|---|---|---|---|
| Tingkat 1, Dasar | 10 menit | komponen dengan props, CSS Modules, dan `map` dengan `key` | 7.1 |
| Tingkat 2, Menengah | 15 menit | state total SKS dan pengambilan data dengan keadaan memuat dan gagal | 7.1, 7.2 |
| Tingkat 3, Tantangan | 10 menit | halaman dinamis, Link, tabel, dan formulir terkendali | 7.2 |
| Pengayaan | sisa | Context untuk total SKS di menu atas | 7.2 |

Soal ada di `Lembar Hands-on P7.pdf`. Setelah setiap tingkat, tukar laptop dengan teman sebelah untuk saling memeriksa sebelum lanjut. Berkas awal ada di `starter/`; salin foldernya, lalu kerjakan bagian bertanda `TODO`. Angka $A$ adalah digit terakhir NIM (kalau 0, pakai 5) dan $B$ digit kedua dari belakang (kalau 0, pakai 3).

## Persiapan

Butuh Node.js versi LTS. Di folder `starter/` jalankan `npm install` lalu `npm run dev`, dan buka `http://localhost:3000`. Data contoh ada di `public/matkul.json`; mulai P11 data diganti dari API FastAPI.

Solusi rujukan (`solusi/`) dan kunci (`kunci/`) dipegang pengajar dan tidak ikut di repo.

## Hasil Pengerjaan

Semua TODO di `starter/` sudah dikerjakan, dan halaman sudah tersambung ke API
FastAPI Pertemuan 11 (bukan lagi `public/matkul.json`).

| Berkas | Isi |
|---|---|
| `components/KartuMatkul.js` | `<article>` bergaya `kartu.module.css`, judul berupa `Link` ke detail |
| `components/Navigasi.js` | menu Beranda/KRS + total SKS di kanan atas |
| `app/page.js` | 5 kartu dari `GET /matkul?limit=100`, total SKS, pesan batas SKS |
| `app/matkul/[kode]/page.js` | detail matkul, `params` dibaca dengan `use(params)` |
| `app/krs/page.js` | tabel, formulir terkendali, validasi lokal, pesan 422/409 dari API |
| `context/KrsProvider.js` | `createContext` + `useReducer`, batas 21 SKS |
| `lib/api.js` | `API_URL`, `ambilMatkul`, `ambilMatkulSatu`, `tambahMatkul`, `galatPerKolom` |

Nilai dari NIM **124140210**: digit terakhir 0 sehingga **A = 5**, digit kedua
dari belakang 1 sehingga **B = 1**. Jadi jumlah kartu = 3 + (5 mod 3) = **5**,
batas SKS = 20 + 1 = **21**, dan warna utama `hsl(180, 60%, 40%)`.

### Menjalankan

```bash
# terminal 1 — backend P11
cd pertemuan11/backend
python -m uvicorn main:app --reload

# terminal 2 — frontend
cd "02 Hands-on/P7 - React JS - Hands-on/starter"
npm install
npm run dev
```

Buka `http://localhost:3000` lewat `localhost`, bukan `127.0.0.1`, karena CORS
backend hanya mengizinkan `http://localhost:3000`.

### Bukti

Tangkapan layar hasil uji ada di `starter/docs/screenshots/`: `beranda.png`,
`krs-batas.png`, `krs-validasi.png`, `krs-422.png`, `krs-tambah.png`, dan
`detail.png`.

Hasil uji terakhir (Microsoft Edge headless):

| Yang diuji | Hasil |
|---|---|
| Jumlah kartu di beranda | 5 |
| Total SKS setelah satu kartu diambil | `3 / 21 SKS` |
| Total setelah semua kartu diambil | `15 / 21 SKS` |
| Total setelah menambah dari halaman KRS | `21 / 21 SKS`, pesan “Batas SKS tercapai” |
| Validasi lokal (`IF`, `A`, `9`) | 3 pesan, satu per kolom |
| Submit `IF-101` | HTTP 422, pesan pola tampil di bawah kolom kode |
| Submit `IF501` / `Data Mining` / `3` | HTTP 201, baris baru muncul, form kosong lagi |
| Klik judul kartu | pindah ke `/matkul/IF101` |
