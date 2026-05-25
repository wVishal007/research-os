# ResearchOS — Complete Code Study Guide

> **Autonomous Self-Correcting AI Research System**
> 13-Agent Pipeline, Real-Time SSE Streaming, CSV Insights + ML Code Generation,
> Community Features, Face Auth, PDF Chat (RAG), Academic Paper Discovery, Multi-Language Translation

---

## Table of Contents
1. [Architecture Overview](#1-architecture-overview)
2. [Tech Stack](#2-tech-stack)
3. [Entry Points](#3-entry-points)
4. [Authentication System](#4-authentication-system)
5. [Dashboard Architecture](#5-dashboard-architecture)
6. [The 13-Agent Pipeline](#6-the-13-agent-pipeline)
7. [API Route Architecture](#7-api-route-architecture)
8. [Type System](#8-type-system)
9. [Normalizer](#9-normalizer)
10. [Plugin System](#10-plugin-system)
11. [SSE Streaming Architecture](#11-sse-streaming-architecture)
12. [Insights Engine](#12-insights-engine)
13. [ML Module](#13-ml-module)
14. [RAG System](#14-rag-system)
15. [Face Recognition](#15-face-recognition)
16. [Translation](#16-translation)
17. [Database Layer](#17-database-layer)
18. [Feedback Memory](#18-feedback-memory)
19. [Stores](#19-stores)
20. [Key Files Reference](#20-key-files-reference)
21. [Configuration](#21-configuration)
22. [Complex Parts Explained](#22-complex-parts-explained)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                   FRONTEND LAYER                         │
│  Next.js App Router (React 18 + TypeScript)              │
│  Dashboard │ Auth │ Community │ PDF Chat │ Web Scraper   │
│  SSE Stream │ React Flow Graph │ Recharts │ Framer Motion│
├─────────────────────────────────────────────────────────┤
│                   API LAYER                              │
│  App Router API Routes (48+ endpoints)                   │
│  research/* │ insights/* │ ml/* │ documents/* │ face-id/*│
│  auth/* │ posts/* │ user/* │ scrape │ translate          │
├─────────────────────────────────────────────────────────┤
│                PIPELINE ORCHESTRATOR                      │
│  lib/langgraph/flow.ts — 13-step autonomous pipeline     │
│  Auto-correction │ Validation │ Plagiarism │ Trust Score │
├─────────┬──────────┬──────────┬───────────┬─────────────┤
│ Agents  │ Plugins  │Generator │ Normalizer│ RAG          │
│ planner │ validator│dissertat │ raw→canon │ embeddings   │
│ research│plagiarism│synopsis  │ schema.ts │ MultiHopRetr │
│ factCheck│rewrite  │progress  │           │ ContextMgr   │
│ contrad.│trustScore│          │           │              │
│ reflect.│formatter │          │           │              │
│ synthesis│         │          │           │              │
│ report  │         │          │           │              │
│ debate  │         │          │           │              │
│ pro-con │         │          │           │              │
├─────────┴──────────┴──────────┴───────────┴─────────────┤
│                   CORE SERVICES                           │
│  ML (analyze/suggest/code-gen) │ Insights (CSV→charts)   │
│  Translation │ Web Search (Tavily) │ Email (SMTP)        │
│  Face Recognition (face-api.js) │ Scraper (Turndown)     │
│  PDF Extraction (pdfjs-dist)                              │
├──────────────────────────────────────────────────────────┤
│                   DATABASE (MongoDB)                      │
│  users │ research_results │ cached_research │ posts       │
│  comments │ ml_analyses │ saved_queries │ insights       │
│  documents │ document_chunks │ feedback_memory            │
└──────────────────────────────────────────────────────────┘
```

---

## 2. Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) + TypeScript |
| AI/LLM | Mistral AI via LangChain (`ChatMistralAI`, `MistralAIEmbeddings`) |
| Database | MongoDB with native driver + Zod validation |
| Auth | NextAuth.js v4 (Credentials + Google OAuth, JWT strategy) |
| Styling | Tailwind CSS + shadcn/ui + Framer Motion + class-variance-authority |
| Visualization | React Flow (agent graph) + Recharts (analytics charts) |
| State | Zustand with localStorage persistence (insights store) |
| Search | Tavily API |
| Translation | Google Translate / LibreTranslate |
| File Upload | Cloudinary (profile images) |
| PDF | pdfjs-dist (text extraction) |
| Web Scraping | node-html-parser + Turndown |
| Face Auth | face-api.js (TensorFlow.js) |
| ML (in-browser) | ml-kmeans, ml-knn, ml-naivebayes, ml-random-forest, ml-svm, etc. |
| Email | Nodemailer SMTP |

---

## 3. Entry Points

### 3.1 Root Layout (`app/layout.tsx`)
Wraps everything in:
- **SessionProvider** — NextAuth session context
- **ThemeProvider** — next-themes (dark/light/system) with `attribute="class"`
- **ToastContainer** — notification system
- **Inter font** from Google Fonts
- **Metadata**: "ResearchOS - Autonomous AI Research & Dissertation Generator"

### 3.2 Landing Page (`app/page.tsx`)
- **Navbar**: Fixed header with logo, nav links (Features, How It Works, About), theme toggle, auth-aware buttons
- **Hero**: Gradient background, "Multi-Agent AI Research" badge, CTA buttons
- **Features Section**: 4 cards (Multi-Agent Reasoning, Source-Backed Answers, Trust Scoring, Real-Time Execution)
- **How It Works**: 5-step pipeline accordion (Planner → Researcher → Fact Checker → Synthesis → Output)
- **Deep Dive Accordion**: Full 13-step pipeline + data flow
- **Auth redirect**: If session exists on mount, redirects to `/dashboard`

### 3.3 Middleware (`middleware.ts`)
- Protects ALL `/dashboard/*` routes using NextAuth `withAuth`
- Redirects unauthenticated users to `/auth/signin`

---

## 4. Authentication System

### 4.1 Auth Config (`lib/auth.ts` — 112 lines)
- **Providers**: Google OAuth + Credentials (email/password)
- **Strategy**: JWT with 30-day expiry
- **Callbacks**:
  - `signIn`: For Google, auto-creates user if not found via `createUser(name, email, provider="google", isVerified=true)`
  - `jwt`: On initial sign-in populates token. On subsequent calls, syncs `faceIdEnabled`, `faceVerified`, `faceRegisteredAt` from DB
  - `session`: Copies token fields to `session.user` including `faceIdEnabled`, `faceVerified`

### 4.2 Auth Flow

```
REGISTRATION:
  POST /api/auth/signup → validate name/email/password →
    check if user exists (handles google/email conflicts) →
    hash password (bcrypt, 12 rounds) → generate 6-digit OTP →
    send verification email (Nodemailer SMTP) →
    POST /api/auth/verify { email, otp } → check OTP + expiry →
    set isVerified=true → redirect to /auth/signin

LOGIN:
  POST /api/auth/[...nextauth] → CredentialsProvider →
    validatePassword(email, password) → bcrypt.compare →
    if NOT_VERIFIED → throw "NOT_VERIFIED" (client redirects to /auth/verify) →
    return JWT → middleware.ts checks token → allow /dashboard/*

PASSWORD RESET:
  POST /api/auth/forgot-password → generate crypto resetToken →
    save to DB (1hr expiry) → always return 200 (prevent email enumeration) →
    POST /api/auth/reset-password { token, password } →
    validate token + expiry → hash new password → clear token fields

FACE AUTH (second factor):
  After JWT login, optional face verification:
    POST /api/face-id/verify → cosine similarity ≥ 0.55 →
    re-encode JWT with faceVerified=true → set cookie
```

### 4.3 Auth Pages (all in `app/auth/`)

| Page | Path | Key Features |
|------|------|-------------|
| Sign In | `/auth/signin` | Email + Password, Google OAuth, password show/hide toggle, "NOT_VERIFIED" redirect to verify page, wraps `useSearchParams` in Suspense |
| Sign Up | `/auth/signup` | Name, Email, Password + Confirm, animated password strength meter (5-level bar), valid/invalid check icons per criterion |
| Verify | `/auth/verify` | 6-digit OTP input (centered with `tracking-[0.5em]`), resend timer, wraps `useSearchParams` in Suspense |
| Face Verify | `/auth/face-verify` | Second-factor after sign-in, guards: no session → /auth/signin, already verified → /dashboard |
| Forgot Password | `/auth/forgot-password` | Single email input, success shows "Check Your Email" message |
| Reset Password | `/auth/reset-password` | Token from `searchParams.get("token")`, no-token guard shows "Invalid Link" page, wraps in Suspense |

**Password Strength Meter Details:**
- 5 bars with labels: Weak / Fair / Good / Strong / Very Strong
- Checks: length, uppercase, lowercase, numbers, special characters
- Animated check (✓) and X (✗) icons per criterion
- Minimum 6 characters required

---

## 5. Dashboard Architecture

### 5.1 Main Dashboard (`app/dashboard/page.tsx` — 519 lines)

**3 main state sources:**
1. `useDashboardState()` — manages research query, SSE streaming, results, history, saved queries, analytics
2. `useSession()` — auth state
3. Local state — `sidebarOpen`, `activeSideTab`, `activeTab`

**Sidebar Tabs (9 total):**

| Tab | Component | Description |
|-----|-----------|-------------|
| Research | Main research panel | Query input + depth selector + result display |
| Insights | `<InsightsTab />` | CSV upload + analysis + ML code |
| Community | `<CommunitySection />` | Social feed (posts/likes/comments) |
| Discover | `<DiscoverSection />` | User search + follow |
| Papers | `<PaperFinder />` | Academic paper search |
| History | History list | Past research results |
| Published | Published feed | Public research browsing |
| PDF Chat | `<PdfChatSection />` | Document upload + Q&A |
| Web Scraper | `<WebScraper />` | URL scraping tool |

### 5.2 State Management Flow (Research)

When a research query is submitted:
1. `handleStartResearch()` validates query, checks test mode
2. Sets `isLoading = true`, `progress = 0`
3. Calls `POST /api/research/stream`
4. **Reads SSE stream** using `ReadableStreamDefaultReader`:
   - Buffers bytes until `\n` newline
   - Each line: `data: {...}` → `JSON.parse`
   - Event types: `stage`, `progress`, `sources`, `graph`, `complete`, `error`
   - Each event updates corresponding React state
5. On `complete`, converts via `toResearchOutput()` and renders result tabs

### 5.3 Result Display Layout

```
StatsSection → 3 cards: Confidence Score, Sources Found, Execution Time
GraphSection → React Flow (13 agent nodes, colored status, animated edges)
TrustSection → Animated gauge (circular clip) + 4-factor breakdown
TrainingResults → If ML data present (metrics badges, confusion matrix)
TabsSection → 6 output tabs:
  ├── ReportTab → Accordion: Executive Summary, Key Findings, etc. + translation
  ├── SourcesTab → Source cards with URL links, snippets, credibility badges
  ├── DebateMode → Pro vs Con two-column layout + Judge verdict
  ├── DissertationTab → Chapter-by-chapter accordion
  ├── SynopsisTab → Introduction, Objectives, Chapter Plan cards
  └── ProgressTab → Phase badges + progress bar + report accordion
```

### 5.4 Dashboard Hooks

**`useDashboardState.ts`** (258 lines) — Central state orchestrator:
- `handleStartResearch()`: POST to `/api/research/stream`, parse SSE events, update state
- `handleLoadHistory(id)`: Fetch single history entry, handle canonical + legacy formats
- `loadHistory()` / `loadSavedQueries()` / `loadAnalytics()`: Fetch respective data
- State includes: query, depth, isLoading, currentStatus, progress, result, error, sourcesCount, liveGraphData, testMode, validationError, history, savedQueries, analytics

**`useResearch.ts`** (207 lines) — Standalone research hook with `AbortController` for cleanup

**`useStreaming.ts`** (102 lines) — **SSRReader class**: generic line-based SSE parser
```
SSRReader:
  - Wraps ReadableStreamDefaultReader<Uint8Array>
  - Buffers bytes until newline
  - Each complete line: JSON.parse and dispatch
  - Event names: stage / progress / sources / graph / complete / error
```

**`useCommunity.ts`** (285 lines) — Social features CRUD with optimistic updates
- State: posts, isLoading, error
- Actions: fetchPosts, createPost, deletePost, toggleLike, toggleRepost, addComment, fetchComments, deleteComment, uploadImage
- Optimistic local updates for likes and reposts

**`useMLAnalysis.ts`** (214 lines) — CSV/ML analysis management
- State: isLoading, error, result (MLAnalysisResult), history (MLAnalysis[])
- Actions: analyzeDataset (POST /api/ml/analyze with FormData), loadHistory, loadAnalysis, deleteAnalysis

---

## 6. The 13-Agent Pipeline

### 6.1 Orchestrator (`lib/langgraph/flow.ts` — ~1000 lines)

This is the **heart of the system**. The function `runResearchFlow(query, depth, onProgress?)` executes 13 sequential steps:

```
 1. PLANNING        planner.ts         → sub-questions + search terms
 2. RESEARCHING     researcher.ts      → Tavily web search + RAG enhancement
 3. FACT CHECKING   factChecker.ts     → VERIFIED/UNVERIFIED/DISPUTED/FALSE per claim
 4. CONTRADICTIONS  contradiction.ts   → Conflict detection + consistency score
 5. REFLECTION      reflection.ts      → Quality critique (skipped if preliminary confidence ≥ 80)
 6. SYNTHESIS       synthesis.ts       → Combines all into structured synthesis
 7. REPORT          report.ts          → Final formatted report + parallel extras
 8. EXTRAS          generator/*        → Dissertation, synopsis, progress (parallel with report)
 9. VALIDATION      validator plugin   → Structural integrity check
10. PLAGIARISM      plagiarism plugin  → Jaccard similarity with source comparison
11. REWRITE         rewrite plugin     → Clean problematic patterns (if score > 60%)
12. TRUST SCORE     trust-score plugin → 4-factor credibility scoring
13. DEBATE          pro-con-judge.ts   → Pro agent + Con agent + Judge verdict
```

### 6.2 Agent-to-Agent Data Flow

```
planner → subQuestions[], searchTerms[]
  ↓
researcher → findings[], sources[], webResults[]
  ↓ (content split to both)
factChecker → validatedClaims[], overallReliability (0-100)
contradiction → contradictions[], overallConsistency (0-100)
  ↓
reflection → weaknesses, improvements (or skipped if confident ≥ 80)
  ↓
synthesis → executiveSummary, keyFindings[], sections[], confidenceScore
  ↓
report → ReportResult { title, keyFindings, detailedAnalysis, ... }
  (parallel extras: dissertation, synopsis, progressReports)
  ↓
[PLUGIN PIPELINE]
  validator → checks structure, title, summary length, section format
  plagiarism → compute similarity vs sources + repetition penalty
  rewrite → cleanup [object Object], undefined, null, duplicates
  trust-score → 4 factors: source count(0.3), reliability(0.4), consistency(0.2), citations(0.1)
  formatter → deep sanitize, remove empty values
  ↓
debate → forPosition[], againstPosition[], judgeVerdict
```

### 6.3 Agent Details

| Agent | File | Input | Output | Timeout |
|-------|------|-------|--------|---------|
| Planner | `planner.ts` (66 lines) | query, depth | `subQuestions[]`, `searchTerms[]` | 180s |
| Researcher | `researcher.ts` (205 lines) | query, subQuestions, depth, RAG context | `findings[]`, `sources[]`, `webResults[]` | 180s |
| Fact Checker | `factChecker.ts` (112 lines) | researchContent, query | `validatedClaims[]`, `overallReliability` | 180s |
| Contradiction | `contradiction.ts` (108 lines) | researchContent, query | `contradictions[]`, `overallConsistency` | 180s |
| Reflection | `reflection.ts` (~100 lines) | research, factCheck, contradictions | `weaknesses[]`, `suggestedImprovements[]` | 180s |
| Synthesis | `synthesis.ts` (~100 lines) | all agent outputs | `executiveSummary`, `keyFindings[]`, `sections[]` | 180s |
| Report | `report.ts` (~100 lines) | synthesis, factCheck | `ReportResult` (title → citationMap) | 180s |

### 6.4 Auto-Correction Logic

```
                    ┌─────────────────────┐
                    │  Step N completes    │
                    └──────────┬──────────┘
                               │
                               ▼
                 ┌─────────────────────────────┐
                 │  VALIDATOR PLUGIN CHECK      │
                 │  (structural integrity)      │
                 └──────────┬──────────────────┘
                            │
                 ┌──────────┴──────────┐
                 ▼                     ▼
           ┌──────────┐         ┌──────────────┐
           │  PASSED  │         │   FAILED     │
           └────┬─────┘         └──────┬───────┘
                │                      │
                │              ┌───────┴──────────┐
                │              │  retries < 2?   │
                │              └───────┬──────────┘
                │              ┌───────┴───────┐
                │              ▼               ▼
                │        ┌──────────┐    ┌──────────┐
                │        │   YES    │    │   NO     │
                │        │ retry    │    │continue  │
                │        └──────────┘    └──────────┘
                │
                ▼
         ┌──────────────────┐
         │ Plagiarism Check │
         └──────┬───────────┘
                │ score > 60 AND rewriteAttempts < 2 → rewrite
                ▼
         ┌──────────────────┐
         │ Trust Score      │
         └──────┬───────────┘
                │ score < 60 AND corrections < 2 → re-synthesize
                ▼
         ┌──────────────────┐
         │    Deb ate       │
         └──────────────────┘
```

### 6.5 Each Agent Pattern

Every agent follows the same pattern:
```typescript
// 1. Lazy singleton model (created once, cached)
let model: ReturnType<typeof createFastModel> | null = null;
function getModel() { ... }

// 2. LangChain prompt template
const prompt = ChatPromptTemplate.fromTemplate(`...`);

// 3. Async function calling Mistral AI
export async function agentName(input: string): Promise<ResultType> {
  try {
    const chain = prompt.pipe(getModel()).pipe(new StringOutputParser());
    const result = await chain.invoke({ ... });
    // 4. Try JSON parse first
    try { return JSON.parse(result); }
    catch {
      // 5. Fallback: text extraction from raw output
      return extractFallback(result);
    }
  } catch (error) {
    // 6. Error fallback: return degraded result
    return { ...defaults, error: error.message };
  }
}
```

- All agents output JSON
- All agents have **fallback text parsing** on JSON failure
- All agents have **error fallback** returning defaults (never crash the pipeline)
- Temperature varies: planner=0.5, researcher=0.3, factChecker=0.3, contradiction=0.4

---

## 7. API Route Architecture

### 7.1 Research Routes (Core)

**`POST /api/research/stream`** — *Critical, most complex endpoint* (~340 lines):

1. Validates `query` + `depth`
2. Resolves `userId` (or "guest" for unauthenticated)
3. **Cache check**: `getCachedResearch(normalizedQuery, depth)`
   - Cache HIT + normalized → send SSE `complete` event immediately (skip pipeline)
   - Cache MISS → run full pipeline
4. Creates `ReadableStream` SSE response:
   - `sendEvent(event)` encodes `data: {...}\n\n`
   - Passes `onProgress` callback to `runResearchFlow()`
5. On success: normalizes → saves to MongoDB → caches → sends `complete` event
6. On error: sends `type: "error"` event

**Cache Bug (Fixed):**
- Previously, cached data (has `report`, `debate`, `sources`) was passed through `normalizeResearch()`, which expects raw agent format (`reportResult`, `debateResult`, `researchResult`)
- Fix: `isNormalized(cached)` checks for `report`/`debate`/`sources` fields and absence of `reportResult`
- If already normalized → skip normalize, just `ensureShape()` for safety

**`POST /api/research`** — Non-streaming (133 lines):
- Calls `runResearchFlow`, then `normalizeResearch`, saves to MongoDB
- Returns full JSON response

### 7.2 All API Routes

**Auth Routes:**

| Route | Method | What it does |
|-------|--------|-------------|
| `/api/auth/[...nextauth]` | GET/POST | NextAuth handler |
| `/api/auth/signup` | POST | Register user, check email exists, hash password, send OTP |
| `/api/auth/verify` | POST | Verify 6-digit OTP (checks expiry), set isVerified |
| `/api/auth/resend-otp` | POST | Generate new OTP + 10-min expiry, re-send email |
| `/api/auth/forgot-password` | POST | Generate crypto reset token, save 1hr expiry, send email (always 200) |
| `/api/auth/reset-password` | POST | Validate token + expiry, hash new password |
| `/api/auth/logout` | POST | Returns success hint (no server-side invalidation) |

**Research Routes:**

| Route | Method | What it does |
|-------|--------|-------------|
| `/api/research` | POST | Full pipeline (non-streaming) |
| `/api/research/stream` | POST | SSE streaming + caching |
| `/api/research/history` | GET | List history (`?id=` for single item) |
| `/api/research/queries` | GET/POST | List/save saved queries |
| `/api/research/[id]/queries` | DELETE | Delete saved query |
| `/api/research/published` | GET | Public feed with author info (paginated) |
| `/api/research/[id]` | GET | Single result by ID (with author) |
| `/api/research/[id]/publish` | PATCH/GET | Toggle publish (ownership check) |
| `/api/research/analytics` | GET | Stats: totals, avg confidence, depth distribution, trends |
| `/api/research/debate` | POST | Pro/Con/Judge (test mode: mock data) |
| `/api/research/debate/stream` | POST | Streaming debate SSE |

**Insights Routes:**

| Route | Method | What it does |
|-------|--------|-------------|
| `/api/insights/analyze` | POST | Full CSV pipeline: parse → profile → patterns → AI insights → correlations → charts → models → code → save |
| `/api/insights/ai-generate` | POST | Rule-based insight fallback (no LLM) |
| `/api/insights/history` | GET/DELETE | List/delete analyses |

**ML Routes:**

| Route | Method | What it does |
|-------|--------|-------------|
| `/api/ml/analyze` | POST | Analyze dataset → detect problem → suggest models → generate Python code |
| `/api/ml/history` | GET/DELETE | List/delete ML analyses |
| `/api/ml/train` | POST | Train model on CSV (in-memory ML) |

**Document Routes:**

| Route | Method | What it does |
|-------|--------|-------------|
| `/api/documents` | GET | List user documents |
| `/api/documents/upload` | POST | Upload PDF, extract text, chunk, embed, store |
| `/api/documents/[id]` | GET/DELETE | Get/delete document |
| `/api/documents/[id]/chat` | POST | RAG: embed query → cosine similarity → top-5 chunks → Mistral AI answer (SSE streaming) |

**Face-ID Routes:**

| Route | Method | What it does |
|-------|--------|-------------|
| `/api/face-id/register` | POST | Save 128-dim face descriptor, set faceIdEnabled=true |
| `/api/face-id/verify` | POST | Compare descriptor vs stored (threshold 0.55), re-encode JWT with faceVerified=true |
| `/api/face-id/disable` | POST | Remove stored descriptor, update JWT |

**Social Routes:**

| Route | Method | What it does |
|-------|--------|-------------|
| `/api/posts` | GET/POST | List/create posts |
| `/api/posts/[id]` | GET/DELETE | Get/delete single post |
| `/api/posts/[id]/like` | POST | Toggle like ($pull/$addToSet) |
| `/api/posts/[id]/repost` | POST | Toggle repost |
| `/api/posts/[id]/comments` | GET/POST/DELETE | Comments CRUD |

**User Routes:**

| Route | Method | What it does |
|-------|--------|-------------|
| `/api/user/profile` | GET/PUT | Current user profile CRUD |
| `/api/user/[id]/profile` | GET | Public profile + research history |
| `/api/user/upload-image` | POST | Cloudinary upload (SHA1 signed, 5MB, images only) |
| `/api/user/search` | GET | Regex search on name/email (case-insensitive, max 20) |
| `/api/user/[id]/follow` | POST/DELETE/GET | Follow/unfollow/check |
| `/api/user/[id]/followers` | GET | Paginated followers |
| `/api/user/[id]/following` | GET | Paginated following |

**Other Routes:**

| Route | Method | What it does |
|-------|--------|-------------|
| `/api/dissertation` | POST | Generate dissertation from synthesisData + query |
| `/api/report` | POST | Generate styled HTML report (purple theme, html2pdf.js) |
| `/api/translate` | POST | Translate text (LibreTranslate > Google fallback) |
| `/api/feedback` | POST/GET | Record/retrieve feedback |
| `/api/data-insight` | POST | Legacy CSV insight endpoint |
| `/api/research-papers` | POST | Academic paper search via Tavily + domain filtering |
| `/api/scrape` | POST | Scrape URL or search → markdown + metadata |

### 7.3 Cross-Cutting Patterns

- **Auth**: Protected routes use `getServerSession(authOptions)`; guest users can run non-streaming research
- **Error handling**: All routes wrap in try/catch with descriptive console.error prefixes (`[Signup]`, `[SSE]`, etc.)
- **Response shapes**: Consistent `{ success: boolean, error?: string }` pattern
- **DB failures**: Typically non-fatal (research still returns even if save fails)
- **IDs**: MongoDB ObjectIds for `_id`, random string IDs (Math.random().toString(36)) for documents/posts/comments, `crypto.randomUUID()` for research results

---

## 8. Type System (`lib/types/`)

### 8.1 Canonical Type Definitions (`lib/types/research.ts` — 632 lines)

The **single source of truth** for all data shapes:

```typescript
interface ResearchOutput {
  id?: string;
  query?: string;
  success?: boolean;
  report: ReportOutput;
  dissertation: DissertationData | null;
  synopsis: SynopsisData | null;
  progressReports: ProgressReport | null;
  debate: DebateSectionOutput;
  sources: Source[];
  trustScore: number;
  confidenceScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  executionTime: number;
  graphData: GraphData;
}

interface ReportOutput {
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
  sections: ResearchSection[];
}

interface DebateSectionOutput {
  pro: DebateArgument[];
  con: DebateArgument[];
  judge: JudgeVerdict;
  balancedConclusion: string;
}

interface JudgeVerdict {
  verdict: string;
  reasoning: string;
  winner: "pro" | "con" | "neutral";
  score: { pro: number; con: number };
  keyInsights: string[];
  confidence: number;
}
```

### 8.2 Key Types

| Type | Purpose | Used Where |
|------|---------|-----------|
| `AgentStatus` | 16 pipeline states (idle → planning → ... → error) | Pipeline, Dashboard |
| `ResearchDepth` | "basic" \| "medium" \| "deep" | Input selector |
| `GraphNode` / `GraphEdge` | React Flow with status coloring | Flow.ts, AgentGraph |
| `Plugin` / `PluginContext` / `PluginResult` | Plugin architecture | Pipeline |
| `TrustScoreResult` / `TrustFactor` / `ReliabilityLevel` | Trust scoring | Pipeline, Dashboard |
| `RawResearchData` | Normalizer input (legacy agent format) | Normalizer |
| `StreamEvent` / `StreamEventType` | SSE typed events | Streaming |
| `Source` | Source entry (title, url, snippet) | Everywhere |
| `DissertationData` / `SynopsisData` / `ProgressReport` | Generated extras | Dashboard |
| `ValidationResult` / `ValidationError` / `ValidationWarning` | Validator plugin | Pipeline |

### 8.3 Zod Schemas

| Schema | Validates |
|--------|-----------|
| `SourceSchema` | title, url, snippet with defaults |
| `ReportSchema` | Full report with sections array |
| `DebateSectionSchema` | pro[], con[], judge, balancedConclusion |
| `GraphDataSchema` | nodes[], edges[] |
| `ResearchOutputSchema` | Complete canonical output |

### 8.4 Key Functions

| Function | Purpose |
|----------|---------|
| `isValidResearchOutput(output)` | Type guard using safeParse |
| `validateResearchOutput(data)` | Safe-parse with Zod, on failure returns corrected/default output with errors[] and corrections[] |
| `createDefaultResearchOutput()` | Returns fully default-initialized ResearchOutput |
| `mapLegacyDebate(debateResult)` | Converts forPosition/againstPosition/judgeAnalysis to canonical DebateSectionOutput |
| `toResearchResult(output)` | Identity function (ResearchOutput === ResearchResult) |

### 8.5 Type Re-exports

- `lib/types/schema.ts` → `export * from "./research"` (backward compat)
- `lib/types/dashboard.ts` → `export * from "./research"` (backward compat)
- `types/output.ts`, `types/api.ts`, `types/insights.ts` — additional shared types

---

## 9. Normalizer (`lib/normalizer/normalizeResearch.ts` — 509 lines)

**Purpose**: Converts raw/unstructured agent output into canonical `ResearchOutput`.

### Entry Point

```typescript
function normalizeResearch(raw: RawResearchData | null | undefined): ResearchOutput
```

1. Normalizes report via `normalizeReport(raw.reportResult || {})`
2. Normalizes debate via `normalizeDebate(raw.debateResult)`
3. Normalizes sources from `raw.researchResult?.webResults`
4. Normalizes dissertation, synopsis, progressReports
5. Computes scores with fallback chains
6. Runs `validateResearchOutput()` for final validation
7. Returns corrected data if needed

### Internal Normalizer Functions

**`normalizeReport()`:**
- Extracts keyFindings (strings from findings or objects extracting specific fields)
- Cleans: executiveSummary, detailedAnalysis, implications, limitations, conclusion, introduction
- Cleans references (filter empty strings)
- Builds sections from keyFindings + analysis + implications + limitations + conclusion if no existing sections

**`normalizeDebate()`:**
- Handles null debateResult
- Extracts pro/con arguments (up to 10 each) from `forPosition.arguments` or `.pro` field
- Each argument: `.claim || .argument || .point || .text`, `.evidence || .support || .reasoning`, `.source || .sources[0]`
- Judge: maps "tie" → "neutral", computes confidence as avg of score, extracts keyInsights

**`normalizeSources()`:**
- Takes up to 20 items from webResults
- Strings → `{title:s, url:s, snippet:""}`
- Objects → map `.title|.name|.heading`, `.url|.link|.href`, `.snippet|.description|.content`

**`normalizeDissertation()`:**
- Handles stringified JSON chapters (parse if looks like JSON)
- Each chapter: `.title|.name|.heading`, `.content|.text|.body`, `.number|.order|index+1`

**`normalizeProgressReports()`:**
- Handles object form `{reports, totalProgress, ...}` or array form
- Each report: reportNumber, title, period, status, sections, completedTasks, pendingTasks, overallProgress

### Score Fallback Chain

```typescript
trustScore        = raw.trustScore ?? raw.factCheckResult?.overallReliability ?? 0
plagiarismScore   = raw.plagiarismScore ?? raw.reportResult?.originalityScore ?? 0
sourceReliability = raw.sourceReliability ?? raw.factCheckResult?.overallReliability ?? 0
contradictionCount = raw.contradictionCount ?? raw.contradictionResult?.contradictions?.length ?? 0
confidenceScore   = raw.confidenceScore ?? calculateConfidenceScore({ trustScore, sourceReliability, plagiarismScore })
```

`calculateConfidenceScore()` formula: `0.5 × trustScore + 0.3 × sourceReliability + 0.2 × (100 - plagiarismScore)`, clamped to [0,100].

### Other Exports

| Function | Purpose |
|----------|---------|
| `createDefaultOutput()` | Returns default ResearchOutput |
| `toFlatSources(normalized)` | Extracts flat string[] from sources |
| `validateNormalized(output)` | Quick structural check: report, keyFindings array, detailedAnalysis string, sources array |

---

## 10. Plugin System (`lib/plugins/`)

### 10.1 Interface (`lib/types/research.ts`)

```typescript
interface Plugin {
  name: string;
  purpose?: string;
  execute(context: PluginContext): Promise<PluginResult>;
}

interface PluginContext {
  query: string;
  depth: string;
  input?: unknown;
  output?: unknown;
  metadata?: Record<string, unknown>;
}

interface PluginResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  metadata?: Record<string, unknown>;
}
```

### 10.2 Plugin Order and Details

**1. Validator (`validator.ts` — 98 lines)**
- Checks `output.title` is non-empty string
- Checks `output.summary` ≥ 10 characters
- Checks `output.sections` array has ≥ 1 item with `heading` + `content`
- Warns if `[object Object]` or `undefined` literals found in JSON
- Warns if title doesn't contain any query terms (words > 3 chars)

**2. Plagiarism Checker (`plagiarism.ts` — 131 lines)**
- `calculateSimilarity(text1, text2)`: word-set Jaccard similarity (intersection / max size)
- `findFlaggedSections()`: compares each sentence (≥20 chars) against top 10 sources; flags if similarity > 60%
- `countRepetitions()`: penalizes words repeated > 3 times
- Formula:
  ```
  score = (max similarity × 0.5) + (repetitionCount × 5, capped at 30) + (flaggedSections × 8, capped at 25)
  ```
- `needsRewrite = score > 60`
- Uses Zod `PlagiarismResultSchema` for validation

**3. Rewrite (`rewrite.ts` — 87 lines)**
- Only runs if `plagiarismScore > 60` AND `rewriteAttempts < 2`
- Replaces: `[object Object]` → `{}`, `[object Array]` → `[]`, `undefined` → `""`, `null` → `""`
- Removes consecutive duplicate words (e.g., "the the" → "the")
- Deduplicates sentences (Set-based)
- Trims all strings

**4. Trust Score Calculator (`trust-score.ts` — 205 lines)**

4-factor weighted formula:

| Factor | Weight | How It's Calculated |
|--------|--------|---------------------|
| Source Count | 0.3 | ≥10 = 100, ≥5 = 70+(count-5)×6, ≥2 = 40+(count-2)×10, else count×15 |
| Source Reliability | 0.4 | Academic domains (.edu/.gov) = 90, high-quality (arxiv/nature/ieee/acm) = 85, else 50; average across all sources |
| Consistency Score | 0.2 | 100 - (contradictions × 10) |
| Citation Coverage | 0.1 | % of sections with citation patterns `[1]` or `(Author Year)` or similar |

- **Reliability Level**: ≥75 = "high", ≥50 = "medium", else "low"
- Uses Zod `TrustScoreResultSchema` for validation

**5. Formatter (`formatter.ts` — 90 lines)**
- Recursively walks object tree (max depth 10)
- Null/undefined → empty string
- Cleans strings: remove `[object Object]`, `[object Array]`, `undefined`, `null`
- Filters empty items from arrays
- Trims all strings

### 10.3 Plugin Barrel (`plugins/index.ts`)
```typescript
export { validatorPlugin } from "./validator";
export { plagiarismCheckPlugin } from "./plagiarism";
export { trustScoreCalculationPlugin } from "./trust-score";
export { outputFormatter } from "./formatter";
export { rewriteContentPlugin } from "./rewrite";
```

---

## 11. SSE Streaming Architecture

### 11.1 How It Works

**Server Side** (raw `ReadableStream`, no SSE library):

```typescript
// In /api/research/stream/route.ts
const stream = new ReadableStream({
  start(controller) {
    const sendEvent = (event: StreamEvent) => {
      controller.enqueue(new TextEncoder().encode(
        `data: ${JSON.stringify(event)}\n\n`
      ));
    };

    sendEvent({ type: "stage", data: { status: "planning", message: "..." } });
    // ... run pipeline, calling sendEvent at each stage
    sendEvent({ type: "complete", data: resultData });
    controller.close();
  }
});

return new Response(stream, {
  headers: {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  }
});
```

**Client Side** (manual byte-buffering reader):

```typescript
// In useStreaming.ts
class SSRReader {
  private reader: ReadableStreamDefaultReader<Uint8Array>;
  private buffer: string = '';

  async read(): Promise<StreamEvent | null> {
    const { done, value } = await this.reader.read();
    if (done) return null;

    this.buffer += new TextDecoder().decode(value);

    const lines = this.buffer.split('\n');
    this.buffer = lines.pop() || '';  // keep incomplete line in buffer

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        return JSON.parse(line.slice(6));
      }
    }
    return null;
  }
}
```

### 11.2 Event Lifecycle

```
TIME  SERVER                                    CLIENT
 │    POST /api/research/stream
 │    ◄────────────────────────────────────────
 │    sendEvent({type:"stage", data:{status:"planning"}})
 │    ─────────────────────────────────────────► SSRReader parses → sets currentStatus
 │    sendEvent({type:"progress", data:{progress:5}})
 │    ─────────────────────────────────────────► updates progress bar
 │    sendEvent({type:"sources", data:{count:20}})
 │    ─────────────────────────────────────────► updates sources count
 │    sendEvent({type:"graph", data:{nodes:[...], edges:[...]}})
 │    ─────────────────────────────────────────► React Flow re-renders
 │    [repeat for each pipeline step]
 │    sendEvent({type:"complete", data:{report:{...}, sources:[...]}})
 │    ─────────────────────────────────────────► final state → render all tabs
 │    [stream closes]
```

### 11.3 Event Types

| Event | Data Shape | Triggers |
|-------|-----------|----------|
| `stage` | `{ status: AgentStatus, message: string, detail?: string }` | Pipeline stage changes |
| `progress` | `{ progress: number }` | Progress percentage update |
| `sources` | `{ count: number, detail?: string }` | Sources found count |
| `graph` | `{ nodes: GraphNode[], edges: GraphEdge[] }` | React Flow re-render |
| `complete` | `ResearchOutput` | Final result |
| `error` | `{ message: string }` | Pipeline error |

### 11.4 Also Uses SSE

- `/api/research/debate/stream` — named events: `stage`, `pro_progress`, `con_progress`, `complete`
- `/api/documents/[id]/chat` — token streaming: `data: {"text": "..."}\n\n` with `data: [DONE]\n\n` termination

---

## 12. Insights Engine (`lib/insights/`)

### 12.1 Pipeline (`POST /api/insights/analyze`)

1. **Parser** (`parser.ts`) — Parse CSV text via Papa Parse into structured data
2. **Analyzer** (`lib/ml/analyzer.ts`) — Profile columns (type inference, missing values, numeric stats)
3. **Pattern Detector** (`patterns.ts`) — Detect missing data, outliers (IQR/Z-score), imbalanced categories, high cardinality, zero-variance columns
4. **AI Insights** (`ai.ts`) — Rule-based insight generation (not LLM): dataset size, numeric/categorical columns count, missing data summary
5. **Chart Generator** (`charts.ts`) — Auto-generate chart configurations: histogram, bar chart, scatter plot, correlation heatmap, box plot (first 6 numeric columns)
6. **Correlation Engine** (`correlations.ts`) — Pearson correlation matrix for all numeric columns
7. **Model Suggester** (`lib/ml/model-suggester.ts`) — Detect classification/regression based on target column
8. **Code Generator** (`lib/ml/code-generator.ts`) — Python/scikit-learn code generation
9. **Save** to MongoDB `insights_analyses` collection

### 12.2 File Breakdown

| File | Purpose | Key Exports |
|------|---------|-------------|
| `engine.ts` | Unified pipeline entry point | `analyzeCSVData()`, `parseCSVText()` |
| `parser.ts` | CSV text parsing | `parseCSVText(csvContent)` |
| `ai.ts` | Rule-based insight generation | `generateFallbackInsights(summary)` |
| `charts.ts` | Chart config generation | `generateCharts(csvData, analysis)` |
| `correlations.ts` | Pearson correlation | `computeCorrelations(csvData, analysis)` |
| `patterns.ts` | Pattern detection | `detectPatterns(csvData, analysis)` |

### 12.3 InsightsTab Component (1047 lines — largest)
- **9 sub-tabs**: Summary Dashboard, Overview, Charts, ML Models, Python Code, AI Insights, Patterns, Trained Models
- **Themes**: Dark UI with cyan/purple/pink gradients, glow effects
- **File upload**: Drag-and-drop, max 50MB, CSV only
- **History**: Collapsible panel with delete
- **Model training**: Send file + targetColumn + modelName to `/api/ml/train`
- **Uses Zustand store** (`lib/stores/insightsStore.ts`) for all data

### 12.4 Insights Summary Component (557 lines)
- Metrics cards: Rows, Columns, Numeric, Categorical (animated counters)
- Correlation matrix: Interactive heatmap (negative/neutral/positive color scale)
- Data quality: Radial gauge with quality score
- Chart previews: Mini bar/pie chart thumbnails
- AI insights: List with type badges (summary/pattern/anomaly/recommendation)

---

## 13. ML Module (`lib/ml/`)

### 13.1 Analyzer (`analyzer.ts` — 283 lines)

- `analyzeDataset(csvContent, fileName, targetColumn?)` → `DatasetAnalysis`
- Column type detection (in order): boolean → numeric → date → categorical (if unique < 50% × length) → text
- Computes: min, max, mean, median, std for numeric columns
- Identifies ID columns (high cardinality > 90% or "id"/"key"/"uuid" in name)
- Features = all columns except ID and target columns
- Missing values summary with worst-column identification

### 13.2 Model Suggester (`model-suggester.ts` — 520 lines)

**Problem type detection logic:**
- Target is categorical/boolean:
  - 2 unique values → "binary classification"
  - 3-19 unique values → "multi-class classification"
  - ≥20 unique values → "regression" (interesting heuristic)
- Target is numeric → "regression" (subType: "continuous")
- Default → "unsupervised" (clustering)

**18 model recommendations total:**

| Model | Best For | Complexity |
|-------|----------|-----------|
| Logistic Regression | Linearly separable, binary baseline | Low |
| Random Forest | Mixed types, complex relationships | Medium |
| Gradient Boosting (XGBoost/LightGBM) | High accuracy, structured data | High |
| SVM | High-dimensional, clear margin | Medium |
| Naive Bayes | Text, speed-critical | Low |
| K-Nearest Neighbors | Non-linear, small datasets | Low |
| Decision Tree | Interpretability | Low |
| Neural Network | Large datasets, complex patterns | High |
| Linear Regression | Simple regression baseline | Low |
| Ridge/Lasso | High-dimensional regression | Low |
| SVR | Small-medium regression | High |
| K-Means | Clustering baseline | Low |
| DBSCAN | Arbitrary shapes, outlier detection | Medium |
| Hierarchical | Small clusters, dendrograms | Medium |

Each model includes pros (3-5), cons (2-4), use-cases (2-3), and complexity rating.

### 13.3 Code Generator (`code-generator.ts` — 696 lines)

Generates complete Python code with scikit-learn:

```python
# Template structure:
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.{model_module} import {ModelClass}

# Load data
df = pd.read_csv('{fileName}')

# Preprocessing
X = df[{features}]
y = df['{target}']
# Encode categoricals, scale features, split

# Train model
model = {ModelClass}(**params)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
# Metrics: accuracy, precision, recall, f1, confusion matrix, classification report

# Prediction example
new_data = {...}
prediction = model.predict(new_data)
```

Handles: binary classification, multi-class, regression, clustering.
Includes data splitting (80/20), scaling, encoding, and full evaluation.

### 13.4 Trainer (`trainer.ts`)

In-memory ML training using npm packages:
- `ml-kmeans` — clustering
- `ml-knn` — classification
- `ml-naivebayes` — classification
- `ml-random-forest` — classification
- `ml-svm` — classification
- `ml-logistic-regression` — binary classification
- `ml-linear-regression` — regression
- `ml-regression-multivariate-linear` — regression
- `ml-regression-simple-linear` — regression

Returns metrics: accuracy, precision, recall, f1Score, confusionMatrix, featureImportance

---

## 14. RAG System (`lib/rag/`)

### 14.1 Embeddings (`embeddings.ts`)

- `MistralAIEmbeddings` via LangChain (1024-dim vectors)
- `generateEmbeddings(text)` → `number[]`
- `generateEmbeddingsBatch(texts)` → batch of 10, with per-batch error handling
- `chunkText(text, chunkSize=1000, overlap=200)` → word-based overlapping chunks
- `createVectorStore(texts)` → builds in-memory VectorStore (chunks + embeddings)
- `searchVectorStore(store, queryEmbedding, topK=5)` → cosine similarity search
- `calculateCosineSimilarity(a, b)` → dot product / (normA × normB)

### 14.2 Retriever (`retriever.ts`)

**SimpleRetriever:**
- `initialize(documents, chunkSize?)` — chunks + embeds all documents
- `retrieve(query, topK=5)` — embed query, cosine similarity, return top K documents

**MultiHopRetriever:**
- `initialize(documents)` — create vector store
- `setHopCount(count)` — set number of retrieval hops (1-5)
- `retrieve(query, topK=5)` — iterative:
  1. Embed query → search → add top results
  2. Use top result's embedding as next query → search again
  3. Repeat for hopCount, scoring decreases by 0.2 per hop

### 14.3 Context Manager (`index.ts`)

**`ragContextManager`** — singleton shared across pipeline:

- `initializeWithSources(sources, content)` — creates vector store from research content + sources
- `enhanceResearch(query, content, sources)` — main pipeline integration:
  1. If vector store doesn't exist and sources available, initialize
  2. Embed query → search → get top K contexts
  3. Return enhanced query: `"${query}\n\nRelated context:\n${context}"`
- `retrieveContext(query)` — direct retrieval
- `setConfig(config)` / `getConfig()` / `clear()` — lifecycle

Called in:
- `researcher.ts` — before LLM call, enriches prompt with retrieved context
- `langgraph/flow.ts` — during synthesis step, enhances with RAG context

### 14.4 PDF Chat Integration

- Upload: extract text → chunk (1000 chars, 200 overlap) → embed → store in MongoDB
- Chat: POST `/api/documents/[id]/chat`:
  1. Fetch stored chunks
  2. Generate query embedding
  3. Cosine similarity on all chunk embeddings → top 5
  4. Build prompt: "Answer based ONLY on context..."
  5. Stream LLM response via SSE: `data: {"text": "..."}\n\n` → `data: [DONE]\n\n`

---

## 15. Face Recognition

### 15.1 Library: `face-api.js` (TensorFlow.js-based)

Models loaded from CDN:
- `ssdMobilenetv1` — face detection
- `faceLandmark68Net` — facial landmarks
- `faceRecognitionNet` — 128-dim face descriptors

### 15.2 File Breakdown (`lib/face-recognition/`)

| File | Key Exports | Purpose |
|------|------------|---------|
| `models.ts` | `loadFaceModels()`, `areModelsLoaded()` | Singleton model loading with Promise caching |
| `detection.ts` | `detectSingleFace(video)`, `detectAllFaces(video)` | Face detection → 128-dim Float32Array descriptor |
| `comparison.ts` | `verifyFaceMatch(live, stored)`, `cosineSimilarity()`, `euclideanDistance()` | Cosine similarity comparison (threshold 0.55) |
| `types.ts` | `FaceDescriptor`, `FaceVerificationResult`, `FaceStatus` | Type definitions |

### 15.3 UI Components (`components/face-id/`)

| Component | Lines | Purpose |
|-----------|-------|---------|
| `FaceRegistration.tsx` | ~120 | 6-step: intro → loading → scan → saving → done → error |
| `FaceVerification.tsx` | ~150 | Verify with 3 attempts, fallback on failure |
| `FaceScanner.tsx` | ~90 | Continuous scan (500ms interval), auto-capture on single face |
| `ScanOverlay.tsx` | ~60 | Animated border frame with scan line effect |
| `FaceStatus.tsx` | ~70 | Status icon + text per state |
| `FallbackOptions.tsx` | ~100 | Email OTP or disable Face ID |
| `CameraFeed.tsx` | (shared) | Webcam stream with error handling |

### 15.4 Auth Flow

```
REGISTRATION (Settings page):
  FaceRegistration component → load models → start webcam →
  detectSingleFace() → get 128-dim descriptor → 
  POST /api/face-id/register { descriptor: number[] } →
  MongoDB: set faceDescriptor, faceIdEnabled=true

VERIFICATION (Face Verify page):
  FaceVerification component → load models → start webcam →
  detectSingleFace() → POST /api/face-id/verify { descriptor } →
  server: cosine similarity vs stored → if ≥ 0.55 → match!
    → re-encode JWT with faceVerified=true → set cookie →
    redirect to /dashboard
  - 3 attempts max → show fallback options (email OTP or disable)

DISABLE:
  Settings: POST /api/face-id/disable →
    DB: faceIdEnabled=false, faceDescriptor=null →
    JWT: faceIdEnabled=false, faceVerified=true
```

**Security notes:**
- Only 128-dim numerical descriptor sent to server (no raw images)
- Client-side processing via face-api.js
- Threshold 0.55 (moderately strict matching)
- Cookie re-encode sets both secure and non-secure cookie names for compatibility

---

## 16. Translation (`lib/translation/translate.ts`)

### 16.1 Supported Languages

| Code | Language |
|------|----------|
| en | English |
| hi | Hindi |
| es | Spanish |
| fr | French |

### 16.2 Providers (fallback chain)

1. **LibreTranslate** (self-hosted Docker): Requires `LIBRE_TRANSLATE_URL` env var
   - Uses `POST` with `{ q, source, target, format }`
   - API key required for public libretranslate.com instance
2. **Google Translate** (fallback, free, no API key):
   ```
   GET https://translate.googleapis.com/translate_a/single?
     client=gtx&sl=en&tl=hi&dt=t&q=text
   ```

### 16.3 Usage

```typescript
async function translateText(
  text: string,
  targetLang: LanguageCode,
  sourceLang: string = "en"
): Promise<string>
```

- If `targetLang === "en"`, returns original text (no-op)
- LibreTranslate preferred → Google fallback on failure
- Used in `ReportTab` component with `<Select>` dropdown for language

---

## 17. Database Layer (`lib/db/mongodb.ts` — 1145 lines)

### 17.1 Connection Management

```typescript
async function connectToDatabase(): Promise<Db>
```
- Singleton `MongoClient` with connection pooling
- Pool: max 10, min 2
- Socket timeout: 45s, server selection timeout: 5s
- Auto-creates indexes on `research_results` (`{ userId, createdAt }`, `{ query, depth }`) and `saved_queries` (`{ userId, createdAt }`)
- Default export: `clientPromise` (for NextAuth's MongoDB adapter)

### 17.2 Collections and Operations

| Collection | Operations |
|-----------|------------|
| **users** | `createUser`, `findUserByEmail`, `findUserById`, `validatePassword` (bcrypt.compare), `updateUserOTP`, `verifyUserEmail`, `setUserPassword`, `createPasswordResetToken`, `resetPasswordWithToken`, `userExists`, `followUser`, `unfollowUser`, `getFollowers` (paginated), `getFollowing` (paginated), `isFollowing` |
| **research_results** | `saveResearchResult` (UUID), `getResearchResult` (by ObjectId, ensureNormalized), `getRecentResearch` (userId, limit, sorted desc), `togglePublishResearch` |
| **saved_queries** | `saveQuery` (random ID), `getSavedQueries`, `deleteSavedQuery` |
| **research_cache** | `saveCachedResearch` (upsert by query+depth), `getCachedResearch`, `getAllCachedResearch`, `deleteCachedResearch` |
| **insights_analyses** | Full analysis save (various sub-pipelines) |
| **ml_analyses** | `saveMLAnalysis`, `getMLAnalysis`, `getUserMLAnalyses`, `deleteMLAnalysis` |
| **posts** | `createPost` (with likes/reposts defaults), `getPosts` (limit/offset/userId filter), `getPost`, `deletePost` (by id+userId), `toggleLike` ($pull/$addToSet), `toggleRepost` |
| **comments** | `addComment`, `getComments` (by postId, sorted asc), `deleteComment` (by id+userId) |
| **documents** | `saveDocument`, `updateDocumentStatus`, `getUserDocuments`, `getDocument` (by id+userId), `deleteDocument` (+ associated chunks) |
| **document_chunks** | `saveDocumentChunks` (batch insert), `getDocumentChunks` (sorted by index), `deleteDocumentChunks` |

### 17.3 Helper: `ensureNormalized()`

On read, checks for legacy format:
- If doc has `report` field → return as-is (already canonical)
- If legacy (has `reportResult` but no `report`) → dynamically import `normalizeResearch`, convert in-memory, mark with `__legacy: true` and `__migrated: true`

### 17.4 Key Data Interfaces

```typescript
interface AuthUser {
  _id?: ObjectId;
  id: string;
  name: string;
  email: string;
  password?: string;
  image?: string;
  bio?: string;
  provider: "google" | "email";
  isVerified: boolean;
  otp?: string;
  otpExpiry?: Date;
  resetToken?: string;
  resetTokenExpiry?: Date;
  faceIdEnabled: boolean;
  faceVerified: boolean;
  faceDescriptor: number[];
  faceRegisteredAt?: Date;
  followers: string[];
  following: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface ResearchDocument {
  _id?: ObjectId;
  id: string;
  userId?: string;
  query: string;
  depth: string;
  status: string;
  // Canonical fields
  report?: ReportOutput;
  debate?: DebateSectionOutput;
  sources?: Source[];
  dissertation?: DissertationData;
  synopsis?: SynopsisData;
  progressReports?: ProgressReport;
  // Scores
  trustScore?: number;
  confidenceScore?: number;
  plagiarismScore?: number;
  sourceReliability?: number;
  contradictionCount?: number;
  executionTime?: number;
  graphData?: GraphData;
  // Legacy
  reportResult?: any;
  plannerOutput?: any;
  // Publishing
  published?: boolean;
  publishedAt?: Date;
  createdAt: Date;
}
```

---

## 18. Feedback Memory (`lib/feedback-memory.ts` — 154 lines)

### 18.1 Purpose

Persistent quality tracking system stored as `data/feedback-memory.json` that records every research outcome and dynamically adjusts agent behavior.

### 18.2 Data Structure

```typescript
interface FeedbackEntry {
  query: string;
  topic: string;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  sourcesCount: number;
  success: boolean;
  failures: string[];
  correctionsMade: number;
  timestamp: string;
}

interface FeedbackMemory {
  entries: FeedbackEntry[];
  lastUpdated: string;
}
```

### 18.3 Key Functions

| Function | What it does |
|----------|-------------|
| `recordFeedback(query, topic, scores, success, failures, corrections)` | Creates entry (truncated fields), appends, caps at 1000, saves to JSON file |
| `getImprovements()` | Analyzes last 100 entries: avg trust/plagiarism scores, counts failure frequencies, returns top 5 failures |
| `getPromptsAdjustment()` | Derives boolean flags: `extraSources` (if avg trust < 70), `moreValidation` (if "validation" in failures), `stricterChecks` (if avg plagiarism > 40) |

### 18.4 Pipeline Integration

Called at the end of `runResearchFlow()`:
```typescript
recordFeedback(query, queryTopic, scores, success, failures, corrections);
```

Read by `researcher.ts`:
```typescript
const adjustments = getPromptsAdjustment();
const numResults = adjustments.extraSources ? depthNum + 5 : depthNum;
```

---

## 19. Stores (`lib/stores/insightsStore.ts` — 272 lines)

### 19.1 Zustand Store with localStorage Persistence

Storage key: `"insights-store"`

### 19.2 State Shape

| Field | Type | Persisted | Description |
|-------|------|-----------|-------------|
| `csvData` | `CSVData \| null` | No | Uploaded file metadata + raw text |
| `parsedData` | `ParsedData` | No | Analyzed data |
| `mlResults` | `MLResult \| null` | No | ML analysis results |
| `problemAnalysis` | `ProblemAnalysis \| null` | No | Problem type + model recommendations |
| `generatedCode` | `GeneratedCode \| null` | No | Python code |
| `aiInsights` | `AIInsight[]` | No | LLM-generated observations |
| `charts` | `ChartConfig[]` | No | Recharts configurations |
| `correlations` | `CorrelationResult[]` | No | Pearson matrix |
| `dataSummary` | `DataSummary \| null` | No | Aggregated stats |
| `history` | `InsightsHistoryEntry[]` | **Yes** | Past analyses |
| `activeTab` | `string` | **Yes** | Last active tab |
| `trainedModels` | `TrainedModelEntry[]` | **Yes** | Trained model history |
| `isTraining` | `boolean` | No | Training in progress flag |
| `isLoading` | `boolean` | No | Loading flag |
| `error` | `string \| null` | No | Error message |
| `trainingResults` | `TrainingMetrics \| null` | No | Training results |

### 19.3 Key Actions

| Action | Description |
|--------|-------------|
| `resetInsights()` | Reset entire store to initial state |
| `clearResults()` | Clear only result fields (keep csvData, history, activeTab) |
| `setAllResults(results)` | Batch-update all result fields at once |
| `addToHistory(entry)` | Add to persisted history |
| `addTrainedModel(entry)` / `removeTrainedModel(id)` | Manage trained model list |

### 19.4 Persistence Strategy

Uses `createJSONStorage(() => localStorage)` with `partialize`:
```typescript
partialize: (state) => ({
  history: state.history,
  activeTab: state.activeTab,
  trainedModels: state.trainedModels,
})
```
Only `history`, `activeTab`, and `trainedModels` are persisted — avoids storing large CSV/ML data in localStorage.

---

## 20. Key Files Reference

| File | Lines | Purpose |
|------|-------|---------|
| `lib/langgraph/flow.ts` | ~1000 | 13-step pipeline orchestrator |
| `lib/db/mongodb.ts` | ~1145 | All MongoDB CRUD operations (10 collections) |
| `lib/normalizer/normalizeResearch.ts` | ~509 | Raw agent → canonical ResearchOutput |
| `lib/model.ts` | ~350 | MistralAI LLM factory (retry, circuit breaker, test mock) |
| `lib/ml/code-generator.ts` | ~696 | Python/sklearn code generation |
| `lib/ml/model-suggester.ts` | ~520 | ML problem detection + 18 model recommendations |
| `lib/types/research.ts` | ~632 | All type definitions + Zod schemas + validation |
| `lib/agents/researcher.ts` | ~205 | Tavily search + RAG enhanced research |
| `lib/scraper.ts` | ~199 | Web scraping (node-html-parser + Turndown) |
| `lib/research-paper-finder.ts` | ~219 | Academic paper discovery with domain filtering |
| `lib/data-insight-engine.ts` | ~455 | Legacy CSV analysis engine |
| `lib/feedback-memory.ts` | ~154 | JSON-based quality feedback loop |
| `components/InsightsTab.tsx` | ~1047 | Largest UI component (CSV insights dashboard) |
| `components/InsightsSummary.tsx` | ~557 | Animated data summary dashboard |
| `app/dashboard/page.tsx` | ~519 | Main dashboard page |
| `app/api/research/stream/route.ts` | ~340 | SSE streaming endpoint (most complex route) |
| `app/api/report/route.ts` | ~507 | HTML report generation with html2pdf.js |
| `app/api/insights/analyze/route.ts` | ~166 | Full CSV insight pipeline |
| `lib/plugins/trust-score.ts` | ~205 | 4-factor credibility scoring |

---

## 21. Configuration (`lib/config.ts` — 75 lines)

### 21.1 Environment Variables (`.env.local`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `MISTRAL_API_KEY` | `''` | Mistral AI LLM |
| `TAVILY_API_KEY` | `''` | Web search |
| `MONGODB_URI` | `mongodb://localhost:27017` | Database connection |
| `GOOGLE_CLIENT_ID` | — | Google OAuth |
| `GOOGLE_CLIENT_SECRET` | — | Google OAuth |
| `NEXTAUTH_SECRET` | — | JWT signing key |
| `NEXTAUTH_URL` | — | App URL for callbacks |
| `EMAIL_HOST` | `smtp.gmail.com` | SMTP server |
| `EMAIL_PORT` | `587` | SMTP port |
| `EMAIL_SECURE` | `false` | TLS flag |
| `EMAIL_USER` | `''` | SMTP username |
| `EMAIL_PASS` | `''` | SMTP password |
| `EMAIL_FROM` | `noreply@researchos.ai` | From address |
| `CLOUDINARY_CLOUD_NAME` | — | Image upload |
| `CLOUDINARY_API_KEY` | — | Image upload |
| `CLOUDINARY_API_SECRET` | — | Image upload |
| `LIBRE_TRANSLATE_URL` | `''` | Self-hosted translation |
| `LIBRE_TRANSLATE_API_KEY` | `''` | Translation API key |
| `TEST_MODE` | `false` | Enable mock LLM responses |

### 21.2 Config Object

```typescript
const config = {
  mistralApiKey,
  openaiApiKey,
  tavilyApiKey,
  mongodbUri,
  dbName,           // extracted from URI via regex
  testMode,
  email: { host, port, secure, user, pass, from },
};
```

### 21.3 Key Functions

| Function | Returns |
|----------|---------|
| `getMistralApiKey()` | `string` (warns if empty) |
| `getTavilyApiKey()` | `string` (warns if empty) |
| `isTestMode()` | `boolean` |
| `isEmailConfigured()` | `boolean` (has user + pass) |

### 21.4 Test Mode

When `TEST_MODE=true`:
- `createFastModel()`/`createLargeModel()`/`createModel()` return `createTestModel()`
- Test model returns canned JSON responses based on prompt keyword matching (planner, research, fact, contradiction, reflection, synthesis, report, dissertation, synopsis, progress)
- No API keys needed for development

---

## 22. Complex Parts Explained

### 22.1 Pipeline Auto-Correction System

The pipeline has **two correction loops**:

1. **Validation Correction** (after report generation):
   - Validator checks title/summary/sections structure
   - If failed AND `correctionAttempts < 2` → re-run synthesis + report steps
   - This fixes content that was structurally malformed

2. **Trust Score Correction** (after trust score calculation):
   - If `trustScore < 60` AND `correctionAttempts < 2` → re-run synthesis + report + all plugins
   - This fixes content that had low credibility

3. **Plagiarism Rewrite** (runs always):
   - If `plagiarismScore > 60` AND `rewriteAttempts < 2` → rewrite in-place (no re-generation)
   - Cleaner: replaces `[object Object]`, deduplicates sentences, etc.

### 22.2 SSRReader — Manual SSE Parsing

The client doesn't use `EventSource` or any SSE library. Instead:

```
Raw ReadableStream<Uint8Array> from fetch response body
  → TextDecoder.decode(bytes)
  → Buffer until '\n' newline
  → Each line: strip "data: " prefix → JSON.parse
  → Dispatch to event handler based on "type" field
```

Advantage: Full control over parsing, no polyfills needed, works with POST requests (EventSource only supports GET).

### 22.3 Normalizer Fallback Chains

Every field has multiple fallback sources:

```
trustScore = raw.trustScore → factCheckResult.overallReliability → 0
plagiarismScore = raw.plagiarismScore → reportResult.originalityScore → 0
sourceReliability = raw.sourceReliability → factCheckResult.overallReliability → 0
contradictionCount = raw.contradictionCount → contradictionResult.contradictions.length → 0
confidenceScore = raw.confidenceScore → calculateConfidenceScore({trust, reliability, plagiarism})
```

### 22.4 Plagiarism — Not True Plagiarism Detection

The "plagiarism checker" does NOT connect to external plagiarism databases. It's an **internal similarity detector**:

1. **Jaccard similarity** between generated sentences and source snippets
2. **Repetition penalty** — penalizes words repeated > 3 times
3. **Flagged sections** — sentences with > 60% word overlap with sources

Formula: `score = maxSimilarity × 0.5 + repetitionPenalty(capped 30) + flaggedPenalty(capped 25)`

### 22.5 Dual Translation Providers

LibreTranslate (self-hosted) is preferred because:
- No rate limits
- No API key required for local instance
- Full privacy (data stays on your server)

Google Translate fallback:
- Free, no API key needed
- Hit Google's public translate API directly
- Used when LibreTranslate URL is not configured or fails

### 22.6 Face Auth — Second Factor Design

Face auth is NOT a replacement for password login — it's a **second factor**:

1. User logs in with email/password or Google OAuth → gets JWT
2. If `faceIdEnabled` for user → redirect to `/auth/face-verify`
3. Face verification page: snap face → send 128-dim descriptor to server
4. Server compares vs stored descriptor (cosine similarity, threshold 0.55)
5. If match → re-encode JWT with `faceVerified: true`
6. Middleware checks `faceVerified` for `/dashboard/*` routes

**Security model:**
- Only the 128-dim numerical vector is stored and transmitted — never raw images
- face-api.js processes video frames locally in the browser
- 3 failed attempts → fallback to email OTP or option to disable Face ID
- Can be toggled on/off from Settings page

### 22.7 RAG for PDF Chat

```
UPLOAD:
  PDF file → pdfjs-dist extracts text → chunkText(1000 chars, 200 overlap) →
  generateEmbeddingsBatch(chunks) → store chunks + embeddings in MongoDB

CHAT:
  user: "What does chapter 3 say about X?"
  → embed query → cosine similarity on ALL chunk embeddings →
  → top 5 chunks as context → prompt: "Answer based ONLY on context..." →
  → Mistral AI → stream response tokens via SSE
```

### 22.8 Feedback Loop to Agent Adaptation

```
Every pipeline execution:
  → recordFeedback(trustScore, plagiarismScore, success/failure, failures[])
  → stored in data/feedback-memory.json (capped at 1000 entries)

Next pipeline execution:
  → getPromptsAdjustment()
  → if avgTrustScore < 70: extraSources = true → researcher fetches +5 more results
  → if "validation" in commonFailures: moreValidation = true
  → if avgPlagiarismScore > 40: stricterChecks = true
```

This enables the system to self-improve based on historical quality metrics.

### 22.9 InsightsTab — Largest Component (1047 lines)

The InsightsTab is the most complex frontend component because it handles:
- File upload with drag-and-drop (max 50MB CSV)
- CSV parsing client-side (Papa Parse)
- Tab management across 9 sub-tabs
- Recharts visualizations (bar, pie, line, area, scatter)
- ML model recommendations display
- Python code display with syntax highlighting + copy button
- AI insight cards with type badges
- Correlation matrix heatmap
- History management (collapsible panel, delete)
- Model training interface (select target, model, train button)
- Training results display (confusion matrix, metrics badges, feature importance chart)

### 22.10 Model.ts — LLM Factory with Circuit Breaker

The `createMistralModel()` function:
1. Caches model instances by `model-temperature` key (reuses)
2. Wraps `invoke()` with retry logic:
   - Retries on HTTP 429 (rate limit) and 503 (service down)
   - Retry delays: [500, 1000, 2000]ms with ±25% jitter
   - Service down doubles delay
   - **Circuit breaker**: after 3 consecutive rate limits, throws immediately (no more retries)
   - On success after retry, resets consecutive counter to 0

---

## Directory Tree

```
ros/
├── app/                              # Next.js App Router
│   ├── layout.tsx                    # Root: SessionProvider, ThemeProvider, Toast
│   ├── page.tsx                      # Landing page
│   ├── globals.css
│   ├── about/page.tsx
│   ├── auth/                         # Auth pages (6)
│   │   ├── signin/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── verify/page.tsx
│   │   ├── face-verify/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── reset-password/page.tsx
│   ├── dashboard/                    # Main dashboard (~20 components)
│   │   ├── page.tsx
│   │   ├── index.ts                  # Barrel exports
│   │   ├── profile/page.tsx
│   │   ├── published/page.tsx
│   │   ├── settings/page.tsx
│   │   ├── hooks/                    # 5 hooks
│   │   ├── components/               # ~20 UI components
│   │   ├── sections/                 # 5 tab content components
│   │   └── dialogs/                  # 2 dialog components
│   ├── research/[id]/page.tsx
│   ├── user/[id]/page.tsx
│   ├── api/                          # ~48 API endpoints
│   │   ├── auth/ (7 routes)
│   │   ├── research/ (9 routes)
│   │   ├── insights/ (3 routes)
│   │   ├── ml/ (3 routes)
│   │   ├── documents/ (4 routes)
│   │   ├── face-id/ (3 routes)
│   │   ├── posts/ (5 routes)
│   │   ├── user/ (5 routes)
│   │   └── other (6 routes)
│   └── api (cont.)
│       ├── dissertation/route.ts
│       ├── report/route.ts
│       ├── translate/route.ts
│       ├── feedback/route.ts
│       ├── data-insight/route.ts
│       └── research-papers/route.ts
│
├── components/                        # Shared components
│   ├── ui/                           # 11 shadcn/ui components
│   ├── face-id/                      # 7 face auth components
│   ├── AgentGraph.tsx                # React Flow graph
│   ├── AnalyticsCharts.tsx
│   ├── FollowButton.tsx
│   ├── PdfChatSection.tsx
│   ├── ResearchProgress.tsx
│   ├── SessionProvider.tsx
│   ├── ThemeProvider.tsx
│   ├── Toast.tsx
│   ├── WebScraper.tsx
│   └── dashboard/PaperFinder.tsx
│
├── hooks/                            # Shared hooks
│   └── useFaceRecognition.ts
│
├── lib/                              # Core logic
│   ├── types/                        # Types + Zod (schema.ts, dashboard.ts, research.ts)
│   ├── agents/                       # 11 agent files
│   ├── langgraph/flow.ts             # Pipeline orchestrator
│   ├── normalizer/normalizeResearch.ts
│   ├── plugins/                      # 5 plugins
│   ├── generator/                    # 3 generators (dissertation, synopsis, progress)
│   ├── ml/                           # 5 ML files (analyzer, model-suggester, code-generator, trainer)
│   ├── insights/                     # 6 insight files (engine, parser, ai, charts, correlations, patterns)
│   ├── rag/                          # 3 files (embeddings, retriever, index)
│   ├── db/mongodb.ts                 # All CRUD (1145 lines)
│   ├── stores/insightsStore.ts       # Zustand store
│   ├── translation/translate.ts
│   ├── face-recognition/             # 4 files
│   ├── auth.ts, config.ts, model.ts, email.ts
│   ├── websearch.ts, scraper.ts, pdf.ts
│   ├── research-paper-finder.ts, data-insight-engine.ts, feedback-memory.ts
│   └── utils.ts, utils-report.ts, utils/formatting.ts, toast.tsx
│
├── types/                            # Shared types
│   ├── api.ts, insights.ts, output.ts, next-auth.d.ts
│
├── data/feedback-memory.json
├── scripts/clean-old-data.ts
├── middleware.ts
└── config files: package.json, next.config.js, tailwind.config.ts, tsconfig.json
```

---

*End of Study Guide — Covers all 60+ source files, 48+ API endpoints, 13 agents, 5 plugins, 3 generators, 10 MongoDB collections, and every UI component in the ResearchOS codebase.*
