# PAW Hands-on — Pertemuan 11

Repository latihan pribadi untuk hands-on **Pengembangan Aplikasi Web (PAW)**.
Pertemuan 11 membahas **FastAPI**: server pertama, routing, request/response
model, REST, keamanan CORS, dan menghubungkan backend ke halaman KRS Next.js.

| | |
|---|---|
| **Nama** | Farid Rizky Fauzan |
| **NIM** | 124140210 |
| **Kelas** | RA |
| **Mata Kuliah** | Pengembangan Aplikasi Web |
| **Pertemuan** | 11 — Kerangka Kerja FastAPI |

## Isi Repository

```
pertemuan11/
├── backend/            # API FastAPI final (CRUD /matkul + CORS)
│   ├── main.py
│   ├── requirements.txt
│   └── test_api.py
├── starter/            # Server FastAPI pertama (sebelum CORS)
│   └── main.py
├── frontend/           # Halaman KRS Next.js yang terhubung ke API
│   ├── app/
│   └── package.json
├── docs/               # Bukti pengujian & catatan console
│   ├── bukti-uji.md
│   └── console-cors.md
├── JAWABAN.md          # Jawaban lengkap Tugas Praktikum Minggu 11
└── README.md
```

## Cara Menjalankan

### Backend

```bash
cd pertemuan11/backend
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Buka <http://localhost:8000> dan <http://localhost:8000/docs>.

### Frontend

```bash
cd pertemuan11/frontend
npm install
npm run dev
```

Buka <http://localhost:3000/krs>. Pastikan backend berjalan di port 8000.

### Pengujian

```bash
cd pertemuan11/backend
pytest -v
```

## Catatan NIM

Digit terakhir NIM **124140210** adalah **0**, sehingga nilai **A = 5**.
Batas bawaan endpoint `GET /matkul` adalah **5 + A = 10** data.

## Tautan Penting

- Jawaban tugas: [`pertemuan11/JAWABAN.md`](pertemuan11/JAWABAN.md)
- Bukti pengujian: [`pertemuan11/docs/bukti-uji.md`](pertemuan11/docs/bukti-uji.md)
- Catatan CORS: [`pertemuan11/docs/console-cors.md`](pertemuan11/docs/console-cors.md)
