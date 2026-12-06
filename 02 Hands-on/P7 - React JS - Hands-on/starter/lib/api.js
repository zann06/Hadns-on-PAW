export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/$/, "");

export async function ambilMatkul(limit = 100) {
  const respons = await fetch(`${API_URL}/matkul?limit=${limit}`, {
    cache: "no-store",
  });

  if (!respons.ok) {
    throw new Error(`Gagal memuat daftar matkul (HTTP ${respons.status}).`);
  }

  return respons.json();
}

export async function ambilMatkulSatu(kode) {
  const respons = await fetch(
    `${API_URL}/matkul/${encodeURIComponent(kode)}`,
    { cache: "no-store" },
  );

  if (respons.status === 404) {
    throw new Error(`Matkul dengan kode ${kode} tidak ditemukan.`);
  }

  if (!respons.ok) {
    throw new Error(`Gagal memuat matkul (HTTP ${respons.status}).`);
  }

  return respons.json();
}

export async function tambahMatkul(data) {
  const respons = await fetch(`${API_URL}/matkul`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const body = await respons.json().catch(() => null);

  return { status: respons.status, body };
}

export function pesanGalat(body) {
  if (body && Array.isArray(body.detail)) {
    return body.detail
      .map((item) => `${item.loc[item.loc.length - 1]}: ${item.msg}`)
      .join("; ");
  }

  if (body && typeof body.detail === "string") {
    return body.detail;
  }

  return "Terjadi kesalahan.";
}

export function galatPerKolom(body) {
  const hasil = {};

  if (body && Array.isArray(body.detail)) {
    for (const item of body.detail) {
      const kolom = item.loc[item.loc.length - 1];

      if (kolom === "kode" || kolom === "nama" || kolom === "sks") {
        hasil[kolom] = item.msg;
      }
    }
  }

  return hasil;
}
