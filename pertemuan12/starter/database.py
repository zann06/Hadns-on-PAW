"""database.py — koneksi SQLAlchemy ke PostgreSQL.

Bagian 2 hands-on P12. Password TIDAK ditulis di sini, tetapi dibaca dari
berkas .env supaya tidak ikut ter-commit ke GitHub.

Salin .env.example menjadi .env lalu sesuaikan nilainya.
"""

import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

load_dotenv()

DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_HOST = os.getenv("DB_HOST", "127.0.0.1")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_NAME = os.getenv("DB_NAME", "krs_124140210")

DATABASE_URL = (
    f"postgresql+psycopg2://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

# echo=True akan mencetak setiap query SQL ke terminal, berguna saat belajar.
engine = create_engine(DATABASE_URL, echo=False, future=True)

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    """Kelas dasar untuk semua model ORM."""


def get_db():
    """Dependency FastAPI: buka sesi, tutup otomatis setelah request selesai."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
