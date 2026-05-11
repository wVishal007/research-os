# ResearchOS — Architecture & Structure

> Autonomous Self-Correcting AI Research System with 13-Agent Pipeline,
> Real-Time SSE Streaming, Multi-Language Translation, CSV Insights + ML Code Generation,
> Community Features, and Academic Paper Discovery.

---

## 1. Tech Stack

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

---

## 2. Directory Tree

```
ros/
├── app/                              # Next.js App Router
│   ├── layout.tsx                    # Root layout: SessionProvider, ThemeProvider
│   ├── page.tsx                      # Landing page
│   ├── globals.css                   # Global styles
│   ├── about/page.tsx                # Developer portfolio
│   ├── auth/
│   │   ├── signin/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── verify/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── reset-password/page.tsx
│   ├── dashboard/
│   │   ├── page.tsx                  # Main dashboard (research + tabs)
│   │   ├── profile/page.tsx          # User profile edit
│   │   ├── published/page.tsx        # Published research feed
│   │   ├── hooks/
│   │   │   ├── useDashboardState.ts  # Central state management
│   │   │   ├── useResearch.ts        # SSE research execution
│   │   │   ├── useStreaming.ts       # Generic SSE parser (SSRReader)
│   │   │   ├── useCommunity.ts       # Community CRUD operations
│   │   │   └── useMLAnalysis.ts      # ML analysis history
│   │   ├── components/
│   │   │   ├── QueryInput.tsx        # Research query input
│   │   │   ├── StatsSection.tsx      # Confidence/sources/time cards
│   │   │   ├── TrustSection.tsx      # Trust score gauge
│   │   │   ├── TrustBreakdown.tsx    # Factor breakdown
│   │   │   ├── GraphSection.tsx      # React Flow agent graph
│   │   │   ├── DebateMode.tsx        # Pro/Con/Judge display
│   │   │   ├── InsightsTab.tsx       # Full CSV insights tab
│   │   │   ├── InsightsSummary.tsx   # Dashboard summary cards
│   │   │   ├── MLAnalysisSection.tsx # ML dataset analysis view
│   │   │   ├── CommunitySection.tsx  # Social feed
│   │   │   ├── HistoryList.tsx       # Research history list
│   │   │   ├── SavedQueriesSection.tsx
│   │   │   ├── AnalyticsDialog.tsx   # Recharts analytics
│   │   │   └── ReasoningPanel.tsx    # AI reasoning tracker
│   │   └── sections/
│   │       ├── ReportTab.tsx         # Accordion report display
│   │       ├── SourcesTab.tsx        # Source list with badges
│   │       ├── DissertationTab.tsx   # Chapter-by-chapter view
│   │       ├── SynopsisTab.tsx       # Research synopsis
│   │       └── ProgressTab.tsx       # Progress reports
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth]/route.ts
│   │   │   ├── signup/route.ts
│   │   │   ├── verify/route.ts
│   │   │   ├── resend-otp/route.ts
│   │   │   ├── forgot-password/route.ts
│   │   │   ├── reset-password/route.ts
│   │   │   └── logout/route.ts
│   │   ├── research/
│   │   │   ├── route.ts              # Non-streaming research
│   │   │   ├── stream/route.ts       # SSE streaming research
│   │   │   ├── history/route.ts      # Research history
│   │   │   ├── queries/route.ts      # Saved queries
│   │   │   ├── published/route.ts    # Published feed
│   │   │   ├── analytics/route.ts    # User analytics
│   │   │   ├── debate/route.ts       # Pro/Con/Judge debate
│   │   │   ├── debate/stream/route.ts# Streaming debate
│   │   │   └── [id]/publish/route.ts # Toggle publish
│   │   ├── insights/
│   │   │   ├── analyze/route.ts      # Full CSV insight pipeline
│   │   │   ├── ai-generate/route.ts  # AI insight generation
│   │   │   └── history/route.ts      # Insight history
│   │   ├── ml/
│   │   │   ├── analyze/route.ts      # Full ML pipeline
│   │   │   └── history/route.ts      # ML analysis history
│   │   ├── dissertation/route.ts     # Generate dissertation
│   │   ├── report/route.ts           # Generate styled HTML report
│   │   ├── translate/route.ts        # Text translation
│   │   ├── feedback/route.ts         # Feedback recording
│   │   ├── data-insight/route.ts     # Legacy data insight
│   │   ├── research-papers/route.ts  # Academic paper search
│   │   ├── posts/
│   │   │   ├── route.ts              # List/create posts
│   │   │   ├── [id]/route.ts         # Get/delete post
│   │   │   ├── [id]/comments/route.ts
│   │   │   ├── [id]/like/route.ts
│   │   │   └── [id]/repost/route.ts
│   │   └── user/
│   │       ├── profile/route.ts
│   │       ├── search/route.ts
│   │       ├── upload-image/route.ts
│   │       └── [id]/
│   │           ├── follow/route.ts
│   │           ├── followers/route.ts
│   │           └── following/route.ts
│   └── user/[id]/page.tsx            # Public user profile
│
├── components/
│   ├── ui/                           # shadcn/ui components
│   │   ├── accordion.tsx
│   │   ├── avatar.tsx
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx                # Framer Motion animated
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── progress.tsx
│   │   ├── select.tsx
│   │   ├── tabs.tsx
│   │   └── textarea.tsx
│   ├── AgentGraph.tsx                # React Flow graph
│   ├── AnalyticsCharts.tsx           # Recharts components
│   ├── ResearchProgress.tsx          # Stage tracker
│   ├── SessionProvider.tsx
│   ├── ThemeProvider.tsx
│   ├── Toast.tsx                     # Toast notification system
│   └── dashboard/
│       └── PaperFinder.tsx           # Academic paper search
│
├── lib/                              # Core application logic
│   ├── types/
│   │   ├── schema.ts                 # CANONICAL: Zod schemas + interfaces
│   │   ├── dashboard.ts              # Frontend types + toResearchResult()
│   │   └── next-auth.d.ts            # Auth type augmentation
│   ├── agents/
│   │   ├── planner.ts                # Sub-questions + search terms
│   │   ├── researcher.ts             # Tavily web search + RAG
│   │   ├── factChecker.ts            # Claim verification
│   │   ├── contradiction.ts          # Conflict detection
│   │   ├── reflection.ts             # Quality critique
│   │   ├── synthesis.ts              # Combine all outputs
│   │   ├── report.ts                 # Final report generation
│   │   ├── debate.ts                 # Basic pro/con debate
│   │   └── pro-con-judge.ts          # 3-agent debate (pro, con, judge)
│   ├── langgraph/
│   │   └── flow.ts                   # 13-step pipeline orchestrator (1040 lines)
│   ├── normalizer/
│   │   └── normalizeResearch.ts      # Raw→canonical ResearchOutput (509 lines)
│   ├── plugins/
│   │   ├── index.ts                  # Plugin exports + ordering
│   │   ├── validator.ts              # Structural validation
│   │   ├── plagiarism.ts             # Jaccard similarity check
│   │   ├── rewrite.ts                # Clean problematic patterns
│   │   ├── trust-score.ts            # 4-factor credibility scoring
│   │   └── formatter.ts              # Deep sanitization + defaults
│   ├── generator/
│   │   ├── dissertation.ts           # 6+ chapter dissertation
│   │   ├── synopsis.ts               # Research synopsis
│   │   └── progress.ts              # 4-phase progress reports
│   ├── ml/
│   │   ├── analyzer.ts               # Dataset profiling + stats
│   │   ├── model-suggester.ts        # Problem detection + model recs
│   │   └── code-generator.ts         # Python/sklearn code (696 lines)
│   ├── insights/
│   │   ├── engine.ts                 # Unified pipeline entry point
│   │   ├── parser.ts                 # CSV text parsing
│   │   ├── ai.ts                     # Rule-based insight generation
│   │   ├── charts.ts                 # Chart config generation
│   │   ├── correlations.ts           # Pearson correlation engine
│   │   ├── patterns.ts               # Pattern detection (missing, outliers, etc.)
│   │   └── ml.ts                     # Re-exports from lib/ml
│   ├── rag/
│   │   ├── embeddings.ts             # MistralAI embeddings + vector store
│   │   ├── retriever.ts              # Simple + MultiHop retrievers
│   │   └── index.ts                  # RagContextManager singleton
│   ├── db/
│   │   └── mongodb.ts                # All CRUD for 8 collections (1059 lines)
│   ├── stores/
│   │   └── insightsStore.ts          # Zustand store (localStorage persist)
│   ├── translation/
│   │   └── translate.ts              # EN/HI/ES/FR translation
│   ├── model.ts                      # LangChain MistralAI config + retry
│   ├── auth.ts                       # NextAuth configuration
│   ├── config.ts                     # Central config + validation
│   ├── email.ts                      # Nodemailer SMTP
│   ├── websearch.ts                  # Tavily API wrapper
│   ├── utils.ts                      # cn(), formatDate(), truncate(), etc.
│   ├── utils-report.ts              # Report formatting helpers
│   ├── data-insight-engine.ts       # Legacy CSV insight engine
│   ├── feedback-memory.ts           # JSON feedback persistence
│   └── research-paper-finder.ts     # Academic source classifier
│
├── types/
│   ├── api.ts                        # API response shapes
│   ├── insights.ts                   # Insight pipeline types
│   └── output.ts                     # Backward-compat re-exports
│
├── data/
│   └── feedback-memory.json          # 29 historical entries
│
├── scripts/
│   └── clean-old-data.ts             # MongoDB migration script
│
├── components/ui/                    # (linked above)
├── middleware.ts                     # NextAuth route protection
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
├── postcss.config.js
├── .env.local / .env.example
└── .gitignore
```

