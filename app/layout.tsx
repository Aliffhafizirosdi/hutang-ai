import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SettleProvider } from "@/lib/store";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HutangAI - Pengesan Hutang Pintar P2P dengan AI",
  description: "Urus, catat, dan settlekan hutang sesama rakan dengan mudah menggunakan AI (Gemini). Masukkan teks natural bahasa Melayu/English secara langsung.",
  keywords: ["hutang", "tracker", "expense split", "duit", "settle", "malaysia", "ai tracker", "gemini nextjs"],
  authors: [{ name: "Aliff Hafizi" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ms"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SettleProvider>
          {children}
        </SettleProvider>
      </body>
    </html>
  );
}
