import useKoleksi from '../hooks/useKoleksi.js'
import TabelStatistik from '../components/TabelStatistik.jsx'
import './Statistik.css'

export default function Statistik() {
  const { items, loading, error } = useKoleksi()

  if (loading) return <p>Memuat statistik...</p>
  if (error) return <p role="alert">Gagal memuat: {error}</p>

  const perKategori = items.reduce(
    (hitung, { kategori }) => ({
      ...hitung,
      [kategori]: (hitung[kategori] ?? 0) + 1,
    }),
    {},
  )

  return (
    <section>
      <h1>Statistik</h1>
      <TabelStatistik baris={Object.entries(perKategori)} total={items.length} />
    </section>
  )
}