---

## 3. Architecture Layers

```
┌────────────────────────────────────────────────────────────┐
│                 FRONTEND (Next.js React)                    │
│  Dashboard │ Community │ Auth │ Paper Finder │ Profile      │
│  SSE Stream │ React Flow │ Recharts │ Framer Motion        │
├────────────────────────────────────────────────────────────┤
│                 API ROUTES (Next.js App Router)             │
│  research/* │ insights/* │ ml/* │ auth/* │ posts/* │ user/*│
├────────────────────────────────────────────────────────────┤
│                 PIPELINE ORCHESTRATOR                       │
│  flow.ts: 13 agents, auto-correction, SSE streaming         │
├─────────┬─────────┬──────────┬─────────────┬───────────────┤
│ Agents  │ Plugins │Generator │ Normalizer  │ RAG            │
│ planner │validat. │dissertat.│ raw→canon.  │ embeddings     │
│ research│plagiari.│synopsis  │ schema.ts   │ MultiHopRetr.  │
│ factChec.│rewrite │progress  │             │ ContextMgr     │
│ contrad. │trustSc.│          │             │                │
│ reflect. │formatt.│          │             │                │
│ synthesis│         │          │             │               │
│ report   │         │          │             │               │
│ debate   │         │          │             │               │
│ pro-con-j│         │          │             │               │
├─────────┴─────────┴──────────┴─────────────┴───────────────┤
│                 CORE SERVICES                               │
│  ML (analyze/suggest/code-gen) │ Insights (CSV→charts)     │
│  Translation │ Web Search (Tavily) │ Email (SMTP)          │
├────────────────────────────────────────────────────────────┤
│                 DATABASE (MongoDB)                          │
│  users │ research_results │ cached_research │ posts         │
│  comments │ ml_analyses │ saved_queries │ feedback_memory   │
└────────────────────────────────────────────────────────────┘
```

---

## 3.1 Frontend Component Hierarchy

