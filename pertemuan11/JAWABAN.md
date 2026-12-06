# Jawaban Tugas Praktikum Minggu 11 — FastAPI

| | |
|---|---|
| **Nama** | Farid Rizky Fauzan |
| **NIM** | 124140210 |
| **Kelas** | RA |
| **Mata Kuliah** | Pengembangan Aplikasi Web |
| **Pertemuan** | 11 — Kerangka Kerja FastAPI |
| **Repository** | <https://github.com/zann06/Hadns-on-PAW> |
| **Folder tugas** | `pertemuan11/` |

Digit terakhir NIM **124140210** adalah **0**, sehingga **A = 5**. Batas bawaan
`GET /matkul` adalah **5 + A = 10** data.

## Ringkasan Commit

| Bagian | Commit | Perubahan utama |
|---|---|---|
| 1.1–1.2 | [`6df8d97`](https://github.com/zann06/Hadns-on-PAW/commit/6df8d97), [`8fd148a`](https://github.com/zann06/Hadns-on-PAW/commit/8fd148a) | Server FastAPI pertama + respons beranda final |
| 1.3–1.4 | [`15cff17`](https://github.com/zann06/Hadns-on-PAW/commit/15cff17) | `CORSMiddleware` untuk `http://localhost:3000` |
| 2.1–2.4 | [`44f8e99`](https://github.com/zann06/Hadns-on-PAW/commit/44f8e99) | TODO 1, TODO 2, dan `GET /halo/{nama}` |
| 3.1–3.4 | [`682e18c`](https://github.com/zann06/Hadns-on-PAW/commit/682e18c) | `MatkulIn`/`MatkulOut`, POST 201/409, PUT 404 |
| 4.1–4.2 | [`35fca47`](https://github.com/zann06/Hadns-on-PAW/commit/35fca47) | DELETE 204 + pengujian otomatis 23 tes |
| 4.3–4.4 | [`02d2628`](https://github.com/zann06/Hadns-on-PAW/commit/02d2628) | Frontend P7 tersambung API + pemetaan error 422 |

---

# Bagian 1: Mengenal FastAPI dan Server Pertama

## 1. Jalankan server FastAPI pertama dari folder starter/hands-on P11

Kode server pertama ada di
[`pertemuan11/starter/main.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan11/starter/main.py).
Isinya membuat objek `FastAPI` lalu satu endpoint `GET /` yang mengembalikan
JSON `{"pesan": "Server FastAPI berjalan"}`.

Perintah menjalankannya:

```bash
cd pertemuan11/starter
uvicorn main:app --reload
```

`main` adalah nama modul `main.py`, `app` adalah nama objek FastAPI, dan
`--reload` membuat server otomatis restart saat file diubah. Uvicorn berjalan
di `http://127.0.0.1:8000`. Output awal yang muncul kurang lebih:

```text
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Application startup complete.
```

**Commit:** [`6df8d97` — server pertama](https://github.com/zann06/Hadns-on-PAW/commit/6df8d97), [`8fd148a` — respons beranda disamakan dengan modul](https://github.com/zann06/Hadns-on-PAW/commit/8fd148a)

## 2. Buka `/` dan `/docs`, lalu coba Execute pada endpoint beranda

`GET /` adalah endpoint beranda. Saat dibuka di browser, responsnya:

```json
{
  "pesan": "Server FastAPI berjalan"
}
```

`/docs` membuka **Swagger UI** yang dibuat otomatis oleh FastAPI dari kode
Python. Endpoint `GET /` muncul di grup **Beranda**. Saya klik **Try it out**,
lalu **Execute**, dan Swagger menampilkan:

- Request URL: `http://127.0.0.1:8000/`
- Response code: `200`
- Response body: JSON yang sama seperti di atas.

Artinya server berjalan, routing bekerja, dan dokumentasi interaktif bisa
digunakan tanpa menulis dokumentasi manual.

**Commit:** [`6df8d97` — endpoint beranda](https://github.com/zann06/Hadns-on-PAW/commit/6df8d97), [`8fd148a` — respons final](https://github.com/zann06/Hadns-on-PAW/commit/8fd148a)

## 3. Pasang CORS untuk `http://localhost:3000`

CORS dipasang di
[`pertemuan11/backend/main.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan11/backend/main.py)
dengan `CORSMiddleware`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

`allow_origins` hanya berisi alamat frontend Next.js. Saya tidak memakai `"*"`
karena halaman KRS mengirim request dari origin tertentu dan membuka semua
origin tidak diperlukan. `allow_methods` dan `allow_headers` dibuka agar GET,
POST, PUT, DELETE, serta header `Content-Type: application/json` bisa dipakai.

**Commit:** [`15cff17` — CORS localhost:3000](https://github.com/zann06/Hadns-on-PAW/commit/15cff17)

## 4. Console halaman KRS sebelum dan sesudah CORS

**Sebelum CORS**, backend tanpa middleware dijalankan di port 8001 dan halaman
KRS di `http://localhost:3000` memanggil `http://localhost:8001/matkul`.
Console browser menampilkan:

```text
Access to fetch at 'http://localhost:8001/matkul?limit=100' from origin
'http://localhost:3000' has been blocked by CORS policy:
No 'Access-Control-Allow-Origin' header is present on the requested resource.
GET http://localhost:8001/matkul?limit=100 — net::ERR_FAILED
```

Tabel KRS kosong dan muncul pesan **“Gagal memuat data”**.

**Sesudah CORS**, backend port 8000 mengirim header
`access-control-allow-origin: http://localhost:3000`. Console tidak lagi
menampilkan pesan CORS; halaman berhasil memuat 12 matkul. Pesan `404` yang
masih terlihat berasal dari favicon browser, bukan dari API.

Bukti lengkap ada di
[`docs/console-cors.md`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan11/docs/console-cors.md).

**Commit:** [`15cff17` — CORS](https://github.com/zann06/Hadns-on-PAW/commit/15cff17)

---

# Bagian 2: Routing: Path dan Query Parameter

## 1. TODO 1 — `GET /matkul` dengan query `sks` opsional dan batas bawaan 5 + A

Implementasi ada di `backend/main.py`:

```python
A = 5
DEFAULT_LIMIT = 5 + A  # = 10

@app.get("/matkul", response_model=list[MatkulOut], tags=["Matkul"])
def daftar_matkul(
    sks: int | None = Query(default=None, ge=1, le=6),
    limit: int = Query(default=DEFAULT_LIMIT, ge=1, le=100),
):
    data = matkul_list
    if sks is not None:
        data = [matkul for matkul in data if matkul["sks"] == sks]
    return data[:limit]
```

Penjelasan:

- `sks` bertipe `int | None` dan `default=None`, jadi query ini **opsional**.
  Kalau tidak diisi, semua matkul ditampilkan.
- `limit` memakai `DEFAULT_LIMIT = 5 + A = 10`, sesuai NIM saya.
- `ge` dan `le` membatasi nilai agar tidak negatif atau terlalu besar.
- Setelah difilter, list dipotong dengan `data[:limit]`.

Uji: `GET /matkul` mengembalikan **10** data (dari 12 data dummy), sedangkan
`GET /matkul?sks=2` hanya mengembalikan matkul ber-SKS 2.

**Commit:** [`44f8e99` — TODO 1](https://github.com/zann06/Hadns-on-PAW/commit/44f8e99)

## 2. TODO 2 — `GET /matkul/{kode}` yang membalas 404 bila tidak ada

```python
@app.get("/matkul/{kode}", response_model=MatkulOut, tags=["Matkul"])
def detail_matkul(kode: str):
    kode_normal = kode.strip().upper()
    for matkul in matkul_list:
        if matkul["kode"] == kode_normal:
            return matkul
    raise HTTPException(
        status_code=404,
        detail=f"Matkul dengan kode {kode_normal} tidak ditemukan.",
    )
```

Kode pada path dinormalisasi menjadi huruf kapital agar `if101` dan `IF101`
dianggap sama. Jika tidak ada yang cocok, `HTTPException` menghasilkan respons
**404** dengan `detail` yang jelas. Contoh:

```json
{
  "detail": "Matkul dengan kode IF999 tidak ditemukan."
}
```

**Commit:** [`44f8e99` — TODO 2](https://github.com/zann06/Hadns-on-PAW/commit/44f8e99)

## 3. Uji `/matkul?sks=tiga` di `/docs` dan catat respons 422

Request:

```text
GET /matkul?sks=tiga
```

Respons: **HTTP 422 Unprocessable Entity**

```json
{
  "detail": [
    {
      "type": "int_parsing",
      "loc": ["query", "sks"],
      "msg": "Input should be a valid integer, unable to parse string as an integer",
      "input": "tiga"
    }
  ]
}
```

`loc` menunjukkan bahwa kesalahan ada di **query** dengan nama **sks**.
`msg` menjelaskan bahwa nilainya harus berupa bilangan bulat. FastAPI
memvalidasi tipe query secara otomatis; saya tidak perlu menulis pengecekan
manual. Ini juga terlihat di Swagger UI saat mencoba nilai `tiga`.

**Commit:** [`44f8e99` — routing](https://github.com/zann06/Hadns-on-PAW/commit/44f8e99)

## 4. Tambahkan `GET /halo/{nama}`

```python
@app.get("/halo/{nama}", tags=["Contoh"])
def halo(nama: str):
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS."}
```

Contoh `GET /halo/Budi`:

```json
{
  "pesan": "Halo, Budi! Selamat datang di API KRS."
}
```

Endpoint ini melatih **path parameter**: nilai `Budi` diambil dari URL dan
dimasukkan ke pesan respons.

**Commit:** [`44f8e99` — /halo/{nama}](https://github.com/zann06/Hadns-on-PAW/commit/44f8e99)

---

# Bagian 3: Request dan Response Model

## 1. Tulis `MatkulIn` dan `MatkulOut` dengan aturan kode, nama, dan SKS

Aturan yang saya pakai:

| Field | Aturan |
|---|---|
| `kode` | 5–8 karakter, pola `^[A-Z]{2,3}\d{3}$` (contoh `IF101`), otomatis di-uppercase dan spasinya dibuang |
| `nama` | 3–100 karakter setelah spasi awal/akhir dibuang |
| `sks` | bilangan bulat 1–6 |

```python
class MatkulIn(BaseModel):
    kode: str = Field(..., min_length=5, max_length=8,
                      pattern=r"^[A-Z]{2,3}\d{3}$")
    nama: str = Field(..., min_length=3, max_length=100)
    sks: int = Field(..., ge=1, le=6)

    @field_validator("kode", mode="before")
    @classmethod
    def normalisasi_kode(cls, value):
        return value.strip().upper() if isinstance(value, str) else value

    @field_validator("nama", mode="before")
    @classmethod
    def rapikan_nama(cls, value):
        return value.strip() if isinstance(value, str) else value


class MatkulOut(MatkulIn):
    model_config = ConfigDict(from_attributes=True)
```

`MatkulIn` dipakai sebagai tipe body saat POST/PUT. `MatkulOut` mewarisi aturan
yang sama dan dipakai sebagai `response_model`, sehingga data yang keluar dari
API juga tervalidasi dan bentuknya konsisten. `mode="before"` membuat
normalisasi dilakukan **sebelum** pengecekan panjang/pola.

**Commit:** [`682e18c` — model](https://github.com/zann06/Hadns-on-PAW/commit/682e18c)

## 2. Tulis `POST /matkul` yang membalas 201; kode duplikat ditolak 409

```python
@app.post("/matkul", response_model=MatkulOut,
          status_code=status.HTTP_201_CREATED, tags=["Matkul"])
def tambah_matkul(payload: MatkulIn):
    if any(matkul["kode"] == payload.kode for matkul in matkul_list):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Matkul dengan kode {payload.kode} sudah terdaftar.",
        )
    matkul_baru = payload.model_dump()
    matkul_list.append(matkul_baru)
    return matkul_baru
```

`201 Created` dipakai karena request berhasil membuat resource baru. Sebelum
menambah, kode dicek dengan `any()`. Jika sudah ada, server membalas **409
Conflict** dan tidak mengubah list. `payload.model_dump()` mengubah model
Pydantic menjadi `dict` agar bisa disimpan di list Python.

Contoh respons sukses:

```json
{
  "kode": "IF998",
  "nama": "Matkul Contoh",
  "sks": 3
}
```

**Commit:** [`682e18c` — POST 201/409](https://github.com/zann06/Hadns-on-PAW/commit/682e18c)

## 3. Kirim empat body salah di `/docs`, catat `loc` dan `msg` setiap 422

| Body yang dikirim | `loc` | `msg` |
|---|---|---|
| `{"kode": "IF", "nama": "A", "sks": 0}` | `["body", "kode"]` | `String should have at least 5 characters` |
|  | `["body", "nama"]` | `String should have at least 3 characters` |
|  | `["body", "sks"]` | `Input should be greater than or equal to 1` |
| `{"kode": "IF-101", "nama": "Pemrograman Web", "sks": 3}` | `["body", "kode"]` | `String should match pattern '^[A-Z]{2,3}\d{3}$'` |
| `{"kode": "IF998", "nama": "   ", "sks": 3}` | `["body", "nama"]` | `String should have at least 3 characters` |
| `{"kode": "IF998", "nama": "Matkul Baru", "sks": 9}` | `["body", "sks"]` | `Input should be less than or equal to 6` |

Semuanya menghasilkan **HTTP 422**. `loc` menunjukkan bagian mana yang salah
(`body` lalu nama field), sedangkan `msg` menjelaskan aturan yang dilanggar.
Body pertama menghasilkan tiga error sekaligus karena ketiga field salah.
Body ketiga salah karena `"   "` dirapikan menjadi string kosong lebih dulu,
baru dicek panjangnya.

**Commit:** [`682e18c` — validasi](https://github.com/zann06/Hadns-on-PAW/commit/682e18c)

## 4. Tulis `PUT /matkul/{kode}` yang membalas 404 bila kode tidak ada

```python
@app.put("/matkul/{kode}", response_model=MatkulOut, tags=["Matkul"])
def ubah_matkul(kode: str, payload: MatkulIn):
    kode_normal = kode.strip().upper()
    index = next(
        (i for i, matkul in enumerate(matkul_list)
         if matkul["kode"] == kode_normal),
        None,
    )
    if index is None:
        raise HTTPException(
            status_code=404,
            detail=f"Matkul dengan kode {kode_normal} tidak ditemukan.",
        )
    if payload.kode != kode_normal:
        raise HTTPException(
            status_code=400,
            detail="Kode pada body harus sama dengan kode pada path.",
        )
    matkul_list[index] = payload.model_dump()
    return matkul_list[index]
```

Kode pada path dicari lebih dulu. Jika tidak ada, langsung **404**. Jika ada,
kode pada body harus sama dengan kode pada path agar identitas resource tidak
berubah; kalau berbeda, server membalas **400**. Setelah itu data diganti dan
respons **200** berisi data terbaru.

Contoh `PUT /matkul/IF997` saat kode tidak ada:

```json
{
  "detail": "Matkul dengan kode IF997 tidak ditemukan."
}
```

**Commit:** [`682e18c` — PUT 404](https://github.com/zann06/Hadns-on-PAW/commit/682e18c)

---

# Bagian 4: REST, Keamanan, dan Next.js

## 1. Lengkapi lima endpoint CRUD `/matkul`

| Method | Path | Status sukses | Status error | Fungsi |
|---|---|---|---|---|
| GET | `/matkul` | 200 | 422 (query salah) | Daftar matkul, filter `sks`, `limit` |
| GET | `/matkul/{kode}` | 200 | 404 | Detail satu matkul |
| POST | `/matkul` | 201 | 409, 422 | Tambah matkul |
| PUT | `/matkul/{kode}` | 200 | 404, 422 | Ubah matkul |
| DELETE | `/matkul/{kode}` | 204 | 404 | Hapus matkul |

Semua memakai data di `matkul_list` (list Python). `DELETE` mengembalikan
**204 No Content** karena tidak ada body yang perlu dikirim setelah penghapusan.
`POST` memakai **201 Created**, sedangkan `PUT` memakai **200 OK** karena
resource sudah ada dan diperbarui. Kode yang tidak ditemukan selalu **404**,
kode duplikat **409**, dan body tidak valid **422**.

**Commit:** [`35fca47` — CRUD lengkap](https://github.com/zann06/Hadns-on-PAW/commit/35fca47)

## 2. Uji setiap endpoint di `/docs`, termasuk data salah (422) dan kode tidak ada (404)

Pengujian otomatis ada di
[`backend/test_api.py`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan11/backend/test_api.py)
dan dijalankan dengan `python -m pytest -v`. Hasilnya **23 passed**.

| Uji | Hasil |
|---|---|
| `GET /` | 200, JSON beranda |
| `GET /matkul` | 200, 10 data (limit bawaan) |
| `GET /matkul?limit=3` | 200, 3 data |
| `GET /matkul?sks=2` | 200, hanya SKS 2 |
| `GET /matkul?sks=tiga` | 422, `loc=["query","sks"]` |
| `GET /matkul/IF101` | 200 |
| `GET /matkul/IF999` | 404 |
| `POST /matkul` valid | 201 |
| `POST /matkul` duplikat | 409 |
| `POST /matkul` body salah | 422 |
| `PUT /matkul/IF998` | 200 |
| `PUT /matkul/IF997` | 404 |
| `DELETE /matkul/IF998` | 204 |
| `DELETE /matkul/IF998` lagi | 404 |
| Preflight CORS | 200, header ACAO benar |

Bukti respons lengkap ada di
[`docs/bukti-uji.md`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan11/docs/bukti-uji.md).

**Commit:** [`35fca47` — pengujian](https://github.com/zann06/Hadns-on-PAW/commit/35fca47)

## 3. Pasang CORS untuk `http://localhost:3000`, lalu sambungkan halaman KRS P7

Backend memakai konfigurasi CORS dari Bagian 1. Frontend Next.js ada di
`pertemuan11/frontend`. Alamat API diambil dari
`NEXT_PUBLIC_API_URL` dengan fallback `http://localhost:8000`
(lihat `frontend/lib/api.js`).

Halaman `app/krs/page.js`:

- memuat data dengan `GET /matkul?limit=100`;
- menampilkan tabel kode, nama, dan SKS;
- mengirim `POST /matkul` dari formulir tambah;
- menampilkan pesan berhasil saat server membalas 201;
- menampilkan pesan galat dari `detail` saat server membalas 409 atau 422.

Frontend ini adalah proyek P7 yang dilanjutkan, bukan proyek baru. Semua TODO P7
dikerjakan di `02 Hands-on/P7 - React JS - Hands-on/starter/`, lalu hasilnya
disalin ke `pertemuan11/frontend`. Karena sumber datanya sekarang API, kode
matkul yang tampil mengikuti data backend (`IF101` dan seterusnya), bukan lagi
`IF25-22014` dari `public/matkul.json`.

Cara menjalankan:

```bash
# terminal 1
cd pertemuan11/backend
uvicorn main:app --reload

# terminal 2
cd pertemuan11/frontend
npm install
npm run dev
```

Buka `http://localhost:3000/krs`. Tangkapan layar:
[`frontend/docs/screenshots/krs-tambah.png`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan11/frontend/docs/screenshots/krs-tambah.png).

**Commit:** [`02d2628` — frontend P7 tersambung API](https://github.com/zann06/Hadns-on-PAW/commit/02d2628)

## 4. Formulir tambah menampilkan pesan dari `detail` respons 422 di dekat kolomnya

Form sengaja memakai `noValidate` agar validasi HTML browser tidak memblokir
pengiriman. Dengan begitu, data yang salah tetap dikirim ke FastAPI dan respons
422 bisa diolah. Kode inti di `lib/api.js` dan `app/krs/page.js`:

```js
export function galatPerKolom(body) {
  const hasil = {};

  if (body && Array.isArray(body.detail)) {
    for (const item of body.detail) {
      const kolom = item.loc[item.loc.length - 1];

      if (kolom === "kode" || kolom === "nama" || kolom === "sks") {
        hasil[kolom] = item.msg;
      }
    }
  }

  return hasil;
}
```

```js
if (hasil.status === 422) {
  setGalatKolom(galatPerKolom(hasil.body));
  return;
}
```

`detail` adalah array error dari Pydantic. `loc` menunjukkan lokasi error,
misalnya `["body", "kode"]`; elemen terakhirnya adalah nama field. Pesan `msg`
ditempelkan ke state `galatKolom`, lalu dirender tepat di bawah input yang
bersangkutan.

Contoh hasil di UI saat `kode=IF`, `nama=A`, `sks=9` (validasi lokal) dan saat
`kode=IF-101` (ditolak server):

```text
#kode  → Kode minimal 5 karakter.
#nama  → Nama minimal 3 karakter.
#sks   → SKS harus bilangan bulat 1 sampai 6.

#kode  → String should match pattern '^[A-Z]{2,3}\d{3}$'
```

Baris terakhir berasal dari FastAPI dan hanya tampil di bawah kolom kode, tidak
diulang sebagai ringkasan di atas formulir.

Tangkapan layar:
[`frontend/docs/screenshots/krs-422.png`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan11/frontend/docs/screenshots/krs-422.png).
Bukti pengujian UI lengkap:
[`docs/bukti-ui.md`](https://github.com/zann06/Hadns-on-PAW/blob/main/pertemuan11/docs/bukti-ui.md).

**Commit:** [`02d2628` — error 422 di form](https://github.com/zann06/Hadns-on-PAW/commit/02d2628)

---

## Catatan Penutup

Data masih disimpan di list Python, jadi semua perubahan hilang saat server
dimatikan. Pada Pertemuan 12 list tersebut akan dipindahkan ke PostgreSQL.
Seluruh kode, pengujian, dan bukti tangkapan layar ada di folder
`pertemuan11/` pada repository latihan pribadi.
