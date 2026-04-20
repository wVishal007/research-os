"use client";

import Link from "next/link";
import { Brain, Github, Linkedin, Mail, ExternalLink, Code2, Database, Sparkles, CheckCircle2, MapPin, Phone, Globe, Zap, Shield, Database as DbIcon, Cloud, Bot } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

export default function AboutPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 md:px-6 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 md:gap-3">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                <Brain className="w-4 h-4 md:w-6 md:h-6 text-white" />
              </div>
              <span className="text-lg md:text-xl font-bold">ResearchOS</span>
            </Link>
            <div className="flex items-center gap-3 md:gap-4">
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                aria-label="Toggle theme"
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <Link href="/" className="text-xs md:text-sm text-muted-foreground hover:text-foreground transition-colors">
                Back to App
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 container mx-auto px-4 md:px-6 py-8 md:py-16">
        <div className="max-w-5xl mx-auto space-y-10 md:space-y-16">
          {/* Hero Section */}
          <section className="text-center space-y-4 md:space-y-6">
            <div className="relative inline-block">
              <div className="w-20 h-20 md:w-32 md:h-32 mx-auto rounded-2xl bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center shadow-2xl shadow-violet-500/25">
                <span className="text-3xl md:text-5xl font-bold text-white">VS</span>
              </div>
              <div className="absolute -inset-2 bg-gradient-to-r from-violet-600 to-purple-600 rounded-2xl blur opacity-30 -z-10" />
            </div>
            <div>
              <h1 className="text-2xl md:text-4xl md:text-5xl font-bold">Vishal Singh</h1>
              <p className="text-base md:text-xl text-violet-400 mt-1 md:mt-2 font-medium">
                Full-Stack AI Engineer
              </p>
              <p className="text-sm md:text-base text-muted-foreground mt-1 md:mt-2">
                BCA @ Delhi Skill and Entrepreneurship University (2026)
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 md:gap-4 flex-wrap">
              <a href="https://github.com/wVishal007" target="_blank" rel="noopener noreferrer" 
                className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm">
                <Github className="w-4 h-4 md:w-5 md:h-5" />
                <span className="hidden sm:inline">wVishal007</span>
              </a>
              <a href="https://linkedin.com/in/vishal-singh-188013324" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm">
                <Linkedin className="w-4 h-4 md:w-5 md:h-5" />
                <span className="hidden sm:inline">LinkedIn</span>
              </a>
              <a href="https://vishal4u.vercel.app" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm">
                <Globe className="w-4 h-4 md:w-5 md:h-5" />
                <span className="hidden sm:inline">Portfolio</span>
              </a>
              <a href="mailto:vishalsingh31879@gmail.com"
                className="flex items-center gap-2 px-3 py-2 md:px-4 md:py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-sm">
                <Mail className="w-4 h-4 md:w-5 md:h-5" />
                <span className="hidden md:inline">Email</span>
              </a>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs md:text-sm text-muted-foreground">
              <MapPin className="w-3 h-3 md:w-4 md:h-4" />
              <span>Delhi, India</span>
              <span className="hidden sm:block mx-2">•</span>
              <Phone className="w-3 h-3 md:w-4 md:h-4" />
              <span>7290908461</span>
            </div>
          </section>

          {/* Profile Summary */}
          <section className="space-y-6">
            <h2 className="text-2xl font-bold">Profile Summary</h2>
            <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl md:rounded-2xl p-4 md:p-6">
              <p className="text-muted-foreground leading-relaxed">
                Full-Stack AI Engineer with hands-on experience building scalable web platforms and AI-powered 
                systems integrating LLMs, Retrieval-Augmented Generation (RAG), and real-time architectures. 
                Proficient in designing end-to-end applications using Next.js, Node.js, FastAPI, and MongoDB, 
                with strong expertise in system design, API development, and performance optimization. 
                Experienced in developing intelligent products including AI interview platforms, real-time 
                social media systems, and context-aware knowledge retrieval systems using vector databases 
                and embeddings. Demonstrated ability to lead technical teams, architect complex systems, 
                and deliver production-ready solutions with clean, scalable design.
              </p>
            </div>
          </section>

          {/* Skills */}
          <section className="space-y-6">
            <h2 className="text-2xl font-bold">Technical Skills</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-blue-500" />
                  <h3 className="font-semibold">Programming</h3>
                </div>
                <p className="text-sm text-muted-foreground">JavaScript, TypeScript, Python, C, Java</p>
              </div>
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-violet-500" />
                  <h3 className="font-semibold">Frontend</h3>
                </div>
                <p className="text-sm text-muted-foreground">React.js, Next.js, HTML, CSS, Tailwind, Bootstrap</p>
              </div>
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  <h3 className="font-semibold">Backend</h3>
                </div>
                <p className="text-sm text-muted-foreground">Node.js, Express, FastAPI, REST APIs, JWT, OTP Auth</p>
              </div>
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <DbIcon className="w-5 h-5 text-green-500" />
                  <h3 className="font-semibold">Databases</h3>
                </div>
                <p className="text-sm text-muted-foreground">MongoDB, MySQL, Mongoose</p>
              </div>
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-cyan-500" />
                  <h3 className="font-semibold">AI / ML</h3>
                </div>
                <p className="text-sm text-muted-foreground">LLMs, RAG, Embeddings, Vector DB, NLP, PyTorch, Scikit-learn</p>
              </div>
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-orange-500" />
                  <h3 className="font-semibold">Other Skills</h3>
                </div>
                <p className="text-sm text-muted-foreground">WebSockets, Ably, Cloudinary, Razorpay, Git</p>
              </div>
            </div>
          </section>

          {/* Experience */}
          <section className="space-y-6">
            <h2 className="text-2xl font-bold">Work Experience</h2>
            <div className="space-y-4">
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">Technical Lead</h3>
                    <p className="text-violet-400">TechEra Community</p>
                  </div>
                  <span className="text-sm text-muted-foreground">Sep 2025 - Present</span>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Lead the technical team implementing agile workflows reduced development cycle time by 25%</li>
                  <li>• Scaled projects from 3 to 8, improving collaboration and delivery efficiency</li>
                  <li>• Mentored developers in MERN stack, Python, AI concepts, increasing project completion rate by 40%</li>
                </ul>
              </div>
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">E-Commerce Web Application</h3>
                    <p className="text-violet-400">Freelance Project</p>
                  </div>
                  <span className="text-sm text-muted-foreground">Oct 2025 - Jan 2026</span>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Built production-ready MERN e-commerce platform with product catalog, cart, checkout, admin dashboard</li>
                  <li>• Integrated Razorpay payment gateway with real-time verification</li>
                  <li>• Implemented OTP-based authentication improving security by 60%</li>
                  <li>• Optimized media handling using Cloudinary, reducing page load time by 45%</li>
                </ul>
              </div>
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">Campus Ambassador</h3>
                    <p className="text-violet-400">Krayonnz</p>
                  </div>
                  <span className="text-sm text-muted-foreground">Jan 2024 - Feb 2024</span>
                </div>
                <p className="text-sm text-muted-foreground">Represented Krayonnz on campus, promoting programs and coordinating student engagement.</p>
              </div>
            </div>
          </section>

          {/* Projects */}
          <section className="space-y-6">
            <h2 className="text-2xl font-bold">Featured Projects</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-6 space-y-4 hover:border-violet-500/30 transition-all">
                <h3 className="text-lg font-semibold">AI YouTube RAG Assistant</h3>
                <p className="text-sm text-muted-foreground">Full-stack RAG system to chat with YouTube videos. Implemented semantic search, query rewriting, and auto-generated notes.</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">Next.js</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">FastAPI</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">LLM Mistral</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">Vector DB</span>
                </div>
                <a href="https://github.com/wVishal007/yt-rag-chatbot-extension" target="_blank" className="text-violet-400 text-sm hover:underline">View Project →</a>
              </div>
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-6 space-y-4 hover:border-violet-500/30 transition-all">
                <h3 className="text-lg font-semibold">AI Interview Copilot</h3>
                <p className="text-sm text-muted-foreground">AI-powered mock interview platform with real-time answer evaluation, scoring metrics, and role-based access.</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">Next.js</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">MongoDB</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">NextAuth</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">LLM</span>
                </div>
                <a href="https://ai-job-copilot-one.vercel.app" target="_blank" className="text-violet-400 text-sm hover:underline">View Project →</a>
              </div>
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-6 space-y-4 hover:border-violet-500/30 transition-all">
                <h3 className="text-lg font-semibold">Blaze - Social Media Platform</h3>
                <p className="text-sm text-muted-foreground">Production-scale social platform with posts, reels, chat, real-time notifications using WebSockets.</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">Next.js</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">TypeScript</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">MongoDB</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">Ably</span>
                </div>
                <a href="https://blaze-social-zeta.vercel.app" target="_blank" className="text-violet-400 text-sm hover:underline">View Project →</a>
              </div>
              <div className="glass-card border-white/10 bg-card/50 backdrop-blur-xl rounded-xl p-6 space-y-4 hover:border-violet-500/30 transition-all">
                <h3 className="text-lg font-semibold">Freelancer Income Prediction</h3>
                <p className="text-sm text-muted-foreground">Deep learning regression model using PyTorch (128→64→1) with 433 engineered features.</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">PyTorch</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">Flask</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">React</span>
                  <span className="px-2 py-1 text-xs bg-white/5 rounded">Scikit-learn</span>
                </div>
                <a href="https://incomeprediction-hwtw.onrender.com" target="_blank" className="text-violet-400 text-sm hover:underline">View Project →</a>
              </div>
            </div>
          </section>

          {/* Achievements */}
          <section className="space-y-6">
            <h2 className="text-2xl font-bold">Achievements & Hackathons</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="glass-card border-yellow-500/20 bg-yellow-500/5 rounded-xl p-6">
                <div className="text-3xl mb-2">🏆</div>
                <h3 className="font-semibold">1st Place - IIT Delhi</h3>
                <p className="text-sm text-muted-foreground mt-1">TechGyan Hackathon</p>
              </div>
              <div className="glass-card border-orange-500/20 bg-orange-500/5 rounded-xl p-6">
                <div className="text-3xl mb-2">🥉</div>
                <h3 className="font-semibold">3rd Place - IIIT Delhi</h3>
                <p className="text-sm text-muted-foreground mt-1">Infronix Hackathon</p>
              </div>
              <div className="glass-card border-violet-500/20 bg-violet-500/5 rounded-xl p-6">
                <div className="text-3xl mb-2">⭐</div>
                <h3 className="font-semibold">Sponsor Track Winner</h3>
                <p className="text-sm text-muted-foreground mt-1">Hackemon (She Builds)</p>
              </div>
            </div>
          </section>

          {/* Certifications */}
          <section className="space-y-6">
            <h2 className="text-2xl font-bold">Certifications</h2>
            <div className="flex flex-wrap gap-3">
              {[
                "Make Agentic AI Work for You - IBM",
                "Retrieval-Augmented Generation - IBM",
                "AI Fundamentals - IBM",
                "Web Development Fundamentals - IBM",
                "Deep Learning - Simplilearn",
                "Machine Learning & Neural Networks - TechGyan",
                "Data Structures & Algorithms - Simplilearn",
                "Introduction to MERN Stack - Simplilearn",
                "Python Programming - TechGyan",
              ].map((cert, idx) => (
                <div key={idx} className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span className="text-sm">{cert}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Contact CTA */}
          <section className="text-center space-y-4 md:space-y-6 py-8 md:py-12">
            <h2 className="text-xl md:text-2xl font-bold">Let's Connect!</h2>
            <p className="text-sm md:text-base text-muted-foreground">Open to collaborations, projects, and opportunities.</p>
            <div className="flex items-center justify-center gap-3 md:gap-4 flex-wrap">
              <a href="mailto:vishalsingh31879@gmail.com" 
                className="inline-flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-violet-600 hover:bg-violet-500 rounded-xl font-medium transition-colors text-sm md:text-base">
                <Mail className="w-4 h-4" />
                Email Me
              </a>
              <a href="https://github.com/wVishal007" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-white/5 hover:bg-white/10 rounded-xl font-medium transition-colors text-sm md:text-base">
                <Github className="w-4 h-4" />
                GitHub
              </a>
              <a href="https://linkedin.com/in/vishal-singh-188013324" target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-white/5 hover:bg-white/10 rounded-xl font-medium transition-colors text-sm md:text-base">
                <Linkedin className="w-4 h-4" />
                LinkedIn
              </a>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-white/5 py-6 md:py-8">
        <div className="container mx-auto px-4 md:px-6 text-center text-xs md:text-sm text-muted-foreground">
          <p>© 2026 Vishal Singh. Built with Next.js & AI.</p>
        </div>
      </footer>
    </div>
  );
}