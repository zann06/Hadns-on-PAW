import Link from "next/link";

import gaya from "./kartu.module.css";

export default function KartuMatkul({
  kode,
  nama,
  sks,
  onAmbil,
  nonaktif,
  sudahDiambil,
}) {
  return (
    <article className={gaya.kartu}>
      <h2 className={gaya.judul}>
        <Link href={`/matkul/${kode}`}>{nama}</Link>
      </h2>

      <p className={gaya.keterangan}>
        {kode} &middot; {sks} SKS
      </p>

      {onAmbil && (
        <button
          type="button"
          onClick={() => onAmbil({ kode, nama, sks })}
          disabled={nonaktif || sudahDiambil}
        >
          {sudahDiambil ? "Sudah diambil" : "Ambil mata kuliah"}
        </button>
      )}
    </article>
  );
}
