# Bukti Pengujian API ΓÇö Pertemuan 11

Dihasilkan dengan `python capture_evidence.py` saat backend berjalan di `http://127.0.0.1:8000`.

## Bagian 1 ΓÇö Server pertama dan CORS

### GET / (endpoint beranda)

`GET http://127.0.0.1:8000/` ΓåÆ **HTTP 200**

```json
{
  "pesan": "Selamat datang di API KRS PAW Pertemuan 11",
  "status": "ok",
  "docs": "/docs",
  "redoc": "/redoc"
}
```

### GET /docs (Swagger UI)

`GET /docs` ΓåÆ **HTTP 200**

Halaman Swagger UI tersedia dan endpoint beranda bisa di-Execute lewat tombol **Try it out ΓåÆ Execute**.

### CORS ΓÇö request dari http://localhost:3000

Status: **HTTP 200**

Header `access-control-allow-origin`: `http://localhost:3000`

### CORS ΓÇö preflight OPTIONS

Status: **HTTP 200**

- `access-control-allow-origin`: `http://localhost:3000`
- `access-control-allow-methods`: `DELETE, GET, HEAD, OPTIONS, PATCH, POST, PUT, QUERY`
- `access-control-allow-headers`: `content-type`

### CORS ΓÇö origin yang tidak diizinkan

Status: **HTTP 200**

Header `access-control-allow-origin`: `None` (tidak ada, sehingga browser memblokir).

## Bagian 2 ΓÇö Routing path dan query parameter

### GET /matkul ΓÇö limit bawaan 5 + A = 10

Status: **HTTP 200**, jumlah data: **10**

- Data pertama: `{'kode': 'IF101', 'nama': 'Algoritma dan Pemrograman', 'sks': 3}`
- Data terakhir: `{'kode': 'IF402', 'nama': 'Keamanan Informasi', 'sks': 2}`

### GET /matkul?limit=3

`GET http://127.0.0.1:8000/matkul?limit=3` ΓåÆ **HTTP 200**

```json
[
  {
    "kode": "IF101",
    "nama": "Algoritma dan Pemrograman",
    "sks": 3
  },
  {
    "kode": "IF102",
    "nama": "Pemrograman Dasar",
    "sks": 3
  },
  {
    "kode": "IF201",
    "nama": "Struktur Data",
    "sks": 3
  }
]
```

### GET /matkul?sks=2

`GET http://127.0.0.1:8000/matkul?sks=2` ΓåÆ **HTTP 200**

```json
[
  {
    "kode": "IF402",
    "nama": "Keamanan Informasi",
    "sks": 2
  },
  {
    "kode": "IF403",
    "nama": "Etika Profesi",
    "sks": 2
  },
  {
    "kode": "IF404",
    "nama": "Interaksi Manusia dan Komputer",
    "sks": 2
  }
]
```

### GET /matkul?sks=tiga ΓÇö respons 422

`GET http://127.0.0.1:8000/matkul?sks=tiga` ΓåÆ **HTTP 422**

```json
{
  "detail": [
    {
      "type": "int_parsing",
      "loc": [
        "query",
        "sks"
      ],
      "msg": "Input should be a valid integer, unable to parse string as an integer",
      "input": "tiga"
    }
  ]
}
```

### GET /matkul/IF101

`GET http://127.0.0.1:8000/matkul/IF101` ΓåÆ **HTTP 200**

```json
{
  "kode": "IF101",
  "nama": "Algoritma dan Pemrograman",
  "sks": 3
}
```

### GET /matkul/IF999 ΓÇö respons 404

`GET http://127.0.0.1:8000/matkul/IF999` ΓåÆ **HTTP 404**

```json
{
  "detail": "Matkul dengan kode IF999 tidak ditemukan."
}
```

### GET /halo/Budi

`GET http://127.0.0.1:8000/halo/Budi` ΓåÆ **HTTP 200**

```json
{
  "pesan": "Halo, Budi! Selamat datang di API KRS."
}
```

## Bagian 3 ΓÇö Request dan response model

### POST /matkul ΓÇö body valid, respons 201

`POST http://127.0.0.1:8000/matkul` ΓåÆ **HTTP 201**

```json
{
  "kode": "IF998",
  "nama": "Matkul Contoh",
  "sks": 3
}
```

### POST /matkul ΓÇö kode duplikat, respons 409

`POST http://127.0.0.1:8000/matkul` ΓåÆ **HTTP 409**

```json
{
  "detail": "Matkul dengan kode IF998 sudah terdaftar."
}
```

### POST /matkul ΓÇö body salah #1: Kode terlalu pendek, nama terlalu pendek, SKS 0

Status: **HTTP 422**

| `loc` | `msg` |
|---|---|
| `['body', 'kode']` | String should have at least 5 characters |
| `['body', 'nama']` | String should have at least 3 characters |
| `['body', 'sks']` | Input should be greater than or equal to 1 |

### POST /matkul ΓÇö body salah #2: Kode tidak sesuai pola

Status: **HTTP 422**

| `loc` | `msg` |
|---|---|
| `['body', 'kode']` | String should match pattern '^[A-Z]{2,3}\d{3}$' |

### POST /matkul ΓÇö body salah #3: Nama hanya spasi

Status: **HTTP 422**

| `loc` | `msg` |
|---|---|
| `['body', 'nama']` | String should have at least 3 characters |

### POST /matkul ΓÇö body salah #4: SKS di luar batas

Status: **HTTP 422**

| `loc` | `msg` |
|---|---|
| `['body', 'sks']` | Input should be less than or equal to 6 |

### PUT /matkul/IF998 ΓÇö body valid, respons 200

`PUT http://127.0.0.1:8000/matkul/IF998` ΓåÆ **HTTP 200**

```json
{
  "kode": "IF998",
  "nama": "Matkul Diubah",
  "sks": 4
}
```

### PUT /matkul/IF997 ΓÇö kode tidak ada, respons 404

`PUT http://127.0.0.1:8000/matkul/IF997` ΓåÆ **HTTP 404**

```json
{
  "detail": "Matkul dengan kode IF997 tidak ditemukan."
}
```

## Bagian 4 ΓÇö CRUD lengkap

### GET /matkul/IF998 ΓÇö setelah diubah

`GET http://127.0.0.1:8000/matkul/IF998` ΓåÆ **HTTP 200**

```json
{
  "kode": "IF998",
  "nama": "Matkul Diubah",
  "sks": 4
}
```

### DELETE /matkul/IF998 ΓÇö respons 204

`DELETE http://127.0.0.1:8000/matkul/IF998` ΓåÆ **HTTP 204**

_Body kosong (204 No Content)._

### GET /matkul/IF998 ΓÇö setelah dihapus, respons 404

`GET http://127.0.0.1:8000/matkul/IF998` ΓåÆ **HTTP 404**

```json
{
  "detail": "Matkul dengan kode IF998 tidak ditemukan."
}
```

### DELETE /matkul/IF998 ΓÇö sudah tidak ada, respons 404

`DELETE http://127.0.0.1:8000/matkul/IF998` ΓåÆ **HTTP 404**

```json
{
  "detail": "Matkul dengan kode IF998 tidak ditemukan."
}
```

