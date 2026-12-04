"""API KRS PAW Pertemuan 11 — versi dengan CORS.

Tahap ini baru berisi endpoint beranda dan konfigurasi CORS. Endpoint
/matkul akan ditambahkan pada tahap berikutnya.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="API KRS — PAW Pertemuan 11",
    description=(
        "API sederhana untuk halaman KRS. Data masih disimpan di list Python "
        "dan akan dipindahkan ke PostgreSQL pada Pertemuan 12."
    ),
    version="1.0.0",
)

# Halaman KRS Next.js berjalan di http://localhost:3000.
# Tanpa middleware ini, browser akan memblokir respons API karena CORS.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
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
