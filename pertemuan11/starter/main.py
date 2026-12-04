"""Server FastAPI pertama untuk hands-on PAW Pertemuan 11.

Versi ini sengaja belum memasang CORS dan belum memiliki CRUD /matkul.
Jalankan dari folder ini:

    uvicorn main:app --reload

Lalu buka http://localhost:8000 dan http://localhost:8000/docs.
"""

from fastapi import FastAPI

app = FastAPI(
    title="API KRS — Pertemuan 11 (Starter)",
    description=(
        "Server FastAPI pertama sebelum CORS dan CRUD ditambahkan. "
        "Dipakai untuk latihan Bagian 1."
    ),
    version="0.1.0",
)


@app.get("/", tags=["Beranda"])
def beranda() -> dict[str, str]:
    """Endpoint beranda yang bisa di-Execute langsung dari /docs."""
    return {
        "pesan": "Selamat datang di API KRS PAW Pertemuan 11",
        "status": "ok",
        "docs": "/docs",
        "redoc": "/redoc",
    }
