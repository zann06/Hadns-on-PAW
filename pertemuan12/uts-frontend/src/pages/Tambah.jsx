import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const STATUS = ['dimiliki', 'sudah dibaca', 'sedang dibaca', 'ingin dibeli']

export default function Tambah() {
  const { tambah, kategori } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    judul: '',
    penulis: '',
    kategoriId: '',
    tahun: String(new Date().getFullYear()),
    status: 'dimiliki',
  })
  const [galat, setGalat] = useState('')
  const [mengirim, setMengirim] = useState(false)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const simpan = async (e) => {
    e.preventDefault()
    setGalat('')
    setMengirim(true)
    try {
      await tambah({
        judul: form.judul.trim(),
        penulis: form.penulis.trim(),
        tahun: Number(form.tahun),
        status: form.status,
        kategori_id: Number(form.kategoriId),
      })
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
    } finally {
      setMengirim(false)
    }
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Buku</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />

      <label htmlFor="penulis">Penulis</label>
      <input id="penulis" name="penulis" value={form.penulis} onChange={ubah} />

      <label htmlFor="kategoriId">Kategori</label>
      <select
        id="kategoriId"
        name="kategoriId"
        value={form.kategoriId}
        onChange={ubah}
        required
      >
        <option value="">-- pilih kategori --</option>
        {kategori.map((k) => (
          <option key={k.id} value={k.id}>
            {k.nama}
          </option>
        ))}
      </select>

      <label htmlFor="tahun">Tahun Terbit</label>
      <input
        id="tahun"
        name="tahun"
        type="number"
        value={form.tahun}
        onChange={ubah}
      />

      <label htmlFor="status">Status</label>
      <select id="status" name="status" value={form.status} onChange={ubah}>
        {STATUS.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      {galat && <p role="alert">{galat}</p>}

      <button type="submit" disabled={mengirim}>
        {mengirim ? 'Menyimpan...' : 'Simpan'}
      </button>
    </form>
  )
}
