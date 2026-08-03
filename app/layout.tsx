import type { Metadata } from "next";
import { Inter, Orbitron } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SessionProvider } from "@/components/SessionProvider";
import { ToastContainer } from "@/components/Toast";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const orbitron = Orbitron({ subsets: ["latin"], variable: "--font-orbitron" });

export const metadata: Metadata = {
  title: "ResearchOS - Autonomous AI Research & Dissertation Generator",
  description: "A premium AI system for deep autonomous research, validation, and academic dissertation generation.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${orbitron.variable} font-sans`}>
        <SessionProvider>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
            <div className="min-h-screen bg-background relative">
              <div className="fixed inset-0 neon-grid-overlay pointer-events-none z-0" />
              <div className="fixed inset-0 particle-field pointer-events-none z-0" />
              <div className="fixed inset-0 bg-gradient-to-br from-violet-900/5 via-transparent to-cyan-900/5 pointer-events-none z-0" />
              <div className="relative z-10">{children}</div>
            </div>
          </ThemeProvider>
        </SessionProvider>
        <ToastContainer />
        <Analytics />
      </body>
    </html>
  );
}
