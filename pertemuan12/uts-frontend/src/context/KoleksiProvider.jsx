import { useCallback, useEffect, useMemo, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'
import {
  ambilBuku,
  ambilKategori,
  hapusBuku as apiHapusBuku,
  tambahBuku as apiTambahBuku,
  ubahBuku as apiUbahBuku,
} from '../api/koleksi.js'

/**
 * Sumber data kini PostgreSQL lewat API FastAPI.
 * Tidak ada lagi localStorage: setiap perubahan langsung dikirim ke server
 * lalu daftar dimuat ulang dari basis data.
 */
export function KoleksiProvider({ children }) {
  const [buku, setBuku] = useState([])
  const [kategori, setKategori] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const muatUlang = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [dataBuku, dataKategori] = await Promise.all([
        ambilBuku(),
        ambilKategori(),
      ])
      setBuku(dataBuku)
      setKategori(dataKategori)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    muatUlang()
  }, [muatUlang])

  // Samakan bentuk data API dengan yang dipakai komponen lama.
  const items = useMemo(
    () =>
      buku.map((b) => ({
        id: String(b.id),
        judul: b.judul,
        penulis: b.penulis,
        tahunTerbit: b.tahun,
        status: b.status,
        kategori:
          kategori.find((k) => k.id === b.kategori_id)?.nama ?? 'Tanpa kategori',
        kategoriId: b.kategori_id,
        catatan: b.catatan,
      })),
    [buku, kategori],
  )

  const tambah = async (data) => {
    await apiTambahBuku(data)
    await muatUlang()
  }

  const ubah = async (id, data) => {
    await apiUbahBuku(id, data)
    await muatUlang()
  }

  const hapus = async (id) => {
    await apiHapusBuku(id)
    await muatUlang()
  }

  return (
    <KoleksiContext.Provider
      value={{ items, kategori, loading, error, tambah, ubah, hapus, muatUlang }}
    >
      {children}
    </KoleksiContext.Provider>
  )
}
