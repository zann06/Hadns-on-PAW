"use client";

import Link from "next/link";

import { useKrs } from "../context/KrsProvider";

export default function Navigasi() {
  const { totalSks, batasSks } = useKrs();

  return (
    <nav className="navigasi">
      <Link href="/">Beranda</Link>
      <Link href="/krs">KRS</Link>
      <span className="total-sks">
        Total {totalSks} / {batasSks} SKS
      </span>
    </nav>
  );
}
