# FraudGraph AI — Minimal Professional Executive UI Redesign

Transform the FraudGraph AI interface into a minimal, executive-grade intelligence workbench adopting a warm charcoal dark posture, a classic financial intelligence color palette (warm bronze, slate gray, and muted emerald), balanced spatial composition with generous breathing room, and strict zero-pill typographic discipline.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> The following confirmed design directions from Phase 1 govern the visual overhaul:

- **Confirmed Decision 1 (Color Atmosphere)**: **Warm Executive Dark Theme** with deep charcoal backgrounds (`#0E1117` / `#12151C`), warm graphite panels (`#181C24`), and subtle hairline borders (`#282E3B`), moving away from generic cobalt/purple gradients.
- **Confirmed Decision 2 (Classic Accent Palette)**: **Financial Intelligence** pairing warm antique brass/bronze (`#D4A373` / `#C59B27`) with muted emerald (`#10B981`), cool slate (`#64748B`), and measured rust/crimson (`#EF4444`) for high-severity alerts.
- **Confirmed Decision 3 (Spatial Density & Hierarchy)**: **Balanced Spacious Layout** with generous outer margins, airy metric cards, clean typographic dividers (`·`, `/`), and removal of cluttered pill badge sandwiches in favor of quiet, readable metadata.

---

### 1. Overview & Core Concept

- **What It Delivers**: A refined visual identity and cohesive design system tailored for enterprise fraud investigators, intelligence analysts, and financial crime teams. 
- **Aesthetic Tenet**: "Quiet Authority" — minimal, distraction-free surfaces that elevate evidence graphs, cluster metrics, and scan results without visual gimmicks, decorative glowing dots, or cartoonish candy badges.
- **Key Value**: Enhanced scannability, reduced visual fatigue during extended investigative sessions, and high-legibility typographic alignment across bipartite graphs, data tables, and scoring breakdowns.

---

### 2. User Experience & Visual Design

#### Color System & Token Mapping (`src/app/globals.css`)
- **Canvas / App Base**: Deep charcoal slate `#0E1117`
- **Primary Elevated Surface**: Graphite `#181C24` (Subtle 1px border `#282E3B`)
- **Interactive Hover Surface**: Muted slate `#202531`
- **Text Hierarchy**:
  - Primary text: Crisp warm white `#EDEDEE` (WCAG AAA contrast on dark canvas)
  - Secondary text: Warm stone gray `#9FA6B2`
  - Tertiary / Muted text: Dim slate `#68707F`
- **Accent & Semantic Tokens**:
  - **Brand / Accent**: Warm Bronze / Antique Brass (`#D4A373` / `#C59B27`)
  - **Confirmed / Normal**: Muted Emerald (`#10B981`)
  - **Needs Review / Triage**: Warm Ochre / Amber (`#F59E0B`)
  - **High Risk / Alert**: Measured Crimson (`#EF4444`)
  - **Indicators**: Distinctive classical hues (Domain: `#9D84B7`, Phone: `#5FA89B`, Payment: `#D4A373`, URL: `#8B9EB7`)

#### Typography & Layout Rhythm
- **Zero-Pill & Metadata Discipline**: Convert static tag capsules into clean unboxed text separated by quiet glyphs (`·`, `/`). Status markers utilize subtle dot or underline indicators paired with crisp uppercase micro-labels.
- **Single-Line Top Bar Contract**:
  - Zone 1 (Left): Wordmark **FraudGraph** with bronze accent dot and quiet monospace version tag.
  - Zone 2 (Center): Single-line text navigation with subtle bottom-edge indicator for the active route.
  - Zone 3 (Right): Quick Scan, Backend Live status pill, and Import CTA.
