# ClauseGuard v1.0

> **AI-Powered Real-Estate Transaction Intelligence Platform**  
> Cross-document verification, asymmetric risk detection, TG-RERA compliance benchmarking, interactive financial delay modeling, and grounded contract Q&A — crafted in a **Warm Legal Paper** interface with interactive 3D bundle topology.

[![Backend Tests](https://img.shields.io/badge/Backend%20Tests-117%20Passing-14532D?style=for-the-badge&logo=pytest)](tests/backend)
[![Frontend Tests](https://img.shields.io/badge/Frontend%20Tests-63%20Passing-14532D?style=for-the-badge&logo=node.js)](tests/frontend)
[![Local Inference](https://img.shields.io/badge/Embeddings%20%26%20Search-100%25%20Local%20CPU-1C1917?style=for-the-badge)](backend)
[![License](https://img.shields.io/badge/License-MIT-57534E?style=for-the-badge)](LICENSE)

---

## Overview

Real-estate purchases rarely fail because of a single isolated paragraph — risks hide across scattered documents: marketing brochures promising spacious carpet areas and early delivery, allotment letters confirming booking terms, and multi-page Builder-Buyer Agreements shifting dates, shrinking carpet area, adding grace periods, or inserting one-sided penalty and forfeiture clauses.

**ClauseGuard v1.0** analyzes your complete property transaction bundle in an editorial **Warm Legal Paper** workspace (`#F9F8F5` paper canvas, `#FFFFFF` crisp hairline cards, `#1C1917` legal ink, and `#14532D` forest-green accents). Interactive 3D perspective bundle topology (`3D Stacked Document Topology`), a sculpted `0–100` Health Score dial, and smooth tab transitions turn fragmented legalese into plain-English action items, quantified rupee exposure, and verifiable page-and-clause citations.

> **Informational Analysis Notice**: ClauseGuard provides automated document analysis and risk indicators for informational review only. It does not provide legal advice or formal legal representation. Always verify findings with qualified legal counsel before executing binding property agreements.

---

## Key Features

- **Warm Legal Paper Theme & 3D Bundle Topology**: High-contrast editorial light theme with a tactile 3D stacked document card that fans open across Marketing Brochure, Allotment Letter, and Builder-Buyer Agreement layers, a recessed animated Health Score gauge, 3D tilt KPI cards, and smooth sliding tab transitions.
- **Cross-Document Discrepancy Detection**: Compares brochures, allotment letters, payment schedules, and sale agreements together to surface carpet area shortfalls, handover date slippages, unilateral grace periods, and price mismatches.
- **TG-RERA Compliance Playbook**: Evaluates clauses against RERA Sections 13, 14, and 18 safeguards (negation-aware layout alteration checks, regex-verified forfeiture `>10%` and buyer late-payment interest `>12%` checks, and asymmetric developer delay compensation) with customizable rule toggles on Settings and inside each transaction.
- **Interactive Delay & Financial Exposure Simulator**: Real-time sliders for possession delay (months) and property consideration computing buyer losses against statutory RERA interest (`SBI MCLR + 2%`), excess earnest money forfeiture exposure, and area shortfall impact.
- **Grounded Document Q&A (`Ask AI` & `⌘K` Copilot)**: Local 384-dimensional FastEmbed + BM25 hybrid retrieval over uploaded PDF pages with clickable document/page/clause citations and strict evidence gating so missing terms are never fabricated.
- **PDF Audit Reports & Executive Briefs**: Exportable Audit Report PDFs, 7-section Executive Transaction Brief PDFs, and ready-to-send developer change-request letters deduplicated by priority risk category.
- **Dynamic Document Repository & Split Viewer**: Browse every real uploaded document across SQLite transactions and launch the interactive split-screen document viewer anchored directly to flagged clauses.

---

## Security Hardening Highlights

- **Strict PDF Upload Validation**: Enforces `.pdf` file extension, allowed MIME types (`application/pdf`, `application/x-pdf`), `%PDF-` magic-header inspection, `25 MB` max upload size (`MAX_UPLOAD_SIZE_MB=25`), SHA-256 content addressing, and traversal-safe filename sanitization with directory containment verification.
- **CORS & Security Headers**: Explicit allowed origins (`http://localhost:3000`, `http://127.0.0.1:3000`), explicit HTTP methods/headers, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy: same-origin`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- **Rate Limiting & Safe Error Handling**: In-memory sliding-window IP rate limiting (`429` + `Retry-After`) on upload, analysis, RAG, and Copilot endpoints; sanitized `Content-Disposition` filenames; parameterized SQLAlchemy ORM queries; and clean HTTP error responses without stack-trace or server-path leaks.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14.2 (`App Router`), React 18, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons |
| **Backend API** | FastAPI, Uvicorn, Python 3.9+, Pydantic v2, Async SQLAlchemy 2.0 |
| **Database & Search** | SQLite (`aiosqlite`), FastEmbed (`all-MiniLM-L6-v2` ONNX), BM25 + RRF Hybrid Retrieval |
| **Document Parsing & PDF** | PyMuPDF (`fitz`), `pdfplumber`, PaddleOCR fallback for scanned PDFs, ReportLab |
| **Testing & Quality** | Pytest + `httpx` (backend suite), Node.js test runner + `tsc` + ESLint (frontend suite) |

---

## Local Setup & Run Instructions

### Prerequisites
- **Python** 3.9+ (virtual environment recommended at `backend/.venv`)
- **Node.js** 20+ & **npm**

### 1. Configure Environment Variables

Copy the example templates (external LLM keys are optional — document parsing, clause rules, FastEmbed RAG, and PDF exports run locally out of the box):

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Ensure `frontend/.env.local` points to the backend API on port `8002`:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8002/api/v1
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
rm -rf .next
npm run dev -- -H 127.0.0.1 -p 3000
```

- Landing Page: http://127.0.0.1:3000
- Dashboard: http://127.0.0.1:3000/dashboard

---

## Verification & Tests

Run backend API, security, and intelligence tests from the repository root:

```bash
./backend/.venv/bin/pytest -c backend/pytest.ini tests/backend -rs -q
```

Run frontend typecheck, lint, integration tests, and production build from `frontend/`:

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
│   │   ├── ingestion/         # PDF parsing, scan detection, OCR fallback, traversal-safe storage
│   │   ├── intelligence/      # Segmentation, negation-aware & regex risk rules, cross-doc evaluators
│   │   ├── rag/               # Local embeddings, BM25 + RRF retriever, evidence gating
│   │   ├── security/          # Sliding-window IP rate limiter
│   │   └── services/          # Orchestrator, Copilot, Timeline, PDF Brief, Seed & Transaction services
│   ├── migrations/            # Alembic database migrations
│   ├── scripts/               # Launcher, sample PDF generator, seed & ML training scripts
│   ├── .env.example
│   ├── pytest.ini
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/               # Landing page & /dashboard routes (Overview, Documents, Reports, Settings, [id])
│   │   ├── components/        # Warm Legal Paper 3D cards, Gauge, Simulator, Playbook, Ask AI, Split Viewer
│   │   └── lib/               # API client, Playbook store, Cmd+K palette store
│   ├── .env.example
│   └── package.json
├── docs/                      # Architecture, project plan, and audit documentation
├── tests/
│   ├── backend/               # Pytest unit, integration, and security regression tests
│   └── frontend/              # Node integration & UI regression test suites
├── .env.example
└── README.md
```

---

## License

Released under the [MIT License](LICENSE).
