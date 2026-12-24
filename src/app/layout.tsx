import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";

export const metadata: Metadata = {
  title: "MasseLoc — Prise de masse Yopougon",
  description:
    "Suivi de prise de masse musculaire 50 kg → 65 kg avec un petit budget local à Yopougon (Abidjan).",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MasseLoc",
  },
};

export const viewport: Viewport = {
  themeColor: "#10b981",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <main className="mx-auto min-h-screen w-full max-w-md px-4 pb-24 pt-5">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
