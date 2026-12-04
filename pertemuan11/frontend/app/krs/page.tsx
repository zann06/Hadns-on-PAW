"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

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

  const totalSks = daftar.reduce((total, item) => total + item.sks, 0);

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
    <main>
      <header>
        <h1>KRS — PAW Pertemuan 11</h1>
        <nav>
          <Link href="/">Beranda</Link>
          {" | "}
          <a href={`${API_URL}/docs`} target="_blank" rel="noreferrer">
            Swagger /docs
          </a>
        </nav>
      </header>

      <hr />

      <h2>Kartu Rencana Studi</h2>
      <p>API: {API_URL}</p>
      <p>Data masih disimpan di list Python (in-memory).</p>

      <section>
        <h3>{kodeEdit ? "Ubah Matkul" : "Tambah Matkul"}</h3>
        <p>
          {kodeEdit
            ? "Kode tidak diubah; hanya nama dan SKS yang diperbarui."
            : "Isi kode, nama, dan SKS. Kode harus unik."}
        </p>

        {notice && <p role="status">{notice.text}</p>}

        <form onSubmit={kirimForm} noValidate>
          <p>
            <label htmlFor="kode">Kode Matkul: </label>
            <input
              id="kode"
              type="text"
              value={form.kode}
              onChange={(event) => ubahField("kode", event.target.value)}
              placeholder="IF101"
              autoComplete="off"
              aria-invalid={Boolean(fieldErrors.kode)}
              aria-describedby={fieldErrors.kode ? "kode-error" : undefined}
            />
          </p>
          {fieldErrors.kode && (
            <p id="kode-error" role="alert">
              Error kode: {fieldErrors.kode}
            </p>
          )}

          <p>
            <label htmlFor="nama">Nama Matkul: </label>
            <input
              id="nama"
              type="text"
              value={form.nama}
              onChange={(event) => ubahField("nama", event.target.value)}
              placeholder="Pemrograman Web"
              autoComplete="off"
              aria-invalid={Boolean(fieldErrors.nama)}
              aria-describedby={fieldErrors.nama ? "nama-error" : undefined}
            />
          </p>
          {fieldErrors.nama && (
            <p id="nama-error" role="alert">
              Error nama: {fieldErrors.nama}
            </p>
          )}

          <p>
            <label htmlFor="sks">SKS: </label>
            <input
              id="sks"
              type="number"
              inputMode="numeric"
              value={form.sks}
              onChange={(event) => ubahField("sks", event.target.value)}
              placeholder="3"
              aria-invalid={Boolean(fieldErrors.sks)}
              aria-describedby={fieldErrors.sks ? "sks-error" : undefined}
            />
          </p>
          {fieldErrors.sks && (
            <p id="sks-error" role="alert">
              Error SKS: {fieldErrors.sks}
            </p>
          )}

          <p>
            <button type="submit" disabled={mengirim}>
              {mengirim
                ? "Menyimpan..."
                : kodeEdit
                  ? "Simpan Perubahan"
                  : "Tambah Matkul"}
            </button>
            {kodeEdit && (
              <button type="button" onClick={resetForm}>
                Batal
              </button>
            )}
          </p>
        </form>

        <p>
          Catatan: formulir memakai <code>noValidate</code> supaya data tetap
          dikirim ke FastAPI dan pesan dari <code>detail[].msg</code> (respons
          422) bisa ditampilkan di dekat kolom.
        </p>
      </section>

      <hr />

      <section>
        <h3>Daftar Matkul</h3>
        <p>
          {daftar.length} matkul, total {totalSks} SKS.
        </p>
        <p>
          <button
            type="button"
            onClick={() => void muatData()}
            disabled={memuat}
          >
            Muat ulang
          </button>
        </p>

        {errorMuat ? (
          <div>
            <p>Gagal memuat data: {errorMuat}</p>
            <p>
              Pastikan backend berjalan di <code>{API_URL}</code>.
            </p>
            <button type="button" onClick={() => void muatData()}>
              Coba lagi
            </button>
          </div>
        ) : memuat ? (
          <p>Memuat data...</p>
        ) : daftar.length === 0 ? (
          <p>Belum ada matkul.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Matkul</th>
                <th>SKS</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {daftar.map((item) => (
                <tr key={item.kode}>
                  <td>{item.kode}</td>
                  <td>{item.nama}</td>
                  <td>{item.sks}</td>
                  <td>
                    <button type="button" onClick={() => mulaiEdit(item)}>
                      Ubah
                    </button>{" "}
                    <button type="button" onClick={() => void hapusMatkul(item)}>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <hr />

      <footer>
        <p>Farid Rizky Fauzan — 124140210 — PAW RA</p>
        <p>
          Data in-memory: hilang saat server dimatikan (P12 → PostgreSQL).
        </p>
      </footer>
    </main>
  );
}
