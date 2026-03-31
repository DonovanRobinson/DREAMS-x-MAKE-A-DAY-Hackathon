import type { Metadata } from "next";
import { DM_Serif_Display, Outfit } from "next/font/google";
import { Providers } from "../providers";
import { Navbar } from "../components/layout/Navbar";
import "./globals.css";

const dmSerif = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Present Fathers Fund",
  description: "Transparent micro-grants for first-time fathers in Greensboro, NC. Powered by USDC on Base.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSerif.variable} ${outfit.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#F1FFF6]">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="bg-[#1B4332] text-white/60 text-sm py-6 text-center">
            <p>© 2026 Present Fathers Fund · Built on Base · Greensboro, NC</p>
          </footer>
        </Providers>
      </body>
    </html>
  );
}
