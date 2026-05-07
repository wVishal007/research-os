# ResearchOS - Project Architecture

## Overview

ResearchOS is an autonomous **self-correcting AI research system** that orchestrates multiple AI agents to conduct comprehensive research on any topic. It features:
- **STRICT 13-step pipeline enforcement** - Every step must execute, no skipping
- **Auto-correction system** - Automatic regeneration on low trust scores or high plagiarism
- **Unified data architecture** - Single source of truth with normalizer
- **Authentication** - NextAuth.js with credentials + Google OAuth
- **Translation** - LibreTranslate with Google fallback
- **Responsive Design** - Mobile-first approach with responsive breakpoints

---

## ✨ Complete Features List

### 🔬 Core Research
- 13-step multi-agent pipeline
- Real-time SSE streaming
- Research depth (Basic/Medium/Deep)
- Trust scoring (real calculation)
- Plagiarism detection
- Auto-correction system

### 🔐 Authentication
- NextAuth.js with JWT
- Credentials (email/password)
- Google OAuth
- OTP email verification
- Password reset flow
- Protected routes (middleware)
- Session sync (reactive UI)

### 🌍 Translation
- Multi-language (EN/HI/ES/FR)
- LibreTranslate support
- Google Translate fallback

### 📊 Outputs
- Research reports
- Debate mode (Pro/Con/Judge)
- Dissertations
- Synopsis
- Progress reports

### 📈 Analytics & History
- Research history
- Saved queries
- Analytics dashboard
- Source tracking

### 🤖 AI/ML
- Mistral AI LLM
- Tavily web search
- RAG pipeline
- ML dataset analysis
- Paper finder

### 👥 Community
- Posts CRUD
- Comments
- Likes
- Reposts

### 🖼️ UI/UX
- React Flow graph
- Live progress
- Trust breakdown
- Recharts analytics
- Dark/Light theme
- Framer Motion animations
- Shadcn UI

---

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **AI/LLM**: LangChain with Mistral AI
- **Database**: MongoDB (with connection pooling)
- **Authentication**: NextAuth.js (Credentials + Google OAuth)
- **UI**: Tailwind CSS, shadcn/ui, Framer Motion, React Flow
- **Translation**: LibreTranslate / Google Translate
- **Responsive**: Mobile-first with `sm:`, `md:`, `lg:` breakpoints

---

## Unified Data Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        PIPELINE (lib/langgraph/flow.ts)                │
│                                                                         │
│  Raw state from 13 agents:                                            │
│  - reportResult, debateResult, dissertationResult                     │
│  - factCheckResult, contradictionResult                                │
│  - researchResult (webResults)                                         │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │ normalizeResearch()
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                    NORMALIZER (lib/normalizer/)                         │
│                                                                         │
│  Transforms raw nested data → Canonical ResearchOutput:                 │
│  - reportResult.title → report.title                                   │
│  - debateResult.forPosition.arguments → debate.pro                     │
│  - debateResult.judgeAnalysis → debate.judge                           │
│  - researchResult.webResults → sources[]                              │
│  - Calculates realistic confidenceScore                                │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    ▼                         ▼
         ┌──────────────────┐      ┌──────────────────────┐
         │   MONGODB        │      │   SSE STREAMING      │
         │   (Storage)      │      │   (Real-time UI)     │
         └────────┬──────────┘      └──────────┬───────────┘
                  │                             │
                  └─��───────────┬───────────────┘
                                ▼
                    ┌───────────────────────────┐
                    │   FRONTEND (React)       │
                    │                         │
                    │   result.report         │
                    │   result.debate         │
                    │   result.sources        │
                    │                         │
                    │   Uses:                 │
                    │   - ReportTab           │
                    │   - DebateMode          │
                    │   - SourcesTab          │
                    └───────────────────────────┘
