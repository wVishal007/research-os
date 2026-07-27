"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { motion, useInView, useMotionValue, useTransform, animate } from "framer-motion";
import {
  Brain, Sparkles, Shield, Zap, ArrowRight, Loader2, Sun, Moon,
  Search, FileText, X, Menu, Scale, Download, MessageSquare, CheckCircle,
  Lock, Github, ExternalLink, Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/button";

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => {
    if (target >= 1000) return Math.round(v).toLocaleString();
    if (target < 10) return v.toFixed(1);
    return Math.round(v).toString();
  });
  const [display, setDisplay] = useState("0");

  useEffect(() => {
    if (isInView) {
      const controls = animate(count, target, { duration: 1.5, ease: "easeOut" });
      const unsub = rounded.on("change", (v) => setDisplay(v));
      return () => { controls.stop(); unsub(); };
    }
  }, [isInView, target, count, rounded]);

  return <span ref={ref}>{display}{suffix}</span>;
}

const fadeUp = { initial: { opacity: 0, y: 30 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-50px" } as const };

export default function LandingPage() {
  const { data: session, status } = useSession();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (status === "loading") return;
    if (session) router.push("/dashboard");
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const features = [
    { icon: Brain, title: "Multi-Agent Pipeline", description: "13 specialized AI agents work sequentially — planning, researching, fact-checking, debating, and synthesizing — to produce comprehensive reports." },
    { icon: Search, title: "Source-Backed Claims", description: "Every claim is traced to real sources. Get full citation maps and reference lists with every report." },
    { icon: Shield, title: "Trust Scoring", description: "4-factor weighted credibility analysis evaluates source quality, consistency, and citation coverage for transparent confidence metrics." },
    { icon: Scale, title: "Pro/Con Debate", description: "Three AI agents debate each topic — one argues for, one against, and a judge evaluates — giving you balanced, multi-perspective analysis." },
    { icon: Zap, title: "Real-Time Streaming", description: "Watch each pipeline stage execute in real-time with live progress bars, source discovery, and agent visualization." },
    { icon: FileText, title: "Academic Output", description: "Generate dissertations, synopses, and progress reports. Export as PDF, HTML, or Markdown — ready for submission." },
  ];

  const pipelineSteps = [
    { num: 1, label: "Planning", color: "text-primary" },
    { num: 2, label: "Researching", color: "text-primary" },
    { num: 3, label: "Fact Checking", color: "text-primary" },
    { num: 4, label: "Contradictions", color: "text-blue-500" },
    { num: 5, label: "Reflection", color: "text-blue-500" },
    { num: 6, label: "Synthesis", color: "text-emerald-500" },
    { num: 7, label: "Report", color: "text-emerald-500" },
    { num: 8, label: "Extras", color: "text-emerald-500" },
    { num: 9, label: "Validation", color: "text-amber-500" },
    { num: 10, label: "Plagiarism", color: "text-amber-500" },
    { num: 11, label: "Rewrite", color: "text-amber-500" },
    { num: 12, label: "Trust Score", color: "text-amber-500" },
    { num: 13, label: "Debate", color: "text-amber-500" },
  ];

  const howItWorks = [
    { icon: MessageSquare, title: "Enter Your Query", description: "Type any research question — from academic topics to market analysis." },
    { icon: Brain, title: "AI Plans the Research", description: "Our planner agent decomposes your query into targeted sub-questions and search strategies." },
    { icon: Workflow, title: "Agents Execute in Parallel", description: "13 specialized agents research, verify, debate, and synthesize — all autonomously." },
    { icon: CheckCircle, title: "Review Verified Results", description: "Get a trust-scored report with source citations, confidence metrics, and balanced debate." },
    { icon: Download, title: "Export & Share", description: "Download as PDF, export Markdown, or publish to the community feed." },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ─── Header ─── */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 md:gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                <Brain className="w-4 h-4 md:w-6 md:h-6 text-white" />
              </div>
              <span className="text-lg md:text-xl font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>ResearchOS</span>
            </Link>
            <nav className="hidden md:flex items-center gap-4 lg:gap-6">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#pipeline" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Pipeline</a>
              <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">How It Works</a>
              <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2 rounded-lg hover:bg-muted transition-colors" aria-label="Toggle theme">
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              {session ? (
                <Link href="/dashboard"><Button variant="premium" size="sm">Dashboard</Button></Link>
              ) : (
                <Link href="/auth/signin"><Button variant="premium" size="sm">Sign In</Button></Link>
              )}
            </nav>
            <div className="flex items-center gap-2 md:hidden">
              <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2 rounded-lg hover:bg-muted" aria-label="Toggle theme">
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button className="p-2 rounded-lg hover:bg-muted" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle menu">
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-3">
            <a href="#features" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#pipeline" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Pipeline</a>
            <a href="#how-it-works" className="block text-sm py-2" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
            {session ? (
              <Link href="/dashboard" className="block" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full" size="sm">Dashboard</Button>
              </Link>
            ) : (
              <Link href="/auth/signin" className="block" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full" size="sm">Sign In</Button>
              </Link>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ─── Section 1: Hero ─── */}
        <section className="pt-28 pb-16 md:pt-36 md:pb-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <motion.div {...fadeUp} transition={{ duration: 0.6 }} className="space-y-6 md:space-y-8">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                  <span className="text-xs text-primary font-medium">13-Agent AI Pipeline</span>
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
                  Research You Can{" "}
                  <span className="text-primary">Trust</span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed">
                  Autonomous AI system that plans, researches, fact-checks, and delivers verified reports with source citations — in minutes.
                </p>
                <div className="flex flex-col sm:flex-row items-start gap-3">
                  <Link href="/dashboard">
                    <Button size="lg" variant="premium" className="w-full sm:w-auto">
                      Start Researching <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                  <a href="#pipeline">
                    <Button variant="outline" size="lg" className="w-full sm:w-auto">
                      See How It Works
                    </Button>
                  </a>
                </div>
                <p className="text-xs text-muted-foreground">No credit card required • Free to start</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="hidden lg:block"
              >
                <div className="rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-muted/30">
                    <div className="flex gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-400/60" />
                      <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/60" />
                      <div className="w-2.5 h-2.5 rounded-full bg-green-400/60" />
                    </div>
                    <div className="flex-1 text-center">
                      <span className="text-xs text-muted-foreground">ResearchOS Dashboard</span>
                    </div>
                  </div>
                  <div className="flex">
                    <div className="w-36 border-r border-border p-3 space-y-2 hidden md:block">
                      {["Research", "Insights", "Community", "Papers"].map((item, i) => (
                        <div key={item} className={`flex items-center gap-2 px-2 py-1.5 rounded text-xs ${i === 0 ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}>
                          <div className="w-3 h-3 rounded bg-current/20" />
                          {item}
                        </div>
                      ))}
                    </div>
                    <div className="flex-1 p-4 space-y-4">
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: "Confidence", value: "87%", color: "text-green-500" },
                          { label: "Sources", value: "24", color: "text-primary" },
                          { label: "Trust", value: "92%", color: "text-blue-500" },
                        ].map((stat) => (
                          <div key={stat.label} className="rounded-lg border border-border p-2.5">
                            <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                            <p className={`text-lg font-bold ${stat.color}`}>{stat.value}</p>
                          </div>
                        ))}
                      </div>
                      <div className="rounded-lg border border-border p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 rounded bg-primary/20" />
                          <div className="h-3 w-48 bg-muted rounded" />
                        </div>
                        <div className="space-y-1.5">
                          <div className="h-2 w-full bg-muted rounded" />
                          <div className="h-2 w-5/6 bg-muted rounded" />
                          <div className="h-2 w-4/6 bg-muted rounded" />
                        </div>
                        <div className="flex gap-2 pt-1">
                          {["Report", "Sources", "Debate"].map((tab, i) => (
                            <span key={tab} className={`text-[10px] px-2 py-0.5 rounded ${i === 0 ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}>
                              {tab}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ─── Section 2: Stats Bar ─── */}
        <section className="py-12 border-y border-border bg-muted/20">
          <div className="container mx-auto px-4 md:px-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-8">
              {[
                { value: 13, label: "AI Agents", suffix: "" },
                { value: 4000, label: "Words per Report", suffix: "+" },
                { value: 30, label: "Sources Analyzed", suffix: "+" },
                { value: 92, label: "Avg Trust Score", suffix: "%" },
                { value: 2, label: "Minutes Research", suffix: "<" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center"
                >
                  <p className="text-3xl md:text-4xl font-bold text-primary">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className="text-xs md:text-sm text-muted-foreground mt-1">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Section 3: Features ─── */}
        <section id="features" className="py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="text-center mb-12 md:mb-16">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3">
                Everything You Need for{" "}
                <span className="text-primary">Verified Research</span>
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                A complete research platform powered by specialized AI agents
              </p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-30px" }}
                  transition={{ delay: i * 0.08, duration: 0.5 }}
                  whileHover={{ y: -4 }}
                  className="group rounded-xl border border-border bg-card p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Section 4: Pipeline ─── */}
        <section id="pipeline" className="py-16 md:py-24 bg-muted/20">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="text-center mb-12 md:mb-16">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3">
                The <span className="text-primary">13-Agent</span> Pipeline
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Every research query flows through 13 specialized stages — each one validates, refines, and enhances the output before passing it forward.
              </p>
            </motion.div>

            <div className="hidden md:flex justify-center gap-8 mb-8">
              {[
                { label: "Research", color: "bg-primary" },
                { label: "Analysis", color: "bg-blue-500" },
                { label: "Synthesis", color: "bg-emerald-500" },
                { label: "Validation", color: "bg-amber-500" },
              ].map((phase) => (
                <div key={phase.label} className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${phase.color}`} />
                  <span className="text-xs font-medium text-muted-foreground">{phase.label}</span>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto scrollbar-hide -mx-4 px-4 pb-4">
              <div className="flex gap-2 min-w-max md:min-w-0 md:flex-wrap md:justify-center">
                {pipelineSteps.map((step, i) => (
                  <motion.div
                    key={step.num}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-2"
                  >
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card text-sm whitespace-nowrap">
                      <span className={`w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold ${step.color}`}>
                        {step.num}
                      </span>
                      <span className="font-medium">{step.label}</span>
                    </div>
                    {i < pipelineSteps.length - 1 && (
                      <span className="text-muted-foreground hidden md:inline">→</span>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>

            <motion.div {...fadeUp} transition={{ duration: 0.5, delay: 0.3 }} className="mt-8 max-w-2xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 text-sm text-muted-foreground">
                <Zap className="w-3.5 h-3.5 text-primary" />
                Auto-correction: The pipeline retries and rewrites when validation fails, plagiarism is detected, or trust scores are low.
              </div>
            </motion.div>
          </div>
        </section>

        {/* ─── Section 5: Product Preview ─── */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3">
                See It in <span className="text-primary">Action</span>
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                A clean, powerful dashboard designed for researchers, students, and professionals.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="max-w-5xl mx-auto"
            >
              <div className="rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-muted/30">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/60" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-400/60" />
                  </div>
                  <div className="flex-1 text-center">
                    <span className="text-xs text-muted-foreground">ResearchOS — Dashboard</span>
                  </div>
                </div>
                <div className="flex min-h-[400px]">
                  <div className="w-48 border-r border-border p-3 space-y-1 hidden md:block">
                    {[
                      { name: "Research", active: true },
                      { name: "Insights", active: false },
                      { name: "Community", active: false },
                      { name: "Papers", active: false },
                      { name: "History", active: false },
                    ].map((item) => (
                      <div key={item.name} className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm ${item.active ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted"}`}>
                        <div className={`w-4 h-4 rounded ${item.active ? "bg-primary/20" : "bg-muted"}`} />
                        {item.name}
                      </div>
                    ))}
                  </div>
                  <div className="flex-1 p-4 md:p-6 space-y-5">
                    <div>
                      <h3 className="text-lg font-semibold">Climate Change Impact on Global Agriculture</h3>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                        </span>
                        Research completed • 45.2s • 24 sources
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: "Confidence Score", value: "87%", sub: "High confidence", color: "text-green-500" },
                        { label: "Sources Found", value: "24", sub: "HIGH credibility", color: "text-primary" },
                        { label: "Execution Time", value: "45.2s", sub: "Deep research", color: "text-blue-500" },
                      ].map((stat) => (
                        <div key={stat.label} className="rounded-xl border border-border p-3">
                          <p className="text-[10px] text-muted-foreground mb-1">{stat.label}</p>
                          <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{stat.sub}</p>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-xl border border-border overflow-hidden">
                      <div className="flex border-b border-border bg-muted/20">
                        {["Report", "Sources", "Debate", "Dissertation"].map((tab, i) => (
                          <span key={tab} className={`px-4 py-2 text-xs font-medium ${i === 0 ? "text-primary border-b-2 border-primary" : "text-muted-foreground"}`}>
                            {tab}
                          </span>
                        ))}
                      </div>
                      <div className="p-4 space-y-3">
                        <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                          <p className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                            <Zap className="w-3 h-3 text-primary" /> Key Takeaways
                          </p>
                          <ul className="space-y-1">
                            {[
                              "Global crop yields projected to decline 2-6% per decade due to rising temperatures.",
                              "Developing nations face disproportionately higher agricultural risks.",
                              "Adaptive strategies can reduce impact by 15-25% with proper investment.",
                            ].map((item, i) => (
                              <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                                <span className="font-mono text-primary mt-px">{i + 1}.</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        {["Executive Summary", "Key Findings (8)", "Detailed Analysis", "Conclusion"].map((label, i) => (
                          <div key={label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                            <span className="text-sm font-medium">{label}</span>
                            <span className="text-xs text-muted-foreground">{i === 0 ? "\u2212" : "+"}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="w-48 border-l border-border p-4 hidden lg:block space-y-4">
                    <div>
                      <p className="text-xs font-semibold mb-3">Trust Score</p>
                      <div className="relative w-20 h-20 mx-auto">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="15.5" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
                          <circle cx="18" cy="18" r="15.5" fill="none" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeDasharray="92 8" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-lg font-bold text-green-500">92</span>
                          <span className="text-[9px] text-muted-foreground">/100</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {[
                        { name: "Confidence", score: 87 },
                        { name: "Source Quality", score: 92 },
                        { name: "Consistency", score: 85 },
                      ].map((f) => (
                        <div key={f.name} className="space-y-1">
                          <div className="flex justify-between text-[10px]">
                            <span className="text-muted-foreground">{f.name}</span>
                            <span className="font-medium">{f.score}%</span>
                          </div>
                          <div className="h-1 rounded-full bg-muted overflow-hidden">
                            <div className="h-full bg-primary rounded-full" style={{ width: `${f.score}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ─── Section 6: How It Works ─── */}
        <section id="how-it-works" className="py-16 md:py-24 bg-muted/20">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="text-center mb-12 md:mb-16">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3">
                How It <span className="text-primary">Works</span>
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                From your query to a complete research report in minutes
              </p>
            </motion.div>
            <div className="max-w-3xl mx-auto space-y-0">
              {howItWorks.map((step, i) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-4 md:gap-6"
                >
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0">
                      {i + 1}
                    </div>
                    {i < howItWorks.length - 1 && (
                      <div className="w-px flex-1 bg-border my-2" />
                    )}
                  </div>
                  <div className="pb-8">
                    <div className="flex items-center gap-2 mb-1">
                      <step.icon className="w-4 h-4 text-primary" />
                      <h3 className="font-semibold">{step.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Section 7: CTA ─── */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="max-w-2xl mx-auto text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">
                Ready to Research <span className="text-primary">Smarter</span>?
              </h2>
              <p className="text-lg text-muted-foreground">
                Join researchers using AI-powered multi-agent analysis to produce verified, citation-backed reports.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link href="/auth/signup">
                  <Button size="lg" variant="premium" className="w-full sm:w-auto">
                    Get Started Free <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    View Dashboard
                  </Button>
                </Link>
              </div>
              <div className="flex items-center justify-center gap-6 pt-4">
                {[
                  { icon: Shield, label: "Trust-Scored Reports" },
                  { icon: Zap, label: "Real-Time Streaming" },
                  { icon: Lock, label: "Secure & Private" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <item.icon className="w-3.5 h-3.5 text-primary" />
                    {item.label}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ─── Section 8: Footer ─── */}
      <footer className="border-t border-border bg-muted/20 mt-auto">
        <div className="container mx-auto px-4 md:px-6 py-10 md:py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                  <Brain className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>ResearchOS</span>
              </Link>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Autonomous AI research platform powered by multi-agent architecture.
              </p>
              <div className="flex gap-3">
                <a href="https://github.com/wVishal007" target="_blank" rel="noopener noreferrer" className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
                  <Github className="w-4 h-4" />
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Product</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <Link href="/dashboard" className="block hover:text-foreground transition-colors">Dashboard</Link>
                <a href="#features" className="block hover:text-foreground transition-colors">Features</a>
                <a href="#pipeline" className="block hover:text-foreground transition-colors">Pipeline</a>
                <Link href="/dashboard/published" className="block hover:text-foreground transition-colors">Published Research</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Resources</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <a href="#how-it-works" className="block hover:text-foreground transition-colors">How It Works</a>
                <Link href="/about" className="block hover:text-foreground transition-colors">About Developer</Link>
                <Link href="/auth/signin" className="block hover:text-foreground transition-colors">Sign In</Link>
                <Link href="/auth/signup" className="block hover:text-foreground transition-colors">Sign Up</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Legal</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <span className="block">MIT License</span>
                <span className="block">Open Source</span>
                <a href="https://github.com/wVishal007" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
                  View Source <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-6 flex flex-col md:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>&copy; 2026 ResearchOS. Built by Vishal Singh.</p>
            <p>Open Source &bull; MIT License</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
