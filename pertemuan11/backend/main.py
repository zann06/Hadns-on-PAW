"""API KRS PAW Pertemuan 11 — routing path dan query parameter.

Data masih disimpan di list Python (in-memory). Pada Pertemuan 12 data akan
dipindahkan ke PostgreSQL.
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

# Digit terakhir NIM 124140210 adalah 0, sehingga A = 5.
A = 5
DEFAULT_LIMIT = 5 + A  # = 10

app = FastAPI(
    title="API KRS — PAW Pertemuan 11",
    description=(
        "API sederhana untuk halaman KRS. Data masih disimpan di list Python "
        "dan akan dipindahkan ke PostgreSQL pada Pertemuan 12."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Data dummy (in-memory)
# ---------------------------------------------------------------------------
matkul_list: list[dict[str, str | int]] = [
    {"kode": "IF101", "nama": "Algoritma dan Pemrograman", "sks": 3},
    {"kode": "IF102", "nama": "Pemrograman Dasar", "sks": 3},
    {"kode": "IF201", "nama": "Struktur Data", "sks": 3},
    {"kode": "IF202", "nama": "Basis Data", "sks": 3},
    {"kode": "IF203", "nama": "Sistem Operasi", "sks": 3},
    {"kode": "IF301", "nama": "Pemrograman Web", "sks": 3},
    {"kode": "IF302", "nama": "Jaringan Komputer", "sks": 3},
    {"kode": "IF303", "nama": "Kecerdasan Buatan", "sks": 3},
    {"kode": "IF401", "nama": "Rekayasa Perangkat Lunak", "sks": 3},
    {"kode": "IF402", "nama": "Keamanan Informasi", "sks": 2},
    {"kode": "IF403", "nama": "Etika Profesi", "sks": 2},
    {"kode": "IF404", "nama": "Interaksi Manusia dan Komputer", "sks": 2},
]


# ---------------------------------------------------------------------------
# Beranda dan contoh path parameter
# ---------------------------------------------------------------------------
@app.get("/", tags=["Beranda"])
def beranda() -> dict[str, str]:
    """Endpoint beranda yang bisa di-Execute langsung dari /docs."""
    return {
        "pesan": "Selamat datang di API KRS PAW Pertemuan 11",
        "status": "ok",
        "docs": "/docs",
        "redoc": "/redoc",
    }


@app.get("/halo/{nama}", tags=["Contoh"])
def halo(nama: str) -> dict[str, str]:
    """Membalas sapaan sesuai nama pada path parameter."""
    return {"pesan": f"Halo, {nama}! Selamat datang di API KRS."}


# ---------------------------------------------------------------------------
# TODO 1 — GET /matkul
# ---------------------------------------------------------------------------
@app.get("/matkul", tags=["Matkul"])
def daftar_matkul(
    sks: int | None = Query(
        default=None,
        ge=1,
        le=6,
        description="Filter jumlah SKS. Kosongkan untuk menampilkan semua.",
    ),
    limit: int = Query(
        default=DEFAULT_LIMIT,
        ge=1,
        le=100,
        description=f"Batas jumlah data (bawaan 5 + A = {DEFAULT_LIMIT}).",
    ),
) -> list[dict[str, str | int]]:
    """Mengembalikan daftar matkul, opsional difilter berdasarkan SKS."""
    data = matkul_list
    if sks is not None:
        data = [matkul for matkul in data if matkul["sks"] == sks]
    return data[:limit]


# ---------------------------------------------------------------------------
# TODO 2 — GET /matkul/{kode}
# ---------------------------------------------------------------------------
@app.get("/matkul/{kode}", tags=["Matkul"])
def detail_matkul(kode: str) -> dict[str, str | int]:
    """Mengembalikan satu matkul; 404 bila kode tidak ditemukan."""
    kode_normal = kode.strip().upper()
    for matkul in matkul_list:
        if matkul["kode"] == kode_normal:
            return matkul
    raise HTTPException(
        status_code=404,
        detail=f"Matkul dengan kode {kode_normal} tidak ditemukan.",
    )
