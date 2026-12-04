"""models.py — tabel menjadi class (Bagian 2).

Satu class = satu tabel. Satu atribut = satu kolom.
"""

from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from database import Base


class Matkul(Base):
    """Model ORM untuk tabel matkul."""

    __tablename__ = "matkul"

    kode: Mapped[str] = mapped_column(String(8), primary_key=True)
    nama: Mapped[str] = mapped_column(String(100), nullable=False)
    sks: Mapped[int] = mapped_column(Integer, nullable=False)

    def __repr__(self) -> str:
        return f"<Matkul {self.kode} {self.nama} ({self.sks} SKS)>"
