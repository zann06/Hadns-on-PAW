# Catatan Console — Sebelum dan Sesudah CORS

Pengujian dilakukan dengan **Microsoft Edge headless** (Playwright) membuka
halaman KRS di `http://localhost:3000/krs`, lalu mencatat pesan console dan
kegagalan request.

## Sebelum CORS dipasang

Backend tanpa `CORSMiddleware` dijalankan di `http://localhost:8001`, frontend
tetap di `http://localhost:3000`. Ini meniru kondisi `starter/main.py` sebelum
CORS ditambahkan.

Pesan console yang muncul:

```text
Access to fetch at 'http://localhost:8001/matkul?limit=100' from origin
'http://localhost:3000' has been blocked by CORS policy:
No 'Access-Control-Allow-Origin' header is present on the requested resource.
```

Request juga gagal di level jaringan:

```text
GET http://localhost:8001/matkul?limit=100 — net::ERR_FAILED
Failed to load resource: net::ERR_FAILED
```

Di halaman KRS, tabel tidak terisi dan muncul kartu **“Gagal memuat data”**.
Penyebabnya: browser menerapkan *same-origin policy*. Respons dari port 8001
tidak memiliki header `Access-Control-Allow-Origin`, sehingga browser menolak
memberikan respons tersebut ke JavaScript halaman di port 3000.

## Sesudah CORS dipasang

`backend/main.py` sudah memasang:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Pesan console yang muncul:

```text
[HMR] connected
[Fast Refresh] rebuilding
[Fast Refresh] done in 131ms
Failed to load resource: the server responded with a status of 404 (Not Found)
```

**Tidak ada lagi pesan CORS.** Halaman berhasil memuat 12 matkul dan tabel
terisi. Pesan `404` tersebut berasal dari request favicon bawaan browser, bukan
dari API `/matkul`; request API sendiri berhasil dengan status 200.

## Bukti header dari server

Request dengan `Origin: http://localhost:3000`:

```text
HTTP 200
access-control-allow-origin: http://localhost:3000
```

Preflight `OPTIONS /matkul`:

```text
HTTP 200
access-control-allow-origin: http://localhost:3000
access-control-allow-methods: DELETE, GET, HEAD, OPTIONS, PATCH, POST, PUT, QUERY
access-control-allow-headers: content-type
```

Request dengan origin lain (`http://localhost:4000`) tidak mendapatkan header
`access-control-allow-origin`, sehingga tetap diblokir browser. Ini membuktikan
bahwa CORS tidak terbuka untuk semua origin.

## Cara mereproduksi

1. Jalankan backend dengan CORS di port 8000:
   `cd pertemuan11/backend && uvicorn main:app --reload`
2. Jalankan frontend:
   `cd pertemuan11/frontend && npm run dev`
3. Buka `http://localhost:3000/krs`, lalu lihat tab **Console** di DevTools.
4. Untuk kondisi sebelum CORS, jalankan API tanpa middleware CORS di port 8001
   dan arahkan `NEXT_PUBLIC_API_URL=http://localhost:8001` sebelum `npm run dev`.