```
Dashboard Page (app/dashboard/page.tsx)
│
├── Header
│   ├── SidebarToggle
│   ├── Logo/Brand
│   ├── ThemeToggle
│   ├── TestModeToggle
│   └── UserMenu (profile image / sign out)
│
├── Sidebar (conditionally visible)
│   ├── Research Tab
│   ├── Insights Tab
│   ├── Community Tab
│   ├── Discover Tab (PaperFinder)
│   ├── Papers Tab
│   ├── History Tab
│   └── Published Tab
│
├── Research Card (left panel)
│   ├── QueryInput
│   │   └── DepthSelector (basic/medium/deep)
│   ├── ResearchProgress (loading state)
│   ├── SavedQueriesSection
│   └── HistoryList
│
└── Main Content (right panel, when result exists)
    │
    ├── StatsSection
    │   ├── ConfidenceScore Card
    │   ├── SourcesFound Card
    │   └── ExecutionTime Card
    │
    ├── GraphSection (React Flow)
    │   ├── Agent Nodes (colored by status)
    │   └── Animated Edges
    │
    ├── TrustSection
    │   ├── Animated Gauge
    │   ├── Reliability Badge (HIGH/MEDIUM/LOW)
    │   └── TrustBreakdown (factor list)
    │
    └── Tabs (Report | Sources | Debate | Dissertation | Synopsis | Progress)
        │
        ├── ReportTab
        │   ├── Accordion (Executive Summary, Key Findings, Analysis, etc.)
        │   ├── Translation Button (per section)
        │   └── ReactMarkdown Renderer
        │
        ├── SourcesTab
        │   ├── Source Cards (URL links, snippets)
        │   ├── Credibility Badges
        │   └── References List
        │
        ├── DebateMode
        │   ├── Pro Arguments List
        │   ├── Con Arguments List
        │   └── Judge Verdict (winner, scores, key insights)
        │
        ├── DissertationTab
        │   ├── Chapter Accordion
        │   └── Generate/Regenerate Button
        │
        ├── SynopsisTab
        │   ├── Introduction
        │   ├── Objectives List
        │   └── Chapter Plan Cards
        │
        └── ProgressTab
            ├── Overall Progress Bar
            ├── Phase Badges
            └── Report Accordion (sections, tasks)

State Layer (hooks)
├── useDashboardState    → Central state (query, result, SSE, history)
├── useResearch          → SSE stream connection + parsing
├── useStreaming         → Generic SSRReader (line-based SSE parser)
├── useCommunity         → Posts, likes, comments, follows
└── useMLAnalysis        → ML history management

Store Layer
└── insightsStore (Zustand)  → CSV data, charts, ML results (localStorage persisted)
```

---

## 4. Detailed Module Breakdown

### 4.1 Type System (`lib/types/`)

#### `schema.ts` — Canonical Types (Zod + Interfaces)

The source of truth for all data shapes moving through the system.

**Zod Schemas:**
- `SourceSchema` — URL, title, snippet, credibility, indexedAt
- `ReportSchema` — title, executiveSummary, introduction, keyFindings[], detailedAnalysis, implications, limitations, conclusion, references[], markdown, sections[]
- `DebateSectionSchema` — pro[], con[], judge, balancedConclusion
- `ResearchOutputSchema` — report, debate, sources, trustScore, confidenceScore, etc.
- `GraphDataSchema` — nodes[], edges[]

**Key Interfaces:**
- `ResearchOutput` — The canonical unified shape for ALL research data flowing between backend and frontend
- `ReportOutput` — Full report with sections[] (backend shape)
- `DebateJudgeOutput` — winner, verdict, reasoning, confidence, score (pro/con), keyInsights[]
- `Source` — Single source entry
- `Plugin`, `PluginContext`, `PluginResult` — Plugin architecture types
- `TrustScoreResult`, `TrustFactor`, `ReliabilityLevel` — Trust scoring types

**Key Functions:**
- `isValidResearchOutput()` — Runtime type guard
- `validateResearchOutput()` — Returns valid/errors/corrections
- `createDefaultResearchOutput()` — Empty safe defaults for all fields
- `mapLegacyDebate()` — Converts old debate format to canonical

#### `dashboard.ts` — Frontend Types

- `ResearchDepth` — "basic" | "medium" | "deep"
- `AgentStatus` — 16 pipeline states (idle → planning → ... → error)
- `GraphNode`, `GraphEdge` — React Flow node/edge with status coloring
- `DebateData` — pro[], con[], judge (verdict, reasoning, winner, score, keyInsights, confidence), balancedConclusion
- `ReportData` — Frontend report shape (note: NO `sections` field — mismatch with `ReportOutput`)
- `DissertationData`, `SynopsisData`, `ProgressReport`, `SourceItem`
- `ResearchResult` — Main frontend result type combining all outputs
- `toResearchResult()` — Converts `ResearchOutput` → `ResearchResult`

---

### 4.2 Agents (`lib/agents/`)

| Agent | Input | Output | Purpose |
|-------|-------|--------|---------|
| `planner.ts` | query, depth | subQuestions[], searchTerms[], topic | Decomposes query into researchable sub-questions |
| `researcher.ts` | searchTerms | webResults[], findings[] | Tavily web search + RAG context enhancement |
| `factChecker.ts` | findings, sources | validatedClaims[], overallReliability | VERIFIED/UNVERIFIED/DISPUTED/FALSE per claim |
| `contradiction.ts` | findings | contradictions[], consistencyScore | Detects conflicting statements |
| `reflection.ts` | all agent outputs | completeness, accuracy, depth, objectivity scores | Quality critique |
| `synthesis.ts` | all agent outputs | executiveSummary, keyFindings[], sections[] | Combines all into structured synthesis |
| `report.ts` | synthesis, factCheck, contradiction | full ReportResult (title → citationMap) | Final report with originality scoring |
| `debate.ts` | topic | pro[], con[] | Simple pro/con generation |
| `pro-con-judge.ts` | topic | forArgs[], againstArgs[], judgeVerdict | 3-agent debate (pro agent, con agent, judge agent) |

All agents use LangChain's `StringOutputParser` with `ChatMistralAI` and output JSON.

**Agent Interaction Flow:**

```
                    ┌──────────────┐
                    │   PLANNER    │
                    │  planner.ts  │
                    └──────┬───────┘
                           │ subQuestions[], searchTerms[]
                           ▼
                    ┌──────────────┐
                    │  RESEARCHER  │
                    │ researcher.ts│◄──── Tavily API ──── Web Search
                    └──────┬───────┘    ──── RAG ──────── Context
                           │ findings[], webResults[]
                           ▼
              ┌───────────────┬───────────────┐
              ▼               ▼               ▼
      ┌────────────┐  ┌──────────────┐  ┌─────────────┐
      │FACT CHECKER│  │CONTRADICTION │  │  REFLECTION │
      │factChecker │  │contradiction │  │ reflection  │
      └──────┬─────┘  └──────┬───────┘  └──────┬──────┘
             │               │                  │
             └───────┬───────┘──────────────────┘
                     ▼
              ┌──────────────┐
              │  SYNTHESIS   │
              │ synthesis.ts │
              └──────┬───────┘
                     │ structured synthesis
                     ▼
              ┌──────────────┐
              │    REPORT    │
              │  report.ts   │
              └──────┬───────┘
                     │ ReportResult
                     ▼
              ┌──────────────┐
              │   EXTRAS     │
              │  generators  │──► dissertation, synopsis, progress
              └──────┬───────┘
                     │
                     ▼
              ┌─────────────────────────────────────┐
              │          PLUGIN PIPELINE             │
              │  validator → plagiarism → rewrite    │
              │  → trust-score → formatter           │
              └─────────────────────────────────────┘
```

