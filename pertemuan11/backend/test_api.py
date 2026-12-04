"""Pengujian otomatis API KRS PAW Pertemuan 11.

Jalankan dari folder backend:

    pytest -v
"""

from copy import deepcopy

import pytest
from fastapi.testclient import TestClient

from main import app, matkul_list


@pytest.fixture()
def client():
    """Client uji dengan data yang dikembalikan seperti semula setelah tes."""
    snapshot = deepcopy(matkul_list)
    with TestClient(app) as test_client:
        yield test_client
    matkul_list[:] = snapshot


# ---------------------------------------------------------------------------
# Bagian 1 — beranda dan CORS
# ---------------------------------------------------------------------------
def test_beranda(client: TestClient):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert response.json()["docs"] == "/docs"


def test_cors_origin_diizinkan(client: TestClient):
    origin = "http://localhost:3000"
    response = client.get("/matkul", headers={"Origin": origin})
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin


def test_cors_preflight(client: TestClient):
    response = client.options(
        "/matkul",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://localhost:3000"
    assert "POST" in response.headers["access-control-allow-methods"]


def test_cors_origin_lain_tidak_diizinkan(client: TestClient):
    response = client.get("/matkul", headers={"Origin": "http://localhost:4000"})
    assert "access-control-allow-origin" not in response.headers


# ---------------------------------------------------------------------------
# Bagian 2 — routing dan query parameter
# ---------------------------------------------------------------------------
def test_daftar_matkul_limit_bawaan_10(client: TestClient):
    response = client.get("/matkul")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 10  # 5 + A, dengan A = 5
    assert data[0]["kode"] == "IF101"


def test_daftar_matkul_limit_dan_filter_sks(client: TestClient):
    response = client.get("/matkul", params={"limit": 3})
    assert response.status_code == 200
    assert len(response.json()) == 3

    response = client.get("/matkul", params={"sks": 2})
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 3
    assert all(matkul["sks"] == 2 for matkul in data)


def test_sks_bukan_angka_menghasilkan_422(client: TestClient):
    response = client.get("/matkul", params={"sks": "tiga"})
    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["loc"] == ["query", "sks"]
    assert "valid integer" in detail["msg"]


def test_detail_matkul_ditemukan(client: TestClient):
    response = client.get("/matkul/IF101")
    assert response.status_code == 200
    assert response.json() == {
        "kode": "IF101",
        "nama": "Algoritma dan Pemrograman",
        "sks": 3,
    }

    # Kode pada path tidak peka huruf besar/kecil.
    response = client.get("/matkul/if101")
    assert response.status_code == 200
    assert response.json()["kode"] == "IF101"


def test_detail_matkul_tidak_ditemukan(client: TestClient):
    response = client.get("/matkul/IF999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Matkul dengan kode IF999 tidak ditemukan."


def test_halo(client: TestClient):
    response = client.get("/halo/Budi")
    assert response.status_code == 200
    assert response.json()["pesan"] == "Halo, Budi! Selamat datang di API KRS."


# ---------------------------------------------------------------------------
# Bagian 3 — request/response model, POST, PUT
# ---------------------------------------------------------------------------
def test_tambah_matkul_201_dan_normalisasi(client: TestClient):
    payload = {"kode": "if999", "nama": "  Matkul Baru  ", "sks": 3}
    response = client.post("/matkul", json=payload)
    assert response.status_code == 201
    assert response.json() == {
        "kode": "IF999",
        "nama": "Matkul Baru",
        "sks": 3,
    }
    assert client.get("/matkul/IF999").status_code == 200


def test_tambah_matkul_kode_duplikat_409(client: TestClient):
    payload = {"kode": "IF101", "nama": "Algoritma Baru", "sks": 3}
    response = client.post("/matkul", json=payload)
    assert response.status_code == 409
    assert "sudah terdaftar" in response.json()["detail"]


@pytest.mark.parametrize(
    ("payload", "field", "pesan"),
    [
        (
            {"kode": "IF", "nama": "A", "sks": 0},
            "kode",
            "String should have at least 5 characters",
        ),
        (
            {"kode": "IF-101", "nama": "Pemrograman Web", "sks": 3},
            "kode",
            "String should match pattern",
        ),
        (
            {"kode": "IF999", "nama": "   ", "sks": 3},
            "nama",
            "String should have at least 3 characters",
        ),
        (
            {"kode": "IF999", "nama": "Matkul Baru", "sks": 9},
            "sks",
            "Input should be less than or equal to 6",
        ),
    ],
)
def test_body_salah_422(client: TestClient, payload, field, pesan):
    response = client.post("/matkul", json=payload)
    assert response.status_code == 422
    detail = response.json()["detail"]
    assert any(
        item["loc"] == ["body", field] and pesan in item["msg"] for item in detail
    )


def test_field_wajib_hilang_422(client: TestClient):
    response = client.post("/matkul", json={"nama": "Tanpa Kode", "sks": 3})
    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["loc"] == ["body", "kode"]
    assert detail["msg"] == "Field required"


def test_ubah_matkul_200(client: TestClient):
    payload = {"kode": "IF999", "nama": "Matkul Diubah", "sks": 4}
    client.post("/matkul", json={"kode": "IF999", "nama": "Matkul Baru", "sks": 3})
    response = client.put("/matkul/IF999", json=payload)
    assert response.status_code == 200
    assert response.json() == payload
    assert client.get("/matkul/IF999").json() == payload


def test_ubah_matkul_tidak_ditemukan_404(client: TestClient):
    payload = {"kode": "IF888", "nama": "Tidak Ada", "sks": 3}
    response = client.put("/matkul/IF888", json=payload)
    assert response.status_code == 404
    assert response.json()["detail"] == "Matkul dengan kode IF888 tidak ditemukan."


def test_ubah_matkul_kode_body_tidak_sama_400(client: TestClient):
    payload = {"kode": "IF999", "nama": "Kode Beda", "sks": 3}
    response = client.put("/matkul/IF101", json=payload)
    assert response.status_code == 400
    assert response.json()["detail"] == "Kode pada body harus sama dengan kode pada path."


# ---------------------------------------------------------------------------
# Bagian 4 — CRUD lengkap
# ---------------------------------------------------------------------------
def test_hapus_matkul_204(client: TestClient):
    response = client.delete("/matkul/IF101")
    assert response.status_code == 204
    assert response.content == b""
    assert client.get("/matkul/IF101").status_code == 404


def test_hapus_matkul_tidak_ditemukan_404(client: TestClient):
    response = client.delete("/matkul/IF999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Matkul dengan kode IF999 tidak ditemukan."


def test_openapi_memuat_semua_endpoint(client: TestClient):
    response = client.get("/openapi.json")
    assert response.status_code == 200
    paths = response.json()["paths"]
    assert "get" in paths["/matkul"]
    assert "post" in paths["/matkul"]
    assert "get" in paths["/matkul/{kode}"]
    assert "put" in paths["/matkul/{kode}"]
    assert "delete" in paths["/matkul/{kode}"]
