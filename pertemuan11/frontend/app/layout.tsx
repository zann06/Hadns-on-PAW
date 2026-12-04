import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "KRS PAW — Pertemuan 11",
  description:
    "Halaman KRS Next.js yang terhubung ke API FastAPI untuk hands-on PAW Pertemuan 11.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
