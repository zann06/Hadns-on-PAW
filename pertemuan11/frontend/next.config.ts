import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Halaman KRS memanggil API FastAPI langsung dari browser.
  // CORS di backend sudah mengizinkan http://localhost:3000.
};

export default nextConfig;