---

### 4.3 Pipeline Orchestrator (`lib/langgraph/flow.ts`) — 1040 lines

The central `runResearchFlow()` executes 13 sequential steps with auto-correction:

```
1.  PLANNING          planner.ts           → sub-questions + search terms
2.  RESEARCHING       researcher.ts        → web results + RAG enhancement
3.  FACT CHECKING     factChecker.ts       → claim verification
4.  CONTRADICTIONS    contradiction.ts     → conflict detection
5.  REFLECTION        reflection.ts        → quality critique
6.  SYNTHESIS         synthesis.ts         → combined structured output
7.  REPORT            report.ts            → final formatted report
8.  EXTRAS            generator/*          → dissertation (deep), synopsis, progress
9.  VALIDATION        validator plugin     → structural integrity check
10. PLAGIARISM CHECK  plagiarism plugin    → similarity score
11. REWRITE           rewrite plugin       → clean problematic output
12. TRUST SCORE       trust-score plugin   → 4-factor credibility score
13. FORMATTING        formatter plugin     → final sanitization
```

**Auto-Correction Decision Flow:**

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
                   │        │retry synth│   │continue  │
                   │        └──────────┘    └──────────┘
                   │
                   ▼
          ┌──────────────────┐
          │ PLAGIARISM CHECK │
          └────────┬─────────┘
                   │
          ┌────────┴────────┐
          ▼                 ▼
    ┌──────────┐     ┌──────────────┐
    │  ≤ 30%   │     │   > 30%      │
    └────┬─────┘     └──────┬───────┘
         │                  │
         │           ┌──────┴──────┐
         │           │  REWRITE    │
         │           │  (clean)    │
         │           └──────┬──────┘
         │                  │
         ▼                  ▼
    ┌──────────────────────────────┐
    │      TRUST SCORE CHECK       │
    │  (4-factor credibility)      │
    └──────────────┬───────────────┘
                   │
          ┌────────┴────────┐
          ▼                 ▼
    ┌──────────┐     ┌──────────────┐
    │  ≥ 50    │     │   < 50       │
    └────┬─────┘     └──────┬───────┘
         │                  │
         │           ┌──────┴──────┐
         │           │ retry with  │
         │           │ corrected   │
         │           │ prompts     │
         │           └─────────────┘
         │
         ▼
    ┌──────────┐
    │ CONTINUE │
    └──────────┘
```

**Other safeguards:**
- Per-step timeout (20s/45s/90s depending on depth — basic/medium/deep)
- Rate limit retry: exponential backoff (up to 5 attempts), 60s circuit breaker
- All errors recorded to `feedback-memory.json` for adaptive prompt improvement

**SSE Streaming:**
Each step emits: `stage`, `progress`, `sources`, `graph`, and finally `complete` events.

---

### 4.4 Normalizer (`lib/normalizer/normalizeResearch.ts`) — 509 lines

Converts raw agent output (`RawResearchData`) to canonical `ResearchOutput`.

**Input:** `RawResearchData` — fields like `reportResult`, `debateResult`, `researchResult`, `factCheckResult`, `contradictionResult`, `confidenceScore`, `executionTime`, `graphData`, `trustScore`, `sourceReliability`, etc.

**Normalizer Data Flow:**

```
                RawResearchData (from pipeline state)
                          │
      ┌───────────────────┼───────────────────────┐
      ▼                   ▼                       ▼
┌────────────┐    ┌──────────────┐    ┌──────────────────┐
│ reportResult│   │ debateResult │    │ researchResult   │
│ (undefined  │   │ (for/against)│    │ .webResults      │
│  = empty)   │   │              │    │                  │
└──────┬──────┘   └──────┬───────┘    └────────┬─────────┘
       │                 │                     │
       ▼                 ▼                     ▼
┌─────────────────────────────────────────────────────┐
│              Normalization Functions                 │
│                                                      │
│  normalizeReport() ──► 3 fallback paths:            │
│    1. Zod validate existing report                   │
│    2. Explicit field mapping (title→title, etc.)     │
│    3. Markdown fallback parsing                       │
│                                                      │
│  normalizeDebate() ──► for/against → pro/con         │
│    - Extracts judge verdict, reasoning, score        │
│    - Falls back to neutral if missing                │
│                                                      │
│  normalizeSources() ──► webResults → Source[]        │
│    - Maps url, title, snippet, credibility           │
│                                                      │
│  normalizeGraphData() ──► validates nodes/edges      │
│                                                      │
│  deriveConfidenceScore() ──► weighted calc:          │
│    trustScore × 0.4 + reliability × 0.3 + ...       │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  Zod Validation │
              │  (ResearchOutput│
              │   Schema)       │
              └────────┬────────┘
                       │
              ┌────────┴────────┐
              ▼                 ▼
        ┌──────────┐     ┌──────────────┐
        │  VALID   │     │  INVALID     │
        │ return   │     │ auto-correct │
        │ as-is    │     │ + warn       │
        └────┬─────┘     └──────┬───────┘
             │                  │
             └────────┬─────────┘
                      ▼
             ┌─────────────────┐
             │  ResearchOutput │
             │  (canonical)    │
             │  → MongoDB      │
             │  → Cache        │
             │  → Frontend SSE │
             └─────────────────┘
```

**Processing Functions:**
- `normalizeReport()` — Extracts from `reportResult` with 3 fallback paths (Zod validation → explicit field mapping → markdown parsing)
- `normalizeDebate()` — Maps for/against → pro/con, extract judge data
- `normalizeDissertation()`, `normalizeSynopsis()`, `normalizeProgressReports()` — Passthrough with safety checks
- `normalizeSources()` — Extracts from `researchResult.webResults`
- `normalizeGraphData()` — Validates nodes/edges structure
- `deriveConfidenceScore()` — Weighted calculation from multiple factors

**Output:** Canonical `ResearchOutput` validated through Zod schema.

**Important:**
- Expects `reportResult`, `debateResult`, `researchResult` fields (raw agent format)
- Does NOT handle pre-normalized data with `report`, `debate`, `sources` fields
- This is why the cache-hit path was broken (see cache fix below)

---

### 4.5 Plugins (`lib/plugins/`)

| Plugin | File | Purpose | Scoring |
|--------|------|---------|---------|
| Validator | `validator.ts` | Structural integrity | Pass/fail on sections, headings, content |
| Plagiarism | `plagiarism.ts` | Originality check | 0–100 (Jaccard word overlap) |
| Rewrite | `rewrite.ts` | Clean `[object Object]`, nulls, dupes | N/A (mutates output) |
| Trust Score | `trust-score.ts` | 4-factor credibility | 0–100 weighted score |
| Formatter | `formatter.ts` | Deep sanitization + defaults | N/A (mutates output) |

**Trust Score Computation Diagram:**

```
                           TRUST SCORE
                        ┌──────────────┐
                        │  0 - 100     │
                        └──────┬───────┘
                               │
         ┌─────────────────────┼─────────────────────┐
         │                     │                     │
         ▼                     ▼                     ▼
