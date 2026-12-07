export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8012"
).replace(/\/$/, "");

export async function ringkasTeks(teks, signal) {
  let respons;

  try {
    respons = await fetch(`${API_URL}/ringkas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teks }),
      signal,
    });
  } catch (kesalahan) {
    if (kesalahan.name === "AbortError") {
      throw kesalahan;
    }

    throw new Error(
      "Tidak dapat menghubungi server ringkas. Periksa koneksi lalu coba lagi.",
    );
  }

  const body = await respons.json().catch(() => null);

  if (!respons.ok) {
    throw new Error(pesanGalat(body, respons.status));
  }

  return body;
}

export function pesanGalat(body, status) {
  if (status === 422 && body && Array.isArray(body.detail)) {
    return body.detail
      .map((item) => `${item.loc[item.loc.length - 1]}: ${item.msg}`)
      .join("; ");
  }

  if (status === 502) {
    return "Layanan AI sedang bermasalah. Coba lagi beberapa saat.";
  }

  if (body && typeof body.detail === "string") {
    return body.detail;
  }

  return `Permintaan gagal (HTTP ${status}).`;
}
