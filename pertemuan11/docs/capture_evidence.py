"""Mencetak bukti pengujian API dalam format Markdown.

Jalankan backend terlebih dahulu:

    uvicorn main:app --reload

Lalu dari folder docs:

    python capture_evidence.py > bukti-uji.md
"""

from __future__ import annotations

import json

import httpx

BASE_URL = "http://127.0.0.1:8000"


def cetak_judul(judul: str) -> None:
    print(f"### {judul}")
    print()


def cetak_respons(response: httpx.Response) -> None:
    print(
        f"`{response.request.method} {response.request.url}` "
        f"→ **HTTP {response.status_code}**"
    )
    print()
    if response.content:
        try:
            isi = json.dumps(response.json(), indent=2, ensure_ascii=False)
        except ValueError:
            isi = response.text
        print("```json")
        print(isi)
        print("```")
    else:
        print("_Body kosong (204 No Content)._")
    print()


def main() -> None:
    with httpx.Client(base_url=BASE_URL, timeout=10.0) as client:
        print("# Bukti Pengujian API — Pertemuan 11")
        print()
        print(
            "Dihasilkan dengan `python capture_evidence.py` saat backend "
            "berjalan di `http://127.0.0.1:8000`."
        )
        print()

        print("## Bagian 1 — Server pertama dan CORS")
        print()
        cetak_judul("GET / (endpoint beranda)")
        cetak_respons(client.get("/"))

        cetak_judul("GET /docs (Swagger UI)")
        response = client.get("/docs")
        print(f"`GET /docs` → **HTTP {response.status_code}**")
        print()
        print(
            "Halaman Swagger UI tersedia dan endpoint beranda bisa di-Execute "
            "lewat tombol **Try it out → Execute**."
        )
        print()

        cetak_judul("CORS — request dari http://localhost:3000")
        response = client.get(
            "/matkul", headers={"Origin": "http://localhost:3000"}
        )
        print(f"Status: **HTTP {response.status_code}**")
        print()
        print(
            "Header `access-control-allow-origin`: "
            f"`{response.headers.get('access-control-allow-origin')}`"
        )
        print()

        cetak_judul("CORS — preflight OPTIONS")
        response = client.options(
            "/matkul",
            headers={
                "Origin": "http://localhost:3000",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )
        print(f"Status: **HTTP {response.status_code}**")
        print()
        for header in (
            "access-control-allow-origin",
            "access-control-allow-methods",
            "access-control-allow-headers",
        ):
            print(f"- `{header}`: `{response.headers.get(header)}`")
        print()

        cetak_judul("CORS — origin yang tidak diizinkan")
        response = client.get(
            "/matkul", headers={"Origin": "http://localhost:4000"}
        )
        print(f"Status: **HTTP {response.status_code}**")
        print()
        print(
            "Header `access-control-allow-origin`: "
            f"`{response.headers.get('access-control-allow-origin')}` "
            "(tidak ada, sehingga browser memblokir)."
        )
        print()

        print("## Bagian 2 — Routing path dan query parameter")
        print()
        cetak_judul("GET /matkul — limit bawaan 5 + A = 10")
        response = client.get("/matkul")
        data = response.json()
        print(f"Status: **HTTP {response.status_code}**, jumlah data: **{len(data)}**")
        print()
        print(f"- Data pertama: `{data[0]}`")
        print(f"- Data terakhir: `{data[-1]}`")
        print()

        cetak_judul("GET /matkul?limit=3")
        cetak_respons(client.get("/matkul", params={"limit": 3}))

        cetak_judul("GET /matkul?sks=2")
        cetak_respons(client.get("/matkul", params={"sks": 2}))

        cetak_judul("GET /matkul?sks=tiga — respons 422")
        cetak_respons(client.get("/matkul", params={"sks": "tiga"}))

        cetak_judul("GET /matkul/IF101")
        cetak_respons(client.get("/matkul/IF101"))

        cetak_judul("GET /matkul/IF999 — respons 404")
        cetak_respons(client.get("/matkul/IF999"))

        cetak_judul("GET /halo/Budi")
        cetak_respons(client.get("/halo/Budi"))

        print("## Bagian 3 — Request dan response model")
        print()
        cetak_judul("POST /matkul — body valid, respons 201")
        body_valid = {"kode": "IF998", "nama": "Matkul Contoh", "sks": 3}
        cetak_respons(client.post("/matkul", json=body_valid))

        cetak_judul("POST /matkul — kode duplikat, respons 409")
        cetak_respons(client.post("/matkul", json=body_valid))

        body_salah = [
            (
                "Kode terlalu pendek, nama terlalu pendek, SKS 0",
                {"kode": "IF", "nama": "A", "sks": 0},
            ),
            (
                "Kode tidak sesuai pola",
                {"kode": "IF-101", "nama": "Pemrograman Web", "sks": 3},
            ),
            (
                "Nama hanya spasi",
                {"kode": "IF998", "nama": "   ", "sks": 3},
            ),
            (
                "SKS di luar batas",
                {"kode": "IF998", "nama": "Matkul Baru", "sks": 9},
            ),
        ]

        for nomor, (keterangan, payload) in enumerate(body_salah, start=1):
            cetak_judul(f"POST /matkul — body salah #{nomor}: {keterangan}")
            response = client.post("/matkul", json=payload)
            print(f"Status: **HTTP {response.status_code}**")
            print()
            print("| `loc` | `msg` |")
            print("|---|---|")
            for item in response.json()["detail"]:
                print(f"| `{item['loc']}` | {item['msg']} |")
            print()

        cetak_judul("PUT /matkul/IF998 — body valid, respons 200")
        body_ubah = {"kode": "IF998", "nama": "Matkul Diubah", "sks": 4}
        cetak_respons(client.put("/matkul/IF998", json=body_ubah))

        cetak_judul("PUT /matkul/IF997 — kode tidak ada, respons 404")
        body_tidak_ada = {"kode": "IF997", "nama": "Tidak Ada", "sks": 3}
        cetak_respons(client.put("/matkul/IF997", json=body_tidak_ada))

        print("## Bagian 4 — CRUD lengkap")
        print()
        cetak_judul("GET /matkul/IF998 — setelah diubah")
        cetak_respons(client.get("/matkul/IF998"))

        cetak_judul("DELETE /matkul/IF998 — respons 204")
        cetak_respons(client.delete("/matkul/IF998"))

        cetak_judul("GET /matkul/IF998 — setelah dihapus, respons 404")
        cetak_respons(client.get("/matkul/IF998"))

        cetak_judul("DELETE /matkul/IF998 — sudah tidak ada, respons 404")
        cetak_respons(client.delete("/matkul/IF998"))


if __name__ == "__main__":
    main()
