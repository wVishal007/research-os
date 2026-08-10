"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Brain, Shield, Zap, Lock } from "lucide-react";

const valueProps = [
  { icon: Shield, label: "Trust-Scored Reports" },
  { icon: Zap, label: "Real-Time Streaming" },
  { icon: Lock, label: "Secure & Private" },
];

const stats = [
  { value: "13", label: "AI Agents" },
  { value: "4000+", label: "Words per Report" },
  { value: "92%", label: "Avg Trust Score" },
];

interface AuthShellProps {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
        {/* Brand panel */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="hidden lg:flex flex-col gap-6"
        >
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>ResearchOS</span>
          </Link>

          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Research You Can{" "}
            <span className="text-primary">Trust</span>
          </h1>
          <p className="text-muted-foreground leading-relaxed">
            Autonomous AI system that plans, researches, fact-checks, and delivers verified reports with source citations — in minutes.
          </p>

          <div className="grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl border border-border bg-card p-4 text-center">
                <p className="text-xl font-bold text-primary">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2">
            {valueProps.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <item.icon className="w-3.5 h-3.5 text-primary" />
                {item.label}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Form panel */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="rounded-2xl border border-border bg-card shadow-2xl p-6 md:p-10"
        >
          <AuthLogo />

          <div className="text-center mb-6">
            <h2 className="text-xl md:text-2xl font-bold mb-2">{title}</h2>
            <p className="text-sm md:text-base text-muted-foreground">{subtitle}</p>
          </div>

          {children}
        </motion.div>
      </div>
    </div>
  );
}

export function AuthLogo() {
  return (
    <Link href="/" className="flex items-center justify-center gap-3 mb-6 group lg:hidden">
      <motion.div
        whileHover={{ scale: 1.05, rotate: -5 }}
        className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25 group-hover:shadow-violet-500/40 transition-shadow"
      >
        <Brain className="w-5 h-5 text-white" />
      </motion.div>
      <span className="text-lg font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>ResearchOS</span>
    </Link>
  );
}
