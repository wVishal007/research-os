# ResearchOS Data Flow Map

## Overview

This document maps the data flow from user input through the backend pipeline to the frontend dashboard.

---

## 1. Input Flow

```
User Query → Frontend → API Endpoint
```

| Step | Component | Data |
|------|-----------|------|
| 1 | User types query | `{ topic: string, debateMode: boolean }` |
| 2 | `page.tsx` calls | `startResearch(topic, debateMode)` |
| 3 | `useDashboardState.ts` | POST to `/api/research/stream` |

---

## 2. Backend Pipeline (`lib/langgraph/flow.ts`)

### Pipeline Stages

```
User Input
    ↓
[planner] → Creates research plan
    ↓
[researcher] → Fetches sources from web
    ↓
[fact-checker] → Verifies claims
    ↓
[contradiction] → Finds counter-arguments
    ↓
[reflection] → Evaluates quality
    ↓
[synthesis] → Combines all findings
    ↓
[report] → Generates main report
    ↓
[validator] → Validates structure
    ↓
[plagiarism] → Checks originality
    ↓
[rewrite] → Refines content
    ↓
[trust-score] → Calculates credibility
    ↓
[output-formatter] → Final formatting
    ↓
[debate] → (if debateMode) Generates arguments
    ↓
Output
```

### `runResearchFlow` Return Format

```typescript
interface ResearchFlowResult {
  success: boolean;
  state: {
    plannerOutput: PlannerOutput;
    researchResult: ResearchResult;
    factCheckResult: FactCheckResult;
    contradictionResult: ContradictionResult;
    reflectionResult: ReflectionResult;
    synthesisResult: SynthesisResult;
    reportResult: ReportResult;
    dissertationResult: DissertationResult;
    synopsisResult: SynopsisResult;
    progressReports: ProgressReport[];
    debateResult?: DebateResult;  // Only if debateMode enabled
  };
  graphData: GraphData;
  executionTime: number;
}
```

---

## 3. API Streaming (`app/api/research/stream/route.ts`)

### Server-Sent Events (SSE) Format

The API transforms pipeline output into SSE events:

| Event Type | Payload |
|------------|---------|
| `stage` | `{ stage: string, progress: number }` |
| `progress` | `{ message: string, percentage: number }` |
| `sources` | `{ sources: Source[], totalFound: number }` |
| `graph` | `{ nodes: [], links: [] }` |
| `complete` | `ResearchFlowResult` (wrapped) |
| `flow_complete` | `ResearchFlowResult` (alternative wrapper) |
| `error` | `{ message: string }` |

### Event Payload Differences

**`complete` event:**
```json
{
  "success": true,
  "state": { ... },
  "graphData": { ... },
  "executionTime": 12345
}
```

**`flow_complete` event:**
```json
{
  "data": {
    "success": true,
    "state": { ... },
    "graphData": { ... },
    "executionTime": 12345
  }
}
```

---

## 4. Frontend Parsing (`useDashboardState.ts`)

```typescript
// Handles both formats
const result = event.data?.state ? event.data : event;
```

This means frontend treats both `complete` and `flow_complete` events the same way.

---

## 5. State Management (`useDashboardState.ts`)

### State Shape

```typescript
interface DashboardState {
  query: string;
  isResearching: boolean;
  isComplete: boolean;
  currentStage: string;
  progress: number;
  result: ResearchResult | null;
  sources: Source[];
  error: string | null;
  graphData: GraphData | null;
  executionTime: number | null;
}
```

### Key Result Fields Used by Frontend

From `state`:
- `reportResult.report` - Main report content
- `reportResult.dissertation` - Long-form dissertation
- `reportResult.synopsis` - Executive summary
- `plannerOutput.plan` - Research plan
- `factCheckResult.factCheck` - Fact verification
- `contradictionResult.contradiction` - Counter-arguments
- `reflectionResult.reflection` - Quality assessment
- `synthesisResult.synthesis` - Combined findings
- `progressReports` - Stage-by-stage reports
- `debateResult` - Debate arguments (if enabled)

---

## 6. History Loading (`/api/research/history`)

### Difference from Streaming

| Aspect | Streaming | History Loading |
|--------|-----------|------------------|
| Source | Real-time pipeline | MongoDB document |
| Format | `ResearchFlowResult` | `HistoryEntry` |
| Storage | Memory during session | Persisted to DB |

### History Entry Format

```typescript
interface HistoryEntry {
  _id: ObjectId;
  query: string;
  result: ResearchFlowResult;  // Same as pipeline output
  createdAt: Date;
}
```

---

## 7. Component Data Consumption

| Component | Data Source | Fields Used |
|-----------|-------------|-------------|
| `ReportTab` | `result.state.reportResult.report` | Main content |
| `SourcesTab` | `sources` state | Source list |
| `DissertationTab` | `result.state.reportResult.dissertation` | Long content |
| `SynopsisTab` | `result.state.reportResult.synopsis` | Summary |
| `ProgressTab` | `result.state.progressReports` | Stage reports |
| `DebateMode` | `result.state.debateResult` | Arguments |
| `HistoryList` | `/api/research/history` | Query list |

---

## 8. Data Consistency Notes

1. **Pipeline Output** → Always consistent (`ResearchFlowResult` structure)
2. **SSE Events** → Mostly consistent (both `complete` and `flow_complete` handled)
3. **History Loading** → Returns MongoDB document directly (same structure)
4. **Frontend Parsing** → Uses fallback `event.data?.state || event` for flexibility

---

## 9. Troubleshooting

### If data appears missing:
1. Check `event.data?.state` vs `event.data` parsing
2. Verify `success: true` in result
3. Check `debateMode` flag for `debateResult`

### If history loading fails:
1. Verify MongoDB connection
2. Check `historyId` parameter
3. Ensure document exists in `research_history` collection

### If build errors appear:
1. Check `lib/types/dashboard.ts` exports
2. Verify all referenced types exist in pipeline output
3. Run `npm run build` to identify specific issues