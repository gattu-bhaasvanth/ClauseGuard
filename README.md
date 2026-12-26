# ClauseGuard

> **AI-Powered Real-Estate Transaction Intelligence Platform**  
> Cross-document verification, asymmetric risk detection, RERA compliance benchmarking, interactive financial delay modeling, and grounded contract Q&A for property buyers.

[![Backend Tests](https://img.shields.io/badge/Backend%20Tests-114%20Passing-emerald?style=for-the-badge&logo=pytest)](tests/backend)
[![Frontend Tests](https://img.shields.io/badge/Frontend%20Tests-63%20Passing-emerald?style=for-the-badge&logo=node.js)](tests/frontend)
[![Local Inference](https://img.shields.io/badge/Embeddings%20%26%20Search-100%25%20Local%20CPU-purple?style=for-the-badge)](backend)
[![License](https://img.shields.io/badge/License-MIT-gray?style=for-the-badge)](LICENSE)

---

## Overview

Real-estate purchases rarely fail because of a single isolated paragraph — risks hide across months of scattered documents: marketing brochures promising spacious carpet areas and early delivery, allotment letters confirming booking terms, and 30+ page Builder-Buyer Agreements shifting dates, shrinking carpet area, adding grace periods, or inserting one-sided penalty and forfeiture clauses.

**ClauseGuard** analyzes an entire property transaction bundle together in one dark-mode workspace, turning fragmented legalese into clear findings, plain-English action items, quantified rupee exposure, and verifiable page-and-clause citations.

> **Informational Analysis Notice**: ClauseGuard provides automated document analysis and risk indicators for informational review only. It does not provide legal advice or formal legal representation. Always verify findings with qualified legal counsel before executing binding property agreements.

---

## Key Features

- **Cross-Document Discrepancy Detection**: Compares marketing brochures, allotment letters, payment schedules, and sale agreements together to surface carpet area shortfalls, handover date slippages, grace period extensions, and consideration mismatches.
- **RERA Compliance Playbook & Risk Scoring**: Evaluates clauses with RERA Section 13, 14, and 18 safeguards (negation-aware layout alteration checks, exact regex verification of forfeiture >10% and late-payment interest >12%, and asymmetric developer delay compensation) with customizable playbook rules and live Health Score recalculation (`0–100`).
- **Interactive Delay & Financial Exposure Simulator**: Dynamic possession-delay and property-price sliders computing buyer losses against statutory RERA compensation norms (`SBI MCLR + 2%`), excess earnest money forfeiture exposure, and area shortfall impact.
- **Grounded Document Q&A (`Ask AI` & `⌘K` Copilot)**: Local 384-dimensional FastEmbed + BM25 hybrid search over your uploaded pages with clickable document/page/clause citations and strict evidence gating so missing terms are never fabricated.
- **PDF Audit Reports & Change Request Letters**: Exportable Audit PDFs, 7-section Executive Transaction Briefs, and ready-to-send developer change-request / legal demand drafts organized by unique priority action item.
- **Unified Document Repository & Split Viewer**: Browse every uploaded document across all transactions in SQLite and open the interactive split-screen document viewer anchored directly to flagged clauses.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons |
| **Backend API** | FastAPI, Uvicorn, Python 3.9+, Pydantic v2, Async SQLAlchemy 2.0 |
| **Database & Search** | SQLite (`aiosqlite`), FastEmbed (`all-MiniLM-L6-v2` ONNX), BM25 + RRF Hybrid Retrieval |
| **Document Parsing & OCR** | PyMuPDF (`fitz`), `pdfplumber`, PaddleOCR fallback for scanned PDFs, ReportLab / PDF generation |
| **Testing** | Pytest + `httpx` (114 backend tests), Node.js test runner + `tsc` + ESLint (63 frontend tests) |

---

## Local Setup & Run Instructions

### Prerequisites
- **Python** 3.9+ (virtual environment recommended in `backend/.venv`)
- **Node.js** 20+ & **npm**

### 1. Configure Environment Variables

Copy `.env.example` to `.env` at the repository root (optional unless enabling external LLM providers; local extraction, heuristics, embeddings, and RAG run locally out of the box):

```bash
cp .env.example .env
```

Point the Next.js frontend to the local backend port (`8002`) via `frontend/.env.local`:

```bash
echo "NEXT_PUBLIC_API_URL=http://127.0.0.1:8002/api/v1" > frontend/.env.local
```

### 2. Start the Backend Server (Port `8002`)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8002
```

- Health Check: http://127.0.0.1:8002/api/v1/health
- Interactive API Docs: http://127.0.0.1:8002/docs

### 3. Start the Frontend Dev Server (Port `3000`)

In a new terminal:

```bash
cd frontend
npm install
npm run dev -- -H 127.0.0.1 -p 3000
```

- Landing Page: http://127.0.0.1:3000
- Dashboard: http://127.0.0.1:3000/dashboard

---

## Verification & Tests

Run backend API and intelligence tests from the repository root:

```bash
./backend/.venv/bin/pytest -c backend/pytest.ini tests/backend -q
```

Run frontend typecheck, lint, test suites, and production build from `frontend/`:

```bash
cd frontend
npx tsc --noEmit
npm run lint
npm test
npm run build
```

---

## Repository Structure

```text
ClauseGuard/
├── backend/
│   ├── app/
│   │   ├── api/v1/            # Health, transactions, documents, RAG, intelligence, copilot routes
│   │   ├── ingestion/         # PDF parsing, scan detection, OCR fallback
│   │   ├── intelligence/      # Segmentation, negation-aware & regex risk rules, cross-doc evaluators
│   │   ├── rag/               # Local embeddings, BM25 + RRF retriever, evidence gating
│   │   └── services/          # Orchestrator, Copilot, Timeline, PDF Brief, Seed & Transaction services
│   ├── migrations/            # Alembic database migrations
│   ├── scripts/               # Launcher, sample PDF generator, seed & ML training scripts
│   ├── pytest.ini
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/               # Landing page & /dashboard routes (Overview, Documents, Reports, Settings, [id])
│   │   ├── components/        # Command Center, Calculator, Playbook, Ask AI, Split Viewer, Layout
│   │   └── lib/               # API client, Playbook store, Cmd+K palette store
│   └── package.json
├── docs/                      # Architecture, project plan, and audit documentation
├── tests/
│   ├── backend/               # Pytest suite (114 tests)
│   └── frontend/              # Node integration & regression test suites
├── .env.example
└── README.md
```

---

## License

Released under the [MIT License](LICENSE).
