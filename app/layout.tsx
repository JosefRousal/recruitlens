import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "RecruitLens — AI Resume Screener",
  description: "Screen and rank candidates with AI in 60 seconds. Built for startup hiring managers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${geist.className} h-full antialiased`}>
        <body className="min-h-full flex flex-col bg-white">{children}</body>
      </html>
    </ClerkProvider>
  );
}