┌─────────────────┐   ┌─────────────────┐   ┌──────────────────────┐
│  Source Count   │   │Source Reliability│   │    Consistency      │
│    × 0.30       │   │    × 0.40        │   │     × 0.20          │
├─────────────────┤   ├─────────────────┤   ├──────────────────────┤
│ 0 sources  = 0  │   │ .edu / .gov =90 │   │ contradictions = 0  │
│ 5 sources  = 50 │   │ .arxiv/nature=85│   │ contradictions = 1  │
│ 10+ sources=100 │   │ general    =50  │   │ → score = 90         │
└─────────────────┘   └─────────────────┘   │ contradictions = 5  │
                                            │ → score = 50         │
              ┌─────────────────────┐        └──────────────────────┘
              │  Citation Coverage  │
              │    × 0.10           │
              ├─────────────────────┤
              │ % of sections with  │
              │ [n] or (Author y)   │
              └─────────────────────┘


RELIABILITY LEVELS:
   ≥ 75  →  HIGH   (green badge)
   ≥ 50  →  MEDIUM (yellow badge)
   < 50  →  LOW    (red badge)
```

---

### 4.6 Generators (`lib/generator/`)

| Generator | Output Structure | Sections |
|-----------|-----------------|----------|
| `dissertation.ts` | title, chapters[{number, title, content}], references[], totalChapters, wordCount | 6+ chapters |
| `synopsis.ts` | title, introduction, objectives[], methodology, chapterPlan[], expectedOutcomes[], references[] | 6 sections |
| `progress.ts` | reports[{reportNumber, title, period, status, sections[], completedTasks[], pendingTasks[], overallProgress}], totalProgress, currentPhase, estimatedCompletion | 4 phases |

All use `ChatMistralAI` with JSON parsing and Zod validation.

---

### 4.7 ML Module (`lib/ml/`)

| File | Function | Purpose |
|------|----------|---------|
| `analyzer.ts` | `analyzeDataset()` | Column type detection, numeric stats, categorical stats, missing values |
| `model-suggester.ts` | `suggestModels()` | Problem type detection (binary/multi-class/regression/clustering) + model recommendations with pros/cons |
| `code-generator.ts` | `generateMLCode()` | Complete Python/sklearn script with preprocessing, training, evaluation, visualization |

**Model Recommendations:**
- Classification: Logistic Regression, Random Forest, Gradient Boosting, SVM, Naive Bayes
- Regression: Linear Regression, Random Forest Regressor, Gradient Boosting Regressor, Ridge/Lasso
- Clustering: K-Means, DBSCAN, Hierarchical Clustering

**Code Generation (696 lines):** Generates full Python scripts with:
- Imports (model-specific)
- Data loading (pandas `read_csv`)
- Preprocessing (median/mode imputation, label encoding, StandardScaler)
- 80/20 train-test split (stratified for classification)
- Model-specific training code
- Evaluation (accuracy, classification report, confusion matrix, AUC-ROC / MSE, MAE, RMSE, R² / silhouette score)
- Visualization (confusion matrix heatmap, residual plots, PCA cluster viz)
- Prediction function + requirements.txt

---

### 4.8 Insights Module (`lib/insights/`)

| File | Function | Stage |
|------|----------|-------|
| `engine.ts` | `processInsights()` | Orchestrates full pipeline (10% → 100%) |
| `parser.ts` | `parseCSVText()`, `analyzeCSVData()` | CSV parsing + column analysis |
| `ai.ts` | `generateAIInsights()` | Rule-based insight generation |
| `charts.ts` | `generateCharts()` | Histogram, bar, scatter configs |
| `correlations.ts` | `computeCorrelations()` | Pairwise Pearson correlations |
| `patterns.ts` | `detectPatterns()` | Missing values, outliers, low variance, high cardinality |

---

### 4.9 RAG System (`lib/rag/`)

| File | Component | Description |
|------|-----------|-------------|
| `embeddings.ts` | MistralAIEmbeddings | Chunking (1000-char sliding window, 200 overlap), cosine similarity, vector store creation |
| `retriever.ts` | SimpleRetriever | Single-pass vector retrieval |
| `retriever.ts` | MultiHopRetriever | 2-5 hop retrieval with decaying scores |
| `index.ts` | RagContextManager | Singleton: `initializeWithSources()`, `retrieveContext()`, `enhanceResearch()` |

**RAG Retrieval Flow:**

```
                    ┌─────────────────────┐
                    │  Research Query      │
                    │  "effects of X on Y" │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   RagContextManager  │
                    │   .enhanceResearch() │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
     ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
     │ Chunk Text   │  │ Generate     │  │ MultiHop     │
     │ sliding win. │  │ Embeddings   │  │ Retrieval    │
     │ 1000c/200o   │  │ (MistralAI)  │  │ (2-5 hops)   │
     └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
            │                 │                  │
            └────────┬────────┘──────────────────┘
                     │
                     ▼
            ┌─────────────────┐
            │  Vector Store   │
            │  (in-memory)    │
            │  chunks + embs  │
            └────────┬────────┘
                     │
                     ▼
            ┌─────────────────┐
            │ Cosine Similarity│
            │ Search (top K)  │
            └────────┬────────┘
                     │
                     ▼
            ┌─────────────────┐
            │  RAG Context    │
            │  (enriched      │
            │   query + docs) │
            └─────────────────┘
