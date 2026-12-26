import type { Metadata } from "next";
import { AmbientBackground } from "@/components/layout/AmbientBackground";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClauseGuard — AI-Powered Real-Estate Transaction Intelligence",
  description:
    "Understand your property documents before you sign. Automated cross-document inconsistency detection, risk analysis, and evidence-backed verification for property transactions.",
  keywords: [
    "real estate",
    "transaction intelligence",
    "contract analysis",
    "builder-buyer agreement",
    "cross-document inconsistency",
    "clause intelligence",
    "RERA",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-[#F9F8F5] text-[#1C1917] antialiased selection:bg-[#14532D]/15 selection:text-[#14532D] relative">
        <AmbientBackground />
        {children}
      </body>
    </html>
  );
}
