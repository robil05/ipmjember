import type { Metadata } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AuthSessionProvider } from "@/components/providers/SessionProvider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PD IPM Kabupaten Jember — Pelajar Berkemajuan",
    template: "%s | PD IPM Kabupaten Jember",
  },
  description:
    "Portal resmi Pimpinan Daerah Ikatan Pelajar Muhammadiyah (PD IPM) Kabupaten Jember: profil organisasi, berita gerakan, mimbar opini pelajar, dan agenda kegiatan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${lora.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-ink">
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