```

---

## Project Structure

```
ros/
├── app/
│   ├── page.tsx                  # Landing page
│   ├── dashboard/
│   │   ├── page.tsx              # Main dashboard (Protected)
│   │   ├── hooks/
│   │   │   ├── useDashboardState.ts   # State + history loading
│   │   │   ├── useStreaming.ts        # SSE event handling
│   │   │   └── useResearch.ts         # Research orchestration
│   │   ├── components/
│   │   │   ├── DebateMode.tsx        # Pro/Con/Judge display
│   │   │   ├── GraphSection.tsx       # Agent flow (React Flow)
│   │   │   ├── TrustSection.tsx       # Trust score display
│   │   │   ├── StatsSection.tsx       # Confidence/sources/time
│   │   │   └── ...
│   │   └── sections/
│   │       ├── ReportTab.tsx          # Report + Translation
│   │       ├── DissertationTab.tsx    # Dissertation chapters
│   │       ├── SynopsisTab.tsx        # Research synopsis
│   │       ├── SourcesTab.tsx         # Source list
│   │       └── ProgressTab.tsx        # Progress reports
│   ├── auth/
│   │   ├── signin/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── verify/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── reset-password/page.tsx
│   └── api/
│       ├── auth/
│       │   ├── [...nextauth]/route.ts  # NextAuth handler
│       │   ├── signup/route.ts         # Registration
│       │   ├── verify/route.ts         # OTP verification
│       │   ├── resend-otp/route.ts     # Resend OTP
│       │   ├── forgot-password/route.ts # Password reset
│       │   ├── reset-password/route.ts  # Update password
│       │   └── logout/route.ts         # Logout handler
│       ├── research/
│       │   ├── stream/route.ts        # SSE streaming + DB storage
│       │   ├── history/route.ts        # Load research history
│       │   ├── queries/route.ts        # Saved queries CRUD
│       │   └── analytics/route.ts      # Analytics data
│       ├── translate/route.ts         # Translation API
│       ├── dissertation/route.ts      # Dissertation generator
│       ├── report/route.ts            # HTML export
│       └── ml/
│           ├── analyze/route.ts       # ML analysis
│           └── history/route.ts        # ML history
│
├── lib/
│   ├── auth.ts                     # NextAuth configuration
│   ├── config.ts                   # Environment config
│   ├── db/mongodb.ts               # MongoDB connection + CRUD
│   ├── email.ts                    # Nodemailer SMTP
│   ├── websearch.ts                # Tavily search
│   ├── model.ts                    # Mistral AI
│   ├── translation/
│   │   └── translate.ts            # LibreTranslate / Google
│   │
│   ├── types/
│   │   ├── schema.ts               # Canonical types (ResearchOutput)
│   │   └── dashboard.ts            # Frontend types (ResearchResult)
│   │
│   ├── normalizer/
│   │   └── normalizeResearch.ts    # Data transformation
│   │
│   ├── langgraph/
│   │   └── flow.ts                 # 13-step pipeline
│   │
│   ├── plugins/
│   │   ├── validator.ts             # Output validation
│   │   ├── plagiarism.ts            # Similarity detection
│   │   ├── trust-score.ts           # Trust calculation
│   │   ├── formatter.ts             # JSON cleaning
│   │   ├── rewrite.ts               # Content rewriting
│   │   └── index.ts                 # Plugin exports
│   │
│   ├── agents/
│   │   ├── planner.ts, researcher.ts, factChecker.ts
│   │   ├── contradiction.ts, reflection.ts, synthesis.ts
│   │   ├── report.ts, pro-con-judge.ts
│   │   └── index.ts
│   │
│   ├── generator/
│   │   ├── dissertation.ts, synopsis.ts, progress.ts
│   │
│   └── rag/
│       └── embeddings.ts           # RAG embeddings (batched)
│
├── components/
│   ├── ui/                         # Shadcn UI components
│   ├── AgentGraph.tsx              # React Flow visualization
│   ├── ResearchProgress.tsx        # Progress bar + stages
│   ├── TranslationButton.tsx      # Translation UI
│   └── Toast.tsx                   # Toast notifications
│
├── middleware.ts                   # Route protection (NextAuth)
├── types/
│   └── next-auth.d.ts             # Session extensions
├── report/                         # BCA project submission reports
│   ├── Synopsis_Report.pdf/.docx  # Synopsis (17 pages)
│   ├── Project_Report.pdf/.docx   # Project report (45 pages)
│   ├── Figure_*.png               # Diagrams & screenshots
│   └── generate_*.py              # Report generation scripts
└── .env.example                    # Environment template
```

---

## Authentication System

### Overview

NextAuth.js with JWT strategy:
- **Providers:** Credentials (email/password) + Google OAuth
- **Password Security:** bcrypt hashing (cost factor 12)
- **Session:** JWT with 30-day max age
- **Verification:** Email OTP on signup

### Auth Flow

```
User Signup
    │
    ▼
┌─────────────────┐
│ Create User     │ ← password hashed with bcrypt
│ isVerified: false│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Generate OTP    │ ← 6-digit code
│ Store in DB     │ ← 10 min expiry
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Send Email      │ ← Nodemailer SMTP
└────────┬────────┘
         │
         ▼
    User clicks
    verification link
         │
         ▼
┌─────────────────┐
│ Verify OTP      │ ← Check code + expiry
│ isVerified: true│
└────────┬────────┘
         │
         ▼
    User can login
```

### Key Files

| File | Purpose |
|------|---------|
| `lib/auth.ts` | NextAuth configuration |
| `lib/db/mongodb.ts` | User CRUD operations |
| `app/api/auth/signup/route.ts` | Registration |
| `app/api/auth/verify/route.ts` | OTP verification |
| `app/api/auth/forgot-password/route.ts` | Password reset |

### Auth State (Reactive)

```typescript
// Login - use router.refresh() to sync
await signIn("credentials", { email, password, redirect: false });
router.refresh();
router.push("/dashboard");

