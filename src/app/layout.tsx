import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Victorian Road Crash Dashboard | Every Crash Tells a Story",
  description: "A comprehensive analysis of 190,000+ road crashes in Victoria, Australia. Interactive visualizations revealing when, where, and how crashes happen.",
  keywords: ["road safety", "Victoria", "crash data", "traffic analysis", "road crashes"],
  authors: [{ name: "Gemini Agent" }],
  openGraph: {
    title: "Victorian Road Crash Dashboard",
    description: "Every Crash Tells a Story - A decade of road safety data visualized",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
