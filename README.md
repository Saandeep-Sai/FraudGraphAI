# FraudGraph AI — Scam Infrastructure Relationship Discovery

An evidence-first threat-intelligence investigation workbench built for cybersecurity analysts and hackathon evaluators. FraudGraph AI discovers shared infrastructure across disconnected scam reports by normalizing indicators (phones, domains, URLs, payment VPAs), building bipartite relationship graphs, dampening generic public utilities, and presenting explainable triage scores.

---

## 1. Quick Start

### Prerequisites
- **Node.js**: v18.0.0 or later (Tested on Node v24.18.1 / npm 12.1.0)
- **FastAPI Backend (Optional)**: Defaults to `http://127.0.0.1:8000`. If the backend is offline, FraudGraph AI runs in a resilient client-side demonstration mode with a full synthetic dataset, ensuring 100% demo continuity without crashes.

### Install & Run
```bash
# Install dependencies
npm install

# Start the development server (runs on port 3000)
npm run dev

# Run production build
npm run build

# Run code linter
npm run lint
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 2. Environment Variables

Create or edit `.env.local`:
```bash
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

---

## 3. Application Architecture & Modules

The application is structured as a single-page investigation workstation with a persistent shell, real-time connectivity diagnostics, and 6 core modules:

1. **Overview Dashboard (`/`)**:
   - High-density metric strip: Total accepted reports, normalized canonical indicators, discovered clusters, excluded common indicators, and findings needing review.
   - Top Investigation Target card with priority triage score and contributing factor breakdown.
   - Canonical indicator type distribution chart (Recharts).
   - Fast demo dataset loader and evaluator walkthrough guide.

2. **Investigation Graph (`/graph`)**:
   - Interactive bipartite network visualization powered by React Flow (`@xyflow/react`).
   - Distinct node categories:
     - **Report Nodes** (`#3377DC` Cobalt Blue): Report ID, reported timestamp, summary snippet, observed indicator counts.
     - **Indicator Nodes**: Categorized with dedicated analyst palette colors:
       - Phone Numbers (`#34AA9F` Professional Teal)
       - Domains (`#894EE8` Electric Violet)
       - Destination URLs (`#A855F7`)
       - Payment Identifiers (`#FF9E2F` Amber Orange)
     - **Common Indicators** (flagged and visually distinguished with exclusion badge).
   - Observation Edges (`contains_indicator`) connecting reports to indicators with visible evidence references.
   - Controls: Fit view, Zoom in/out, Recenter, Real-time search, Indicator type filtering, Cluster isolation, Common indicators visibility toggle.
   - **Evidence Inspector Panel**: Right-docked inspector showing normalization audit trails, raw vs. normalized values, linked reports, and human-readable connection reasons.

3. **Clusters (`/clusters`)**:
   - Master list with search, priority tier filter (High, Medium, Low), review status filter, and sorting.
   - Detailed cluster triage view:
     - Priority score (0–100) with transparent contributing factor weights.
     - Indicator type distribution chart.
     - Member reports provenance table.
     - Relevant non-common indicators table.
     - Evidence-backed relationship connections table.
     - Direct jump button to isolate the cluster in the Investigation Graph.
     - Inline review decision editor (`needs_review`, `confirmed`, `dismissed`) with persistent history.

4. **Reports & Indicators (`/reports`)**:
   - Tabbed structured data tables for both raw scam reports and normalized canonical indicators.
   - Column filtering, live search, and one-click copy utilities for technical indicators and source references.

5. **Analyst Reviews (`/reviews`)**:
   - Audit trail and governance hub for all triage decisions.
   - Human-in-the-loop verification with status transitions: `needs_review`, `confirmed`, `dismissed`.
   - Multi-line operational notes and timestamped audit logs.
   - Explicit disclaimer that review decisions represent investigative triage, not claims of criminal guilt.

6. **Exports (`/exports`)**:
   - Intelligence export hub supporting both full-investigation and cluster-scoped outputs.
   - Direct downloads of structured JSON (`GET /export/json`) and tabular CSV (`GET /export/csv`) using Blob streams with predictable filenames.

---

## 4. API Integration Contract

FraudGraph AI integrates with the backend API contract:

| Method | Path | Request Format | Purpose |
|---|---|---|---|
| `GET` | `/health` | None | API connectivity check |
| `POST` | `/reports/import` | `multipart/form-data` | Upload and validate raw JSON dataset |
| `GET` | `/reports` | Query params | Fetch imported reports and metadata |
| `GET` | `/graph` | `?cluster_id=...` (optional) | Fetch bipartite nodes and edges |
| `GET` | `/clusters` | None | Fetch discovered clusters and priority scores |
| `GET` | `/clusters/{cluster_id}` | Path param | Fetch cluster details and evidence |
| `POST` | `/reviews` | JSON Body | Save analyst review decision and notes |
| `GET` | `/export/json` | `?cluster_id=...` (optional) | Download investigation JSON package |
| `GET` | `/export/csv` | `?cluster_id=...` (optional) | Download investigation CSV spreadsheet |

---

## 5. Synthetic Demonstration Dataset

The project includes a realistic synthetic benchmark dataset:
- File location: `public/synthetic_scam_reports_demo.json`
- Scenarios represented:
  - **Campaign 1 (HDFC KYC Phishing)**: Multi-channel SMS/WhatsApp/Voice scam with phone number variations, root domain reuse, APK payload, and UPI payment overlap.
  - **Campaign 2 (Discom Power Outage Scheme)**: Spoofed electricity disconnection threats sharing toll-free numbers and payment handles.
  - **Common Indicators**: Generic public domains (`gmail.com`, `bit.ly`) flagged to test false-positive dampening.
  - **Singletons**: Isolated reports (`R-301`, `R-302`) to verify single-report handling.

---

## 6. Two-Minute Evaluation Runbook

1. Launch frontend: `npm run dev` and navigate to `http://localhost:3000`.
2. Click **Load Demo** in the sidebar or header.
3. Review accepted report counts and normalized indicator counts in the Overview metric strip.
4. Open **Investigation Graph** to view the bipartite layout.
5. Click on an indicator (e.g. `+919000011111`) to inspect the normalization audit trail in the Evidence Panel.
6. Open **Clusters** to inspect `Cluster 001` and review the transparent score factors.
7. Set status to **Confirmed**, enter an analyst note, and click **Save Review Decision**.
8. Go to **Exports** and download the investigation JSON or CSV file.