- **Airy Metric Cards**: Spacious padding (`p-5` to `p-6`), large tabular figures (`font-mono text-3xl font-bold tracking-tight`), accompanied by quiet descriptive context rather than stacked pills.
- **Graph Visualizer Canvas**: Warm charcoal canvas background (`#0A0D13`), minimalist node designs for reports and indicators with fine hairline borders, clean orthogonal edges, and improved selected-state highlights.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Executive Dark Theme vs Stiff Monochrome**
  - *Chosen*: Warm executive dark theme with charcoal grays and warm bronze accents.
  - *Why*: Provides the gravitas of a tier-1 financial intelligence tool (Bloomberg / Palantir aesthetic) while avoiding eye fatigue and generic neon cyber clichés.
  
- **Decision 2: Balanced Spacing vs High-Density Clutter**
  - *Chosen*: Balanced spacious layout with minimum 20px–24px container padding and clean table row rhythm.
  - *Why*: Reduces cognitive load when inspecting complex bipartite graphs and multi-factor triage scores.

- **Decision 3: Zero-Pill Component Refactoring**
  - *Chosen*: Refactor `Badge.jsx`, `Button.jsx`, `ReportNode.jsx`, `IndicatorNode.jsx`, and view cards to use refined, unboxed or hairline-bordered styling.
  - *Why*: Directly enforces the universal frontend design rules against "AI slop" pill capsules.

---

### 4. Technical Architecture & Component Styling Strategy

```
┌────────────────────────────────────────────────────────────────────────┐
│             Warm Executive Theme & Design System (Tailwind v4)         │
├────────────────────────────────────────────────────────────────────────┤
│  src/app/globals.css                                                   │
│  ├── CSS Variables: --app-bg (#0E1117), --panel-bg (#181C24),          │
│  │                  --border-color (#282E3B), --accent-bronze (#D4A373)│
│  └── React Flow Canvas Styling Overrides (clean charcoal theme)        │
├────────────────────────────────────────────────────────────────────────┤
│  Core Design System Components:                                        │
│  ├── Badge.jsx       -> Refactored to quiet, minimal bordered tags      │
│  ├── Button.jsx      -> Executive bronze, slate, and outline variants  │
│  ├── Modal.jsx       -> Clean dark backdrop with refined borders       │
│  └── AppShell.jsx    -> Elegant 3-zone top bar & clean sidebar         │
├────────────────────────────────────────────────────────────────────────┤
│  View Overhauls:                                                       │
│  ├── OverviewView.jsx    -> Airy KPI cards + executive cluster spotlight│
│  ├── InvestigationGraph  -> Minimalist ReportNode & IndicatorNode      │
│  ├── EvidencePanel.jsx   -> Elegant evidence inspector with bronze tabs│
│  ├── ClustersView.jsx    -> Clear scoring breakdown & factor meters    │
│  ├── ReportsView.jsx     -> High-legibility data grid with muted lines │
│  ├── ReviewsView.jsx     -> Formal audit workspace with status tags    │
│  ├── ShieldView.jsx      -> Clean URL & Page content security audit    │
│  └── ExportsView.jsx     -> Spacious export cards with clear typography│
└────────────────────────────────────────────────────────────────────────┘
```

#### Step-by-Step Execution Sequence (upon approval):
1. **Design Tokens & Theme Foundation**: Update `src/app/globals.css` with the warm charcoal, bronze, emerald, and slate palette.
2. **UI Primitives Refactoring**: Update `Badge.jsx`, `Button.jsx`, and `Modal.jsx` for minimal, classic styling.
3. **Shell & Navigation Restyling**: Update `AppShell.jsx` with the refined top bar, brand wordmark, and clean navigation links.
4. **Graph Node & Canvas Polish**: Update `ReportNode.jsx`, `IndicatorNode.jsx`, and React Flow styling to match the executive palette.
5. **Views Harmonization**: Update `OverviewView.jsx`, `ClusterDetail.jsx`, `EvidencePanel.jsx`, `ReportsView.jsx`, `ReviewsView.jsx`, `ShieldView.jsx`, and `ExportsView.jsx` with spacious padding and classic color harmony.
6. **Build Verification**: Run `compile_applet` and `lint_applet` to confirm flawless compilation.