// Logout
await signOut({ redirect: false });
router.refresh();
router.push("/auth/signin");
```

---

## Translation Feature

### System

- **Primary:** LibreTranslate (self-hosted Docker)
- **Fallback:** Google Translate (no setup)
- **Languages:** English, Hindi, Spanish, French

### Usage

```typescript
import { translateText, SUPPORTED_LANGUAGES } from "@/lib/translation/translate";

const translated = await translateText(text, "hi"); // Hindi
const translated = await translateText(text, "es"); // Spanish
```

### Setup

```bash
# Option 1: Self-hosted (recommended)
docker run -p 5000:5000 libretranslate/libretranslate

# .env.local:
LIBRE_TRANSLATE_URL=http://localhost:5000/translate

# Option 2: Public API (requires key)
LIBRE_TRANSLATE_URL=https://libretranslate.com/translate
LIBRE_TRANSLATE_API_KEY=your_key

# Option 3: No config needed - uses Google Translate
```

---

## Canonical Types

### lib/types/schema.ts (Single Source of Truth)

```typescript
export interface ResearchOutput {
  report: {
    title: string;
    executiveSummary: string;
    introduction: string;
    keyFindings: string[];
    detailedAnalysis: string;
    implications: string;
    limitations: string;
    conclusion: string;
    references: string[];
    markdown: string;
    sections: any[];
  };

  dissertation?: any;
  synopsis?: any;
  progressReports?: any[];

  debate: {
    pro: { claim: string; evidence: string }[];
    con: { claim: string; evidence: string }[];
    judge: {
      winner: string;
      verdict: string;
      reasoning: string;
      confidence: number;
      score: { pro: number; con: number };
      keyInsights: string[];
    };
  };

  sources: {
    title: string;
    url: string;
    snippet?: string;
  }[];

  trustScore: number;
  confidenceScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;

  executionTime: number;
  graphData: { nodes: any[]; edges: any[] };
}
```

### lib/types/dashboard.ts (Frontend Types)

```typescript
export interface ResearchResult {
  report: ReportData | null;
  dissertation: DissertationData | null;
  synopsis: SynopsisData | null;
  progressReports: ProgressReport | null;
  debate: DebateData | null;
  
  confidenceScore: number;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  
  sources: string[];
  graphData: { nodes: GraphNode[]; edges: GraphEdge[] };
  executionTime: number;
}
```

---

## Pipeline Visualization

```
User Input
    │
    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌────────────────┐         │
│  │ Planner  │─▶│Researcher│─▶│FactChecker│─▶│ Contradiction  │         │
│  └──────────┘  └──────────┘  └───────────┘  └────────────────┘         │
│       │                                                        │        │
│       │                                                        ▼        │
│       │                                              ┌──────────────┐   │
│       │                                              │  Reflection  │   │
│       │                                              └──────┬───────┘   │
│       │                                                     │           │
│       │                                                     ▼           │
│       │                                              ┌──────────────┐   │
│       │                                              │  Synthesis   │   │
│       │                                              └──────┬───────┘   │
│       │                                                     │           │
│       │                                                     ▼           │
│       │                                              ┌──────────────┐   │
│       │                                              │    Report    │   │
│       │                                              └──────┬───────┘   │
│       │                                                     │           │
│       │    ┌───────────────────────────────────────────────┴┐         │
│       │    │              VALIDATOR                        │         │
│       │    └───────────────────────────────────────────────┼┘         │
│       │                                                      │         │
│       │    ┌──────────────────────────────────────────────▼┐         │
│       │    │              PLAGIARISM                        │         │
│       │    └───────────────────────────────────────────────┼┘         │
│       │                                                      │         │
│       │    ┌──────────────────────────────────────────────▼┐         │
│       │    │              REWRITE (if needed)              │         │
│       │    └───────────────────────────────────────────────┼┘         │
│       │                                                      │         │
│       │    ┌──────────────────────────────────────────────▼┐         │
│       │    │              TRUST-SCORE                       │         │
│       │    └───────────────────────────────────────────────┼┘         │
│       │                                                      │         │
│       │    ┌──────────────────────────────────────────────▼┐         │
│       │    │              OUTPUT FORMATTER                  │         │
│       │    └───────────────────────────────────────────────┼┘         │
│       │                                                      │         │
│       └─────────────────────────────────────────────────────▶         │
│                                                               │         │
│                                                               ▼         │
│                                                        ┌───────────┐  │
│                                                        │   Debate  │  │
│                                                        ���─���─────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Auto-Correction Rules

