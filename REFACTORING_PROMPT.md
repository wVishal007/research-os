# ResearchOS - Unused Files & Modular Refactoring Prompt

## 📋 UNUSED FILES (Safe to Remove)

### 1. Duplicate Dashboard Components (NOT USED - same as app/dashboard/components)
These files in `/components/dashboard/` are **duplicates** - the actual components used are in `/app/dashboard/components/`:

```
components/dashboard/CommandInput.tsx      ❌ DUPLICATE - not imported anywhere
components/dashboard/DashboardLayout.tsx   ❌ DUPLICATE - not imported anywhere  
components/dashboard/QuerySection.tsx     ❌ DUPLICATE - not imported anywhere
components/dashboard/ProgressSection.tsx  ❌ DUPLICATE - not imported anywhere
components/dashboard/ResearchResultCard.tsx ❌ DUPLICATE - not imported anywhere
components/dashboard/ResultsSection.tsx    ❌ DUPLICATE - not imported anywhere
components/dashboard/SavedQueries.tsx      ❌ DUPLICATE - not imported anywhere
components/dashboard/SearchBar.tsx          ❌ DUPLICATE - not imported anywhere
components/dashboard/StatsCards.tsx        ❌ DUPLICATE - not imported anywhere
```

### 2. Unused Hooks in lib/hooks/
```
lib/hooks/useTypewriter.ts    ❌ NOT USED - no imports found
lib/hooks/useResearch.ts     ❌ NOT USED - dashboard uses hooks/useResearch.ts instead
```

### 3. Unused Pipeline Files
```
lib/pipeline/pipeline-guard.ts  ❌ NOT USED - no imports found
```

### 4. Unused RAG Files
```
lib/rag/embeddings.ts   ❌ NOT USED - no imports found
lib/rag/retriever.ts  ❌ NOT USED - no imports found
```

### 5. Unused Services
```
lib/feedback-memory.ts        ❌ NOT USED - no imports found
lib/data-insight-engine.ts   ❌ PARTIAL - only app/api/data-insight uses it
lib/research-paper-finder.ts ❌ PARTIAL - only app/api/research-papers uses it
```

### 6. Unused Utility Files
```
lib/utils-report.ts   ❌ NOT USED - no imports found
lib/websearch.ts     ❌ NOT USED - no imports found
```

---

## 🎯 TASK: Modular Dashboard Refactoring

### Current State
- `app/dashboard/page.tsx` = **1992 lines** (TOO LARGE)
- `app/dashboard/components/` = Some extracted components
- `app/dashboard/hooks/` = useResearch.ts, useStreaming.ts

### Target Structure
```
/app/dashboard/
├── page.tsx                    # MAX 250 lines - ONLY layout + composition
├── components/
│   ├── Header.tsx             # ✅ Already extracted (103 lines)
│   ├── Sidebar.tsx            # ✅ Already extracted (67 lines)
│   ├── QuerySection.tsx       # ✅ Already extracted (118 lines)
│   ├── ProgressSection.tsx    # ✅ Already extracted (52 lines)
│   ├── StatsSection.tsx        # ✅ Already extracted (90 lines)
│   ├── GraphSection.tsx       # ✅ Already extracted (34 lines)
│   ├── TrustSection.tsx        # ✅ Already extracted (48 lines)
│   ├── TrustBreakdown.tsx     # ✅ Already extracted (166 lines)
│   ├── DebateMode.tsx         # ✅ Already extracted (248 lines)
│   ├── HistorySection.tsx      # ✅ Already extracted
│   ├── TabsSection.tsx         # ✅ Already extracted
│   └── ReasoningPanel.tsx       # Need to check usage
├── hooks/
│   ├── useResearch.ts         # ✅ Already extracted (188 lines)
│   └── useStreaming.ts        # ✅ Already extracted (100 lines)
├── types/
│   └── index.ts              # Shared types
└── utils/
    └── index.ts             # Shared utilities
```

### Steps to Complete Refactoring

#### 1. Create Missing Files

**`components/ErrorState.tsx`** - Error display component
**`components/LoadingState.tsx`** - Loading animation component
**`components/EmptyState.tsx`** - Empty/idle state component

#### 2. Move State Logic to Hooks

Create **`hooks/useHistory.ts`**:
```typescript
// Load research history
// Load saved queries
// Delete saved query
```

Create **`hooks/useAnalytics.ts`**:
```typescript
// Load analytics data
// Fetch analytics stats
```

Create **`hooks/useUIState.ts`**:
```typescript
// Sidebar open/close
// Active tab
// Modal states (history, analytics)
```

#### 3. Simplify page.tsx

The page.tsx should ONLY:
1. Import and compose components
2. Use hooks for state management
3. Handle layout structure

#### 4. Extract Dialog Components

Create:
- `components/HistoryDialog.tsx` - History dialog
- `components/AnalyticsDialog.tsx` - Analytics dialog

### Rules
- **Max 250 lines per file**
- **Separate UI and logic**
- **Clean props interfaces**
- **Proper TypeScript types**
- **No prop drilling** (use context if needed)

### Files to Delete After Refactoring

```bash
# Safe to delete duplicates
rm -rf components/dashboard/
rm lib/hooks/useTypewriter.ts
rm lib/pipeline/pipeline-guard.ts
rm lib/rag/
rm lib/feedback-memory.ts
rm lib/utils-report.ts
rm lib/websearch.ts
```

---

## ✅ Validation Checklist

After refactoring:
- [ ] `page.tsx` is under 250 lines
- [ ] All functionality works the same
- [ ] Build passes without errors
- [ ] No broken imports
- [ ] No console errors in browser
- [ ] Same UI behavior

---

## 📝 Output Format

Provide:
1. List of all new/modified files
2. Each file's purpose
3. Clean imports
4. How components connect
5. Deleted files list