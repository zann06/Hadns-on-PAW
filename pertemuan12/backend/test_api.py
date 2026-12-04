"""test_api.py — pengujian otomatis API P12 (PostgreSQL + SQLAlchemy).

Jalankan dari folder backend:

    python -m pytest -v

Tes memakai database yang sama dengan aplikasi (sesuai .env). Setiap data uji
memakai kode IF9xx lalu dihapus lagi di akhir, jadi data asli tidak terganggu.
"""

import pytest
from fastapi.testclient import TestClient

from main import app

client = TestClient(app)


@pytest.fixture(scope="module", autouse=True)
def bersihkan_data_uji():
    """Pastikan kode uji tidak tertinggal dari percobaan sebelumnya."""
    for kode in ("IF990", "IF991"):
        client.delete(f"/matkul/{kode}")
    yield
    for kode in ("IF990", "IF991"):
        client.delete(f"/matkul/{kode}")


def test_beranda():
    respons = client.get("/")
    assert respons.status_code == 200
    assert respons.json() == {"pesan": "Server FastAPI berjalan"}


def test_daftar_matkul_dari_database():
    respons = client.get("/matkul")
    assert respons.status_code == 200
    data = respons.json()
    assert isinstance(data, list)
    assert len(data) > 0
    # Urut berdasarkan kode dan tiap item punya kolom hasil migrasi Alembic.
    assert [m["kode"] for m in data] == sorted(m["kode"] for m in data)
    assert "deskripsi" in data[0]


def test_filter_sks():
    respons = client.get("/matkul", params={"sks": 2})
    assert respons.status_code == 200
    assert all(m["sks"] == 2 for m in respons.json())


def test_limit():
    respons = client.get("/matkul", params={"limit": 2})
    assert respons.status_code == 200
    assert len(respons.json()) == 2


def test_query_tidak_valid_422():
    respons = client.get("/matkul", params={"sks": "tiga"})
    assert respons.status_code == 422
    assert respons.json()["detail"][0]["loc"] == ["query", "sks"]


def test_detail_ditemukan():
    respons = client.get("/matkul/IF101")
    assert respons.status_code == 200
    assert respons.json()["kode"] == "IF101"


def test_detail_tidak_ditemukan_404():
    respons = client.get("/matkul/IF999")
    assert respons.status_code == 404
    assert "tidak ditemukan" in respons.json()["detail"]


def test_post_201():
    body = {"kode": "IF990", "nama": "Matkul Uji", "sks": 3, "deskripsi": "Uji"}
    respons = client.post("/matkul", json=body)
    assert respons.status_code == 201
    assert respons.json()["kode"] == "IF990"

    # Data benar-benar tersimpan: baca ulang lewat endpoint detail.
    ulang = client.get("/matkul/IF990")
    assert ulang.status_code == 200
    assert ulang.json()["nama"] == "Matkul Uji"


def test_post_duplikat_409():
    body = {"kode": "IF990", "nama": "Matkul Uji", "sks": 3}
    respons = client.post("/matkul", json=body)
    assert respons.status_code == 409


def test_post_body_salah_422():
    respons = client.post("/matkul", json={"kode": "IF", "nama": "A", "sks": 0})
    assert respons.status_code == 422
    lokasi = {d["loc"][-1] for d in respons.json()["detail"]}
    assert lokasi == {"kode", "nama", "sks"}


def test_put_200():
    body = {"kode": "IF990", "nama": "Matkul Diubah", "sks": 4}
    respons = client.put("/matkul/IF990", json=body)
    assert respons.status_code == 200
    assert respons.json()["sks"] == 4


def test_put_tidak_ditemukan_404():
    body = {"kode": "IF991", "nama": "Tidak Ada", "sks": 3}
    respons = client.put("/matkul/IF991", json=body)
    assert respons.status_code == 404


def test_delete_204_lalu_404():
    respons = client.delete("/matkul/IF990")
    assert respons.status_code == 204
    assert respons.content == b""

    lagi = client.delete("/matkul/IF990")
    assert lagi.status_code == 404
