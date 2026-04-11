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

### Advanced RAG Pipeline

- Text chunking + embeddings
- Store in vector store
- Retrieve top-k documents
- Multi-hop reasoning support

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

## Tech Stack

**Frontend:**

- Next.js 14+ (App Router)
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

## Getting Started

### Prerequisites

- Node.js 18+
- Mistral AI API Key ([Get one here](https://console.mistral.ai/))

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

4. Edit `.env.local` and add your Mistral API key:

```env
MISTRAL_API_KEY=your_api_key_here
```

5. Start the development server:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## Usage

1. Enter your research query in the input field
2. Select research depth (Basic, Medium, Deep)
3. Click "Start Research"
4. Watch the multi-agent system work in real-time
5. View generated reports, dissertations, and analytics

## API Reference

### POST /api/research

Run autonomous research with the multi-agent system.

**Request Body:**

```json
{
  "query": "string",
  "depth": "basic" | "medium" | "deep"
}
```

**Response:**

```json
{
  "success": true,
  "report": { ... },
  "dissertation": { ... },
  "synopsis": { ... },
  "progressReports": { ... },
  "confidenceScore": 85,
  "sources": ["..."],
  "graphData": { ... },
  "executionTime": 45000
}
```

## Project Structure

```
/app
  /api
    /research
      route.ts          # Research API endpoint
  globals.css           # Global styles
  layout.tsx            # Root layout
  page.tsx              # Main page

/components
  AgentGraph.tsx        # React Flow visualization
  AnalyticsCharts.tsx   # Recharts analytics
  /ui                   # Shadcn UI components

/lib
  /agents               # AI agents
    planner.ts
    researcher.ts
    factChecker.ts
    contradiction.ts
    reflection.ts
    synthesis.ts
    report.ts
  /generator            # Document generators
    dissertation.ts
    synopsis.ts
    progress.ts
  /langgraph
    flow.ts             # Multi-agent orchestration
  /rag                  # RAG pipeline
    embeddings.ts
    retriever.ts
  /db
    mongodb.ts          # Database connection
  utils.ts              # Utility functions
```

## Research Depth

| Level  | Time     | Agents   | Thoroughness  |
| ------ | -------- | -------- | ------------- |
| Basic  | ~1-2 min | Standard | Overview      |
| Medium | ~2-3 min | Enhanced | Comprehensive |
| Deep   | ~3-5 min | Full     | Exhaustive    |

## License

MIT License - See LICENSE file for details.

## Contributing

Contributions are welcome! Please read the contributing guidelines before submitting PRs.

---

Built with modern AI frameworks and a passion for academic research automation.
