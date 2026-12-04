"""coba.py — latihan membaca dan menulis lewat SQLAlchemy (Bagian 2).

Jalankan dari folder starter:

    python coba.py

Aman dijalankan berkali-kali: matkul yang sudah ada tidak digandakan.
"""

from sqlalchemy import select

from database import SessionLocal, engine
from models import Matkul


def main() -> None:
    with SessionLocal() as db:
        # 1) Cetak matkul ber-SKS 3, urut nama.
        print("== Matkul SKS 3 (urut nama) ==")
        stmt = (
            select(Matkul)
            .where(Matkul.sks == 3)
            .order_by(Matkul.nama.asc())
        )
        hasil = db.scalars(stmt).all()
        for matkul in hasil:
            print(f"{matkul.kode:8} {matkul.nama:35} {matkul.sks} SKS")
        print(f"Total: {len(hasil)} matkul\n")

        # 2) Tambah satu mata kuliah baru.
        kode_baru = "IF405"
        sudah_ada = db.get(Matkul, kode_baru)
        if sudah_ada is None:
            db.add(Matkul(kode=kode_baru, nama="Pemrograman Mobile", sks=3))
            db.commit()
            print(f"Ditambahkan: {kode_baru} - Pemrograman Mobile")
        else:
            print(f"Sudah ada, tidak digandakan: {sudah_ada!r}")

        # 3) Baca ulang dari database untuk membuktikan datanya benar-benar tersimpan.
        tersimpan = db.get(Matkul, kode_baru)
        print(f"Dibaca ulang dari DB: {tersimpan!r}")
        jumlah = len(db.scalars(select(Matkul)).all())
        print(f"Jumlah matkul sekarang: {jumlah}")


if __name__ == "__main__":
    main()
    engine.dispose()
