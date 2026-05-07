# ResearchOS - Autonomous Self-Correcting AI Research System

A production-grade AI research system with **STRICT pipeline enforcement**, **auto-correction**, and **adaptive feedback memory**. Conducts comprehensive research using multi-agent architecture with real trust scoring.

![ResearchOS](https://img.shields.io/badge/ResearchOS-AI%20Powered-violet)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![React Flow](https://img.shields.io/badge/React%20Flow-Graph--Visualization-blue)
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

### Authentication (NextAuth.js)

- **Providers:** Google OAuth + Credentials (email/password)
- **OTP Verification:** Email verification on signup
- **Password Reset:** Forgot password flow
- **Session:** JWT strategy with 30-day expiry
- **Security:** bcrypt password hashing

### Translation Feature

- **LibreTranslate:** Self-hosted or public API
- **Fallback:** Google Translate (no setup needed)
- **Languages:** English, Hindi, Spanish, French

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
│   │       ├── ReportTab.tsx     # Report + Translation
│   │       ├── DissertationTab.tsx
│   │       ├── SynopsisTab.tsx
│   │       └── SourcesTab.tsx
│   ├── auth/                     # Auth pages
│   │   ├── signin/page.tsx
│   │   ├── signup/page.tsx
│   │   ├── verify/page.tsx
│   │   └── forgot-password/
│   └── api/
│       ├── auth/                 # NextAuth + custom auth
│       ├── research/             # Research pipeline
│       ├── translate/           # Translation API
│       └── ml/                   # ML analysis
│
├── lib/
│   ├── auth.ts                   # NextAuth configuration
│   ├── config.ts                 # Environment config
│   ├── db/mongodb.ts             # Database layer
│   ├── email.ts                  # Nodemailer
│   ├── websearch.ts              # Tavily search
│   ├── model.ts                  # Mistral AI
│   ├── translation/              # Translation module
│   ├── types/                    # TypeScript types
│   ├── normalizer/               # Data transformation
│   ├── langgraph/                # 13-step pipeline
│   ├── agents/                   # AI agents
│   ├── plugins/                  # Quality plugins
│   └── rag/                      # RAG embeddings
│
├── components/
│   ├── ui/                       # Shadcn UI components
│   ├── AgentGraph.tsx            # React Flow visualization
│   └── TranslationButton.tsx   # Translation UI
│
├── middleware.ts                 # Route protection
├── types/next-auth.d.ts          # Session extensions
└── report/                       # Project reports for submission
    ├── Synopsiseport.pdf/.docx   # BCA synopsis report
    ├── Project_Report.pdf/.docx  # BCA project report
    └── Figure_*.png              # Diagrams & screenshots
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/research/stream` | SSE streaming research |
| GET | `/api/research/history` | User research history |
| POST | `/api/research/queries` | Save query |
| DELETE | `/api/research/queries/[id]` | Delete query |
| POST | `/api/auth/signup` | Register user |
| POST | `/api/auth/verify` | Verify OTP |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/translate` | Translate text |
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
```

Required in `.env.local`:
```
MISTRAL_API_KEY=your_api_key
NEXTAUTH_SECRET=your_random_secret
NEXTAUTH_URL=http://localhost:3000
MONGODB_URI=mongodb://localhost:27017
```

Optional (see `.env.example` for full list):
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` - Google OAuth
- `EMAIL_*` - SMTP for OTP verification
- `TAVILY_API_KEY` - Web search
- `LIBRE_TRANSLATE_URL` - Translation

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
| Backend | Next.js Route Handlers |
| AI | Mistral AI (via LangChain) |
| Database | MongoDB |
| Auth | NextAuth.js (Google OAuth + Credentials) |
| Responsive | Mobile-first design with responsive breakpoints |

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

## Recent Updates

### Responsive Design Improvements
- Fixed hardcoded widths in SelectTrigger components for mobile compatibility
- Added responsive breakpoints (`w-full sm:w-[*px]`) to 6 components
- Improved mobile layout in dashboard and research sections

## Quick Reference

| Topic | Documentation |
|-------|---------------|
| Full architecture | [structure.md](./structure.md) |
| Auth flow | [diagrams/authentication-flow.md](./diagrams/authentication-flow.md) |
| Pipeline | [diagrams/research-pipeline.md](./diagrams/research-pipeline.md) |
| Database | [diagrams/database-schema.md](./diagrams/database-schema.md) |
| All docs | [REFERENCE.md](./REFERENCE.md) |
| BCA Reports | [report/](./report/) — Synopsis & Project Report for submission |

---

## License

MIT