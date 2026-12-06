"use client";

import { createContext, useContext, useReducer } from "react";

export const BATAS_SKS = 21;

const keadaanAwal = { diambil: [] };

function jumlahSks(daftar) {
  return daftar.reduce((total, matkul) => total + matkul.sks, 0);
}

function reducer(keadaan, aksi) {
  switch (aksi.type) {
    case "ambil": {
      const sudahAda = keadaan.diambil.some(
        (matkul) => matkul.kode === aksi.matkul.kode,
      );

      if (sudahAda) {
        return keadaan;
      }

      if (jumlahSks(keadaan.diambil) + aksi.matkul.sks > BATAS_SKS) {
        return keadaan;
      }

      return { diambil: [...keadaan.diambil, aksi.matkul] };
    }

    case "lepas":
      return {
        diambil: keadaan.diambil.filter((matkul) => matkul.kode !== aksi.kode),
      };

    case "kosongkan":
      return keadaanAwal;

    default:
      return keadaan;
  }
}

const KrsContext = createContext(null);

export function KrsProvider({ children }) {
  const [keadaan, dispatch] = useReducer(reducer, keadaanAwal);

  const nilai = {
    diambil: keadaan.diambil,
    totalSks: jumlahSks(keadaan.diambil),
    batasSks: BATAS_SKS,
    ambil: (matkul) => dispatch({ type: "ambil", matkul }),
    lepas: (kode) => dispatch({ type: "lepas", kode }),
    kosongkan: () => dispatch({ type: "kosongkan" }),
  };

  return <KrsContext.Provider value={nilai}>{children}</KrsContext.Provider>;
}

export function useKrs() {
  const konteks = useContext(KrsContext);

  if (!konteks) {
    throw new Error("useKrs harus dipakai di dalam KrsProvider");
  }

  return konteks;
}
