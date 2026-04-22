# ResearchOS - UI/UX Design Documentation

## Overview

ResearchOS is an autonomous AI research platform built with Next.js, featuring multi-agent research pipelines, academic paper discovery, and data insight capabilities. The UI follows a dark-themed, glass-morphism design language with violet/purple accent colors.

---

## Design System

### Color Palette

| Role | Color | Usage |
|------|-------|-------|
| Primary | `#8b5cf6` (Violet 500) | CTAs, highlights, icons |
| Primary Light | `#a78bfa` (Violet 400) | Hover states, accents |
| Primary Dark | `#7c3aed` (Violet 600) | Active states, gradients |
| Background | `#09090b` ( Zinc 950) | Main background |
| Surface | `#18181b` (Zinc 900) | Cards, dialogs |
| Surface Elevated | `#27272a` (Zinc 800) | Elevated elements |
| Border | `rgba(255,255,255,0.1)` | Borders, dividers |
| Text Primary | `#fafafa` (Zinc 50) | Primary text |
| Text Secondary | `#a1a1aa` (Zinc 400) | Secondary text |
| Text Muted | `#71717a` (Zinc 500) | Muted text |
| Success | `#22c55e` (Green 500) | Success states |
| Warning | `#eab308` (Yellow 500) | Warning states |
| Error | `#ef4444` (Red 500) | Error states |
| Info | `#3b82f6` (Blue 500) | Info states |

### Typography

- **Font Family**: `Inter` (via Geist/Next.js)
- **Headings**: Bold, tight letter-spacing
- **Body**: Regular, 16px base, 1.6 line-height
- **Monospace**: For code/inline data

### Spacing Scale

```
xs: 4px
sm: 8px
md: 16px
lg: 24px
xl: 32px
2xl: 48px
```

### Visual Effects

- **Glass Cards**: `background: rgba(255,255,255,0.05)`, `backdrop-filter: blur(12px)`, border `rgba(255,255,255,0.1)`
- **Gradients**: `bg-gradient-to-br from-violet-600 to-purple-600` for brand elements
- **Shadows**: `shadow-lg shadow-violet-500/25` for brand elements
- **Animations**: Framer Motion for transitions, subtle pulses for loading states

---

## Pages

### 1. Landing Page (`/`)

**Purpose**: Marketing homepage to attract users and drive sign-ups.

#### Layout Structure

```
┌─────────────────────────────────────────┐
│  HEADER (Fixed, Sticky, Glass-blur)         │
│  [Logo] Nav Links [Theme] [Auth CTA]     │
├─────────────────────────────────────────┤
│  HERO SECTION                           │
│  ┌─────────────────────────────────┐   │
│  │ Badge: "AI-Powered Platform"      │   │
│  │ Headline: "Autonomous AI        │   │
│  │   Research & Dissertations"     │   │
│  │ Subheadline                   │   │
│  │ [Get Started] [Learn More]     │   │
│  └─────────────────────────────────┘   │
├─────────────────────────────────────────┤
│  FEATURES SECTION                       │
│  ┌────────┬────────┬────────┬────────┐  │
│  │ Feature│ Feature│ Feature│ Feature│        │
│  │  Card  │  Card  │  Card  │  Card  │        │
│  └────────┴────────┴────────┴────────┘  │
├─────────────────────────────────────────┤
│  CTA SECTION                            │
│  "Ready to Transform?" [Start Free]     │
├─────────────────────────────────────────┤
│  FOOTER                                 │
│  Links | Social | Copyright             │
└─────────────────────────────────────────┘
```

#### Components

1. **Header**
   - Fixed position with glass-blur backdrop
   - Logo with gradient background
   - Navigation: Features, About (hidden on mobile)
   - Theme toggle (sun/moon)
   - Sign In / Dashboard / Logout buttons

2. **Hero Section**
   - Gradient background overlay
   - Centered content, max-width 4xl
   - Badge with Sparkles icon
   - Large headline (3xl-6xl responsive)
   - Two CTAs: Primary (gradient), Outline

3. **Features Grid**
   - 4-column grid (responsive: 1 → 2 → 4)
   - Glass cards with icons
   - Hover: border-violet transition

