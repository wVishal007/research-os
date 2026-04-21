# ResearchOS - Autonomous Self-Correcting AI Research System

A production-grade AI research system with **STRICT pipeline enforcement**, **auto-correction**, and **adaptive feedback memory**. Conducts comprehensive research using multi-agent architecture with real trust scoring.

![ResearchOS](https://img.shields.io/badge/ResearchOS-AI%20Powered-violet)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![LangGraph](https://img.shields.io/badge/LangGraph-Multi--Agent-blue)
![Mistral](https://img.shields.io/badge/Mistral%20AI-LLM-orange)

---

## Key Features

### 🧠 STRICT Pipeline Execution (NO SKIPPING)

All 13 steps execute in exact order:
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

### 📊 REAL Trust Score Engine

```
trustScore = 
  0.4 × sourceQuality +     // Avg quality of sources
  0.3 × sourceCount +        // min(sources/10, 1) × 100
  0.2 × consistencyScore + // 100 - (contradictions × 10)
  0.1 × citationCoverage   // % claims with sources
```

### 🔄 Auto-Correction System

| Condition | Action | Max Retries |
|-----------|--------|-------------|
| trustScore < 60 | Regenerate with more sources | 2 |
| plagiarismScore > 60 | Rewrite content | 2 |
| validationFailed | Regenerate output | 2 |

### 🧠 Adaptive Feedback Memory

- Records all query results to `data/feedback-memory.json`
- Provides `getImprovements()` for analytics
- Provides `getPromptsAdjustment()` for prompt tuning

---

## Architecture (NO .opencode)

All plugins are now in `lib/plugins/` - completely self-contained:

```
lib/
├── types/schema.ts    # All TypeScript interfaces
├── plugins/           # Standalone plugins
│   ├── validator.ts    # Output validation
│   ├── plagiarism.ts  # Similarity detection
│   ├── trust-score.ts  # REAL trust calculation
│   ├── formatter.ts   # JSON cleaning
│   ├── rewrite.ts     # Content rewriting
│   └── index.ts       # Exports
├── langgraph/         # Main pipeline
│   └── flow.ts       # Uses lib/plugins/
└── feedback-memory.ts # Adaptive learning
```

---

## Authentication & User Management

- **NextAuth.js** with Google OAuth
- Protected dashboard
- Per-user queries and history with scores

---

## Output Formats

- **Research Report** - Structured with sections
- **Debate Analysis** - Pro/Con with judge verdict
- **Trust Breakdown** - Score visualization
- **Sources** - Clickable URLs

---

## Visual Analytics

- Real-time agent flow graph (React Flow)
- Trust score & plagiarism score
- Source reliability charts
- Phase completion tracking

---

## Tech Stack

### Frontend
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS, Shadcn UI
- Framer Motion animations
- React Flow graph visualization

### Backend
- Next.js Route Handlers
- LangChain + LangGraph
- Mistral AI API

### Database
- MongoDB (connection pooling)

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
```bash
cp .env.example .env.local
# Fill in your credentials:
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

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/research/stream` | SSE streaming research |
| GET | `/api/research/history` | User research history |
| POST | `/api/research/queries` | Save query |
| DELETE | `/api/research/queries/[id]` | Delete query |
| POST | `/api/dissertation` | Generate dissertation |
| POST | `/api/report` | HTML export |

---

## Response Fields

All research responses include:
```json
{
  "report": { "title", "executiveSummary", ... },
  "debate": { "pro": [], "con": [], "judge": {...} },
  "confidenceScore": 0-100,
  "trustScore": 0-100,
  "plagiarismScore": 0-100,
  "sourceReliability": 0-100,
  "contradictionCount": number,
  "sources": ["url1", "url2", ...],
  "graphData": { "nodes": [], "edges": [] },
  "executionTime": ms
}
```

---

## Project Structure

```
ros/
├── app/                    # Next.js App Router
│   ├── dashboard/          # Main dashboard
│   │   └── components/    # DebateMode, TrustBreakdown
│   └── api/               # API routes
│       └── research/       # Research endpoints
├── lib/
│   ├── langgraph/         # Core pipeline (flow.ts)
│   ├── feedback-memory.ts # Adaptive learning
│   ├── pipeline/          # Alternative pipeline
│   ├── plagiarism/       # Similarity detection
│   ├── agents/           # All AI agents
│   └── generator/       # Document generators
├── components/            # Shared UI components
├── .opencode/            # Plugin architecture
│   ├── plugins/          # Plugin implementations
│   └── core/            # Schema, event bus
└── data/                 # Runtime data (auto-created)
```

---

## Pipeline Visualization

```
User Input → [Planner] → [Researcher] → [FactChecker] → [Contradiction]
               │                                              │
               │                                              ▼
               │                                    [Reflection]
               │                                              │
               │                                              ▼
               │                                    [Synthesis] → [Report]
               │                                              │
               └─────────────────────────────▶ [Validator]
                                         │
                                         ▼
                                    [Plagiarism]
                                         │
                                         ▼
                                       [Rewrite]
                                         │
                                         ▼
                                    [Trust-Score]
                                         │
                                         ▼
                                   [OutputFormatter]
                                         │
                                         ▼
                                       [Debate] → Final Output
```

---

## License

MIT