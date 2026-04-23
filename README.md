# ResearchOS - Autonomous Self-Correcting AI Research System

A production-grade AI research system with **STRICT pipeline enforcement**, **auto-correction**, and **adaptive feedback memory**. Conducts comprehensive research using multi-agent architecture with real trust scoring.

![ResearchOS](https://img.shields.io/badge/ResearchOS-AI%20Powered-violet)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![LangGraph](https://img.shields.io/badge/LangGraph-Multi--Agent-blue)
![Mistral](https://img.shields.io/badge/Mistral%20AI-LLM-orange)

---

## Key Features

### Multi-Agent Pipeline (13 Steps)

All steps execute in strict order:
1. **Planner** → Extract intent, create sub-questions
2. **Researcher** → Gather from 5+ credible sources
3. **FactChecker** → Validate claims
4. **Contradiction** → Detect conflicts
5. **Reflection** → Improve weak responses
6. **Synthesis** → Combine findings
7. **Report** → Generate structured output
8. **Validator** → Verify topic match, valid JSON
9. **Plagiarism** → Calculate similarity score
10. **Rewrite** → Improve if high similarity
11. **Trust-Score** → REAL calculation (not fake)
12. **OutputFormatter** → Clean JSON output
13. **Debate** → Pro/Con/Judge analysis

### Unified Data Architecture

```
┌─────────────────┐
│   Pipeline      │ Raw state from agents
│   (flow.ts)     │
└────────┬────────┘
         │ normalizeResearch()
         ▼
┌─────────────────┐
│   Normalizer    │ Transforms to canonical format
│   (normalize)   │ Ensures consistent structure
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌───────┐  ┌──────────┐
│ MongoDB│  │ Streaming│
│ Storage│  │ (SSE)    │
└───┬───┘  └────┬─────┘
    │           │
    └─────┬─────┘
          ▼
    ┌───────────┐
    │  Frontend │
    │  (React)  │
    └───────────┘
```

### Auto-Correction System

| Condition | Action | Max Retries |
|-----------|--------|-------------|
| trustScore < 60 | Regenerate with more sources | 2 |
| plagiarismScore > 60 | Rewrite content | 2 |
| validationFailed | Regenerate output | 2 |

---

## Architecture

### Core Types (`lib/types/`)

**schema.ts** - Canonical ResearchOutput type (single source of truth):
```typescript
interface ResearchOutput {
  report: { title, executiveSummary, keyFindings, ...sections };
  debate: { pro[], con[], judge: { winner, verdict, reasoning, score, keyInsights } };
  sources: { title, url, snippet }[];
  trustScore, confidenceScore, plagiarismScore, sourceReliability;
}
```

**dashboard.ts** - Frontend ResearchResult type (UI rendering)

### Normalizer (`lib/normalizer/normalizeResearch.ts`)

Transforms raw pipeline output → canonical format:
- `reportResult` → `report`
- `debateResult.forPosition.arguments` → `debate.pro`
- `debateResult.judgeAnalysis` → `debate.judge`
- `researchResult.webResults` → `sources`
- Calculates realistic confidence score

### Database Layer (`lib/db/mongodb.ts`)

- MongoDB with connection pooling
- Stores normalized research results
- User isolation (per-user queries/history)

---

## Project Structure

```
ros/
├── app/
│   ├── dashboard/
│   │   ├── page.tsx              # Main dashboard
│   │   ├── hooks/
│   │   │   ├── useDashboardState.ts  # State management + history loading
│   │   │   ├── useStreaming.ts       # SSE streaming
│   │   │   └── useResearch.ts        # Research logic
│   │   ├── components/
│   │   │   ├── DebateMode.tsx    # Pro/Con/Judge UI
│   │   │   ├── GraphSection.tsx  # Agent flow visualization
│   │   │   ├── TrustSection.tsx  # Trust score display
│   │   │   └── ...
│   │   └── sections/             # Tab content
│   │       ├── ReportTab.tsx
│   │       ├── DissertationTab.tsx
│   │       ├── SynopsisTab.tsx
│   │       └── SourcesTab.tsx
│   └��─ api/
│       └── research/
│           ├── stream/route.ts   # SSE streaming + DB storage
│           └── history/route.ts # Load research history
│
├── lib/
│   ├── types/
│   │   ├── schema.ts        # Canonical types (ResearchOutput)
│   │   └── dashboard.ts     # Frontend types (ResearchResult)
│   │
│   ├── normalizer/
│   │   └── normalizeResearch.ts  # Data transformation
│   │
│   ├── langgraph/
│   │   └── flow.ts          # 13-step pipeline
│   │
│   ├── plugins/             # Standalone plugins
│   │   ├── validator.ts
│   │   ├── plagiarism.ts
│   │   ├── trust-score.ts
│   │   └── index.ts
│   │
│   ├── agents/             # AI agents
│   ├── generator/          # Document generators
│   └── db/
│       └── mongodb.ts      # Database layer
│
├── components/
│   ├── AgentGraph.tsx      # React Flow visualization
│   └── ui/                 # Shadcn UI components
│
└── data/
    └── feedback-memory.json
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/research/stream` | SSE streaming research |
| GET | `/api/research/history` | User research history |
| POST | `/api/research/queries` | Save query |
| DELETE | `/api/research/queries/[id]` | Delete query |
| POST | `/api/dissertation` | Generate dissertation |
| POST | `/api/report` | HTML export |

### SSE Events

- `stage`: Current agent stage
- `progress`: Progress percentage (0-100)
- `sources`: Source count
- `graph`: Graph data updates (node statuses)
- `complete` / `flow_complete`: Final result
- `error`: Error message

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
```bash
cp .env.example .env.local
# Fill in:
MISTRAL_API_KEY=your_api_key
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
MONGODB_URI=your_mongodb_uri
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Open Browser
```
http://localhost:3000
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Shadcn UI |
| Visualization | React Flow, Recharts, Framer Motion |
| Backend | Next.js Route Handlers, LangChain |
| AI | Mistral AI |
| Database | MongoDB |
| Auth | NextAuth.js (Google OAuth) |

---

## Data Flow

### Saving Research
1. Pipeline executes 13 steps
2. `normalizeResearch()` transforms raw state → canonical format
3. Stream API saves normalized data to MongoDB
4. Frontend receives via SSE and displays

### Loading History
1. `GET /api/research/history?id=xxx`
2. MongoDB returns stored normalized document
3. Frontend `useDashboardState` applies backward compatibility if needed
4. UI renders `result.report`, `result.debate`, `result.sources`

---

## License

MIT