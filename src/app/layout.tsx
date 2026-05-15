import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TangToc Binary | Binary Communication Practice",
  description: "Practice ASCII binary communication for competitions. Modes for Sender, Receiver, and full Competition simulation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased dark`}>
      <body className="min-h-full flex flex-col bg-background text-foreground pt-24 px-4 md:px-8 max-w-7xl mx-auto w-full">
        <Navbar />
        <main className="flex-grow">
          {children}
        </main>
        <footer className="py-8 text-center text-gray-500 text-sm border-t border-border mt-12">
          © {new Date().getFullYear()} TangToc Binary. All rights reserved.
        </footer>
      </body>
    </html>
  );
}
