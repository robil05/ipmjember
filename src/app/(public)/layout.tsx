import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="portal flex min-h-screen flex-col bg-canvas">
      <a className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:bg-white focus:p-4" href="#utama">Lewati ke konten</a>
      <Navbar />
      <main id="utama" tabIndex={-1} className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
