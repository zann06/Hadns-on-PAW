"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  API_URL,
  ambilMatkul,
  type ApiErrorBody,
  type ApiValidationError,
  type Matkul,
} from "@/lib/api";

type FormState = {
  kode: string;
  nama: string;
  sks: string;
};

type FieldName = "kode" | "nama" | "sks";
type FieldErrors = Partial<Record<FieldName, string>>;
type Notice = {
  kind: "success" | "error" | "info";
  text: string;
};

const FORM_AWAL: FormState = { kode: "", nama: "", sks: "3" };

const HINT_VALIDASI: Record<string, string> = {
  missing: "Kolom ini wajib diisi",
  string_too_short: "Teks terlalu pendek",
  string_too_long: "Teks terlalu panjang",
  string_pattern_mismatch: "Format kode belum sesuai",
  int_parsing: "Harus berupa bilangan bulat",
  greater_than_equal: "Nilai terlalu kecil",
  less_than_equal: "Nilai terlalu besar",
};

function fieldDariLoc(loc: (string | number)[]): FieldName | null {
  const last = loc[loc.length - 1];
  return last === "kode" || last === "nama" || last === "sks" ? last : null;
}

function pesanValidasi(item: ApiValidationError): string {
  const hint = HINT_VALIDASI[item.type];
  return hint ? `${hint}: ${item.msg}` : item.msg;
}

