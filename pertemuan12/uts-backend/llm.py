"""llm.py — pemanggilan layanan AI untuk fitur saran kategori buku.

Kunci API dibaca dari environment (.env), tidak pernah dikirim ke browser.
"""

import os

import httpx

TIMEOUT_DETIK = 60.0


def _konfigurasi() -> tuple[str, str, str]:
    base_url = os.environ.get("LLM_BASE_URL", "http://localhost:11434/v1").rstrip("/")
    model = os.environ.get("LLM_MODEL", "llama3.2")
    api_key = os.environ.get("LLM_API_KEY", "")
    return base_url, model, api_key


async def tanya_llm(sistem: str, isi: str) -> str:
    """Kirim pesan sistem dan pesan pengguna terpisah, kembalikan teks jawaban model."""
    base_url, model, api_key = _konfigurasi()

    headers = {"Content-Type": "application/json"}
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"

    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": sistem},
            {"role": "user", "content": isi},
        ],
        "temperature": 0.1,
        "max_tokens": 300,
    }

    async with httpx.AsyncClient(timeout=TIMEOUT_DETIK) as klien:
        respons = await klien.post(
            f"{base_url}/chat/completions", headers=headers, json=payload
        )
        respons.raise_for_status()
        data = respons.json()

    return data["choices"][0]["message"]["content"]
