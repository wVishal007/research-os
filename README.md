# ResearchOS - Autonomous AI Research System

A production-grade full-stack AI research platform with **multi-agent orchestration**, **real-time streaming**, **authentication**, **translation**, and **community features**.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![MongoDB](https://img.shields.io/badge/MongoDB-green)

---

## ✨ Features Overview

### 🔬 Core Research Features

| Feature | Description |
|---------|-------------|
| **Multi-Agent Pipeline** | 13-step AI pipeline (Planner → Researcher → Fact-Checker → Contradiction → Reflection → Synthesis → Report → Validator → Plagiarism → Rewrite → Trust-Score → Formatter → Debate) |
| **Real-Time Streaming** | Server-Sent Events (SSE) for live progress visualization |
| **Research Depth** | Basic / Medium / Deep research modes |
| **Trust Scoring** | Real trust score calculation based on source reliability |
| **Plagiarism Detection** | Content similarity checking |
| **Auto-Correction** | Automatic regeneration on low trust scores or high plagiarism |

### 🔐 Authentication & Security

| Feature | Description |
|---------|-------------|
| **NextAuth.js** | JWT-based session management |
| **Credentials Auth** | Email + password login with bcrypt hashing |
| **Google OAuth** | Sign in with Google |
| **OTP Verification** | Email verification with 6-digit codes |
| **Password Reset** | Forgot password flow with reset tokens |
| **Protected Routes** | Middleware-based route protection |
| **Session Sync** | Reactive auth state (instant UI updates) |

### 🌍 Translation Module

| Feature | Description |
|---------|-------------|
| **Multi-Language** | English, Hindi, Spanish, French |
| **LibreTranslate** | Self-hosted Docker support |
| **Google Fallback** | Free translation without setup |

### 📊 Research Outputs

| Feature | Description |
|---------|-------------|
| **Research Report** | Executive summary, key findings, detailed analysis, conclusion |
| **Debate Mode** | Pro/Con arguments with AI judge verdict |
| **Dissertation** | Multi-chapter academic document generation |
| **Synopsis** | Research synopsis with objectives |
| **Progress Reports** | Step-by-step execution reports |

### 📈 Analytics & History

| Feature | Description |
|---------|-------------|
| **Research History** | View past research with reload capability |
| **Saved Queries** | Save and manage favorite queries |
| **Analytics Dashboard** | Charts showing research metrics |
| **Source Tracking** | All sources with URLs and snippets |

### 🤖 AI/ML Features

| Feature | Description |
|---------|-------------|
| **Mistral AI** | Primary LLM for research generation |
| **Tavily Search** | Web search for sources |
| **RAG Pipeline** | Retrieval Augmented Generation with embeddings |
| **ML Analysis** | Dataset ML analysis section |
| **Paper Finder** | Academic paper search |

### 👥 Community Features

| Feature | Description |
|---------|-------------|
| **Posts System** | Create and share research posts |
| **Comments** | Discussion on posts |
| **Likes** | Like posts |
| **Reposts** | Share posts to followers |

### 🖼️ UI/Visualization

| Feature | Description |
|---------|-------------|
| **React Flow Graph** | Visual agent pipeline with node status |
| **Live Progress** | Real-time progress bar with stage messages |
| **Trust Breakdown** | Visual trust score factors |
| **Recharts** | Analytics charts |
| **Framer Motion** | Smooth animations |
| **Shadcn UI** | Modern component library |
| **Dark/Light Theme** | Theme toggle support |

---

## 🏗️ Architecture

```
┌────────────��────────────────────────────────────────────────────────────────┐
│                              USER LAYER                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │  Landing    │  │  Dashboard  │  │   Auth      │  │  Community  │       │
│  │  Page       │  │  (Protected)│  │  Pages      │  │  Posts      │       │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘       │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              API LAYER (35+ endpoints)                      │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│  │  Research    │ │  Community   │ │  ML Analysis │ │  Translation │       │
│  │  Stream/SSE  │ │  Posts/Comments│ │  Dataset ML  │ │  Multi-lang  │       │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘       │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │              NextAuth Handler (Credentials + Google OAuth)           │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            CORE LAYER                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │              LangGraph Pipeline (13 Agents)                           │   │
│  │  Planner → Researcher → FactChecker → Contradiction →              │   │
│  │  Reflection → Synthesis → Report → Validator → Plagiarism →        │   │
│  │  Rewrite → TrustScore → Formatter → Debate                          │   │
│  └────────────────────────────────────���─��───────────────────────────────┘   │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│  │  Normalizer  │ │   Plugins   │ │    RAG      │ │  Generators  │       │
│  │  Data Trans  │ │ Validator   │ │  Embeddings │ │  Dissertation│       │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘       │
└────────────────────────────────┬────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATA LAYER                                         │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│  │  MongoDB     │ │  Web Search  │ │   Email      │ │   Cloud      │       │
│  │  (Users/Data)│ │   (Tavily)   │ │  (SMTP)      │ │ (Cloudinary) │       │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘       │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
ros/
├── app/                          # Next.js App Router
│   ├── page.tsx                 # Landing page
│   ├── about/page.tsx           # About page
│   ├── layout.tsx               # Root layout
│   │
│   ├── api/                     # API Routes (35+ endpoints)
│   │   ├── auth/                # Authentication
│   │   │   ├── [...nextauth]/  # NextAuth handler
│   │   │   ├── signup/         # Registration
│   │   │   ├── verify/         # OTP verification
│   │   │   ├── resend-otp/    # Resend OTP
│   │   │   ├── forgot-password/
│   │   │   ├── reset-password/
│   │   │   └── logout/
│   │   ├── research/           # Research pipeline
│   │   │   ├── stream/         # SSE streaming
│   │   │   ├── history/       # Research history
│   │   │   ├── queries/       # Saved queries
│   │   │   ├── analytics/    # Analytics data
│   │   │   ├── debate/       # Debate mode
│   │   │   └── [id]/         # Single research
│   │   ├── posts/             # Community posts
│   │   ├── ml/                # ML analysis
│   │   ├── translate/        # Translation
│   │   ├── dissertation/     # Dissertation generator
│   │   ├── report/           # HTML export
│   │   ├── data-insight/     # Data insights
│   │   └── research-papers/  # Paper finder
│   │
│   ├── auth/                   # Auth pages
│   │   ├── signin/
│   │   ├── signup/
│   │   ├── verify/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   │
│   └── dashboard/              # Protected dashboard (6 tabs)
│       ├── page.tsx           # Main dashboard
│       ├── components/        # Dashboard components
│       ├── hooks/            # State management
│       ├── sections/         # Tab content
│       └── dialogs/          # Modal dialogs
│
├── lib/                        # Core logic
│   ├── auth.ts                # NextAuth configuration
│   ├── config.ts              # Environment config
│   ├── db/mongodb.ts          # MongoDB operations
│   ├── email.ts               # Nodemailer SMTP
│   ├── model.ts               # Mistral AI
│   ├── websearch.ts           # Tavily search
│   ├── translation/           # Translation module
│   │
│   ├── agents/               # 9 AI agents
│   ├── langgraph/            # Pipeline orchestrator
│   ├── plugins/              # 6 plugins
│   ├── normalizer/          # Data transformation
│   ├── generator/            # Document generators
│   ├── rag/                  # RAG embeddings
│   ├── ml/                   # ML analysis
│   └── types/                # TypeScript types
│
└── components/
    ├── ui/                   # Shadcn UI (15 components)
    ├── dashboard/            # Shared components
    ├── AgentGraph.tsx       # React Flow
    └── ...                   # More UI components
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/verify` | Verify OTP |
| POST | `/api/auth/resend-otp` | Resend verification |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Update password |
| GET | `/api/auth/[...nextauth]` | NextAuth handler |

### Research
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/research/stream` | Start research (SSE) |
| POST | `/api/research/debate` | Start debate mode |
| GET | `/api/research/history` | Get research list |
| GET | `/api/research/analytics` | Get analytics |
| POST | `/api/research/queries` | Save query |
| DELETE | `/api/research/queries/[id]` | Delete query |

### Content Generation
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/dissertation` | Generate dissertation |
| POST | `/api/report` | Export HTML report |
| POST | `/api/data-insight` | Generate data insights |
| POST | `/api/translate` | Translate text |

### Community
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/posts` | List/create posts |
| GET/POST | `/api/posts/[id]/comments` | Comments |
| POST | `/api/posts/[id]/like` | Like post |
| POST | `/api/posts/[id]/repost` | Repost |

### ML & Papers
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ml/analyze` | Analyze dataset |
| GET | `/api/ml/history` | ML history |
| GET | `/api/research-papers` | Search papers |

---

## 📊 Dashboard Tabs

| Tab | Features |
|-----|----------|
| **Research** | Query input, depth selector, live progress, result display |
| **Dataset ML** | ML analysis on datasets |
| **Community** | Posts, comments, likes |
| **Papers** | Academic paper finder |
| **Insights** | Data insight engine |
| **History** | Past research, saved queries, analytics |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS, Shadcn UI |
| Animation | Framer Motion |
| Graphs | React Flow, Recharts |
| Auth | NextAuth.js (JWT) |
| Database | MongoDB |
| AI | Mistral AI, LangChain |
| Search | Tavily API |
| Email | Nodemailer (SMTP) |
| Translation | LibreTranslate / Google |

---

## 🚀 Getting Started

### 1. Install
```bash
npm install
```

### 2. Environment
```bash
cp .env.example .env.local

# Required
MISTRAL_API_KEY=your_key
NEXTAUTH_SECRET=secret
NEXTAUTH_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017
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

## 📖 Documentation

| Document | Description |
|----------|-------------|
| [structure.md](./structure.md) | Detailed architecture |
| [REFERENCE.md](./REFERENCE.md) | Quick reference index |
| [DEBUG_GUIDE.md](./DEBUG_GUIDE.md) | Debugging tips |

---

## 🔐 Security Features

- bcrypt password hashing (cost factor 12)
- JWT sessions with 30-day expiry
- OTP expiration (10 minutes)
- Reset token expiration (1 hour)
- Protected routes via middleware
- Input validation on all endpoints

---

## 🎨 UI Highlights

- Dark/Light theme toggle
- Real-time agent flow visualization
- Live research progress
- Trust score breakdown chart
- Analytics dashboard
- Responsive design

---

## License

MIT