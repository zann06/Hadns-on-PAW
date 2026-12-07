"""test_api.py — pengujian otomatis API studi kasus UTS (Rak Buku).

Jalankan dari folder uts-backend:

    python -m pytest -v

Data uji memakai judul unik lalu dihapus lagi, jadi 10 buku asli tetap utuh.
"""

import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

JUDUL_UJI = "Buku Uji Otomatis"


@pytest.fixture(scope="module", autouse=True)
def bersihkan():
    hapus_sisa()
    yield
    hapus_sisa()


def hapus_sisa():
    for buku in client.get("/buku").json():
        if buku["judul"] == JUDUL_UJI:
            client.delete(f"/buku/{buku['id']}")


def test_beranda():
    assert client.get("/").json() == {"pesan": "Server FastAPI berjalan"}


def test_kategori_dari_database():
    respons = client.get("/kategori")
    assert respons.status_code == 200
    assert len(respons.json()) == 7


def test_daftar_buku():
    respons = client.get("/buku")
    assert respons.status_code == 200
    assert len(respons.json()) == 10


def test_filter_kategori():
    kategori = client.get("/kategori").json()[0]
    respons = client.get("/buku", params={"kategori_id": kategori["id"]})
    assert respons.status_code == 200
    assert all(b["kategori_id"] == kategori["id"] for b in respons.json())


def test_detail_dan_404():
    assert client.get("/buku/1").status_code == 200
    assert client.get("/buku/9999").status_code == 404


def test_post_put_delete():
    kategori_id = client.get("/kategori").json()[0]["id"]
    body = {
        "judul": JUDUL_UJI,
        "penulis": "Farid",
        "tahun": 2024,
        "status": "dimiliki",
        "kategori_id": kategori_id,
    }
    dibuat = client.post("/buku", json=body)
    assert dibuat.status_code == 201
    buku_id = dibuat.json()["id"]

    diubah = client.put(f"/buku/{buku_id}", json={**body, "status": "sudah dibaca"})
    assert diubah.status_code == 200
    assert diubah.json()["status"] == "sudah dibaca"

    assert client.delete(f"/buku/{buku_id}").status_code == 204
    assert client.delete(f"/buku/{buku_id}").status_code == 404


def test_kategori_tidak_ada_404():
    body = {
        "judul": JUDUL_UJI,
        "penulis": "Farid",
        "tahun": 2024,
        "status": "dimiliki",
        "kategori_id": 9999,
    }
    assert client.post("/buku", json=body).status_code == 404


def test_body_salah_422():
    respons = client.post(
        "/buku",
        json={
            "judul": "",
            "penulis": "",
            "tahun": 1800,
            "status": "salah",
            "kategori_id": 0,
        },
    )
    assert respons.status_code == 422
    lokasi = {d["loc"][-1] for d in respons.json()["detail"]}
    assert lokasi == {"judul", "penulis", "tahun", "status", "kategori_id"}


def test_statistik_jumlah_10():
    respons = client.get("/statistik")
    assert respons.status_code == 200
    data = respons.json()
    assert len(data) == 7
    assert sum(baris["jumlah_buku"] for baris in data) == 10


def test_saran_kategori_validasi_422():
    respons = client.post("/saran-kategori", json={"judul": "ab", "penulis": "x"})
    assert respons.status_code == 422
    lokasi = {d["loc"][-1] for d in respons.json()["detail"]}
    assert lokasi == {"judul", "penulis"}


def test_saran_kategori_mode_tiruan():
    respons = client.post(
        "/saran-kategori",
        json={"judul": "Buku Uji Saran", "penulis": "Farid"},
    )
    assert respons.status_code == 200

    body = respons.json()
    daftar = {k["nama"] for k in client.get("/kategori").json()}
    assert body["kategori"] in daftar
    assert body["alasan"]