4. **CTA Section**
   - Centered, less prominent

5. **Footer**
   - 4-column grid (responsive)
   - Brand, Quick Links, Developer, Contact
   - Copyright

#### Responsive Breakpoints

- Mobile (<640px): Stacked layout, hidden nav
- Tablet (640-1024px): 2-col grids
- Desktop (>1024px): Full layout

---

### 2. Sign In Page (`/auth/signin`)

**Purpose**: Authentication entry point with Google OAuth.

#### Layout Structure

```
┌─────────────────────────────────────────┐
│  ┌─────────────────────────────────┐   │
│  │         LOGIN CARD               │   │
│  │  ┌─────────────────────────┐    │   │
│  │  │    [Brain Logo]    │    │   │
│  │  └─────────────────────────┘    │   │
│  │                                 │   │
│  │  "Welcome to ResearchOS"         │   │
│  │  "Sign in to access history"    │   │
│  │                                 │   │
│  │  [Continue with Google]        │   │
│  │  ──────────── OR ───────────  │   │
│  │  [Continue as Guest]           │   │
│  │                                 │   │
│  │  "Terms of Service"            │   │
│  └─────────────────────────────────┘   │
│                                         │
│  ← Back to Home                         │
└─────────────────────────────────────────┘
```

#### Components

1. **Background**
   - Radial gradient overlay
   - Full-screen centered

2. **Login Card**
   - Glass card with blur
   - Centered logo with glow
   - White button for Google OAuth
   - Divider with "Or"
   - Outline button for guest mode
   - Terms text

#### UX Features

- Auto-redirect to dashboard if already signed in
- Loading spinner when authenticating
- Glass-morphism card effect

---

### 3. About Page (`/about`)

**Purpose**: Developer profile and portfolio showcase.

#### Layout Structure

```
┌─────────────────────────────────────────┐
│  NAV (Sticky, Glass)                    │
│  [Logo] [Theme Toggle] [Back to App]     │
├─────────────────────────────────────────┤
│  HERO                                  │
│  [Avatar] "Vishal Singh"                │
│  "Full-Stack AI Engineer"               │
│  [Social Links]                        │
├─────────────────────────────────────────┤
│  PROFILE SUMMARY                        │
│  Glass card with bio text               │
├─────────────────────────────────────────┤
│  TECHNICAL SKILLS                      │
│  ┌────────┬────────┬────────┐         │
│  │  Code  │  FE   │  BE    │         │
│  │  Card  │  Card  │  Card  │         │
│  └────────┴────────┴────────┘         │
│  ┌────────┬────────┬────────┐         │
│  │  DB   │  AI   │  Other │         │
│  │  Card │  Card │  Card  │         │
│  └────────┴────────┴────────┘         │
├─────────────────────────────────────────┤
│  WORK EXPERIENCE                        │
│  │ TechLead, E-Commerce, Ambassador  │
├─────────────────────────────────────────┤
│  FEATURED PROJECTS                     │
│  ┌────────┬──────────────────┐        │
│  │Project │    Project       │        │
│  └────────┴──────────────────┘        │
├─────────────────────────────────────────┤
│  ACHIEVEMENTS                          │
│  ┌────────┬────────┬────────┐        │
│  │  🏆   │  🥉   │   ⭐   │        │
│  └────────┴────────┴────────┘        │
├─────────────────────────────────────────┤
│  CERTIFICATIONS                        │
│  [Badge] [Badge] [Badge] ...           │
├─────────────────────────────────────────┤
│  LET'S CONNECT                         │
│  [Email] [GitHub] [LinkedIn]          │
├─────────────────────────────────────────┤
│  FOOTER                                │
└─────────────────────────────────────────┘
```

#### Components

1. **Avatar Section**
   - Large gradient box avatar
   - Glow effect behind

2. **Profile Summary**
   - Full-width glass card
   - Multi-line bio text

3. **Skills Grid**
   - 6 skill cards in 3×2 grid
   - Icon + Title + Description
   - Color-coded by category

4. **Experience Timeline**
   - Vertical stack of cards
   - Role, company, dates
   - Bullet points of achievements

