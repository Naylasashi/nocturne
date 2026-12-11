import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "NOCTURNE — Somewhere beyond the familiar",
    template: "%s — NOCTURNE",
  },
  description:
    "Jurnal perjalanan pribadi untuk mencatat rencana, anggaran, dan kenangan dari tempat-tempat yang masih menunggu.",
  keywords: [
    "jurnal perjalanan",
    "rencana perjalanan",
    "anggaran perjalanan",
    "itinerary",
    "NOCTURNE",
  ],
  authors: [{ name: "NOCTURNE" }],
  openGraph: {
    title: "NOCTURNE — Somewhere beyond the familiar",
    description:
      "Rencanakan perjalanan, simpan momen, dan jaga setiap kenangan — juga setiap rupiah — tetap dekat.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#E9E8DF",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${cormorant.variable} ${dmSans.variable} h-full`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body className="min-h-full bg-canvas font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
