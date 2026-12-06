"use client";

import { use, useEffect, useState } from "react";

import { ambilMatkulSatu } from "../../../lib/api";

export default function DetailMatkul({ params }) {
  const { kode } = use(params);
  const [matkul, setMatkul] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState(null);

  useEffect(() => {
    let dibatalkan = false;

    async function muat() {
      setMemuat(true);
      setGalat(null);

      try {
        const data = await ambilMatkulSatu(kode);

        if (!dibatalkan) {
          setMatkul(data);
        }
      } catch (kesalahan) {
        if (!dibatalkan) {
          setGalat(kesalahan.message);
        }
      } finally {
        if (!dibatalkan) {
          setMemuat(false);
        }
      }
    }

    muat();

    return () => {
      dibatalkan = true;
    };
  }, [kode]);

  if (memuat) {
    return (
      <main>
        <h1>Detail mata kuliah</h1>
        <p>Memuat mata kuliah...</p>
      </main>
    );
  }

  if (galat) {
    return (
      <main>
        <h1>Detail mata kuliah</h1>
        <p role="alert">{galat}</p>
      </main>
    );
  }

  return (
    <main>
      <h1>{matkul.nama}</h1>
      <p>Kode: {matkul.kode}</p>
      <p>Beban: {matkul.sks} SKS</p>
    </main>
  );
}
