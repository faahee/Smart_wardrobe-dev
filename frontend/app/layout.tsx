import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";

// Inter (Primary font - optimized weights)
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700", "900"],  
  variable: "--font-inter",
  display: "swap",
  preload: true,  // ← Preload for faster loading
});

export const metadata: Metadata = {
  title: "Valluge - Your Digital Wardrobe",
  description: "Manage your clothing collection, plan outfits, and discover your personal style.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={inter.className}>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
