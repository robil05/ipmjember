import type { Metadata, Viewport } from "next";
import { Dancing_Script, Lora, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AuthSessionProvider } from "@/components/providers/SessionProvider";
import { DEFAULT_OG_IMAGE, getSiteUrl } from "@/lib/site";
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

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-dancing-script",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFDF5",
};

const SITE_TITLE = "PD IPM Kabupaten Jember — Pelajar Berkemajuan";
const SITE_DESCRIPTION =
  "Portal resmi Pimpinan Daerah Ikatan Pelajar Muhammadiyah (PD IPM) Kabupaten Jember: profil organisasi, berita gerakan, mimbar opini pelajar, agenda kegiatan, dan pusat unduhan.";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_TITLE,
    template: "%s | PD IPM Kabupaten Jember",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "PD IPM Kabupaten Jember",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 512,
        height: 512,
        alt: "Logo PD IPM Kabupaten Jember",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${lora.variable} ${dancingScript.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col overflow-x-clip bg-canvas text-ink">
        <script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.theme=localStorage.getItem('ipm-theme')==='dark'?'dark':'light'}catch{}" }} />
        <AuthSessionProvider>{children}</AuthSessionProvider>
      </body>
    </html>
  );
}