| Condition | Action | Max Retries |
|-----------|--------|-------------|
| `trustScore < 60` | Regenerate synthesis | 2 |
| `plagiarismScore > 60` | Rewrite content | 2 |
| `validationFailed` | Regenerate output | 2 |

---

## Database Schema (MongoDB)

### Collection: `users`

```typescript
{
  _id: ObjectId,
  id: string,
  name: string,
  email: string,
  password: string,        // bcrypt hashed
  isVerified: boolean,
  provider: "email" | "google",
  otp: string,             // verification code
  otpExpiry: Date,
  resetToken: string,      // password reset token
  resetTokenExpiry: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Collection: `research_results`

Stores **normalized** data (single source of truth):

```typescript
{
  _id: ObjectId,
  userId: string,
  id: string,
  query: string,
  depth: "basic" | "medium" | "deep",
  status: string,
  
  // Normalized format:
  report: { title, executiveSummary, keyFindings, ... },
  dissertation: { title, chapters, ... },
  synopsis: { title, objectives, ... },
  progressReports: [ ... ],
  
  debate: {
    pro: [{ claim, evidence }],
    con: [{ claim, evidence }],
    judge: { winner, verdict, reasoning, score, keyInsights }
  },
  
  sources: [{ title, url, snippet }],
  
  trustScore: number,
  confidenceScore: number,
  plagiarismScore: number,
  sourceReliability: number,
  contradictionCount: number,
  
  graphData: { nodes: [...], edges: [...] },
  executionTime: number,
  
  createdAt: Date,
  updatedAt: Date
}
```

---

## API Endpoints

### POST /api/research/stream
Main research endpoint with SSE streaming.

**Request:**
```json
{
  "query": "Impact of AI on healthcare",
  "depth": "medium"
}
```

**SSE Events:**
- `stage`: Current agent stage (planning, researching, etc.)
- `progress`: Progress percentage (0-100)
- `sources`: Source count
- `graph`: Graph data updates (node statuses for flow visualization)
- `complete` / `flow_complete`: Final normalized result
- `error`: Error message

### GET /api/research/history?id=xxx
Get single research result by ID (returns normalized format)

### GET /api/research/history
Get user's research history (returns normalized format)

---

## Configuration

Environment variables (`.env.local`):
```env
# Required
MISTRAL_API_KEY=your_mistral_api_key
NEXTAUTH_SECRET=your_random_secret
NEXTAUTH_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017

# Auth (optional for Google)
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# Email (optional for OTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Translation (optional)
LIBRE_TRANSLATE_URL=http://localhost:5000/translate
```

---

## Key Dependencies

- `@langchain/mistralai` - Mistral AI LLM
- `@langchain/core` - LangChain core
- `next-auth` - Authentication
- `mongodb` - MongoDB driver
- `bcrypt` - Password hashing
- `nodemailer` - Email sending
- `framer-motion` - Animations
- `lucide-react` - Icons
- `shadcn/ui` - UI components
- `reactflow` - Graph visualization
- `recharts` - Charts

---

## Extension Points

1. **Add new agents**: Create in `lib/agents/` and add to `lib/langgraph/flow.ts`
2. **New plugins**: Add to `lib/plugins/`
3. **New generators**: Add to `lib/generator/`
4. **UI tabs**: Add to `app/dashboard/sections/`
5. **New language**: Add to `lib/translation/translate.ts`
6. **Database alternatives**: Replace `lib/db/mongodb.ts`
7. **Responsive fixes**: Use `w-full sm:w-[*px]` pattern for SelectTrigger components

---

## Responsive Design

### Overview
ResearchOS uses a mobile-first approach with Tailwind CSS responsive breakpoints:
- `sm:` - 640px and up (small devices)
- `md:` - 768px and up (medium devices)
- `lg:` - 1024px and up (large devices)

### Recent Fixes
Fixed hardcoded widths in SelectTrigger components:
- `app/dashboard/page.tsx` - Depth selector
- `app/dashboard/components/QueryInput.tsx` - Depth selector
- `app/dashboard/sections/ReportTab.tsx` - Language selector
- `app/dashboard/components/QuerySection.tsx` - Depth selector
- `components/TranslationButton.tsx` - Language selector
- `components/dashboard/CommandInput.tsx` - Depth selector

All changed from `w-[*px]` to `w-full sm:w-[*px]` for proper mobile rendering.

---

## For More Information

- Quick Ref: [REFERENCE.md](./REFERENCE.md)
- Debugging: [DEBUG_GUIDE.md](./DEBUG_GUIDE.md)
- API Flow: [diagrams/api-flow.md](./diagrams/api-flow.md)
- Auth Flow: [diagrams/authentication-flow.md](./diagrams/authentication-flow.md)
- Pipeline: [diagrams/research-pipeline.md](./diagrams/research-pipeline.md)
- BCA Reports: [report/](./report/) — Project submission documents