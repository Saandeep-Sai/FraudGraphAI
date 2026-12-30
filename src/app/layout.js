import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ClientLayout } from "../components/layout/ClientLayout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "FraudGraph AI — Scam Infrastructure Relationship Discovery",
  description: "Enterprise threat-intelligence workbench for discovering shared scam infrastructure and campaign patterns through evidence-backed graphs.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col">
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
