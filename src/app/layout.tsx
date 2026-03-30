import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { ToastProvider } from "@/components/ui/Toast";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ragaku — Belajar Lebih Cerdas dengan AI",
  description: "Platform belajar adaptif berbasis RAG untuk mahasiswa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.className} bg-bg-subtle text-text-primary min-h-screen flex flex-col`}>
        <ToastProvider>
          <Navbar />
          <main className="grow">
            {children}
          </main>
          <footer className="bg-white border-t border-border-base py-8 text-center text-text-secondary text-sm">
            <p>© {new Date().getFullYear()} ragaku. Dibuat untuk skripsi.</p>
          </footer>
        </ToastProvider>
      </body>
    </html>
  );
}
