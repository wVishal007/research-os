# ResearchOS - Project Architecture

## Overview

ResearchOS is an autonomous **self-correcting AI research system** that orchestrates multiple AI agents to conduct comprehensive research on any topic. It features:
- **STRICT 13-step pipeline enforcement** - Every step must execute, no skipping
- **Auto-correction system** - Automatic regeneration on low trust scores or high plagiarism
- **Unified data architecture** - Single source of truth with normalizer

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **AI/LLM**: LangChain with Mistral AI
- **Database**: MongoDB (with connection pooling)
- **Authentication**: NextAuth.js with Google OAuth
- **UI**: Tailwind CSS, shadcn/ui, Framer Motion, React Flow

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
│                    NORMALIZER (lib/normalizer/)                        │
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
                  └─────────────┬───────────────┘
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
│   ├── dashboard/
│   │   ├── page.tsx                  # Main dashboard (Protected)
│   │   ├── hooks/
│   │   │   ├── useDashboardState.ts   # State + history loading + backward compat
│   │   │   ├── useStreaming.ts       # SSE event handling
│   │   │   └── useResearch.ts        # Research orchestration
│   │   ├── components/
│   │   │   ├── DebateMode.tsx        # Pro/Con/Judge display
│   │   │   ├── GraphSection.tsx      # Agent flow (React Flow)
│   │   │   ├── TrustSection.tsx      # Trust score display
│   │   │   ├── StatsSection.tsx      # Confidence/sources/time
│   │   │   └── ...
│   │   └── sections/                 # Tab content
│   │       ├── ReportTab.tsx         # Report display
│   │       ├── DissertationTab.tsx   # Dissertation chapters
│   │       ├── SynopsisTab.tsx       # Research synopsis
│   │       ├── SourcesTab.tsx        # Source list
│   │       └── ProgressTab.tsx       # Progress reports
│   │
│   └── api/
│       ├── research/
│       │   ├── route.ts             # Sync research endpoint
│       │   ├── stream/route.ts       # SSE streaming + DB storage
│       │   ├── history/route.ts      # Load research history
│       │   ├── queries/route.ts      # Saved queries CRUD
│       │   └── queries/[id]/          # Delete query by ID
│       ├── dissertation/route.ts    # Dissertation generator
│       └── report/route.ts           # HTML export
│
├── lib/
│   ├── types/
│   │   ├── schema.ts                 # Canonical types (ResearchOutput)
│   │   │   └── ResearchOutput, DebateData, Source
│   │   └── dashboard.ts              # Frontend types (ResearchResult)
│   │
│   ├── normalizer/
│   │   └── normalizeResearch.ts     # Data transformation to canonical format
│   │
│   ├── langgraph/
│   │   └── flow.ts                  # 13-step pipeline orchestrator
│   │
│   ├── plugins/                      # Standalone plugins
│   │   ├── validator.ts              # Output validation
│   │   ├── plagiarism.ts             # Similarity detection
│   │   ├── trust-score.ts            # Trust calculation
│   │   ├── formatter.ts              # JSON cleaning
│   │   ├── rewrite.ts                # Content rewriting
│   │   └── index.ts                  # Plugin exports
│   │
│   ├── agents/                       # AI Agent implementations
│   │   ├── planner.ts, researcher.ts, factChecker.ts
│   │   ├── contradiction.ts, reflection.ts, synthesis.ts
│   │   ├── report.ts, pro-con-judge.ts
│   │   └── index.ts
│   │
│   ├── generator/                     # Document generators
│   │   ├── dissertation.ts, synopsis.ts, progress.ts
│   │
│   ├── db/
│   │   └── mongodb.ts                # MongoDB connection + CRUD
│   │
│   └── rag/                          # RAG pipeline
│
├── components/
│   ├── AgentGraph.tsx                # React Flow visualization
│   ├── ResearchProgress.tsx          # Progress bar + stages
│   ├── Toast.tsx                     # Toast notifications
│   └── ui/                           # Shadcn UI components
│
├── types/
│   └── next-auth.d.ts               # Session extensions
│
└── data/
    └── feedback-memory.json          # Feedback storage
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
│       │    │              TRUST-SCORE                      │         │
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
│                                                        └───────────┘  │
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

## Backend Compatibility

The normalizer in `lib/normalizer/normalizeResearch.ts` ensures:

1. **Backward Compatibility**: Handles both old (nested) and new (normalized) data formats
2. **Safe Defaults**: Missing fields get empty arrays, 0, or ""
3. **Confidence Calculation**: Realistic score based on trustScore, sourceReliability, plagiarismScore

```typescript
confidenceScore = 
  0.5 * trustScore +
  0.3 * sourceReliability +
  0.2 * (100 - plagiarismScore)
// Clamped between 0-100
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
DB_NAME=researchos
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

1. **Add new agents**: Create in `lib/agents/` and add to `lib/langgraph/flow.ts`
2. **New plugins**: Add to `lib/plugins/`
3. **New generators**: Add to `lib/generator/`
4. **UI tabs**: Add to `app/dashboard/sections/`
5. **Database alternatives**: Replace `lib/db/mongodb.ts`