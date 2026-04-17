import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import { ToastProvider } from "@/components/ui/Toast";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "ragaku — Learn Smarter with AI",
  description: "RAG-based adaptive learning platform for students.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${plusJakartaSans.variable} font-jakarta bg-surface text-on-surface min-h-screen flex flex-col`}>
        <ToastProvider>
          <Navbar />
          <main className="grow">
            {children}
          </main>
          <footer className="py-8 text-center text-sm" style={{ backgroundColor: 'var(--color-surface-container-low)', color: 'var(--color-on-surface-variant)' }}>
            <p>© {new Date().getFullYear()} ragaku. Built for a thesis project.</p>
          </footer>
        </ToastProvider>
      </body>
    </html>
  );
}
