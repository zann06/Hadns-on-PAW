"use client";

import { useCallback, useEffect, useState } from "react";

import { useKrs } from "../../context/KrsProvider";
import { ambilMatkul, galatPerKolom, pesanGalat, tambahMatkul } from "../../lib/api";

const FORM_KOSONG = { kode: "", nama: "", sks: "3" };

export default function HalamanKrs() {
  const { ambil, diambil, lepas, totalSks, batasSks } = useKrs();
  const [daftar, setDaftar] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galatMuat, setGalatMuat] = useState(null);
  const [form, setForm] = useState(FORM_KOSONG);
  const [galatKolom, setGalatKolom] = useState({});
  const [pesan, setPesan] = useState(null);
  const [mengirim, setMengirim] = useState(false);

  const muatData = useCallback(async () => {
    setMemuat(true);
    setGalatMuat(null);

    try {
      const data = await ambilMatkul();
      setDaftar(data);
    } catch (kesalahan) {
      setGalatMuat(kesalahan.message);
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    muatData();
  }, [muatData]);

  function ubahKolom(kolom, nilai) {
    setForm({ ...form, [kolom]: nilai });

    if (galatKolom[kolom]) {
      const sisa = { ...galatKolom };
      delete sisa[kolom];
      setGalatKolom(sisa);
    }
  }

  function periksaForm() {
    const galat = {};

    if (form.kode.trim().length < 5) {
      galat.kode = "Kode minimal 5 karakter.";
    }

    if (form.nama.trim().length < 3) {
      galat.nama = "Nama minimal 3 karakter.";
    }

    const sks = Number(form.sks);

    if (!Number.isInteger(sks) || sks < 1 || sks > 6) {
      galat.sks = "SKS harus bilangan bulat 1 sampai 6.";
    }

    return galat;
  }

  async function kirimForm(peristiwa) {
    peristiwa.preventDefault();
    setPesan(null);

    const galatLokal = periksaForm();

    if (Object.keys(galatLokal).length > 0) {
      setGalatKolom(galatLokal);
      return;
    }

    setMengirim(true);
    setGalatKolom({});

    const hasil = await tambahMatkul({
      kode: form.kode.trim().toUpperCase(),
      nama: form.nama.trim(),
      sks: Number(form.sks),
    });

    setMengirim(false);

    if (hasil.status === 201) {
      setForm(FORM_KOSONG);
      setPesan({ jenis: "sukses", teks: `Matkul ${hasil.body.kode} berhasil ditambahkan.` });
      muatData();
      return;
    }

    if (hasil.status === 422) {
      setGalatKolom(galatPerKolom(hasil.body));
      return;
    }

    setPesan({ jenis: "galat", teks: pesanGalat(hasil.body) });
  }

  if (memuat) {
    return (
      <main>
        <h1>KRS</h1>
        <p>Memuat mata kuliah...</p>
      </main>
    );
  }

  if (galatMuat) {
    return (
      <main>
        <h1>KRS</h1>
        <p role="alert">Gagal memuat mata kuliah: {galatMuat}</p>
      </main>
    );
  }

  return (
    <main>
      <h1>KRS</h1>

      <p>
        Total {totalSks} dari {batasSks} SKS.
      </p>

      {totalSks >= batasSks && (
        <p className="galat" role="alert">
          Batas SKS tercapai
        </p>
      )}

      <h2>Mata kuliah ditawarkan</h2>

      <table>
        <thead>
          <tr>
            <th>Kode</th>
            <th>Nama</th>
            <th>SKS</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {daftar.map((matkul) => (
            <tr key={matkul.kode}>
              <td>{matkul.kode}</td>
              <td>{matkul.nama}</td>
              <td>{matkul.sks}</td>
              <td>
                {diambil.some((item) => item.kode === matkul.kode) ? (
                  <button type="button" onClick={() => lepas(matkul.kode)}>
                    Lepas
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => ambil(matkul)}
                    disabled={totalSks + matkul.sks > batasSks}
                  >
                    Ambil
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Tambah mata kuliah</h2>

      {pesan && (
        <p className={pesan.jenis === "sukses" ? "sukses" : "galat"} role="alert">
          {pesan.teks}
        </p>
      )}

      <form onSubmit={kirimForm} noValidate>
        <p>
          <label htmlFor="kode">Kode</label>
          <br />
          <input
            id="kode"
            type="text"
            value={form.kode}
            onChange={(peristiwa) => ubahKolom("kode", peristiwa.target.value)}
            placeholder="IF501"
            autoComplete="off"
          />
        </p>
        {galatKolom.kode && (
          <p className="galat" role="alert">
            {galatKolom.kode}
          </p>
        )}

        <p>
          <label htmlFor="nama">Nama</label>
          <br />
          <input
            id="nama"
            type="text"
            value={form.nama}
            onChange={(peristiwa) => ubahKolom("nama", peristiwa.target.value)}
            placeholder="Data Mining"
            autoComplete="off"
          />
        </p>
        {galatKolom.nama && (
          <p className="galat" role="alert">
            {galatKolom.nama}
          </p>
        )}

        <p>
          <label htmlFor="sks">SKS</label>
          <br />
          <input
            id="sks"
            type="number"
            value={form.sks}
            onChange={(peristiwa) => ubahKolom("sks", peristiwa.target.value)}
          />
        </p>
        {galatKolom.sks && (
          <p className="galat" role="alert">
            {galatKolom.sks}
          </p>
        )}

        <button type="submit" disabled={mengirim}>
          {mengirim ? "Menyimpan..." : "Tambah"}
        </button>
      </form>
    </main>
  );
}