5. **Projects Grid**
   - 2-column responsive
   - Title, description, tags, link

6. **Achievements**
   - 3 cards with emojis
   - Hackathon placements

7. **Certifications**
   - Horizontal wrap badges
   - Checkmark icons

---

### 4. Dashboard Page (`/dashboard`) - MAIN APP

**Purpose**: Primary research interface with tabs for Research, History, Papers, Insights.

#### Layout Structure

```
┌────────────────────────────────────────────────────────────────────────────────────┐
│  HEADER (Sticky, Glass)                                                       │
│  [☰] [Brain Logo] ResearchOS         [Analytics⚡] [Theme] [Test] [User][Logout] │
├──────────────────────┬───────────────────────────────────────────────────────┤
│  SIDEBAR (Collapsible) │  MAIN CONTENT AREA                                 │
│                      │                                                     │
│  [📊 Research]      │  ┌──────────────────┐                              │
│  [📜 History]      │  │  RESEARCH QUERY   │                              │
│  [📈 Analytics]   │  │  Card            │                              │
│  [📄 Papers]      │  │  [Input] [Start] │                              │
│  [💡 Insights]    │  │  [Depth] [Badge] │                              │
│                    │  └──────────────────┘                              │
│  ─────────         │                                                     │
│  [🏠 Home]       │  ┌──────────────────┐                              │
│  [🚪 Logout]     │  │  PROGRESS        │                              │
│                    │  │  (During Run)   │                              │
│                    │  └──────────────────┘                              │
│                    │                                                     │
│                    │  ┌──────────────────────────┐                       │
│                    │  │  RESULTS                 │                       │
│                    │  │  ┌────┬────┬────┬────┐ │                       │
│                    │  │  │Conf│Srcs│Time│Trust│ │                       │
│                    │  │  └────┴────┴────┴────┘ │                       │
│                    │  │                         │                       │
│                    │  │  [Graph] [Report]      │                       │
│                    │  │  [Dissertation] [Debate]│                       │
│                    │  │  [Sources]            │                       │
│                    │  └──────────────────────────┘                       │
└──────────────────────┴───────────────────────────────────────────────────────┘
```

#### Components

##### Header Bar
- Hamburger toggle (mobile sidebar)
- Logo with gradient + glow
- Title "ResearchOS"
- Analytics button (opens dialog)
- Theme toggle
- Test mode toggle
- User avatar + Logout

##### Sidebar (Collapsible)
- Fixed on mobile, relative on desktop
- Solid background (not transparent)
- Active tab: violet background
- Icons + Labels
- Home link
- Logout button

##### Left Column - Input Panel

1. **Research Query Card**
   - Title: "Research Query"
   - Description: "Enter your research topic or question"
   - Input field with inline button
   - Depth dropdown (Basic/Medium/Deep)
   - Estimated time badge
   - Test mode button

2. **Progress Card** (conditional)
   - Shows during research
   - Current status with icon
   - Progress bar
   - Sources count
   - Stage message + details

3. **Error Card** (conditional)
   - Red border
   - Error icon + message

4. **Saved Queries Card**
   - List of saved queries (max 5)
   - Click to load, delete button
   - Empty state with icon

##### Right Column - Results Panel

1. **KPI Cards Row**
   - 3 cards: Confidence, Sources, Execution Time
   - Color-coded icons
   - Confidence explanation text

2. **Agent Flow Card**
   - Title: "Agent Flow"
   - Real-time graph visualization
   - New Research button

3. **Tabs Section**
   - Tab: **Report** (default)
     - Accordion sections:
       - Executive Summary
       - Introduction
       - Key Findings
       - Detailed Analysis
       - Implications
       - Limitations
       - Conclusion
       - References
   - Tab: **Dissertation**
     - Generate button
     - Academic format output
   - Tab: **Debate**
     - Pro/Con arguments
     - Judge verdict with scores
     - Balanced conclusion
   - Tab: **Sources**
     - List with numbered citations
     - Links to URLs
   - Tab: **Graph**
     - Agent flow visualization

##### Analytics Dialog (Modal)

