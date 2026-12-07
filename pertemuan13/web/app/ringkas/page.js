"use client";

import { useRef, useState } from "react";

import { ringkasTeks } from "../../lib/api";

const MIN_TEKS = 50;
const MAKS_TEKS = 4500;

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState(null);
  const [hasil, setHasil] = useState(null);
  const [suntingan, setSuntingan] = useState("");
  const kendali = useRef(null);

  const teksCukup = teks.trim().length >= MIN_TEKS;

  async function mintaRingkasan() {
    const controller = new AbortController();
    kendali.current = controller;

    setMemuat(true);
    setGalat(null);

    try {
      const data = await ringkasTeks(teks, controller.signal);

      setHasil(data);
      setSuntingan(data.poin.map((poin) => `- ${poin}`).join("\n"));
    } catch (kesalahan) {
      if (kesalahan.name === "AbortError") {
        return;
      }

      setGalat(kesalahan.message);
    } finally {
      setMemuat(false);
      kendali.current = null;
    }
  }

  function batalkan() {
    kendali.current?.abort();
  }

  return (
    <main className="ringkas">
      <h1>Ringkas pengumuman</h1>
      <p>
        Tempel teks pengumuman kampus, lalu minta ringkasan. Hasil AI berupa saran,
        periksa sebelum dipakai.
      </p>

      <label htmlFor="teks">Teks pengumuman</label>
      <textarea
        id="teks"
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        disabled={memuat}
        maxLength={MAKS_TEKS}
        placeholder="Tempel pengumuman di sini..."
      />
      <p className="hitung">
        {teks.trim().length} dari minimal {MIN_TEKS} karakter
      </p>

      <div className="aksi">
        <button
          type="button"
          onClick={mintaRingkasan}
          disabled={memuat || !teksCukup}
        >
          {memuat ? "Meringkas..." : "Ringkas"}
        </button>

        {memuat && (
          <button type="button" onClick={batalkan}>
            Batal
          </button>
        )}
      </div>

      {memuat && (
        <p className="status" role="status">
          Sedang meringkas, biasanya 5 sampai 15 detik.
        </p>
      )}

      {galat && <p role="alert">{galat}</p>}

      {hasil && !memuat && (
        <section className="hasil">
          <p className="label-ai">Dibuat AI, periksa sebelum dipakai</p>

          <ul>
            {hasil.poin.map((poin, urutan) => (
              <li key={urutan}>{poin}</li>
            ))}
          </ul>

          <p className="kategori">Kategori: {hasil.kategori}</p>

          <label htmlFor="suntingan">Hasil yang bisa diedit</label>
          <textarea
            id="suntingan"
            value={suntingan}
            onChange={(e) => setSuntingan(e.target.value)}
          />
        </section>
      )}
    </main>
  );
}
