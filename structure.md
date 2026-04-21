# ResearchOS - Project Architecture

## Overview

ResearchOS is an autonomous **self-correcting AI research system** that orchestrates multiple AI agents to conduct comprehensive research on any topic. It features:
- **STRICT pipeline enforcement** - Every step must execute, no skipping
- **Auto-correction system** - Automatic regeneration on low trust scores or high plagiarism
- **Adaptive feedback memory** - Learns from past queries to improve future outputs
- **REAL trust score calculation** - Evidence-based scoring formula

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **AI/LLM**: LangChain with Mistral AI
- **Database**: MongoDB (with connection pooling)
- **Authentication**: NextAuth.js with Google OAuth
- **UI**: Tailwind CSS, shadcn/ui, Framer Motion, React Flow

---

## Project Structure

```
ros/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page (redirects auth users)
│   ├── layout.tsx                # Root layout (SessionProvider, ThemeProvider)
│   ├── about/page.tsx            # Developer about page
│   ├── dashboard/
│   │   ├── page.tsx             # Main dashboard (Protected)
│   │   └── components/          # Dashboard components
│   │       ├── DebateMode.tsx   # Pro/Con/Judge debate UI
│   │       ├── TrustBreakdown.tsx # Trust score visualization
│   │       ├── ReasoningPanel.tsx # AI reasoning display
│   │       └── QueryInput.tsx    # Premium input component
│   ├── auth/
│   │   └── signin/page.tsx     # Sign in page
│   │
│   └── api/
│       ├── auth/[...nextauth]/   # NextAuth.js routes
│       ├── research/
│       │   ├── route.ts        # Main sync research
│       │   ├── stream/route.ts # SSE streaming
│       │   ├── debate/        # Standalone debate API
│       │   ├── history/route.ts # Research history
│       │   ├── queries/route.ts # Saved queries
│       │   └── analytics/route.ts # Analytics data
│       ├── dissertation/route.ts # Dissertation generator
│       └── report/route.ts     # HTML export
│
├── components/                   # Shared React components
│   ├── AgentGraph.tsx           # React Flow visualization
│   ├── AnalyticsCharts.tsx      # Recharts analytics
│   ├── ResearchProgress.tsx     # Real-time progress
│   ├── ProtectedRoute.tsx      # Route protection HOC
│   ├── SessionProvider.tsx      # NextAuth wrapper
│   ├── ThemeProvider.tsx        # Theme wrapper
│   ├── Toast.tsx               # Toast notifications
│   ├── DebateModeUI.tsx        # Debate mode (legacy)
│   ├── PlagiarismPanel.tsx       # Plagiarism display
│   ├── LiveExecutionPanel.tsx    # Real-time execution
│   ├── ExecutiveSummaryCard.tsx # Summary card
│   ├── SourcesList.tsx          # Sources list
│   │
│   └── ui/                     # Shadcn UI components
│       ├── button.tsx, card.tsx, input.tsx
│       ├── select.tsx, tabs.tsx, accordion.tsx
│       ├── progress.tsx, badge.tsx, dialog.tsx
│
├── lib/                         # Core library
│   ├── auth.ts                 # NextAuth configuration
│   ├── config.ts               # Environment config
│   ├── model.ts               # LLM model factory (cached)
│   ├── utils.ts, utils-report.ts # Utilities
│   ├── toast.tsx              # Toast helper
│   ├── websearch.ts           # Web search utilities
│   ├── feedback-memory.ts      # Adaptive feedback system
│   │
│   ├── agents/               # AI Agent implementations
│   │   ├── planner.ts       # Query planning
│   │   ├── researcher.ts   # Research execution
│   │   ├── factChecker.ts  # Fact validation
│   │   ├── contradiction.ts # Contradiction detection
│   │   ├── reflection.ts # Reflection/improvement
│   │   ├── synthesis.ts   # Content synthesis
│   │   ├── report.ts     # Report generation
│   │   ├── pro-con-judge.ts # Debate mode
│   │   ├── index.ts     # Agent exports
│   │   └── debate.ts   # Debate (legacy)
│   │
│   ├── langgraph/           # Agent orchestration (MAIN - uses lib/plugins/)
│   └── flow.ts           # STRICT pipeline, all steps enforced
│   │
│   ├── plagiarism/       # Plagiarism detection utility
│   └── similarity.ts    # ML similarity for reference
│   │
│   ├── generator/           # Document generators
│   │   ├── dissertation.ts, synopsis.ts, progress.ts
│   │
│   ├── plugins/            # Plugin system
│   │   ├── manager.ts, index.ts
│   │
│   ├── db/                 # Database layer
│   │   └── mongodb.ts      # MongoDB connection
│   │
│   └── rag/                # RAG pipeline
│       ├── embeddings.ts, retriever.ts
│
├── lib/types/           # TypeScript types
│   └── schema.ts       # All interfaces (ResearchOutput, Plugin, etc.)
│
├── lib/plugins/         # STANDALONE plugins (no .opencode!)
│   ├── validator.ts    # Output validation
│   ├── plagiarism.ts   # Similarity detection
│   ├── trust-score.ts  # REAL trust scoring
│   ├── formatter.ts   # JSON cleaning
│   ├── rewrite.ts     # Content rewriting
│   └── index.ts       # Plugin exports
│
├── lib/langgraph/       # Main pipeline
│   └── flow.ts        # Uses lib/plugins/
│
├── lib/feedback-memory.ts # Adaptive learning
│
├── types/                  # TypeScript types
│   ├── next-auth.d.ts   # Session extensions
│   └── output.ts      # Output interfaces
│
├── ai/                   # AI memory/context
│   ├── memory.md, rules.md, graph.json
│   └── tasks/initial-optimization.md
│
└── data/                 # Runtime data (auto-created)
    └── feedback-memory.json # Feedback storage
```
ros/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page (redirects auth users)
│   ├── layout.tsx                # Root layout (SessionProvider, ThemeProvider)
│   ├── about/page.tsx            # Developer about page
│   ├── dashboard/page.tsx        # Protected research dashboard
│   ├── auth/
│   │   └── signin/page.tsx       # Sign in page (redirects auth users)
│   │
│   └── api/
│       ├── auth/[...nextauth]/   # NextAuth.js routes
│       │   └── route.ts          # Google OAuth handler
│       │
│       ├── research/
│       │   ├── route.ts          # Main research endpoint
│       │   ├── stream/route.ts  # Streaming SSE research
│       │   ├── history/route.ts # User research history (by userId)
│       │   ├── queries/route.ts # Save/load queries (by userId)
│       │   └── queries/[id]/     # Delete query by ID
│       │
│       ├── dissertation/route.ts # Dissertation generator
│       └── report/route.ts      # HTML export
│
├── components/                   # React components
│   ├── AgentGraph.tsx           # React Flow visualization (memoized)
│   ├── AnalyticsCharts.tsx      # Recharts analytics
│   ├── ResearchProgress.tsx      # Real-time progress tracking
│   ├── ProtectedRoute.tsx       # Route protection HOC
│   ├── SessionProvider.tsx      # NextAuth session wrapper
│   ├── ThemeProvider.tsx        # Theme context wrapper
│   ├── Toast.tsx                # Toast notifications
│   │
│   └── ui/                      # Shadcn UI components
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       ├── select.tsx
│       ├── tabs.tsx
│       ├── accordion.tsx
│       ├── progress.tsx
│       ├── badge.tsx
│       └── dialog.tsx
│
├── lib/                          # Core library
│   ├── auth.ts                  # NextAuth configuration
│   ├── config.ts                # Environment config
│   ├── model.ts                 # LLM model factory (cached)
│   ├── utils.ts                 # Utility functions
│   │
│   ├── agents/                  # AI Agent implementations
│   │   ├── planner.ts           # Query planning
│   │   ├── researcher.ts        # Research execution
│   │   ├── factChecker.ts       # Fact validation
│   │   ├── contradiction.ts     # Contradiction detection
│   │   ├── reflection.ts        # Reflection/improvement
│   │   ├── synthesis.ts         # Content synthesis
│   │   ├── report.ts            # Report generation
│   │   └── index.ts             # Agent exports
│   │
│   ├── generator/               # Document generators
│   │   ├── dissertation.ts      # Academic dissertation
│   │   ├── synopsis.ts         # Research synopsis
│   │   └── progress.ts         # Progress reports
│   │
│   ├── langgraph/               # Agent orchestration
│   │   └── flow.ts              # Sequential pipeline with SSE
│   │
│   ├── db/                      # Database layer
│   │   └── mongodb.ts           # MongoDB with connection pool
│   │
│   └── rag/                     # RAG pipeline
│       ├── embeddings.ts        # Text embeddings
│       └── retriever.ts         # Multi-hop retriever
│
├── types/                       # TypeScript types
│   └── next-auth.d.ts           # Session type extensions
│
└── public/                      # Static assets
```

---

## STRICT Pipeline Architecture (NEW)

```
┌────────────────────────────────────────────────────────────────────────────┐
│                      USER INTERFACE                                │
│              (app/dashboard/page.tsx)                          │
└─────────────────────────────────────┬──────────────────────────────┘
                                      │ POST /api/research/stream
                                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                 API ROUTE LAYER                                 │
