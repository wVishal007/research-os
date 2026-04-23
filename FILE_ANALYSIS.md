# 📋 UNUSED FILES ANALYSIS

## ✅ Currently UNUSED (Safe to remove - NOT imported anywhere)

### Components (in components/dashboard/)
- `CommandInput.tsx` - Never imported
- `DashboardLayout.tsx` - Never imported  
- `QuerySection.tsx` - Duplicate of app/dashboard version
- `ProgressSection.tsx` - Duplicate of app/dashboard version
- `ResearchResultCard.tsx` - Never imported
- `ResultsSection.tsx` - Never imported
- `SavedQueries.tsx` - Never imported
- `SearchBar.tsx` - Never imported
- `StatsCards.tsx` - Never imported

### Hooks
- `lib/hooks/useTypewriter.ts` - Not imported in any component
- `lib/hooks/useResearch.ts` - Duplicate (app/dashboard has its own)

### Pipeline
- `lib/pipeline/pipeline-guard.ts` - Not imported in flow.ts

### RAG
- `lib/rag/embeddings.ts` - Only imported in retriever.ts
- `lib/rag/retriever.ts` - Only imported in rag/index.ts

### Utilities
- `lib/data-insight-engine.ts` - Only used in API route
- `lib/research-paper-finder.ts` - Only used in API route
- `lib/feedback-memory.ts` - Used in flow.ts ✅

## ✅ ALREADY MODULAR (In app/dashboard/)

### Sections (in sections/)
- `ReportTab.tsx` (117 lines) ✅
- `SourcesTab.tsx` (91 lines) ✅  
- `DissertationTab.tsx` (110 lines) ✅
- `SynopsisTab.tsx` (60 lines) ✅
- `ProgressTab.tsx` (114 lines) ✅

### Components (in components/)
- `QuerySection.tsx` (109 lines) ✅
- `ProgressSection.tsx` (52 lines) ✅
- `StatsSection.tsx` (81 lines) ✅
- `GraphSection.tsx` (34 lines) ✅
- `TrustSection.tsx` (48 lines) ✅
- `TrustBreakdown.tsx` (166 lines) ✅
- `TabsSection.tsx` (171 lines) ✅
- `DebateMode.tsx` (248 lines) ✅
- `Header.tsx` (96 lines) ✅
- `Sidebar.tsx` (62 lines) ✅

### Hooks
- `useResearch.ts` (188 lines) ✅
- `useStreaming.ts` (87 lines) ✅

### Dialogs
- `HistoryDialog.tsx` (109 lines) ✅
- `AnalyticsDialog.tsx` (237 lines) ✅

---

## Current State

The modular components exist but `page.tsx` (1922 lines) isn't using them all - it has inline code instead.

## TODO: page.tsx needs to be refactored to:
1. Import existing section components
2. Import dialog components  
3. Use hooks for state management

**page.tsx is ~1922 lines** - needs to be split or refactored to use the ~20 smaller components already created (total ~1200 lines).

---

## Build: ✅ Compiles (original page.tsx)