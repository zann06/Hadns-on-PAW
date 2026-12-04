"""tanpa_commit.py — percobaan Bagian 2 nomor 4.

Sama seperti coba.py, tetapi db.commit() sengaja dihapus.
Jalankan dua kali lalu bandingkan hasilnya:

    python tanpa_commit.py
    python tanpa_commit.py
"""

from sqlalchemy import select

from database import SessionLocal
from models import Matkul


def main() -> None:
    with SessionLocal() as db:
        kode_baru = "IF406"
        if db.get(Matkul, kode_baru) is None:
            db.add(Matkul(kode=kode_baru, nama="Cloud Computing", sks=3))
            # db.commit()  <-- SENGAJA DIHAPUS
            print(f"db.add() dipanggil untuk {kode_baru}, TANPA commit")

        jumlah = len(db.scalars(select(Matkul)).all())
        print(f"Jumlah matkul di sesi ini: {jumlah}")


if __name__ == "__main__":
    main()
