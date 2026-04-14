"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Brain, Sparkles, Shield, Zap, ArrowRight, CheckCircle2, Menu, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  const { data: session, status } = useSession();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (session) {
      router.push("/dashboard");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const features = [
    { icon: Brain, title: "Multi-Agent Research", description: "Autonomous AI agents collaborate to research, validate, and synthesize information." },
    { icon: Shield, title: "Fact-Checking", description: "Built-in fact verification ensures accuracy with source validation." },
    { icon: Sparkles, title: "AI Dissertation Generator", description: "Generate complete academic dissertations with proper structure and citations." },
    { icon: Zap, title: "Real-Time Processing", description: "Stream research progress as it happens with live agent visualization." },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold">ResearchOS</span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground">Features</a>
              <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground">About</Link>
              <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2 rounded-lg hover:bg-white/5">
                {theme === "dark" ? "☀️" : "🌙"}
              </button>
              {session ? (
                <div className="flex items-center gap-3">
                  <Link href="/dashboard"><Button variant="premium" size="sm">Dashboard</Button></Link>
                  <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>Logout</Button>
                </div>
              ) : (
                <Link href="/auth/signin"><Button variant="premium" size="sm">Sign In</Button></Link>
              )}
            </nav>
            <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>{mobileMenuOpen ? <X /> : <Menu />}</button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/5 bg-background px-6 py-4 space-y-4">
            <a href="#features" className="block text-sm">Features</a>
            <Link href="/about" className="block text-sm">About</Link>
            <Link href="/auth/signin"><Button className="w-full">Sign In</Button></Link>
          </div>
        )}
      </header>

      <main>
        <section className="pt-32 pb-20 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-900/20 to-blue-900/20" />
          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-4xl mx-auto text-center space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20">
                <Sparkles className="w-4 h-4 text-violet-400" />
                <span className="text-sm text-violet-400">AI-Powered Research Platform</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold">Autonomous AI Research & Dissertations</h1>
              <p className="text-lg text-muted-foreground">Generate comprehensive research reports, academic dissertations, and synopses with multi-agent AI.</p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/auth/signin"><Button size="lg" className="bg-gradient-to-r from-violet-600 to-purple-600">Get Started <ArrowRight className="ml-2 w-4 h-4" /></Button></Link>
                <Link href="#features"><Button variant="outline" size="lg">Learn More</Button></Link>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="py-20 bg-white/5">
          <div className="container mx-auto px-6">
            <h2 className="text-3xl font-bold text-center mb-12">Powerful AI Research Features</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((f, i) => (
                <div key={i} className="glass-card rounded-2xl p-6">
                  <f.icon className="w-8 h-8 text-violet-500 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Transform Your Research?</h2>
            <p className="text-muted-foreground mb-8">Join researchers using ResearchOS.</p>
            <Link href="/auth/signin"><Button size="lg" className="bg-gradient-to-r from-violet-600 to-purple-600">Start Free Research <ArrowRight className="ml-2 w-4 h-4" /></Button></Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/5 bg-background/50">
        <div className="container mx-auto px-6 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold">ResearchOS</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Autonomous AI research platform powered by multi-agent architecture.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <Link href="/dashboard" className="block hover:text-foreground transition-colors">Dashboard</Link>
                <Link href="/about" className="block hover:text-foreground transition-colors">About Developer</Link>
                <Link href="/auth/signin" className="block hover:text-foreground transition-colors">Sign In</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Developer</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <a href="https://github.com/wVishal007" target="_blank" rel="noopener noreferrer" className="block hover:text-foreground transition-colors">GitHub</a>
                <a href="https://linkedin.com/in/vishal-singh-188013324" target="_blank" rel="noopener noreferrer" className="block hover:text-foreground transition-colors">LinkedIn</a>
                <a href="https://vishal4u.vercel.app" target="_blank" rel="noopener noreferrer" className="block hover:text-foreground transition-colors">Portfolio</a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Contact</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>vishalsingh31879@gmail.com</p>
                <p>+91 7290908461</p>
                <p>Delhi, India</p>
              </div>
            </div>
          </div>
          <div className="border-t border-white/5 mt-8 pt-8 text-center text-sm text-muted-foreground">
            <p>© 2026 ResearchOS. Built by Vishal Singh. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}