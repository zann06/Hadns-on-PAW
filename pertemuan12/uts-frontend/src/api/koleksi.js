// Alamat API FastAPI. Ubah lewat .env.local bila perlu.
export const API_BASE = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8011'
).replace(/\/$/, '')

/** Ambil semua buku. */
export async function ambilBuku() {
  const res = await fetch(`${API_BASE}/buku`)
  if (!res.ok) throw new Error(`Gagal memuat buku (HTTP ${res.status})`)
  return res.json()
}

/** Ambil semua kategori. */
export async function ambilKategori() {
  const res = await fetch(`${API_BASE}/kategori`)
  if (!res.ok) throw new Error(`Gagal memuat kategori (HTTP ${res.status})`)
  return res.json()
}

/** Ambil satu buku berdasarkan id. */
export async function ambilBukuById(id) {
  const res = await fetch(`${API_BASE}/buku/${id}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Gagal memuat buku (HTTP ${res.status})`)
  return res.json()
}

/** Ambil statistik jumlah buku per kategori. */
export async function ambilStatistik() {
  const res = await fetch(`${API_BASE}/statistik`)
  if (!res.ok) throw new Error(`Gagal memuat statistik (HTTP ${res.status})`)
  return res.json()
}

/** Tambah buku. Melempar error berisi detail validasi 422 bila ada. */
export async function tambahBuku(payload) {
  const res = await fetch(`${API_BASE}/buku`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(pesanError(body, res.status))
  }
  return res.json()
}

/** Ubah buku. */
export async function ubahBuku(id, payload) {
  const res = await fetch(`${API_BASE}/buku/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(pesanError(body, res.status))
  }
  return res.json()
}

/** Hapus buku. */
export async function hapusBuku(id) {
  const res = await fetch(`${API_BASE}/buku/${id}`, { method: 'DELETE' })
  if (res.status === 404) throw new Error('Buku tidak ditemukan.')
  if (!res.ok) throw new Error(`Gagal menghapus buku (HTTP ${res.status})`)
}

/**
 * Minta saran kategori dari layanan AI.
 * signal dipakai agar permintaan bisa dibatalkan lewat tombol Batal.
 */
export async function saranKategori(judul, penulis, signal) {
  let res

  try {
    res = await fetch(`${API_BASE}/saran-kategori`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ judul, penulis }),
      signal,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new Error('Tidak dapat menghubungi server. Periksa koneksi lalu coba lagi.')
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new Error(pesanError(body, res.status))
  }

  return res.json()
}

/**
 * Mengubah respons error FastAPI menjadi teks yang bisa ditampilkan.
 * Untuk 422, detail berupa array { loc, msg }.
 */
function pesanError(body, status) {
  if (body && Array.isArray(body.detail)) {
    return body.detail
      .map((d) => `${d.loc[d.loc.length - 1]}: ${d.msg}`)
      .join('; ')
  }
  if (body && typeof body.detail === 'string') return body.detail
  return `Permintaan gagal (HTTP ${status})`
}