Opens as full-screen dialog with Power BI-style charts:

1. **KPI Cards**
   - 4 gradient cards: Total Research, Avg Confidence, Avg Time, Last 7 Days

2. **Charts**
   - Pie Chart: Research Depth Distribution
   - Line Chart: Confidence Score Trend
   - Area Chart: Research Activity (12 months)
   - Bar Chart: Research by Depth
   - Recent Queries List

##### Tabs Functionality

- **Research**: Main research input + results (default)
- **History**: Past researches list
- **Analytics**: Opens analytics dialog
- **Papers**: Academic paper finder
- **Insights**: Data insight engine

---

### 5. Paper Finder Component

**Purpose**: Search academic papers via Tavily API.

#### Layout

```
┌─────────────────────────────────────────┐
│  SEARCH BAR                           │
│  [Input] [Search Button]                 │
├─────────────────────────────────────────┤
│  FILTERS                            │
│  [Date Range] [Include] [Exclude]       │
├─────────────────────────────────────────┤
│  RESULTS                           │
│  ┌─────────────────────────────┐       │
│  │ Paper Title            │       │
│  │ DOI | Date            │       │
│  │ Summary...            │       │
│  │ [Open] [Copy]        │       │
│  └─────────────────────────────┘       │
│  ...more results                      │
└─────────────────────────────────────────┘
```

#### Features

- Search input with debounce
- Date range filter
- Include/exclude terms
- Result cards with metadata
- Open paper in new tab
- Copy citation button

---

### 6. Data Insight Engine Component

**Purpose**: Upload and analyze CSV files.

#### Layout

```
┌─────────────────────────────────────────┐
│  UPLOAD AREA                           │
│  ┌─────────────────────────────┐       │
│  │   Drop CSV or Click to Upload  │       │
│  │        [Upload Icon]        │       │
│  └─────────────────────────────┘       │
├─────────────────────────────────────────┤
│  (When data loaded)                    │
│  ┌─────────────────────────────┐       │
│  │  SUMMARY CARDS        │       │
│  │  Rows: X  Columns: Y │       │
│  └─────────────────────────────┘       │
│  ┌─────────────────────────────┐       │
│  │  DATA QUALITY          │       │
│  │  Missing | Duplicates    │       │
│  │  Issues list             │       │
│  └─────────────────────────────┘       │
│  ┌─────────────────────────────┐       │
│  │  VISUALIZATIONS         │       │
│  │  [Bar|Line|Scatter|Heat] │       │
│  │  Auto-generated charts  │       │
│  └─────────────────────────────┘       │
│  ┌─────────────────────────────┐       │
│  │  OUTLIERS              │       │
│  │  Column | Method | ...  │       │
│  └─────────────────────────────┘       │
│  ┌─────────────────────────────┐       │
│  │  CORRELATIONS         │       │
│  │  Var1 ↔ Var2: 0.85    │       │
│  └─────────────────────────────┘       │
│  ┌─────────────────────────────┐       │
│  │  INSIGHTS             │       │
│  │  AI-generated insights │       │
│  └─────────────────────────────┘       │
└────────────────────────────────────���─���──┘
```

#### Features

- File upload with drag-drop
- CSV parsing via papaparse
- Auto column profiling (numeric/categorical)
- Missing value detection
- Duplicate detection
- Visualizations:
  - Bar charts for categorical
  - Histograms for numeric distributions
  - Scatter plots for correlations
  - Heatmaps for correlation matrices
- Outlier detection (IQR, Z-Score)
- Correlation analysis
- AI-generated insights

---

## Component Library

### UI Components (from shadcn/ui)

| Component | Usage | File |
|-----------|-------|------|
| Button | All CTAs | `components/ui/button.tsx` |
| Input | Text inputs | `components/ui/input.tsx` |
| Card | Container | `components/ui/card.tsx` |
| Tabs | Content switching | `components/ui/tabs.tsx` |
| Badge | Labels, counts | `components/ui/badge.tsx` |
| Select | Dropdowns | `components/ui/select.tsx` |
| Dialog | Modals | `components/ui/dialog.tsx` |
| Accordion | Collapsible sections | `components/ui/accordion.tsx` |
| Progress | Loading bars | `components/ui/progress.tsx` |