│          (app/api/research/stream/route.ts)                  │
│                                                          │
│  1. Validate request (query, depth)                     │
│  2. Check auth → get userId                             │
│  3. Call runResearchFlow() with plugins              │
│  4. Stream progress events                         │
│  5. Save to MongoDB with scores                  │
└─────────────────────────────────────┬──────────────────────┘
                                      │ runResearchFlow(query, depth)
                                      ▼
┌─────────────────────────────────────────────────────────────────┐
│            STRICT PIPELINE (lib/langgraph/flow.ts)             │
│                                                          │
│  ALL steps MUST execute (no skipping):                    │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌───────────┐  ┌─────────┐│
│  │ Planner  │─▶│Researcher│─▶│FactChecker│─▶│Contra-  ││
│  └──────────┘  └──────────┘  └───────────┘  │diction ││
│       │                                   │        ││
│       │                                   ▼        ││
│       │                          ┌──────────────┐  ││
│       │                          │  Reflection  │  │��
│       │                          └──────┬───────┘  ││
│       │                                 │          ││
│       │                                 ▼          ││
│       │                          ┌──────────────┐  ││
│       │                          │  Synthesis  │  ││
│       │                          └──────┬───────┘  ││
│       │                                 │          ││
│       │                                 ▼          ││
│       │                          ┌──────────────┐ ││
│       │                          │    Report    │  ││
│       │                          └──────┬───────┘  ││
│       │                                 │          ││
│       │                                 ▼          ││
│       │    ┌──────────────────────────────────┐ ││
│       │    │     VALIDATOR PLUGIN (NEW)      │  ││
│       │    │  Check: topic match, JSON valid │  ││
│       │    └──────────────┬───────────────┘  ││
│       │                   │                  ││
│       │    ┌──────────────▼───────────────┐  ││
│       │    │  PLAGIARISM PLUGIN (NEW)     │  ││
│       │    │  Calculate plagiarismScore   │  ││
│       │    └──────────────┬───────────────┘  ││
│       │                   │                  ││
│       │    ┌──────────────▼───────────────┐  ││
│       │    │   REWRITE PLUGIN (NEW)      │  ││
│       │    │  Improve if plagiarism>60 │  ││
│       │    └──────────────┬───────────────┘  ││
│       │                   │                  ││
│       │    ┌──────────────▼───────────────┐  ││
│       │    │ TRUST-SCORE PLUGIN (NEW)   │  ││
│       │    │ 0.4*sourceQuality        │  ││
│       │    │ 0.3*sourceCount           │  ││
│       │    │ 0.2*consistency           │  ││
│       │    │ 0.1*citations            │  ││
│       │    └──────────────┬───────────────┘  ││
│       │                   │                  ││
│       │    ┌──────────────▼───────────────┐  ││
│       │    │ OUTPUT FORMATTER (NEW)      │  ││
│       │    │  Ensure valid JSON         │  ││
│       │    │  Remove [object Object]    │  ││
│       │    └──────────────┬───────────────┘  ││
│       │                   │                  ││
│       └───────────────────▶│                 ││
│                            ▼                  ││
│                    ┌──────────────┐          ││
│                    │   Debate    │          ││
│                    └─────────────┘          ││
└──────────────────────────────────────────────────────────────┘
                                      │
                    │ Auto-correction (max 2 retries)
                    ▼
