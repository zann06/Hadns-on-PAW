export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/$/, "");

export type Matkul = {
  kode: string;
  nama: string;
  sks: number;
};

export type ApiValidationError = {
  type: string;
  loc: (string | number)[];
  msg: string;
  input?: unknown;
  ctx?: Record<string, unknown>;
};

export type ApiErrorBody = {
  detail?: string | ApiValidationError[];
};

/**
 * Mengambil daftar matkul. `limit=100` dipakai agar halaman KRS menampilkan
 * seluruh data, bukan hanya batas bawaan 10 milik endpoint.
 */
export async function ambilMatkul(limit = 100): Promise<Matkul[]> {
  const response = await fetch(`${API_URL}/matkul?limit=${limit}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Gagal memuat daftar matkul (HTTP ${response.status}).`);
  }

  return (await response.json()) as Matkul[];
}
