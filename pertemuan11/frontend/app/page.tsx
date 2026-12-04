import Link from "next/link";

export default function Beranda() {
  return (
    <main>
      <h1>PAW Pertemuan 11 — FastAPI</h1>
      <p>Farid Rizky Fauzan — 124140210 — PAW RA</p>
      <p>
        Latihan FastAPI: server pertama, routing, request/response model, CRUD,
        CORS, dan halaman KRS Next.js.
      </p>

      <ul>
        <li>
          <Link href="/krs">Buka halaman KRS</Link>
        </li>
        <li>
          <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">
            Buka Swagger /docs
          </a>
        </li>
      </ul>

      <h2>Cara menjalankan</h2>
      <ol>
        <li>
          Backend: <code>cd pertemuan11/backend</code>, lalu{" "}
          <code>uvicorn main:app --reload</code>.
        </li>
        <li>
          Frontend: <code>cd pertemuan11/frontend</code>, lalu{" "}
          <code>npm run dev</code>.
        </li>
        <li>
          Buka <code>http://localhost:3000/krs</code>.
        </li>
      </ol>

      <p>
        Catatan: NIM 124140210 berakhiran 0, jadi A = 5 dan limit bawaan{" "}
        <code>GET /matkul</code> adalah 10.
      </p>
    </main>
  );
}