┌─────────────────────────────────────────────────────────────────┐
│          ADAPTIVE FEEDBACK MEMORY (lib/feedback-memory.ts)       │
│                                                             │
│  Records: query, scores, failures, corrections              │
│  Stored in: data/feedback-memory.json                       │
│  Used for: getImprovements(), getPromptsAdjustment()        │
└─────────────────────────────────────────────────────────────┘
```

---

## Trust Score Calculation (REAL)

```
trustScore = 
  0.4 × sourceQuality +      // Avg quality of sources (0-100)
  0.3 × sourceCount +       // min(sources/10, 1) × 100
  0.2 × consistencyScore + // 100 - (contradictions × 10)
  0.1 × citationCoverage  // % claims with sources

Also computed:
- sourceReliability (%)
- plagiarismScore (0-100)
- contradictionCount
```

---

## Auto-Correction Rules

| Condition | Action | Max Retries |
|-----------|--------|-------------|
| `trustScore < 60` | Regenerate synthesis | 2 |
| `plagiarismScore > 60` | Rewrite content | 2 |
| `validationFailed` | Regenerate output | 2 |

---

## Authentication Flow

```
┌─────────┐     /      ┌─────────┐   /auth/signin   ┌─────────┐
│ Landing │ ──▶ │ ──▶  │ Sign In │ ──────────────▶  │Dashboard│
│  Page   │     │      │   Page  │                  │  (auth) │
└─────────┘     │      └─────────┘                  └─────────┘
      │         │           │                            │
      │         │           │ Google OAuth              │
      │         │           ▼                            │
      │         │      ┌──────────┐                       │
      │         │      │ NextAuth │                       │
      │         │      │ Session  │                       │
      │         │      └──────────┘                       │
      │         │           │                            │
      │    session?         │ callback                    │
      │    redirect         │                            │
      │         │           ▼                            │
      │         └───────▶ /dashboard                     │