### Custom Components

| Component | Purpose | File |
|-----------|---------|------|
| AgentGraph | Agent flow visualization | `components/AgentGraph.tsx` |
| AnalyticsCharts | Recharts visualizations | `components/AnalyticsCharts.tsx` |
| ResearchProgress | Status + progress bar | `components/ResearchProgress.tsx` |
| DebateMode | Debate UI | `components/DebateModeUI.tsx` |
| Toast | Notifications | `components/Toast.tsx` |

---

## Responsive Breakpoints

```
sm: 640px    Mobile landscape
md: 768px    Tablet
lg: 1024px   Small laptop
xl: 1280px   Desktop
2xl: 1536px  Large desktop
```

### Key Responsive Behaviors

1. **Sidebar**
   - Mobile: Fixed overlay, toggle via hamburger
   - Desktop: Always visible

2. **Grid Layouts**
   - Dashboard: `grid-cols-1` → `grid-cols-12`
   - Analytics: 4 KPIs → 2×2 → 4×1

3. **Typography**
   - Headlines scale: 3xl → 6xl

4. **Padding**
   - Container: `px-3` mobile → `px-6` desktop

---

## Animations

### Framer Motion Usage

1. **Page Transitions**
   - `initial={{ opacity: 0, y: 20 }}`
   - `animate={{ opacity: 1, y: 0 }}`

2. **Sidebar Toggle**
   - `translate-x-0` ↔ `-translate-x-full`

3. **Loading States**
   - Pulse animation on icons
   - Spinning loaders

4. **Tab Switching**
   - `AnimatePresence mode="wait"`

---

## Theme Support

### Light/Dark Mode

- Uses `next-themes` for theming
- Toggle in header (sun/moon icon)
- Persists to localStorage
- System preference detection

### CSS Variables (in globals.css)

```css
--background: #09090b
--foreground: #fafafa
--card: #18181b
--card-foreground: #fafafa
--popover: #18181b
--popover-foreground: #fafafa
--primary: #8b5cf6
--primary-foreground: #fafafa
--secondary: #27272a
--secondary-foreground: #fafafa
--muted: #27272a
--muted-foreground: #a1a1aa
--accent: #27272a
--accent-foreground: #fafafa
--destructive: #ef4444
--destructive-foreground: #fafafa
--border: #27272a
--input: #27272a
--ring: #8b5cf6
```

---

## Accessibility

- **Semantic HTML**: Proper heading hierarchy
- **ARIA Labels**: Toggle buttons, icons
- **Focus States**: Visible focus rings
- **Keyboard Nav**: Tab navigation
- **Color Contrast**: WCAG AA compliant

---

## File Structure

```
app/
├── layout.tsx           # Root layout
├── page.tsx            # Landing page
├── globals.css         # Global styles + theme
├── about/
│   └── page.tsx       # About page
├── auth/
│   └── signin/
│       └── page.tsx  # Sign in page
└── dashboard/
    └── page.tsx      # Main dashboard

components/
├── ui/               # shadcn/ui components
├── dashboard/         # Dashboard components
│   ├── PaperFinder.tsx
│   ├── DataInsight.tsx
│   └── ...
├── AgentGraph.tsx
├── AnalyticsCharts.tsx
├── ResearchProgress.tsx
├── DebateModeUI.tsx
└── Toast.tsx

lib/
├── config.ts
├── db/
├── langgraph/
├── types/
│   └── dashboard.ts
└── utils/
    └── formatting.ts
```

---

## Summary

ResearchOS UI/UX features:

1. **Unified Design**: Glass-morphism with violet accents
2. **Responsive**: Mobile-first, works on all screens
3. **Interactive**: Framer Motion animations
4. **Data-Rich**: Charts, graphs, visualizations
5. **Accessible**: Keyboard nav, ARIA labels
6. **Themed**: Light/dark mode support
7. **Modular**: Reusable component library

Built with:
- Next.js 14 (App Router)
- Tailwind CSS
- shadcn/ui components
- Framer Motion
- Recharts
- Lucide React icons