# Database Schema

```mermaid
erDiagram
    %% User entity (external reference)
    USER {
        string id PK "User ID from NextAuth"
        string email "User email"
        string name "User display name"
        string image "Profile image URL"
    }
    
    %% Research Results collection
    RESEARCH_RESULTS {
        string _id PK "MongoDB ObjectId"
        string userId FK "User or 'guest'"
        string id "Unique research ID"
        string query "Original query"
        string depth "basic|medium|deep"
        string status "completed|failed"
        object plannerOutput "Sub-questions + search terms"
        object researchResult "Findings with sources"
        object factCheckResult "Fact validation"
        object contradictionResult "Contradictions found"
        object synthesisResult "Structured output"
        object reportResult "Final report"
        object dissertationResult "Dissertation (optional)"
        object synopsisResult "Synopsis (optional)"
        object debateResult "Pro/Con analysis"
        number confidenceScore "0-100"
        number trustScore "0-100"
        number plagiarismScore "0-100"
        number sourceReliability "0-100"
        number contradictionCount "Count of contradictions"
        object graphData "Agent flow visualization"
        number executionTime "ms"
        date createdAt "Creation timestamp"
        date updatedAt "Update timestamp"
    }
    
    %% Saved Queries collection
    SAVED_QUERIES {
        string _id PK "MongoDB ObjectId"
        string userId FK "User or 'guest'"
        string id "Unique query ID"
        string query "Saved query text"
        string title "Display title"
        string depth "basic|medium|deep"
        date createdAt "Creation timestamp"
    }
    
    %% Cached Research collection
    CACHED_RESEARCH {
        string _id PK "MongoDB ObjectId"
        string query PK "Normalized query (lowercase)"
        string depth "basic|medium|deep"
        object report "Cached report"
        object dissertation "Cached dissertation"
        number confidenceScore "Cached score"
        array sources "Cached sources"
        object graphData "Cached graph"
        number executionTime "Cached time"
        date createdAt "Cache timestamp"
    }
    
    %% Feedback Memory (file-based, not MongoDB)
    FEEDBACK_MEMORY {
        string query "Research query"
        string topic "Normalized topic"
        number trustScore "Final trust score"
        number plagiarismScore "Plagiarism score"
        number sourceReliability "Source reliability"
        number contradictionCount "Contradiction count"
        number sourcesCount "Total sources"
        boolean success "Success flag"
        array failures "Failure reasons"
        number correctionsMade "Correction count"
        date timestamp "Record timestamp"
    }
    
    %% Relationships
    USER ||--o{ RESEARCH_RESULTS : "has"
    USER ||--o{ SAVED_QUERIES : "has"
    
    RESEARCH_RESULTS ||--o{ SAVED_QUERIES : "linked by"
```

---

## Collection Details

### RESEARCH_RESULTS

Primary collection storing all research outputs.

```typescript
interface ResearchDocument {
  _id: ObjectId;
  userId: string;
  id: string;
  query: string;
  depth: 'basic' | 'medium' | 'deep';
  status: 'completed' | 'failed';
  
  // Agent outputs
  plannerOutput: {
    subQuestions: string[];
    searchTerms: string[];
  };
  researchResult: {
    findings: Array<{
      question: string;
      answer: string;
      sources: string[];
    }>;
  };
  factCheckResult: {
    claims: Array<{
      claim: string;
      verified: boolean;
      reliability: number;
    }>;
    overallReliability: number;
  };
  contradictionResult: {
    contradictions: Array<{
      claim1: string;
      claim2: string;
      severity: 'minor' | 'major';
    }>;
    consistencyScore: number;
  };
  synthesisResult: {
    title: string;
    executiveSummary: string;
    keyInsights: string[];
    // ... more fields
  };
  reportResult: {
    title: string;
    executiveSummary: string;
    introduction: string;
    keyFindings: string[];
    detailedAnalysis: string;
    conclusion: string;
    references: string[];
    markdown: string;
    originalityScore: number;
  };
  debateResult?: {
    forPosition: { arguments: string[] };
    againstPosition: { arguments: string[] };
    judgeAnalysis: { winner: string; reasoning: string };
    balancedConclusion: string;
  };
  
  // Metrics
  confidenceScore: number;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  sourcesCount: number;
  
  // Metadata
  executionTime: number;
  createdAt: Date;
}
```

### SAVED_QUERIES

Short-term storage for bookmarked queries.

```typescript
interface SavedQuery {
  _id: ObjectId;
  userId: string;
  id: string;
  query: string;
  title: string;
  depth: 'basic' | 'medium' | 'deep';
  createdAt: Date;
}
```

### CACHED_RESEARCH

Short-lived cache for repeated queries.

```typescript
interface CachedResearch {
  _id: ObjectId;
  query: string; // Normalized (lowercase, trimmed)
  depth: 'basic' | 'medium' | 'deep';
  report: object;
  dissertation: object;
  confidenceScore: number;
  sources: string[];
  graphData: object;
  executionTime: number;
  createdAt: Date;
}
```

### FEEDBACK_MEMORY

File-based JSON for analytics.

```typescript
interface FeedbackMemory {
  query: string;
  topic: string;
  trustScore: number;
  plagiarismScore: number;
  sourceReliability: number;
  contradictionCount: number;
  sourcesCount: number;
  success: boolean;
  failures: string[];
  correctionsMade: number;
  timestamp: Date;
}
```

---

## Indexes

```javascript
// RESEARCH_RESULTS
db.research_results.createIndex({ userId: 1, createdAt: -1 });
db.research_results.createIndex({ query: 1, depth: 1 });

// SAVED_QUERIES
db.saved_queries.createIndex({ userId: 1 });
db.saved_queries.createIndex({ userId: 1, createdAt: -1 });

// CACHED_RESEARCH
db.cached_research.createIndex({ query: 1, depth: 1 }, { unique: true });
```

---

## Data Retention

| Collection | Retention | TTL |
|-----------|-----------|-----|
| RESEARCH_RESULTS | Permanent | None |
| SAVED_QUERIES | 30 days | Auto-delete |
| CACHED_RESEARCH | 7 days | Auto-delete |
| FEEDBACK_MEMORY | 90 days | Prune old entries |