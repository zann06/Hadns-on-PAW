"""seed.py — memindahkan data koleksi.json website UTS ke PostgreSQL.

Data yang diisi sama dengan data awal website UTS (Rak Buku Pribadi),
supaya terlihat jelas bahwa sumber datanya kini basis data, bukan
localStorage lagi.
"""

from sqlalchemy import select

from database import SessionLocal, engine
from models import Buku, Kategori

KATEGORI = [
    "Pengembangan Diri",
    "Filsafat",
    "Keuangan",
    "Sejarah",
    "Produktivitas",
    "Teknologi",
    "Fantasi",
]

# (judul, penulis, tahun, status, kategori)
BUKU = [
    ("Atomic Habits", "James Clear", 2018, "dimiliki", "Pengembangan Diri"),
    ("Filosofi Teras", "Henry Manampiring", 2018, "sudah dibaca", "Filsafat"),
    ("The Psychology of Money", "Morgan Housel", 2020, "sudah dibaca", "Keuangan"),
    ("Sapiens", "Yuval Noah Harari", 2011, "dimiliki", "Sejarah"),
    ("Deep Work", "Cal Newport", 2016, "sedang dibaca", "Produktivitas"),
    ("Clean Code", "Robert C. Martin", 2008, "ingin dibeli", "Teknologi"),
    ("The Beginning After the End", "TurtleMe", 2018, "ingin dibeli", "Fantasi"),
    ("Berani Tidak Disukai", "Ichiro Kishimi dan Fumitake Koga", 2013,
     "ingin dibeli", "Pengembangan Diri"),
    ("The Pragmatic Programmer", "David Thomas dan Andrew Hunt", 1999,
     "ingin dibeli", "Teknologi"),
    ("Rich Dad Poor Dad", "Robert T. Kiyosaki", 1997, "ingin dibeli", "Keuangan"),
]


def main() -> None:
    with SessionLocal() as db:
        for nama in KATEGORI:
            if db.scalar(select(Kategori).where(Kategori.nama == nama)) is None:
                db.add(Kategori(nama=nama))
        db.commit()

        peta = {k.nama: k.id for k in db.scalars(select(Kategori)).all()}

        for judul, penulis, tahun, status_baca, kategori in BUKU:
            sudah = db.scalar(
                select(Buku).where(Buku.judul == judul, Buku.penulis == penulis)
            )
            if sudah is None:
                db.add(
                    Buku(
                        judul=judul,
                        penulis=penulis,
                        tahun=tahun,
                        status=status_baca,
                        kategori_id=peta[kategori],
                    )
                )
        db.commit()

        jumlah_kategori = len(peta)
        jumlah_buku = len(db.scalars(select(Buku)).all())
        print(f"Seed selesai: {jumlah_kategori} kategori, {jumlah_buku} buku.")


if __name__ == "__main__":
    main()
    engine.dispose()