```

**Retrieval Strategies:**
- **SimpleRetriever:** Single cosine similarity pass, returns top-K chunks
- **MultiHopRetriever:** Uses previous hop's embedding to refine next query (2-5 hops), applies decaying relevance scores per hop

---

### 4.10 Database Layer (`lib/db/mongodb.ts`) — 1059 lines

**Collections:**

| Collection | Key Operations | Indexes |
|------------|---------------|---------|
| `users` | createUser, findUserByEmail, verifyUserEmail, toggleFollow | email, resetToken |
| `research_results` | saveResearchResult, getResearchResult, getRecentResearch, togglePublishResearch | userId+createdAt, query+depth |
| `cached_research` | saveCachedResearch, getCachedResearch | query+depth (TTL 7 days) |
| `saved_queries` | saveQuery, getSavedQueries | userId+createdAt |
| `ml_analyses` | saveMLAnalysis, getUserMLAnalyses, getMLAnalysis, deleteMLAnalysis | userId+createdAt |
| `posts` | createPost, getPosts, getPost, deletePost | userId+createdAt |
| `comments` | addComment, getComments, deleteComment | postId+createdAt |
| `insights_analyses` | saveInsightsAnalysis, getUserInsightsAnalyses | userId+createdAt |

**Entity Relationship Diagram:**

```
  ┌──────────────────┐       ┌──────────────────────┐
  │      users       │       │  research_results     │
  ├──────────────────┤       ├──────────────────────┤
  │ _id             │──┐    │ _id                   │
  │ email           │  │    │ userId ───────────────┘
  │ name            │  │    │ query / depth
  │ password        │  │    │ report (object)
  │ emailVerified   │  │    │ debate (object)
  │ otp / otpExpiry │  │    │ sources (array)
  │ resetToken      │  │    │ trustScore
  │ image           │  │    │ confidenceScore
  │ followers[]     │  │    │ executionTime
  │ following[]     │  │    │ graphData
  │ bio             │  │    │ published
  │ createdAt       │  │    │ createdAt
  └─────────────────┘  │    └──────────────────────┘
                        │
  ┌──────────────────┐  │    ┌──────────────────────┐
  │  saved_queries   │  │    │   cached_research     │
  ├──────────────────┤  │    ├──────────────────────┤
  │ _id             │  │    │ _id                   │
  │ userId ─────────┘  │    │ query + depth (unique)│
  │ query / title      │    │ result (object)       │
  │ preview            │    │ createdAt (TTL 7d)    │
  │ confidenceScore    │    │ updatedAt             │
  │ createdAt          │    └──────────────────────┘
  └──────────────────┘
  ┌──────────────────┐       ┌──────────────────────┐
  │      posts       │       │      comments         │
  ├──────────────────┤       ├──────────────────────┤
  │ _id             │──┐    │ _id                   │
  │ userId ─────────┼─┼─── │ userId ───────────────│
  │ title           │ │    │ postId ────────────────┘
  │ content         │ │    │ content
  │ researchId      │ │    │ createdAt
  │ image           │ │    └──────────────────────┘
  │ likes[]         │ │
  │ reposts[]       │ │    ┌──────────────────────┐
  │ createdAt       │ │    │    ml_analyses        │
  └─────────────────┘ │    ├──────────────────────┤
                      │    │ _id                  │
  ┌──────────────────┐ │    │ userId ─────────────┘
  │ insights_analyses│ │    │ fileName / modelType
  ├──────────────────┤ │    │ problemType
  │ _id             │ │    │ generatedCode
  │ userId ─────────┘ │    │ metrics
  │ fileName          │    │ createdAt
  │ rowCount          │    └──────────────────────┘
  │ columns (array)   │
  │ aiInsights (arr)  │    LEGEND:
  │ charts (array)    │      ────  foreign key
  │ createdAt         │      [ ]   array field
  └──────────────────┘
```

**Connection:** Singleton pattern with connection pooling (max 10, 30s timeout, 45s socket).

---

### 4.11 Stores (`lib/stores/insightsStore.ts`) — 260 lines

Zustand store with localStorage persistence (`insights-store` key).

**State:** csvData, parsedData, mlResults, problemAnalysis, generatedCode, aiInsights[], charts[], correlations[], dataSummary, history[], loading, error, activeTab

**Only persisted:** `history` and `activeTab` (to avoid storing large CSV data).

---

## 5. SSE Streaming Architecture

```
POST /api/research/stream
  │
  ├── (cache hit) ──→ return cached resultData directly
  │                    (no LLM calls, no normalization)
  │
  └── (pipeline) ──→ runResearchFlow(query, depth, onProgress)
                       │
                       ├── planner.ts        → stage/progress events
                       ├── researcher.ts     → sources event
                       ├── factChecker.ts    → progress event
                       ├── contradiction.ts  → progress event
                       ├── reflection.ts     → progress event
                       ├── synthesis.ts      → progress event
                       ├── report.ts         → progress event
                       ├── extras            → progress event
                       ├── validator plugin  → graph event
                       ├── plagiarism plugin → graph event
                       ├── rewrite plugin    → graph event
                       ├── trust-score plugin→ graph event
                       └── formatter plugin  → graph event
                       │
                       └── normalizeResearch() → canonical output
                       └── save to MongoDB
                       └── save to cache
                       └── complete event (ResearchOutput JSON)
```

**SSE Event Lifecycle:**

```
TIME  SERVER                              CLIENT
 │    │                                    │
 │    POST /api/research/stream            │
 │    ◄─────────────────────────────────── │
 │    │                                    │
 │    data: {"type":"stage",               │
 │     "data":{"status":"planning",...}}   │ SSRReader parses line
 │    ───────────────────────────────────► │ → useDashboardState
 │    │                                    │   → sets currentStatus="planning"
 │    data: {"type":"progress",            │   → sets progress=5
 │     "data":{"progress":5,...}}          │
 │    ───────────────────────────────────► │ → updates progress bar
 │    │                                    │
 │    data: {"type":"sources",             │
 │     "data":{"count":20,...}}            │
 │    ───────────────────────────────────► │ → updates sources count
 │    │                                    │
 │    data: {"type":"graph",               │
 │     "data":{"nodes":[...],...}}         │
 │    ───────────────────────────────────► │ → React Flow re-render
 │    │                                    │
 │    [repeat for each pipeline step]      │
 │    │                                    │
 │    data: {"type":"complete",            │
 │     "data":{"report":{...},             │
 │              "debate":{...},            │
 │              "sources":[...]}}          │
 │    ───────────────────────────────────► │ → final state update
 │    │                                    │ → renders all tabs
 │    [stream closes]                      │
 │    ───────────────────────────────────► │ → SSE connection ends
 ▼    ▼                                    ▼
