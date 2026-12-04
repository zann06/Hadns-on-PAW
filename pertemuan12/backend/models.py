"""models.py — model ORM untuk tabel matkul (Bagian 3)."""

from sqlalchemy import Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Matkul(Base):
    """Tabel matkul: kode sebagai primary key."""

    __tablename__ = "matkul"

    kode: Mapped[str] = mapped_column(String(8), primary_key=True)
    nama: Mapped[str] = mapped_column(String(100), nullable=False)
    sks: Mapped[int] = mapped_column(Integer, nullable=False)
    deskripsi: Mapped[str | None] = mapped_column(Text, nullable=True)

    def __repr__(self) -> str:
        return f"<Matkul {self.kode} {self.nama} ({self.sks} SKS)>"
