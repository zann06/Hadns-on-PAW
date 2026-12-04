"""main.py — API studi kasus UTS: Rak Buku Pribadi.

Endpoint:
    GET    /kategori           daftar kategori
    GET    /buku               daftar buku (bisa filter kategori_id)
    GET    /buku/{id}          detail buku, 404 bila tidak ada
    POST   /buku               tambah buku, 201
    PUT    /buku/{id}          ubah buku, 404 bila tidak ada
    DELETE /buku/{id}          hapus buku, 204
    GET    /statistik          jumlah buku per kategori
"""

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from database import get_db
from models import Buku, Kategori

app = FastAPI(
    title="API Rak Buku Pribadi",
    description="Studi kasus UTS PAW dengan PostgreSQL + SQLAlchemy + Alembic.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class KategoriOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nama: str


class BukuIn(BaseModel):
    judul: str = Field(..., min_length=1, max_length=150)
    penulis: str = Field(..., min_length=1, max_length=100)
    tahun: int = Field(..., ge=1900, le=2100)
    status: str = Field(
        default="dimiliki",
        pattern="^(dimiliki|sudah dibaca|sedang dibaca|ingin dibeli)$",
    )
    kategori_id: int = Field(..., ge=1)
    catatan: str | None = Field(default=None, max_length=500)

    @field_validator("judul", "penulis", mode="before")
    @classmethod
    def rapikan(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value


class BukuOut(BukuIn):
    model_config = ConfigDict(from_attributes=True)

    id: int


class StatistikOut(BaseModel):
    kategori_id: int
    kategori: str
    jumlah_buku: int


@app.get("/", tags=["Beranda"])
def beranda() -> dict[str, str]:
    return {"pesan": "Server FastAPI berjalan"}


@app.get("/kategori", response_model=list[KategoriOut], tags=["Kategori"])
def daftar_kategori(db: Session = Depends(get_db)) -> list[Kategori]:
    return list(db.scalars(select(Kategori).order_by(Kategori.nama)).all())


@app.get("/buku", response_model=list[BukuOut], tags=["Buku"])
def daftar_buku(
    kategori_id: int | None = Query(default=None, ge=1),
    status_baca: str | None = Query(default=None, alias="status"),
    db: Session = Depends(get_db),
) -> list[Buku]:
    stmt = select(Buku)
    if kategori_id is not None:
        stmt = stmt.where(Buku.kategori_id == kategori_id)
    if status_baca is not None:
        stmt = stmt.where(Buku.status == status_baca)
    stmt = stmt.order_by(Buku.judul)
    return list(db.scalars(stmt).all())


@app.get("/buku/{buku_id}", response_model=BukuOut, tags=["Buku"])
def detail_buku(buku_id: int, db: Session = Depends(get_db)) -> Buku:
    buku = db.get(Buku, buku_id)
    if buku is None:
        raise HTTPException(
            status_code=404, detail=f"Buku dengan id {buku_id} tidak ditemukan."
        )
    return buku


@app.post(
    "/buku",
    response_model=BukuOut,
    status_code=status.HTTP_201_CREATED,
    tags=["Buku"],
)
def tambah_buku(payload: BukuIn, db: Session = Depends(get_db)) -> Buku:
    if db.get(Kategori, payload.kategori_id) is None:
        raise HTTPException(
            status_code=404,
            detail=f"Kategori dengan id {payload.kategori_id} tidak ditemukan.",
        )
    buku = Buku(**payload.model_dump())
    db.add(buku)
    db.commit()
    db.refresh(buku)
    return buku


@app.put("/buku/{buku_id}", response_model=BukuOut, tags=["Buku"])
def ubah_buku(
    buku_id: int, payload: BukuIn, db: Session = Depends(get_db)
) -> Buku:
    buku = db.get(Buku, buku_id)
    if buku is None:
        raise HTTPException(
            status_code=404, detail=f"Buku dengan id {buku_id} tidak ditemukan."
        )
    if db.get(Kategori, payload.kategori_id) is None:
        raise HTTPException(
            status_code=404,
            detail=f"Kategori dengan id {payload.kategori_id} tidak ditemukan.",
        )
    for field, value in payload.model_dump().items():
        setattr(buku, field, value)
    db.commit()
    db.refresh(buku)
    return buku


@app.delete(
    "/buku/{buku_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    tags=["Buku"],
)
def hapus_buku(buku_id: int, db: Session = Depends(get_db)) -> None:
    buku = db.get(Buku, buku_id)
    if buku is None:
        raise HTTPException(
            status_code=404, detail=f"Buku dengan id {buku_id} tidak ditemukan."
        )
    db.delete(buku)
    db.commit()


@app.get("/statistik", response_model=list[StatistikOut], tags=["Statistik"])
def statistik(db: Session = Depends(get_db)) -> list[dict[str, object]]:
    stmt = (
        select(
            Kategori.id.label("kategori_id"),
            Kategori.nama.label("kategori"),
            func.count(Buku.id).label("jumlah_buku"),
        )
        .join(Buku, Buku.kategori_id == Kategori.id, isouter=True)
        .group_by(Kategori.id, Kategori.nama)
        .order_by(Kategori.nama)
    )
    return [dict(row._mapping) for row in db.execute(stmt).all()]
