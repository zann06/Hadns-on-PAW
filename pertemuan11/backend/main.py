"""API KRS PAW Pertemuan 11 — request dan response model.

Data masih disimpan di list Python (in-memory). Pada Pertemuan 12 data akan
dipindahkan ke PostgreSQL.
"""

from fastapi import FastAPI, HTTPException, Query, Response, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, field_validator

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
# Model request dan response
# ---------------------------------------------------------------------------
class MatkulIn(BaseModel):
    """Body yang diterima saat menambah atau mengubah matkul."""

    kode: str = Field(
        ...,
        min_length=5,
        max_length=8,
        pattern=r"^[A-Z]{2,3}\d{3}$",
        description="Kode matkul, contoh IF101. Huruf kecil otomatis di-uppercase.",
        examples=["IF101"],
    )
    nama: str = Field(
        ...,
        min_length=3,
        max_length=100,
        description="Nama matkul, 3–100 karakter.",
        examples=["Pemrograman Web"],
    )
    sks: int = Field(
        ...,
        ge=1,
        le=6,
        description="Jumlah SKS, bilangan bulat 1–6.",
        examples=[3],
    )

    @field_validator("kode", mode="before")
    @classmethod
    def normalisasi_kode(cls, value: object) -> object:
        """Buang spasi dan ubah kode menjadi huruf kapital sebelum divalidasi."""
        if isinstance(value, str):
            return value.strip().upper()
        return value

    @field_validator("nama", mode="before")
    @classmethod
    def rapikan_nama(cls, value: object) -> object:
        """Buang spasi di awal dan akhir nama sebelum divalidasi."""
        if isinstance(value, str):
            return value.strip()
        return value


class MatkulOut(MatkulIn):
    """Representasi matkul yang dikirim kembali ke klien."""

    model_config = ConfigDict(from_attributes=True)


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
@app.get("/matkul", response_model=list[MatkulOut], tags=["Matkul"])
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
@app.get("/matkul/{kode}", response_model=MatkulOut, tags=["Matkul"])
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


# ---------------------------------------------------------------------------
# POST /matkul
# ---------------------------------------------------------------------------
@app.post(
    "/matkul",
    response_model=MatkulOut,
    status_code=status.HTTP_201_CREATED,
    tags=["Matkul"],
)
def tambah_matkul(payload: MatkulIn) -> dict[str, str | int]:
    """Menambah matkul baru; kode yang sudah ada ditolak dengan 409."""
    if any(matkul["kode"] == payload.kode for matkul in matkul_list):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Matkul dengan kode {payload.kode} sudah terdaftar.",
        )

    matkul_baru = payload.model_dump()
    matkul_list.append(matkul_baru)
    return matkul_baru


# ---------------------------------------------------------------------------
# PUT /matkul/{kode}
# ---------------------------------------------------------------------------
@app.put("/matkul/{kode}", response_model=MatkulOut, tags=["Matkul"])
def ubah_matkul(kode: str, payload: MatkulIn) -> dict[str, str | int]:
    """Mengubah matkul; 404 bila kode pada path tidak ditemukan."""
    kode_normal = kode.strip().upper()
    index = next(
        (i for i, matkul in enumerate(matkul_list) if matkul["kode"] == kode_normal),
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


# ---------------------------------------------------------------------------
# DELETE /matkul/{kode}
# ---------------------------------------------------------------------------
@app.delete(
    "/matkul/{kode}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Matkul"],
)
def hapus_matkul(kode: str) -> Response:
    """Menghapus matkul; 404 bila kode tidak ditemukan."""
    kode_normal = kode.strip().upper()
    index = next(
        (i for i, matkul in enumerate(matkul_list) if matkul["kode"] == kode_normal),
        None,
    )
    if index is None:
        raise HTTPException(
            status_code=404,
            detail=f"Matkul dengan kode {kode_normal} tidak ditemukan.",
        )

    matkul_list.pop(index)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
