import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import { saranKategori } from '../api/koleksi.js'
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
  const [memintaSaran, setMemintaSaran] = useState(false)
  const [saran, setSaran] = useState(null)
  const kendaliSaran = useRef(null)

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

  const mintaSaran = async () => {
    const controller = new AbortController()
    kendaliSaran.current = controller
    setGalat('')
    setSaran(null)
    setMemintaSaran(true)

    try {
      const hasil = await saranKategori(
        form.judul.trim(),
        form.penulis.trim(),
        controller.signal,
      )
      setSaran(hasil)
    } catch (err) {
      if (err.name === 'AbortError') return
      setGalat(err.message)
    } finally {
      setMemintaSaran(false)
      kendaliSaran.current = null
    }
  }

  const batalkanSaran = () => kendaliSaran.current?.abort()

  const pakaiSaran = () => {
    const cocok = kategori.find((k) => k.nama === saran.kategori)
    if (cocok) setForm({ ...form, kategoriId: String(cocok.id) })
  }

  const saranCukup = form.judul.trim().length >= 3 && form.penulis.trim().length >= 2

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Buku</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />

      <label htmlFor="penulis">Penulis</label>
      <input id="penulis" name="penulis" value={form.penulis} onChange={ubah} />

      <div className="aksi-saran">
        <button
          type="button"
          className="tombol-saran"
          onClick={mintaSaran}
          disabled={memintaSaran || !saranCukup}
        >
          {memintaSaran ? 'Meminta saran...' : 'Saran kategori AI'}
        </button>

        {memintaSaran && (
          <button type="button" className="tombol-batal" onClick={batalkanSaran}>
            Batal
          </button>
        )}
      </div>

      {memintaSaran && (
        <p className="status" role="status">
          Sedang meminta saran, biasanya 5 sampai 15 detik.
        </p>
      )}

      {saran && !memintaSaran && (
        <div className="kotak-saran">
          <p className="label-ai">Dibuat AI, periksa sebelum dipakai</p>
          <p className="isi-saran">
            Saran kategori: <strong>{saran.kategori}</strong>
          </p>
          <p className="alasan-saran">{saran.alasan}</p>
          <label htmlFor="saran-edit">Saran yang bisa diedit</label>
          <input
            id="saran-edit"
            value={saran.kategori}
            onChange={(e) => setSaran({ ...saran, kategori: e.target.value })}
          />
          <button type="button" className="tombol-pakai" onClick={pakaiSaran}>
            Pakai kategori ini
          </button>
        </div>
      )}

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
