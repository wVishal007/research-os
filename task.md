# ResearchOS Dashboard Redesign — Cyberpunk Neon

## Design System
- **Dark-only** cyberpunk theme
- **Neon palette:** Cyan `#00f5ff`, Pink `#ff00ff`, Purple `#8b5cf6`, Emerald `#00ff88`
- **Glass morphism** with `backdrop-filter: blur(20px)` and subtle borders
- **Animated gradient borders** on active/hover states
- **Particle field + grid overlay** background
- **Mobile-first:** Bottom nav bar, full-width cards, compact spacing

---

## Phase 1: Global Theme & CSS
- [ ] Force dark-only mode (remove .light theme)
- [ ] Add cyberpunk utility classes (.neon-card, .neon-input, .neon-button, .neon-tab)
- [ ] Add new keyframes (glow-pulse, data-stream, hologram-flicker)
- [ ] Add neon CSS variables (--neon-cyan, --neon-pink, --neon-purple)
- [ ] Add cyberpunk font (Orbiturn via Google Fonts in layout.tsx)

## Phase 2: Layout Redesign
- [ ] Mobile bottom nav bar (5 tabs)
- [ ] Desktop sidebar with neon active indicators
- [ ] Glass header with animated logo pulse
- [ ] Cyberpunk grid + particle background overlay

## Phase 3: Component Restyling
- [ ] QueryInput/QuerySection — neon glow input
- [ ] StatsSection — 3 animated neon stat cards
- [ ] TrustBreakdown — radial gauge + animated bars
- [ ] GraphSection — neon nodes + edges
- [ ] TabsSection — neon underline tabs
- [ ] DebateMode — Pro/Con neon columns
- [ ] HistoryList — neon hover rows
- [ ] SavedQueriesSection — neon chips
- [ ] ReasoningPanel — terminal output style

## Phase 4: Tab Contents
- [ ] ReportTab — glass card + neon typography
- [ ] SourcesTab — neon reliability badges
- [ ] DissertationTab — full-bleed glass card
- [ ] SynopsisTab — neon bullet points
- [ ] ProgressTab — neon timeline

## Phase 5: Feature Sections
- [ ] InsightsTab — unified neon chart styling
- [ ] CommunitySection — cyberpunk social feed
- [ ] DiscoverSection — neon user cards
- [ ] PublishedContent — holographic shimmer
- [ ] PaperFinder — cyberpunk academic cards
- [ ] PdfChatSection — terminal-style chat
- [ ] WebScraper — cyberpunk tool styling

## Phase 6: Dialogs
- [ ] AnalyticsDialog — full-glass neon dashboard
- [ ] HistoryDialog — neon item list

## Phase 7: Animations
- [ ] Page transitions (AnimatePresence)
- [ ] Hover glows on all interactive elements
- [ ] Neon-pulse skeleton loaders
- [ ] Scroll-triggered fade-in-up

## Phase 8: Cleanup
- [ ] Remove unused CSS
- [ ] Build check
- [ ] Mobile audit
