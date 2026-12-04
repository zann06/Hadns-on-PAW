"""main.py — API KRS dengan PostgreSQL (Bagian 3 P12).

Berbeda dari P11 yang memakai list Python, sekarang data dibaca dan ditulis
ke tabel `matkul` di PostgreSQL lewat SQLAlchemy. Skema tabel dikelola Alembic.
"""

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import get_db
from models import Matkul

app = FastAPI(
    title="API KRS — PAW Pertemuan 12",
    description="CRUD matkul dengan PostgreSQL + SQLAlchemy + Alembic.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    """Body untuk POST dan PUT."""

    kode: str = Field(
        ...,
        min_length=5,
        max_length=8,
        pattern=r"^[A-Z]{2,3}\d{3}$",
        examples=["IF101"],
    )
    nama: str = Field(..., min_length=3, max_length=100, examples=["Pemrograman Web"])
    sks: int = Field(..., ge=1, le=6, examples=[3])
    deskripsi: str | None = Field(default=None, max_length=500)

    @field_validator("kode", mode="before")
    @classmethod
    def normalisasi_kode(cls, value: object) -> object:
        return value.strip().upper() if isinstance(value, str) else value

    @field_validator("nama", mode="before")
    @classmethod
    def rapikan_nama(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value


class MatkulOut(MatkulIn):
    """Response model."""

    model_config = ConfigDict(from_attributes=True)


@app.get("/", tags=["Beranda"])
def beranda() -> dict[str, str]:
    return {"pesan": "Server FastAPI berjalan"}


@app.get("/matkul", response_model=list[MatkulOut], tags=["Matkul"])
def daftar_matkul(
    sks: int | None = Query(default=None, ge=1, le=6),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
) -> list[Matkul]:
    stmt = select(Matkul)
    if sks is not None:
        stmt = stmt.where(Matkul.sks == sks)
    stmt = stmt.order_by(Matkul.kode).limit(limit)
    return list(db.scalars(stmt).all())


@app.get("/matkul/{kode}", response_model=MatkulOut, tags=["Matkul"])
def detail_matkul(kode: str, db: Session = Depends(get_db)) -> Matkul:
    matkul = db.get(Matkul, kode.strip().upper())
    if matkul is None:
        raise HTTPException(
            status_code=404,
            detail=f"Matkul dengan kode {kode.upper()} tidak ditemukan.",
        )
    return matkul


@app.post(
    "/matkul",
    response_model=MatkulOut,
    status_code=status.HTTP_201_CREATED,
    tags=["Matkul"],
)
def tambah_matkul(payload: MatkulIn, db: Session = Depends(get_db)) -> Matkul:
    if db.get(Matkul, payload.kode) is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Matkul dengan kode {payload.kode} sudah terdaftar.",
        )
    matkul = Matkul(**payload.model_dump())
    db.add(matkul)
    db.commit()
    db.refresh(matkul)
    return matkul


@app.put("/matkul/{kode}", response_model=MatkulOut, tags=["Matkul"])
def ubah_matkul(
    kode: str, payload: MatkulIn, db: Session = Depends(get_db)
) -> Matkul:
    kode_normal = kode.strip().upper()
    matkul = db.get(Matkul, kode_normal)
    if matkul is None:
        raise HTTPException(
            status_code=404,
            detail=f"Matkul dengan kode {kode_normal} tidak ditemukan.",
        )
    if payload.kode != kode_normal:
        raise HTTPException(
            status_code=400,
            detail="Kode pada body harus sama dengan kode pada path.",
        )
    matkul.nama = payload.nama
    matkul.sks = payload.sks
    matkul.deskripsi = payload.deskripsi
    db.commit()
    db.refresh(matkul)
    return matkul


@app.delete(
    "/matkul/{kode}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Matkul"],
)
def hapus_matkul(kode: str, db: Session = Depends(get_db)) -> None:
    kode_normal = kode.strip().upper()
    matkul = db.get(Matkul, kode_normal)
    if matkul is None:
        raise HTTPException(
            status_code=404,
            detail=f"Matkul dengan kode {kode_normal} tidak ditemukan.",
        )
    db.delete(matkul)
    db.commit()