```

---

## Pipeline Steps (DETAILED)

| Step | Component | Function | Auto-Correct |
|------|----------|----------|-------------|
| 1 | **Planner** | Extract query intent, sub-questions | - |
| 2 | **Researcher** | Gather from 5+ credible sources | - |
| 3 | **FactChecker** | Validate claims | - |
| 4 | **Contradiction** | Detect conflicts | - |
| 5 | **Reflection** | Improve if reliability < 80 | - |
| 6 | **Synthesis** | Combine all findings | - |
| 7 | **Report** | Generate final report | - |
| 8 | **Validator** | Check topic match, JSON | Regenerate |
| 9 | **Plagiarism** | Calculate similarity | - |
| 10 | **Rewrite** | Improve if score > 60 | - |
| 11 | **Trust-Score** | REAL scoring formula | Regenerate |
| 12 | **OutputFormatter** | Clean JSON output | - |
| 13 | **Debate** | Pro/Con/Judge analysis | - |

---

## API Endpoints

### POST /api/research/stream
Main research endpoint with SSE streaming.

**Request:**
```json
{
  "query": "Impact of AI on healthcare",
  "depth": "medium",
  "useCache": true
}
```

**Response:** Server-Sent Events stream with events:
- `stage`: Current agent stage
- `progress`: Progress percentage
- `sources`: Source count
- `graph`: Graph data updates
- `complete`: Final result
- `error`: Error message

### GET /api/research/history
Get user's research history (requires auth)

### POST /api/research/queries
Save a query to user's collection (requires auth)

### DELETE /api/research/queries/[id]
Delete a saved query (requires auth)

### POST /api/dissertation
Generate academic dissertation from research

### POST /api/report
Generate HTML export of research results

---

## Database Schema (MongoDB)

### Collection: `research_results`
```typescript
{
  _id: ObjectId,
  userId: string,              // Added for user isolation
  id: string,
  query: string,
  depth: "basic" | "medium" | "deep",
  status: string,
  plannerOutput: { subQuestions: string[], searchTerms: string[] },
  researchResult: { findings: [...], connections, knowledgeGaps, overallSummary },
  factCheckResult: { validatedClaims: [...], overallReliability, verificationNotes },
  contradictionResult: { contradictions: [...], overallConsistency },
  synthesisResult: { title, executiveSummary, keyInsights, sections, ... },
  reportResult: { title, executiveSummary, introduction, keyFindings, ... },
  confidenceScore: number,
  executionTime: number,
  graphData: { nodes: [...], edges: [...] },
  createdAt: Date,
  updatedAt: Date
}
```

### Collection: `saved_queries`
```typescript
{
  _id: ObjectId,
  userId: string,              // Added for user isolation
  id: string,
  query: string,
  title: string,
  preview: string,
  confidenceScore: number,
  createdAt: Date,
  updatedAt: Date
}
```

### Collection: `cached_research`
```typescript
{
  _id: ObjectId,
  query: string,
  depth: string,
  result: { ... },
  createdAt: Date,
  updatedAt: Date
}
```

---

## Component Hierarchy

```
app/layout.tsx
├── SessionProvider (NextAuth)
├── ThemeProvider (next-themes)
└── app/page.tsx (or /dashboard)
    ├── Header
    │   ├── Logo + Branding
    │   ├── Theme Toggle
    │   ├── Test Mode Toggle (optional)
    │   └── User Menu (Sign In/Out, Avatar)
    │
    └── Main Content
        ├── Research Query Card
        │   ├── Input (query)
        │   ├── Select (depth: basic/medium/deep)
        │   └── Button (Start Research)
        │
        ├── Research Progress Card (SSE)
        │   ├── Progress Bar
        │   ├── Status Steps
        │   └── Live Graph Update
        │
        ├── Error Card (if error)
        │
        ├── Saved Queries Card
        │   └── List (filtered by userId)
        │
        └── Results Panel (when complete)
            ├── Stats Cards (Confidence, Sources, Time)
            ├── Agent Flow Visualization
            ├── Analytics Dashboard
            └── Tabs
                ├── Report Tab
                ├── Dissertation Tab
                ├── Synopsis Tab
                └── Progress Tab