```

**Client-Side Parsing:**
```
useResearch.ts → SSRReader class
  → manual line-based ReadableStream<Uint8Array> parsing
  → buffers until newline, JSON.parse each line
  → dispatches to event handlers: stage / progress / sources / graph / complete
  → updates React state through useDashboardState
```

---

## 6. Cache Flow

```
First Request (cache miss):
  runResearchFlow() → normalizeResearch(rawData) → resultData
    → saveCachedResearch(query, depth, resultData)
    → sendEvent(complete, resultData)

Second Request (cache hit):
  cached = getCachedResearch(query, depth)
  [isNormalized(cached)] → true (cached has report/debate/sources)
    → USE CACHED DATA DIRECTLY (NO normalizeResearch)
    → ensureShape(cached)  (safety: fill missing fields)
    → sendEvent(complete, cacheResultData)
```

**The Cache Bug (now fixed):**
Previously, `normalizeResearch(cached)` was called on cached data (which has `report`, `debate`, `sources`). But `normalizeResearch()` expects raw agent format (`reportResult`, `debateResult`, `researchResult`). Since those fields didn't exist, it returned empty defaults → broken frontend.

**Fix in `app/api/research/stream/route.ts`:**
```typescript
const reNormalized = isNormalized(cached) ? cached : normalizeResearch(cached);
```

Where `isNormalized()` checks for `report`, `debate`, `sources` and absence of `reportResult`.

---

## 7. API Route Reference

### Auth Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET/POST | `/api/auth/[...nextauth]` | NextAuth.js handler |
| POST | `/api/auth/signup` | Register user + send OTP email |
| POST | `/api/auth/verify` | Verify email with 6-digit OTP |
| POST | `/api/auth/resend-otp` | Resend verification OTP |
| POST | `/api/auth/forgot-password` | Send password reset email |
| POST | `/api/auth/reset-password` | Reset password with token |
| POST | `/api/auth/logout` | End session |

**Auth Flow Diagram:**

```
REGISTRATION                         LOGIN
───────────                          ─────
User submits credentials             User submits credentials
  │                                     │
  ▼                                     ▼
POST /api/auth/signup                POST /api/auth/[...nextauth]
  │                                     │
  ├── Check if email exists            ├── CredentialsProvider
  ├── Hash password (bcrypt)            │   → verify against DB hash
  ├── Generate 6-digit OTP             ├── GoogleProvider
  ├── Send verification email           │   → OAuth callback
  │   (Nodemailer SMTP)                │   → Link/merge accounts
  └── Return success                   └── Return JWT session
        │                                     │
        ▼                                     ▼
POST /api/auth/verify                  Dashboard (protected)
  │                                     │
  ├── Validate OTP + expiry            middleware.ts
  ├── Mark emailVerified=true           → redirect to /dashboard
  └── Return JWT token                  → or redirect to /auth/signin
        │
        ▼
   Redirect to /auth/signin


PASSWORD RESET
──────────────
User requests reset
  │
  ▼
POST /api/auth/forgot-password
  ├── Generate crypto resetToken
  ├── Save to user record (resetToken + resetExpiry)
  ├── Send password reset email
  └── Return success
        │
        ▼
POST /api/auth/reset-password
  ├── Validate token + expiry
  ├── Hash new password (bcrypt)
  ├── Clear resetToken/resetExpiry
  └── Return success
```

### Research Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/research` | Full pipeline (non-streaming response) |
| POST | `/api/research/stream` | SSE streaming + caching |
| GET | `/api/research/history` | List user's research history (optional `?id=`) |
| GET/POST | `/api/research/queries` | List/save saved queries |
| GET | `/api/research/published` | Public published research feed |
| GET | `/api/research/analytics` | User analytics (totals, trends, top queries) |
| POST | `/api/research/debate` | Run pro/con/judge debate |
| POST | `/api/research/debate/stream` | Streaming debate SSE |
| PATCH | `/api/research/[id]/publish` | Toggle publish status |

### Insights Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/insights/analyze` | Full CSV pipeline: parse → analyze → patterns → charts → ML → save |
| POST | `/api/insights/ai-generate` | AI insight generation with fallback |
| GET/DELETE | `/api/insights/history` | List/delete insight analyses |

### ML Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/ml/analyze` | Full ML pipeline: analyze → suggest models → generate code → save |
| GET/DELETE | `/api/ml/history` | List/delete ML analyses |

### Other Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/dissertation` | Generate dissertation from synthesis data |
| POST | `/api/report` | Generate styled HTML report (PDF via html2pdf.js) |
| POST | `/api/translate` | Translate text (Google/LibreTranslate) |
| POST/GET | `/api/feedback` | Record/retrieve feedback |
| POST | `/api/data-insight` | Legacy CSV insight endpoint |
| POST | `/api/research-papers` | Academic paper search |
| GET/POST | `/api/posts` | List/create community posts |
| GET/DELETE | `/api/posts/[id]` | Get/delete single post |
| GET/POST/DELETE | `/api/posts/[id]/comments` | Manage post comments |
| POST | `/api/posts/[id]/like` | Toggle like |
| POST | `/api/posts/[id]/repost` | Toggle repost |
| GET/PUT | `/api/user/profile` | Get/update user profile |
| GET | `/api/user/search` | Search users by name/email |
| POST | `/api/user/upload-image` | Upload profile image to Cloudinary |
| POST/DELETE/GET | `/api/user/[id]/follow` | Follow/unfollow/check follow |
| GET | `/api/user/[id]/followers` | Get followers list |
| GET | `/api/user/[id]/following` | Get following list |

---

## 8. Data Flow Diagrams

### 8.1 Research Pipeline

```
User Input
  │
  ├── Query: "effects of X on Y"
  └── Depth: basic | medium | deep
       │
       ▼
POST /api/research/stream ──→ Check Cache ──→ (hit) ──→ Return Cached Result
       │                           │
       │                      (miss)
       │                           │
       ▼                           ▼
  runResearchFlow(query, depth, onProgress)
       │
       ├── [planning]     → planner.ts           → 3/5/8 sub-questions
       ├── [researching]  → researcher.ts        → web results + RAG
       ├── [fact_check]   → factChecker.ts       → validated claims
       ├── [contradiction]→ contradiction.ts     → conflict detection
       ├── [reflection]   → reflection.ts        → quality scores
       ├── [synthesis]    → synthesis.ts         → structured output
       ├── [report]       → report.ts            → final report
       ├── [extras]       → generators           → dissertation/synopsis/progress
       ├── [validation]   → validator plugin     → structural check
       ├── [plagiarism]   → plagiarism plugin    → similarity score
       ├── [rewrite]      → rewrite plugin       → clean output
       ├── [trust_score]  → trust-score plugin   → 4-factor credibility
       └── [formatting]   → formatter plugin     → final sanitization
            │
            ▼
     normalizeResearch(rawData)
            │
            ▼
     canonical ResearchOutput
            │
            ├── saveResearchResult() → MongoDB
            ├── saveCachedResearch() → Cache
            └── SSE complete event → Frontend
```

