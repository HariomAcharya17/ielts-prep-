import type { Metadata } from "next";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-serif-reading", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "BandUp: free IELTS mock tests with an AI coach", template: "%s · BandUp" },
  description: "Free IELTS Reading, Listening, Writing and Speaking mock tests, AI marking, an AI coach that finds your weak areas, accent practice, vocabulary and grammar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="no-print border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
          BandUp is a free practice platform and is not affiliated with IELTS, the British Council, IDP or Cambridge. All tests are original practice material; scores are estimates.
        </footer>
      </body>
    </html>
  );
}