```

---

## Optimizations

1. **LLM Model Caching** (`lib/model.ts`)
   - Models cached in Map by key `model-temperature`
   - Avoids recreating ChatMistralAI instances

2. **MongoDB Connection Pool** (`lib/db/mongodb.ts`)
   - `maxPoolSize: 10`
   - `minPoolSize: 2`
   - `socketTimeoutMS: 45000`
   - `serverSelectionTimeoutMS: 5000`

3. **Component Memoization** (`components/AgentGraph.tsx`)
   - Wrapped with `memo()` to prevent re-renders

4. **Research Caching** (`app/api/research/stream/route.ts`)
   - Caches results by query+depth
   - Returns cached results without re-running agents

---

## Configuration

Environment variables (`.env.local`):
```env
# Mistral AI (required)
MISTRAL_API_KEY=your_mistral_api_key

# Google OAuth (required for auth)
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# NextAuth (required)
NEXTAUTH_SECRET=your_random_secret
NEXTAUTH_URL=http://localhost:3000

# MongoDB (optional)
MONGODB_URI=mongodb://localhost:27017

# Optional
OPENAI_API_KEY=your_openai_api_key
TEST_MODE=false
```

---

## Key Dependencies

- `@langchain/mistralai` - Mistral AI LLM
- `@langchain/core` - LangChain core
- `next-auth` - Authentication
- `mongodb` - MongoDB driver
- `framer-motion` - Animations
- `lucide-react` - Icons
- `shadcn/ui` - UI components
- `reactflow` - Graph visualization
- `recharts` - Charts

---

## Extension Points

1. **Add new agents**: Create in `lib/agents/` and add to `flow.ts`
2. **RAG enhancement**: Use `lib/rag/embeddings.ts` and `lib/rag/retriever.ts`
3. **New generators**: Add to `lib/generator/`
4. **Database alternatives**: Replace `lib/db/mongodb.ts`
5. **UI components**: Add to `components/ui/` following shadcn patterns
6. **OAuth providers**: Add to `lib/auth.ts` (GitHub, email, etc.)