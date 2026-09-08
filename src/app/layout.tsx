import type { Metadata } from "next";
import { Courier_Prime, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const courierPrime = Courier_Prime({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "700",
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-data",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Figurku.id — Figur 3D Custom dari Fotomu",
  description:
    "Ubah fotomu jadi figur 3D custom bergaya Chibi, Simpsons, Minecraft, atau 8-Bit. Cetak fisik atau file digital, langsung dari HP-mu.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${courierPrime.variable} ${inter.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink font-body">
        {children}
      </body>
    </html>
  );
}
