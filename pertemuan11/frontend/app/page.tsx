import Link from "next/link";

export default function Beranda() {
  return (
    <main className="shell">
      <header className="site-header">
        <Link className="brand" href="/">
          <span className="brand-mark">KRS</span>
          <span className="brand-copy">
            <strong>PAW · Pertemuan 11</strong>
            <span>FastAPI × Next.js</span>
          </span>
        </Link>

        <nav className="header-nav" aria-label="Navigasi utama">
          <Link className="header-link" href="/krs">
            Halaman KRS
          </Link>
          <a
            className="header-link"
            href="http://localhost:8000/docs"
            target="_blank"
            rel="noreferrer"
          >
            Swagger /docs
          </a>
        </nav>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">Hands-on PAW · Pertemuan 11</p>
          <h1>
            Halaman KRS yang terhubung ke <em>FastAPI</em>.
          </h1>
          <p className="lede">
            Latihan membuat REST API dengan FastAPI, validasi request/response
            menggunakan Pydantic, CORS untuk Next.js, lalu menghubungkan halaman
            KRS ke lima endpoint CRUD <code>/matkul</code>.
          </p>

          <div className="hero-actions">
            <Link className="btn btn-primary" href="/krs">
              Buka Halaman KRS
            </Link>
            <a
              className="btn btn-ghost"
              href="http://localhost:8000/docs"
              target="_blank"
              rel="noreferrer"
            >
              Coba API di /docs
            </a>
          </div>

          <div className="stat-grid" aria-label="Ringkasan tugas">
            <div className="stat">
              <span>NIM</span>
              <strong>124140210</strong>
            </div>
            <div className="stat">
              <span>Nilai A</span>
              <strong>5</strong>
            </div>
            <div className="stat">
              <span>Limit bawaan</span>
              <strong>10</strong>
            </div>
          </div>
        </div>

        <aside className="panel hero-card">
          <h2>Yang sudah disiapkan</h2>
          <p>
            Backend berjalan di port 8000, frontend di port 3000. CORS hanya
            mengizinkan origin frontend tersebut.
          </p>

          <ul className="check-list">
            <li>
              <span className="check">✓</span>
              <span>Server FastAPI + Swagger UI di <code>/docs</code></span>
            </li>
            <li>
              <span className="check">✓</span>
              <span>Routing path &amp; query parameter <code>/matkul</code></span>
            </li>
            <li>
              <span className="check">✓</span>
              <span>Validasi <code>MatkulIn</code> / <code>MatkulOut</code></span>
            </li>
            <li>
              <span className="check">✓</span>
              <span>CRUD lengkap dengan status 201, 204, 404, 409, 422</span>
            </li>
            <li>
              <span className="check">✓</span>
              <span>Pesan error 422 tampil di dekat kolom formulir</span>
            </li>
          </ul>
        </aside>
      </section>

      <section className="panel" style={{ padding: 24 }}>
        <div className="panel-head" style={{ marginBottom: 0 }}>
          <div>
            <h2>Alur menjalankan</h2>
            <p>Urutan singkat agar halaman KRS bisa memuat data.</p>
          </div>
        </div>
        <div className="stat-grid" style={{ marginTop: 18 }}>
          <div className="stat">
            <span>1 · Backend</span>
            <strong style={{ fontSize: 15 }}>
              <code>uvicorn main:app --reload</code>
            </strong>
            <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 12 }}>
              Dari folder <code>pertemuan11/backend</code>.
            </p>
          </div>
          <div className="stat">
            <span>2 · Frontend</span>
            <strong style={{ fontSize: 15 }}>
              <code>npm run dev</code>
            </strong>
            <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 12 }}>
              Dari folder <code>pertemuan11/frontend</code>.
            </p>
          </div>
          <div className="stat">
            <span>3 · Buka</span>
            <strong style={{ fontSize: 15 }}>localhost:3000/krs</strong>
            <p style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 12 }}>
              Tambah, ubah, dan hapus matkul dari halaman ini.
            </p>
          </div>
        </div>
      </section>

      <footer className="footer">
        <span>
          Farid Rizky Fauzan · 124140210 · PAW RA · Pertemuan 11
        </span>
        <a
          href="https://github.com/zann06/Hadns-on-PAW"
          target="_blank"
          rel="noreferrer"
        >
          Repository latihan
        </a>
      </footer>
    </main>
  );
}