### 8.2 Insights Pipeline

```
CSV File Upload
  │
  ▼
POST /api/insights/analyze
  │
  ├── [10%]  parseCSVText()         → CSVData
  ├── [30%]  analyzeDataset()       → column types, stats, missing
  ├── [50%]  generateAIInsights()   → rule-based insights
  ├── [70%]  generateCharts()       → histogram, bar, scatter
  ├── [75%]  computeCorrelations()  → Pearson pairwise
  ├── [80%]  suggestModels()        → problem type + model recs
  ├── [90%]  generateMLCode()       → Python/sklearn script
  └── [100%] save to MongoDB        → insights_analyses
       │
       ▼
  return InsightsResult
```

### 8.3 Community Flow

```
User Action          API Call                  DB Operation
───────────          ────────                  ───────────
Create Post   ──→  POST /api/posts         ──→ posts.insertOne()
Like/Unlike   ──→  POST /api/posts/[id]/like ──→ posts.updateOne($pull/$addToSet likes)
Add Comment   ──→  POST /api/posts/[id]/comments ──→ comments.insertOne()
Repost        ──→  POST /api/posts/[id]/repost ──→ posts.updateOne($pull/$addToSet reposts)
Follow User   ──→  POST /api/user/[id]/follow ──→ users.updateOne(followers/following)
Search Users  ──→  GET /api/user/search?username= ──→ users.find(regex)
```

---

## 9. Key Data Structures

### Canonical `ResearchOutput` (`lib/types/schema.ts`)

```typescript
interface ResearchOutput {
  report: ReportOutput;
  debate: DebateSectionOutput;
  sources: Source[];
  trustScore: number;              // 0-100
  confidenceScore: number;         // 0-100
  plagiarismScore: number;         // 0-100
  sourceReliability: number;       // 0-100
  contradictionCount: number;
  executionTime: number;           // ms
  graphData: { nodes: GraphNode[]; edges: GraphEdge[] };
  query?: string;
  depth?: string;
  dissertation?: any;
  synopsis?: any;
  progressReports?: any;
}
```

### Frontend `ResearchResult` (`lib/types/dashboard.ts`)

```typescript
interface ResearchResult {
  report: ReportData | null;
  debate: DebateData | null;
  dissertation: DissertationData | null;
  synopsis: SynopsisData | null;
  progressReports: ProgressReport | null;
  sources: SourceItem[];
  confidenceScore: number;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  graphData: { nodes: GraphNode[]; edges: GraphEdge[] };
  executionTime: number;
}
```

Note: `ReportData` does NOT include the `sections` field that `ReportOutput` has. This is a known type mismatch — the frontend type is a subset of the backend type.

### Pipeline State Machine (`lib/langgraph/flow.ts`)

```typescript
interface ResearchState {
  status: AgentStatus;              // 16 states
  progress: number;                 // 0-100
  query: string;
  depth: string;
  plannerOutput: PlannerOutput | null;
  researchResult: ResearchResult | null;
  factCheckResult: FactCheckResult | null;
  contradictionResult: ContradictionResult | null;
  reflectionResult: ReflectionResult | null;
  synthesisResult: SynthesisResult | null;
  reportResult: ReportResult | null;
  dissertationResult: Dissertation | null;
  synopsisResult: Synopsis | null;
  progressReports: ProgressReports | null;
  debateResult: DebateAnalysisResult | null;
  confidenceScore: number;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  sources: string[];
  pipelineSteps: PipelineStep[];
  validationPassed: boolean;
  correctionAttempts: number;
}
```

---

## 10. Configuration & Environment

### Required Variables

| Variable | Purpose | Required |
|----------|---------|----------|
| `MISTRAL_API_KEY` | LLM provider | Yes |
| `MONGODB_URI` | Database connection | Yes |
| `NEXTAUTH_SECRET` | JWT encryption | Yes |
| `NEXTAUTH_URL` | Auth callback URL | Yes |

### Optional Variables

| Variable | Purpose | Default |
|----------|---------|---------|
| `TAVILY_API_KEY` | Web search | Mock mode |
| `GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET` | Google OAuth | Disabled |
| `SMTP_*` (HOST/PORT/USER/PASS/FROM) | Email (OTP, password reset) | Console log |
| `LIBRE_TRANSLATE_URL/LIBRE_TRANSLATE_API_KEY` | Translation | Google Translate fallback |
| `CLOUDINARY_*` (CLOUD_NAME/API_KEY/API_SECRET) | Profile image upload | No upload |
| `TEST_MODE` | Skip API calls | `false` |
| `DISABLE_RATE_LIMIT` | Bypass rate limiting | `false` |

### Test Mode

When `TEST_MODE=true`:
- Uses `createTestModel()` returning mock data
- No LLM API calls, no web search
- Research pipeline returns meaningful mock results
- Useful for frontend development

---

## 11. Known Mismatches & Technical Debt

### Cache Normalization Mismatch (Fixed)
**`app/api/research/stream/route.ts`** — Cache stored normalized `ResearchOutput` data but cache-hit path called `normalizeResearch()` which expects raw agent format. **Fix:** `isNormalized()` guard + passthrough.

### `ReportOutput` vs `ReportData` Type Mismatch
- `ReportOutput` (backend) has `sections: { heading: string; content: string }[]`
- `ReportData` (frontend) does NOT have `sections`
- Structural typing allows extra fields, so no compile error, but the types don't accurately reflect runtime shapes.

### Dead `toResearchResult()` Function
- Defined in `lib/types/dashboard.ts`, imported but never used in `useDashboardState.ts`
- Three separate manual mapping paths exist (SSE handler, history canonical, history legacy)

### Rate Limiting
- Mistral AI rate limits cause 429 errors during parallel LLM calls
- Mitigated by: exponential backoff retry (5 attempts), circuit breaker (60s), and cache (skips pipeline entirely)
