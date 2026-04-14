# ResearchOS - Autonomous AI Research & Dissertation Generator

A premium full-stack AI system that performs deep autonomous research using multi-agent architecture, validates and refines information, and generates structured reports with citations.

![ResearchOS](https://img.shields.io/badge/ResearchOS-AI%20Powered-violet)
![Next.js](https://img.shields.io/badge/Next.js-14-black)
![LangGraph](https://img.shields.io/badge/LangGraph-Multi--Agent-blue)
![Mistral](https://img.shields.io/badge/Mistral%20AI-LLM-orange)

## Features

### Multi-Agent AI System

- **Planner Agent**: Breaks query into structured sub-questions
- **Research Agent**: Multi-hop retrieval using RAG
- **Fact-Check Agent**: Validates claims using sources
- **Contradiction Agent**: Detects conflicting information
- **Reflection Agent**: Improves weak/incomplete responses
- **Synthesis Agent**: Combines all results
- **Report Agent**: Generates structured output

### Authentication & User Management

- **NextAuth.js** with Google OAuth
- Protected dashboard route
- Per-user saved queries and history
- Secure session management
- Theme toggle (light/dark)

### Output Formats

- Structured Research Report
- Academic Dissertation (6 chapters)
- Research Synopsis
- Progress Reports (4 phases)

### Visual Analytics

- Real-time agent flow graph (React Flow)
- Confidence score charts
- Source distribution pie charts
- Phase completion tracking

### Web Search Integration

- Live web search using Tavily API
- Current information fetched during research
- Sources automatically included in reports
- Fallback to mock results in test mode

### User Analytics Dashboard

- Total research count
- Average confidence scores
- Average execution time
- Depth distribution (Basic/Medium/Deep)
- Activity by month (last 12 months)
- Recent research list

## Tech Stack

**Frontend:**

- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- Shadcn UI
- Framer Motion
- React Flow
- Recharts

**Backend:**

- Next.js Route Handlers
- LangChain
- LangGraph
- Mistral AI API

**Database:**

- MongoDB (optional)
- NextAuth.js

**Authentication:**

- NextAuth.js
- Google OAuth Provider

## Getting Started

### Prerequisites

- Node.js 18+
- Mistral AI API Key ([Get one here](https://console.mistral.ai/))
- Google OAuth Credentials (for authentication)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd ros
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env.local
```

4. Edit `.env.local` and add your credentials:

```env
# Mistral AI
MISTRAL_API_KEY=your_api_key_here

# Google OAuth (get from Google Cloud Console)
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret

# NextAuth (generate a random secret)
NEXTAUTH_SECRET=your_random_secret
NEXTAUTH_URL=http://localhost:3000

# MongoDB (optional)
MONGODB_URI=mongodb://localhost:27017

# Optional: Web Search (Tavily API)
TAVILY_API_KEY=your_tavily_api_key_here

# Optional
TEST_MODE=false
```

5. Start the development server:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
ros/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Landing page (redirects auth)
│   ├── layout.tsx                # Root layout with providers
│   ├── about/page.tsx            # Developer about page
│   ├── dashboard/page.tsx        # Protected research dashboard
│   ├── auth/
│   │   └── signin/page.tsx       # Sign in page
│   └── api/
│       ├── auth/[...nextauth]/   # NextAuth endpoints
│       ├── research/
│       │   ├── route.ts          # Research endpoint
│       │   ├── stream/route.ts  # Streaming research
│       │   ├── history/route.ts # User research history
│       │   ├── analytics/route.ts # User analytics
│       │   ├── queries/route.ts # Save/load queries
│       │   └── queries/[id]/    # Delete queries
│       ├── dissertation/route.ts
│       └── report/route.ts      # HTML export
│
├── components/                   # React components
│   ├── AgentGraph.tsx           # React Flow visualization
│   ├── AnalyticsCharts.tsx      # Recharts analytics
│   ├── ResearchProgress.tsx      # Progress tracking
│   ├── ProtectedRoute.tsx       # Auth protection
│   ├── SessionProvider.tsx      # NextAuth wrapper
│   ├── ThemeProvider.tsx        # Theme wrapper
│   ├── Toast.tsx                # Toast notifications
│   └── ui/                      # Shadcn UI components
│
├── lib/                          # Core library
│   ├── auth.ts                  # NextAuth configuration
│   ├── config.ts                # Configuration
│   ├── model.ts                 # LLM model factory (cached)
│   ├── utils.ts                 # Utility functions
│   ├── websearch.ts             # Tavily web search
│   │
│   ├── agents/                  # AI Agents
│   │   ├── planner.ts
│   │   ├── researcher.ts
│   │   ├── factChecker.ts
│   │   ├── contradiction.ts
│   │   ├── reflection.ts
│   │   ├── synthesis.ts
│   │   └── report.ts
│   │
│   ├── generator/               # Content generators
│   │   ├── dissertation.ts
│   │   ├── synopsis.ts
│   │   └── progress.ts
│   │
│   ├── langgraph/               # Agent orchestration
│   │   └── flow.ts              # Sequential pipeline
│   │
│   ├── db/                      # Database
│   │   └── mongodb.ts           # MongoDB with connection pool
│   │
│   └── rag/                     # RAG pipeline
│       ├── embeddings.ts
│       └── retriever.ts
│
└── types/                       # TypeScript types
    └── next-auth.d.ts
```

## Usage

### Authentication Flow

1. Visit the landing page `/`
2. Click "Sign In" to authenticate with Google
3. Redirected to `/dashboard` after sign in
4. Access saved queries and research history

### Research Flow

1. Enter your research query in the input field
2. Select research depth (Basic, Medium, Deep)
3. Click "Start Research"
4. Watch the multi-agent system work in real-time
5. View generated reports, dissertations, and analytics

## Optimizations

- **LLM Model Caching**: Models are cached to avoid recreation
- **Connection Pooling**: MongoDB uses connection pooling (maxPoolSize: 10)
- **Component Memoization**: AgentGraph wrapped with `memo()`
- **Node Status Caching**: Tracks node statuses across flows

## API Reference

### POST /api/research/stream

Run autonomous research with streaming updates.

**Request:**

```json
{
  "query": "Impact of AI on healthcare",
  "depth": "basic" | "medium" | "deep",
  "useCache": true
}
```

**Response:** Server-Sent Events (SSE) stream

## Research Depth

| Level  | Time     | Iterations | Thoroughness  |
| ------ | -------- | ---------- | ------------- |
| Basic  | ~1-2 min | 1          | Overview      |
| Medium | ~2-3 min | 2          | Comprehensive |
| Deep   | ~3-5 min | 3          | Exhaustive    |

## License

MIT License - See LICENSE file for details

---

Built with modern AI frameworks and a passion for academic research automation.