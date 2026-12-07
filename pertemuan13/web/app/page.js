import Link from "next/link";

export default function Beranda() {
  return (
    <main>
      <h1>Ringkas Pengumuman</h1>
      <p>Alat bantu meringkas pengumuman kampus menjadi beberapa poin penting.</p>
      <p>
        <Link href="/ringkas">Buka halaman ringkas</Link>
      </p>
    </main>
  );
}
