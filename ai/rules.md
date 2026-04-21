# ResearchOS Coding Rules

## Project-Specific Architecture Rules

### Agent Pipeline Rules
- **Sequential Execution**: All agents MUST run sequentially except `factChecker` and `contradiction` which run in parallel via `Promise.all()` (line 280-283 in `lib/langgraph/flow.ts`)
- **Timeout Enforcement**: Every LLM call MUST use `withTimeout()` wrapper with 180000ms (3 min) limit - never call LLMs directly
- **Iteration Control**: Research loop runs `getIterations(depth)` - basic=1, medium=2, deep=3 iterations only

### API Route Rules
- **SSE Only**: `/api/research/stream` MUST return Server-Sent Events, never chunked JSON
- **Cache First**: Check `getCachedResearch()` before running any agent flow (line 41-60 in `route.ts`)
- **User Isolation**: Every research result MUST include `userId` from session before saving to MongoDB
- **Test Mode**: Skip cache and mock web search when `isTestMode()` returns true

### LLM Model Rules
- **Model Caching**: Use `createFastModel()` from `lib/model.ts` - never instantiate `ChatMistralAI` directly in agents
- **Temperature Control**: 
  - Planner: 0.5 (creative planning)
  - Researcher: 0.3 (factual)
  - All other agents: default
- **Prompt Template**: Use `ChatPromptTemplate.fromTemplate()` only - no f-strings in prompts

### Database Rules
- **Connection Pooling**: MongoDB MUST use `maxPoolSize: 10`, `minPoolSize: 2`
- **Indexed Queries**: `query`, `userId`, `createdAt` MUST be indexed
- **Graceful Failure**: Database errors MUST NOT stop research flow - catch and log, don't throw

### UI/Frontend Rules
- **SSE Parsing**: Dashboard MUST handle `stage`, `progress`, `sources`, `graph`, `complete`, `error` event types only
- **Loading State**: Set `isLoading=true` BEFORE fetch, `isLoading=false` in finally block
- **Component Memoization**: Wrap `AgentGraph` with `memo()` to prevent unnecessary re-renders
- **Debounce Input**: Debounce query input with 300ms delay

## Performance Rules

### Latency Optimization
- **Parallel Research**: Run multiple research sub-questions in parallel with `Promise.all()` inside researcher agent
- **Streaming Response**: Stream SSE events immediately - do NOT buffer until complete
- **Incremental Updates**: Emit `graph` events on each node status change, not just on complete

### Memory Optimization
- **Stream Not Store**: Process research results in streaming fashion - don't accumulate in memory
- **Limit Context**: Trim agent inputs to 4000 chars max (line 370 in `flow.ts`)
- **Source Deduplication**: Deduplicate sources with `Set` before storing

### Caching Rules
- **Cache Key**: Use `normalizedQuery + depth` as cache key
- **Cache TTL**: Global research cache expires after 7 days
- **User Cache**: Per-user queries cached separately with userId

## Prompt Engineering Rules

### Agent Prompt Constraints
- **MAX 800 tokens**: Every agent prompt MUST be under 800 tokens
- **Structure Output**: Always specify exact JSON output format in prompt
- **Fallback JSON**: Always provide fallback parsing if JSON fails (see `planner.ts` line 46-56)
- **No Streaming in Prompts**: Don't ask for markdown/HTML in agent outputs - generate those in generators only

### Avoid Bad Practices
- **NO Large Context Windows**: Don't pass full research history to agents
- **NO Iterative Refinement Loops**: Reflection agent improves ONCE, no multi-round loops
- **NO Parallel Agent Chains**: Don't run synthesis while still running fact-check
- **NO Blocking UI**: Never block React state updates with LLM calls

## Error Handling Rules

### API Error Format
```typescript
{ error: string, status?: number }
// NEVER: { success: false, message: ... }
```

### SSE Error Event
```
data: {"type":"error","data":{"message":"..."}}
```

### Agent Error Recovery
- **Planner Failure**: Return fallback subQuestions = [query]
- **Researcher Failure**: Return partial findings with error message
- **All Other Agents**: Skip and continue pipeline, mark node as "skipped" in graph

## Testing Rules

### Test Mode Behavior
- **Mock Search**: Return predefined results from `getMockSearchResults()`
- **Skip Cache**: Ignore cache entirely
- **Fast Execution**: Complete in < 5 seconds

### Required Test Coverage
- All agent functions
- SSE event parsing in dashboard
- Error recovery paths
- Cache hit/miss scenarios