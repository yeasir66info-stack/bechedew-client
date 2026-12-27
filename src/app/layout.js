import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import AppNavbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Chatbot from "@/components/chatbot/chatbot";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata = {
  title: "Bechedaw.com — Verified Community Buy & Sell Marketplace",
  description:
    "Discover trusted pre-owned electronics, furniture, vehicles, and more with moderated listings and protected payments.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-screen flex flex-col font-sans antialiased bg-[#faf8f5] text-[#14211d]">
        <Providers>
          <AppNavbar />
          <Chatbot  /> 
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
