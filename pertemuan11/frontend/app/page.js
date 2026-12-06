"use client";

import { useEffect, useState } from "react";

import KartuMatkul from "../components/KartuMatkul";
import { useKrs } from "../context/KrsProvider";
import { ambilMatkul } from "../lib/api";

const JUMLAH_KARTU = 5;

export default function Beranda() {
  const { ambil, diambil, totalSks, batasSks } = useKrs();
  const [daftar, setDaftar] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState(null);

  useEffect(() => {
    let dibatalkan = false;

    async function muat() {
      try {
        const data = await ambilMatkul();

        if (!dibatalkan) {
          setDaftar(data);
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
  }, []);

  if (memuat) {
    return (
      <main>
        <h1>Mata kuliah</h1>
        <p>Memuat mata kuliah...</p>
      </main>
    );
  }

  if (galat) {
    return (
      <main>
        <h1>Mata kuliah</h1>
        <p role="alert">Gagal memuat mata kuliah: {galat}</p>
      </main>
    );
  }

  const tampil = daftar.slice(0, JUMLAH_KARTU);

  return (
    <main>
      <h1>Mata kuliah</h1>

      <p>
        Total {totalSks} dari {batasSks} SKS.
      </p>

      {totalSks >= batasSks && (
        <p className="galat" role="alert">
          Batas SKS tercapai
        </p>
      )}

      {tampil.map((matkul) => (
        <KartuMatkul
          key={matkul.kode}
          kode={matkul.kode}
          nama={matkul.nama}
          sks={matkul.sks}
          onAmbil={ambil}
          nonaktif={totalSks + matkul.sks > batasSks}
          sudahDiambil={diambil.some((item) => item.kode === matkul.kode)}
        />
      ))}
    </main>
  );
}
