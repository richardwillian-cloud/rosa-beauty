import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cormorant";
import "@fontsource-variable/jost";
import "./globals.css";
import { SALON } from "@/lib/salon";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${SALON.name} — Beleza que inspira`, template: `%s | ${SALON.name}` },
  description:
    `${SALON.name} em ${SALON.address.district}, ${SALON.address.city}. Conheça os serviços e agende seu horário pelo WhatsApp.`,
  openGraph: {
    type: "website", locale: "pt_BR", siteName: SALON.name,
    title: `${SALON.name} — Beleza que inspira`,
    description: `Salão de beleza em ${SALON.address.city}. Agende seu horário pelo WhatsApp.`,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#fcf8f6", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
