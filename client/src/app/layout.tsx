import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { Toaster } from "react-hot-toast";
import ChatAssistant from "@/components/ai/ChatAssistant";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: "Bechedaw.com | Community Buy & Sell Marketplace",
  description: "Buy and sell pre-owned goods safely in your community with verified sellers, secure payments, and trusted reviews.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="bechedaw">
      <body className={`${manrope.variable} font-sans antialiased`}>
        <AuthProvider>
          <Navbar />
          <main className="min-h-[calc(100vh-64px)]">{children}</main>
          <Footer />
          <ChatAssistant />
          <Toaster position="top-right" />
        </AuthProvider>
      </body>
    </html>
  );
}
