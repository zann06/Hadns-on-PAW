import "./globals.css";

import Navigasi from "../components/Navigasi";
import { KrsProvider } from "../context/KrsProvider";

export const metadata = { title: "KRS" };

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <KrsProvider>
          <Navigasi />
          {children}
        </KrsProvider>
      </body>
    </html>
  );
}