export default function HalamanKRS() {
  const [daftar, setDaftar] = useState<Matkul[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [errorMuat, setErrorMuat] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(FORM_AWAL);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [mengirim, setMengirim] = useState(false);
  const [kodeEdit, setKodeEdit] = useState<string | null>(null);

  const muatData = useCallback(async () => {
    setMemuat(true);
    setErrorMuat(null);
    try {
      const data = await ambilMatkul(100);
      setDaftar(data);
    } catch (error) {
      setErrorMuat(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memuat data.",
      );
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatData();
  }, [muatData]);

  const totalSks = useMemo(
    () => daftar.reduce((total, item) => total + item.sks, 0),
    [daftar],
  );

  function ubahField(field: FieldName, value: string) {
    setForm((sebelumnya) => ({ ...sebelumnya, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((sebelumnya) => {
        const berikutnya = { ...sebelumnya };
        delete berikutnya[field];
        return berikutnya;
      });
    }
  }

  function resetForm() {
    setForm(FORM_AWAL);
    setFieldErrors({});
    setNotice(null);
    setKodeEdit(null);
  }

  function mulaiEdit(item: Matkul) {
    setKodeEdit(item.kode);
    setForm({ kode: item.kode, nama: item.nama, sks: String(item.sks) });
    setFieldErrors({});
    setNotice({
      kind: "info",
      text: `Mode ubah ${item.kode}. Ubah data lalu klik Simpan Perubahan.`,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function kirimForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMengirim(true);
    setFieldErrors({});
    setNotice(null);

    const payload = {
      kode: form.kode.trim().toUpperCase(),
      nama: form.nama.trim(),
      sks: Number(form.sks),
    };

    try {
      const url = kodeEdit
        ? `${API_URL}/matkul/${encodeURIComponent(kodeEdit)}`
        : `${API_URL}/matkul`;
      const response = await fetch(url, {
        method: kodeEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const hasil = (await response.json()) as Matkul;
        setNotice({
          kind: "success",
          text: kodeEdit
            ? `Matkul ${hasil.kode} berhasil diubah.`
            : `Matkul ${hasil.kode} berhasil ditambahkan.`,
        });
        setForm(FORM_AWAL);
        setKodeEdit(null);
        await muatData();
        return;
      }

      const body = (await response.json().catch(() => null)) as
        | ApiErrorBody
        | null;

      if (response.status === 422) {
        const errors: FieldErrors = {};
        if (Array.isArray(body?.detail)) {
          for (const item of body.detail) {
            const field = fieldDariLoc(item.loc);
            if (field) {
              errors[field] = pesanValidasi(item);
            }
          }
        }
        setFieldErrors(errors);
        setNotice({
          kind: "error",
          text: "Data belum valid. Periksa pesan di bawah kolom yang ditandai.",
        });
        return;
      }

      if (response.status === 409) {
        const pesan =
          typeof body?.detail === "string"
            ? body.detail
            : "Kode matkul sudah terdaftar.";
        setFieldErrors({ kode: pesan });
        setNotice({ kind: "error", text: pesan });
        return;
      }

      setNotice({
        kind: "error",
        text:
          typeof body?.detail === "string"
            ? body.detail
            : `Permintaan gagal (HTTP ${response.status}).`,
      });
    } catch {
      setNotice({
        kind: "error",
        text: `Tidak dapat terhubung ke API ${API_URL}. Pastikan server FastAPI sudah berjalan.`,
      });
    } finally {
      setMengirim(false);
    }
  }

  async function hapusMatkul(item: Matkul) {
    if (!window.confirm(`Hapus matkul ${item.kode} — ${item.nama}?`)) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/matkul/${encodeURIComponent(item.kode)}`,
        { method: "DELETE" },
      );

      if (response.status === 204) {
        setNotice({
          kind: "success",
          text: `Matkul ${item.kode} berhasil dihapus.`,
        });
        if (kodeEdit === item.kode) {
          setForm(FORM_AWAL);
          setKodeEdit(null);
          setFieldErrors({});
        }
        await muatData();
        return;
      }

      const body = (await response.json().catch(() => null)) as
        | ApiErrorBody
        | null;
      setNotice({
        kind: "error",
        text:
          typeof body?.detail === "string"
            ? body.detail
            : `Gagal menghapus matkul (HTTP ${response.status}).`,
      });
    } catch {
      setNotice({
        kind: "error",
        text: "Tidak dapat terhubung ke server FastAPI.",
      });
    }
  }

  return (
    <main className="shell">
      <header className="site-header">
        <Link className="brand" href="/">
          <span className="brand-mark">KRS</span>
          <span className="brand-copy">
            <strong>PAW · Pertemuan 11</strong>
            <span>FastAPI × Next.js</span>
          </span>
        </Link>

        <nav className="header-nav" aria-label="Navigasi utama">
          <Link className="header-link" href="/">
            Beranda
          </Link>
          <a
            className="header-link"
            href={`${API_URL}/docs`}
            target="_blank"
            rel="noreferrer"
          >
            Swagger /docs
          </a>
        </nav>
      </header>

      <div className="page-head">
        <div>
          <p className="eyebrow">Pertemuan 11 · FastAPI</p>
          <h1>Kartu Rencana Studi</h1>
          <p>
            Halaman ini memanggil API FastAPI di <code>{API_URL}</code>.
            Tambah, ubah, dan hapus matkul; pesan validasi 422 dari backend
            ditampilkan tepat di bawah kolom yang bermasalah.
          </p>
        </div>
        <div className="api-pill" title="Alamat API yang dipanggil browser">
          <span className="api-dot" />
          API: {API_URL}
        </div>
      </div>

      <div className="workspace">
        <section className="panel form-panel" aria-labelledby="form-title">
          <div className="panel-head">
            <div>
              <h2 id="form-title">
                {kodeEdit ? "Ubah Matkul" : "Tambah Matkul"}
              </h2>
              <p>
                {kodeEdit
                  ? "Kode tidak diubah; hanya nama dan SKS yang diperbarui."
                  : "Isi kode, nama, dan SKS. Kode harus unik."}
              </p>
            </div>
            <span className="mode-badge">{kodeEdit ? "PUT" : "POST"}</span>
          </div>

          {notice && (
            <div className={`alert alert-${notice.kind}`} role="status">
              {notice.text}
            </div>
          )}

          <form className="form-grid" onSubmit={kirimForm} noValidate>
            <div className="field">
              <label htmlFor="kode">
                Kode Matkul <span>contoh: IF101</span>
              </label>
              <input
                id="kode"
                className="input"
                type="text"
                value={form.kode}
                onChange={(event) => ubahField("kode", event.target.value)}
                placeholder="IF101"
                autoComplete="off"
                aria-invalid={Boolean(fieldErrors.kode)}
                aria-describedby={fieldErrors.kode ? "kode-error" : undefined}
              />
              {fieldErrors.kode && (
                <p className="field-error" id="kode-error">
                  {fieldErrors.kode}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="nama">
                Nama Matkul <span>3–100 karakter</span>
              </label>
              <input
                id="nama"
                className="input"
                type="text"
                value={form.nama}
                onChange={(event) => ubahField("nama", event.target.value)}
                placeholder="Pemrograman Web"
                autoComplete="off"
                aria-invalid={Boolean(fieldErrors.nama)}
                aria-describedby={fieldErrors.nama ? "nama-error" : undefined}
              />
              {fieldErrors.nama && (
                <p className="field-error" id="nama-error">
                  {fieldErrors.nama}
                </p>
              )}
            </div>

            <div className="field">
              <label htmlFor="sks">
                SKS <span>1–6</span>
              </label>
              <input
                id="sks"
                className="input"
                type="number"
                inputMode="numeric"
                value={form.sks}
                onChange={(event) => ubahField("sks", event.target.value)}
                placeholder="3"
                aria-invalid={Boolean(fieldErrors.sks)}
                aria-describedby={fieldErrors.sks ? "sks-error" : undefined}
              />
              {fieldErrors.sks && (
                <p className="field-error" id="sks-error">
                  {fieldErrors.sks}
                </p>
              )}
            </div>

            <div className="form-actions">
              <button
                className="btn btn-primary"
                type="submit"
                disabled={mengirim}
              >
                {mengirim
                  ? "Menyimpan..."
                  : kodeEdit
                    ? "Simpan Perubahan"
                    : "Tambah Matkul"}
              </button>
              {kodeEdit && (
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={resetForm}
                >
                  Batal
                </button>
              )}
            </div>
          </form>

          <p className="note">
            <span aria-hidden="true">ℹ</span>
            <span>
              <strong>Catatan:</strong> formulir memakai <code>noValidate</code>{" "}
              supaya data tetap dikirim ke FastAPI dan pesan dari{" "}
              <code>detail[].msg</code> (respons 422) bisa ditampilkan di dekat
              kolom.
            </span>
          </p>
        </section>

        <section className="panel table-panel" aria-labelledby="daftar-title">
          <div className="table-panel-head">
            <div>
              <h2 id="daftar-title">Daftar Matkul</h2>
              <p>Data dari GET /matkul?limit=100 (in-memory).</p>
            </div>
            <div className="table-tools">
              <span className="chip">{daftar.length} matkul</span>
              <span className="chip">{totalSks} SKS</span>
              <button
                className="btn btn-ghost btn-small"
                type="button"
                onClick={() => void muatData()}
                disabled={memuat}
              >
                Muat ulang
              </button>
            </div>
          </div>

          {errorMuat ? (
            <div className="empty-state">
              <strong>Gagal memuat data</strong>
              <p>{errorMuat}</p>
              <p>
                Pastikan backend berjalan di <code>{API_URL}</code>.
              </p>
              <button
                className="btn btn-primary btn-small"
                type="button"
                onClick={() => void muatData()}
                style={{ marginTop: 14 }}
              >
                Coba lagi
              </button>
            </div>
          ) : memuat ? (
            <div className="loading-state">
              <span className="spinner" aria-hidden="true" />
              Memuat data dari API...
            </div>
          ) : daftar.length === 0 ? (
            <div className="empty-state">
              <strong>Belum ada matkul</strong>
              <p>Tambahkan matkul pertama lewat formulir di samping.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Nama Matkul</th>
                    <th>SKS</th>
                    <th style={{ textAlign: "right" }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {daftar.map((item) => (
                    <tr key={item.kode}>
                      <td>
                        <span className="kode">{item.kode}</span>
                      </td>
                      <td className="matkul-name">{item.nama}</td>
                      <td>
                        <span className="sks-badge">{item.sks}</span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button
                            className="btn btn-ghost btn-small"
                            type="button"
                            onClick={() => mulaiEdit(item)}
                          >
                            Ubah
                          </button>
                          <button
                            className="btn btn-danger btn-small"
                            type="button"
                            onClick={() => void hapusMatkul(item)}
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="table-footer">
            <span>
              Data in-memory: hilang saat server dimatikan (P12 → PostgreSQL).
            </span>
            <a
              className="header-link"
              href={`${API_URL}/docs`}
              target="_blank"
              rel="noreferrer"
            >
              Buka /docs →
            </a>
          </div>
        </section>
      </div>

      <footer className="footer">
        <span>Farid Rizky Fauzan · 124140210 · PAW RA · Pertemuan 11</span>
        <a
          href="https://github.com/zann06/Hadns-on-PAW"
          target="_blank"
          rel="noreferrer"
        >
          Repository latihan
        </a>
      </footer>
    </main>
  );
}
