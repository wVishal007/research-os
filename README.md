# ResearchOS — Autonomous Self-Correcting AI Research System

[![ResearchOS](https://img.shields.io/badge/ResearchOS-AI%20Powered-violet)](https://github.com/wVishal007/research-os)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6-green)](https://www.mongodb.com/)
[![Mistral AI](https://img.shields.io/badge/Mistral%20AI-LLM-orange)](https://mistral.ai/)
[![React Flow](https://img.shields.io/badge/React%20Flow-Graph-blue)](https://reactflow.dev/)

A production-grade AI research platform with a **13-agent pipeline**, **real-time SSE streaming**, **auto-correction**, **multi-language translation**, **CSV data insights + ML code generation**, **community features**, and **academic paper discovery**.

---

## Features

### 🔬 Core Research Pipeline
- **13-step multi-agent pipeline** — Planner → Researcher → FactChecker → Contradiction → Reflection → Synthesis → Report → Validator → Plagiarism → Rewrite → Trust-Score → OutputFormatter → Debate
- **Strict pipeline enforcement** via `PipelineGuard` — no AI calls outside pipeline
- **Real-time SSE streaming** — stage updates, progress %, source count, graph node statuses
- **Research depth levels** — Basic / Medium / Deep
- **Trust scoring** — real calculation from source reliability, contradiction count, confidence
- **Plagiarism detection** — similarity scoring with auto-rewrite on high scores
- **Auto-correction** — automatic regeneration on low trust / high plagiarism / validation failure
- **Debate mode** — Pro/Con/Judge analysis with streaming SSE endpoint
- **Output formats** — Report, Dissertation, Synopsis, Progress Reports, Markdown export

### 🤖 RAG Pipeline
- **Vector embeddings** via `@langchain/mistralai` with MistralAI
- **Cosine similarity search** over chunked documents
- **Multi-hop retrieval** for deeper context gathering
- **Context management** for enhanced research synthesis

### 📊 Data Insights & ML Module
- **CSV upload & analysis** — column profiling, type inference, missing value detection
- **Outlier detection** — IQR and Z-score methods
- **Correlation analysis** — Pearson correlation matrix
- **Pattern detection** — trends, anomalies, imbalanced categories, high cardinality
- **AI-generated insights** — automated dataset summaries and recommendations
- **Auto-generated charts** — histograms, bar charts, scatter plots, correlation heatmaps
- **ML problem detection** — binary/multi-class classification, regression, clustering
- **Model recommendations** — 15+ models with pros/cons/use-cases
- **Python code generation** — complete scikit-learn pipelines with data loading → preprocessing → training → evaluation → prediction
- **Training results visualization** — metric badges, confusion matrices, performance charts (Recharts)
- **History** — all analyses persisted to MongoDB

### 🌍 Translation
- **Multi-language** — English, Hindi, Spanish, French
- **LibreTranslate** (self-hosted Docker) as primary
- **Google Translate** fallback (zero config)
- **TranslationButton** component across report pages

### 👥 Community System
- **Posts CRUD** — Create, read, delete research posts
- **Comments** — threaded discussions on posts
- **Likes** — toggle likes with reactive UI
- **Reposts** — share posts to your network

### 👤 User System
- **Profile management** — name, bio, profile picture
- **Cloudinary image upload** — 5MB limit, image-only validation
- **User search** — find users by name or email
- **Follow/Unfollow** — follow/unfollow other researchers
- **User profiles** — view research history, followers, following
- **Settings page** at `/dashboard/settings` — face auth toggle, preferences
- **Profile page** at `/dashboard/profile`, user pages at `/user/[id]`

### 📰 Research Publishing
- **Publish/unpublish** research results with one click
- **Public research feed** at `/dashboard/published`
- **Community discovery** — browse published work from other users

### 🧑‍🤝‍🧑 Face Authentication
- **Biometric login** with `face-api.js` — TensorFlow.js-based face detection & recognition
- **Face registration** — capture and store face descriptors via webcam
- **Face verification** — real-time matching against stored descriptor
- **Fallback options** — password/Google login if face auth fails
- **Settings toggle** — enable/disable face auth from `/dashboard/settings`
- **Face verify page** at `/auth/face-verify`, registration via settings page

### 📄 Document Management & PDF Chat
- **PDF upload** — upload PDF documents; text extraction via `pdfjs-dist`
- **Document list** — view all uploaded documents with metadata
- **Chat with documents** — query document contents using Mistral AI
- **Persistence** — all documents stored in MongoDB `documents` collection

### 🌐 Web Scraper
- **URL scraping** — fetch any URL, parse HTML, convert to markdown via Turndown
- **Search scraping** — query-based multi-result scrape
- **Rich output** — markdown, headings, links, images, metadata
- **WebScraper UI component** — input URL or search query, view results in tabs

### 📚 Academic Paper Finder
- **Academic source filtering** — arXiv, IEEE, Springer, Nature, ScienceDirect, PubMed, etc.
- **Low-quality source blocking** — blogs, social media, forums
- **Relevance scoring** — title/keyword matching algorithm
- **PaperFinder UI component** on the dashboard

### 🔐 Authentication
- **NextAuth.js** with JWT strategy (30-day expiry)
- **Providers** — Credentials (email/password) + Google OAuth
- **OTP verification** — 6-digit code via Nodemailer SMTP (10-min expiry)
- **Password reset** — forgot/reset password flow
- **Route protection** — middleware guards all `/dashboard/*` routes
- **Session sync** — reactive UI via `useSession` + `router.refresh()`

### 🧠 State Management (Zustand)
- **researchStore** — query, depth, progress, results, graph data, abort controller (persisted)
- **authStore** — user info, auth status, loading state
- **insightsStore** — CSV data, ML results, AI insights, charts, correlations, history (persisted)

### 🛡️ Quality Systems
- **PipelineGuard** — singleton enforcement preventing AI calls outside pipeline; call logging with stack traces
- **Feedback Memory** — records every research outcome; tracks avg trust/plagiarism scores; identifies common failures
- **Event Bus** — pub/sub system for decoupled component communication

---

## Getting Started

### 1. Install
```bash
npm install
```

### 2. Environment Variables
```bash
cp .env.example .env.local
```

### 3. Run
```bash
npm run dev
```

### 4. Open
```
http://localhost:3000
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| AI/LLM | Mistral AI via LangChain (+ OpenAI fallback) |
| Database | MongoDB (connection pooling, indexes) |
| Auth | NextAuth.js (Credentials + Google OAuth) |
| Biometric Auth | face-api.js (TensorFlow.js face detection) |
| UI | Tailwind CSS, shadcn/ui, Framer Motion |
| Visualization | React Flow, Recharts, Lucide Icons |
| State | Zustand (persisted) |
| Translation | LibreTranslate / Google Translate |
| File Upload | Cloudinary |
| PDF Processing | pdfjs-dist |
| Web Scraping | node-html-parser, Turndown |
| Streaming | Server-Sent Events (SSE) |

---

## Quick Reference

| Topic | File |
|-------|------|
| Full architecture | [structure.md](./structure.md) |
| Auth flow | [diagrams/authentication-flow.md](./diagrams/authentication-flow.md) |
| Pipeline | [diagrams/research-pipeline.md](./diagrams/research-pipeline.md) |
| Database | [diagrams/database-schema.md](./diagrams/database-schema.md) |
| All docs | [REFERENCE.md](./REFERENCE.md) |
| Debugging | [DEBUG_GUIDE.md](./DEBUG_GUIDE.md) |
| Study guide | [STUDY_GUIDE.md](./STUDY_GUIDE.md) |
| BCA Reports | [report/](./report/) |

---

## License

MIT — Built by [Vishal Singh](https://github.com/wVishal007)
