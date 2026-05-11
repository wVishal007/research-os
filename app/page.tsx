"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Brain, Sparkles, Shield, Zap, ArrowRight, Loader2, PanelRight, Sun, Moon, Search, FileCheck, GitMerge, FileText, Layers, Database, Workflow, BarChart3, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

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
    {
      icon: Brain,
      title: "Multi-Agent Reasoning",
      description: "Breaks complex problems into structured steps across multiple specialized AI agents.",
    },
    {
      icon: Search,
      title: "Source-Backed Answers",
      description: "Every claim is supported by multiple real sources from across the web.",
    },
    {
      icon: Shield,
      title: "Trust Scoring",
      description: "Evaluates source reliability and provides confidence metrics for every result.",
    },
    {
      icon: Zap,
      title: "Real-Time Execution",
      description: "Watch research unfold with live progress tracking and step-by-step visualization.",
    },
  ];

  const pipelineSteps = [
    { icon: Brain, label: "Planner", desc: "Breaks down your query" },
    { icon: Search, label: "Researcher", desc: "Gathers sources" },
    { icon: FileCheck, label: "Fact Checker", desc: "Validates claims" },
    { icon: GitMerge, label: "Synthesis", desc: "Combines findings" },
    { icon: FileText, label: "Output", desc: "Final report" },
  ];

  const fullPipeline = [
    "Query Analysis", "Sub-question Planning", "Parallel Web Search",
    "Source Collection", "Claim Extraction", "Fact Validation",
    "Contradiction Detection", "Report Writing", "Dissertation Generation",
    "Debate Analysis", "Trust Scoring", "Plagiarism Check", "Final Output",
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 md:gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                <Brain className="w-4 h-4 md:w-6 md:h-6 text-white" />
              </div>
              <span className="text-lg md:text-xl font-bold">ResearchOS</span>
            </Link>
            <nav className="hidden md:flex items-center gap-4 lg:gap-6">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">How It Works</a>
              <Link href="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">About</Link>
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              {session ? (
                <div className="flex items-center gap-2 md:gap-3">
                  <Link href="/dashboard"><Button variant="premium" size="sm">Dashboard</Button></Link>
                  <Button variant="ghost" size="sm" onClick={async () => { await signOut({ redirect: false }); router.push("/auth/signin"); router.refresh(); }}>Logout</Button>
                </div>
              ) : (
                <Link href="/auth/signin"><Button variant="premium" size="sm">Sign In</Button></Link>
              )}
            </nav>
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-2 rounded-lg hover:bg-white/5"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                className="p-2 rounded-lg hover:bg-white/5"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <PanelRight className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/5 bg-background px-4 py-4 space-y-3">
            <a href="#features" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#how-it-works" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
            <Link href="/about" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>About</Link>
            {session ? (
              <>
                <Link href="/dashboard" className="block" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full" size="sm">Dashboard</Button>
                </Link>
                <Button variant="outline" className="w-full" size="sm" onClick={async () => { await signOut({ redirect: false }); router.push("/auth/signin"); router.refresh(); setMobileMenuOpen(false); }}>Logout</Button>
              </>
            ) : (
              <Link href="/auth/signin" className="block" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full" size="sm">Sign In</Button>
              </Link>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-28 pb-20 md:pt-36 md:pb-28 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-900/10 via-transparent to-blue-900/10" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-500/20 rounded-full blur-[120px] pointer-events-none" />
          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <div className="max-w-3xl mx-auto text-center space-y-6 md:space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-violet-500/10 border border-violet-500/20">
                <Sparkles className="w-3.5 h-3.5 md:w-4 md:h-4 text-violet-400" />
                <span className="text-xs md:text-sm text-violet-400">Multi-Agent AI Research</span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                Autonomous AI Research System
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Generates verified, structured, and trustworthy research using multi-step reasoning and real sources.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4 pt-2">
                <Link href="/dashboard">
                  <Button size="lg" className="bg-gradient-to-r from-violet-600 to-purple-600 w-full sm:w-auto">
                    Start Research <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
                <a href="#how-it-works">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    See How It Works
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Section */}
        <section id="features" className="py-16 md:py-24 bg-white/5">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12 md:mb-16">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3">
                Research, Verified
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Everything you need to generate trustworthy research reports
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 max-w-6xl mx-auto">
              {features.map((feature, i) => (
                <div
                  key={i}
                  className="group relative rounded-2xl border border-white/10 bg-background/50 p-5 md:p-6 hover:border-violet-500/30 transition-all duration-300"
                >
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-violet-500/10 flex items-center justify-center mb-4 group-hover:bg-violet-500/20 transition-colors">
                    <feature.icon className="w-5 h-5 md:w-6 md:h-6 text-violet-400" />
                  </div>
                  <h3 className="text-base md:text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center mb-12 md:mb-16">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3">
                How It Works
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                From your query to a complete research report in minutes
              </p>
            </div>

            <div className="max-w-4xl mx-auto">
              <div className="flex flex-col md:flex-row items-stretch justify-between gap-4 md:gap-2">
                {pipelineSteps.map((step, i) => (
                  <div key={i} className="flex-1 text-center group">
                    <div className="relative mb-4">
                      {i > 0 && (
                        <div className="hidden md:block absolute top-1/2 -left-4 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                      )}
                      <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mx-auto group-hover:bg-violet-500/20 group-hover:border-violet-500/40 transition-all">
                        <step.icon className="w-6 h-6 md:w-7 md:h-7 text-violet-400" />
                      </div>
                    </div>
                    <h3 className="font-semibold text-sm md:text-base mb-1">{step.label}</h3>
                    <p className="text-xs md:text-sm text-muted-foreground">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Deep Dive Section */}
        <section id="deep-dive" className="py-16 md:py-24 bg-white/5">
          <div className="container mx-auto px-4 md:px-6">
            <div className="max-w-3xl mx-auto">
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="architecture" className="border-white/10 rounded-xl bg-background/50 px-4 md:px-6">
                  <AccordionTrigger className="py-4 md:py-5 hover:no-underline">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                        <Layers className="w-5 h-5 text-violet-400" />
                      </div>
                      <div className="text-left">
                        <h3 className="text-base md:text-lg font-semibold">View Full System Architecture</h3>
                        <p className="text-sm text-muted-foreground">See the complete 13-step pipeline</p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="pb-4 md:pb-6 space-y-6">
                      {/* Full Pipeline */}
                      <div>
                        <h4 className="text-sm font-medium mb-3 text-muted-foreground">13-Step Pipeline</h4>
                        <div className="flex flex-wrap gap-2">
                          {fullPipeline.map((step, i) => (
                            <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 text-xs font-medium">
                              <span className="w-4 h-4 rounded-full bg-violet-500/20 flex items-center justify-center text-[10px] text-violet-400">{i + 1}</span>
                              {step}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Data Flow */}
                      <div>
                        <h4 className="text-sm font-medium mb-3 text-muted-foreground">Data Flow</h4>
                        <div className="flex flex-col md:flex-row items-center gap-3 md:gap-2">
                          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20">
                            <Workflow className="w-4 h-4 text-violet-400" />
                            <span className="text-sm font-medium">Pipeline</span>
                          </div>
                          <div className="text-muted-foreground">→</div>
                          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20">
                            <Database className="w-4 h-4 text-violet-400" />
                            <span className="text-sm font-medium">Normalizer</span>
                          </div>
                          <div className="text-muted-foreground">→</div>
                          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20">
                            <Database className="w-4 h-4 text-violet-400" />
                            <span className="text-sm font-medium">Database</span>
                          </div>
                          <div className="text-muted-foreground">→</div>
                          <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20">
                            <BarChart3 className="w-4 h-4 text-violet-400" />
                            <span className="text-sm font-medium">Frontend</span>
                          </div>
                        </div>
                      </div>

                      {/* Quick Summary */}
                      <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          The system uses specialized agents for each step: planning, research, fact-checking,
                          synthesis, and reporting. All outputs pass through a normalizer before storage,
                          ensuring consistent data structure across every research result.
                        </p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="max-w-2xl mx-auto text-center">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4">
                Start researching with AI-powered multi-step reasoning
              </h2>
              <p className="text-muted-foreground mb-8">
                Get verified research reports in minutes, not hours
              </p>
              <Link href="/dashboard">
                <Button size="lg" className="bg-gradient-to-r from-violet-600 to-purple-600">
                  Go to Dashboard <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-background/50 mt-auto">
        <div className="container mx-auto px-4 md:px-6 py-8 md:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            <div>
              <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                  <Brain className="w-4 h-4 md:w-6 md:h-6 text-white" />
                </div>
                <span className="text-lg md:text-xl font-bold">ResearchOS</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Autonomous AI research platform powered by multi-agent architecture.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3 md:mb-4">Quick Links</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <Link href="/dashboard" className="block hover:text-foreground transition-colors">Dashboard</Link>
                <Link href="/about" className="block hover:text-foreground transition-colors">About Developer</Link>
                <Link href="/auth/signin" className="block hover:text-foreground transition-colors">Sign In</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-3 md:mb-4">Developer</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <a href="https://github.com/wVishal007" target="_blank" rel="noopener noreferrer" className="block hover:text-foreground transition-colors">GitHub</a>
                <a href="https://linkedin.com/in/vishal-singh-188013324" target="_blank" rel="noopener noreferrer" className="block hover:text-foreground transition-colors">LinkedIn</a>
                <a href="https://vishal4u.vercel.app" target="_blank" rel="noopener noreferrer" className="block hover:text-foreground transition-colors">Portfolio</a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-3 md:mb-4">Contact</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>vishalsingh31879@gmail.com</p>
                <p>+91 7290908461</p>
                <p>Delhi, India</p>
              </div>
            </div>
          </div>
          <div className="border-t border-white/5 mt-6 md:mt-8 pt-6 md:pt-8 text-center text-sm text-muted-foreground">
            <p>© 2026 ResearchOS. Built by Vishal Singh. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}