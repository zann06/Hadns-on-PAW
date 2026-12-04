"""models.py — tabel kategori dan buku (studi kasus UTS).

Relasi: satu kategori punya banyak buku (one-to-many).
"""

from sqlalchemy import ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class Kategori(Base):
    """Tabel kategori buku."""

    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    nama: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)

    buku: Mapped[list["Buku"]] = relationship(
        back_populates="kategori", cascade="all, delete-orphan"
    )

    def __repr__(self) -> str:
        return f"<Kategori {self.id} {self.nama}>"


class Buku(Base):
    """Tabel item: buku pada rak pribadi."""

    __tablename__ = "buku"
    __table_args__ = (
        UniqueConstraint("judul", "penulis", name="buku_judul_penulis_unik"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    judul: Mapped[str] = mapped_column(String(150), nullable=False)
    penulis: Mapped[str] = mapped_column(String(100), nullable=False)
    tahun: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="belum")
    kategori_id: Mapped[int] = mapped_column(
        ForeignKey("kategori.id", ondelete="RESTRICT"), nullable=False
    )
    catatan: Mapped[str | None] = mapped_column(Text, nullable=True)

    kategori: Mapped[Kategori] = relationship(back_populates="buku")

    def __repr__(self) -> str:
        return f"<Buku {self.id} {self.judul}>"
