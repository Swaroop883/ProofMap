# ProofMap — Indian Startup Outreach Assistant

A minimal, zero-API-key tool for building a candidate profile, finding relevant founders at Indian startups, reviewing personalised email drafts, and tracking self-test previews.


## 🚀 Live Demo

**Try ProofMap here:** https://proofmap-frontend.onrender.com/

ProofMap is deployed and accessible online. Open the link above to explore the application and try its founder discovery and outreach workflow.

**Backend API:** https://proofmap.onrender.com/docs

## Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** FastAPI, Pydantic
- **Storage:** SQLite with JSON-seeded startup data
- **Matching:** BM25, TF-IDF, Reciprocal Rank Fusion, and an explainable commonality graph
- **Email:** Deterministic drafts, optional local Ollama, domain DNS diagnostics, and self-test-only dispatch

## Architecture

![ProofMap architecture](docs/proofmap-architecture.png)

## Project Folder Structure

```text
proofmap/
├── .gitignore                                # Git ignore rules excluding .venv, node_modules, SQLite DBs, outbox .eml files, and .env secrets
├── README.md                                 # Project overview, architecture diagram, folder structure reference, and local setup instructions
├── METHODOLOGY.md                            # Complete assignment methodology document (Approach, Sourcing, Email Method, Matching, Stack, Costs, Trade-offs)
├── PATCH_GUIDE.md                            # Verification and audit checklist instructions for testing and building the repository
├── start_windows.bat                         # One-click Windows launcher: sets up Python venv, runs pytest, starts FastAPI on port 8000, and launches Vite UI
├── start_unix.sh                             # One-click macOS/Linux launcher: sets up Python venv, runs pytest, starts FastAPI on port 8000, and launches Vite UI
├── make_review_zip.py                        # Clean archive packager that creates a submission-ready ZIP excluding caches, .venv, node_modules, and runtime DB files
│
├── docs/                                     # Documentation visual assets
│   └── proofmap-architecture.png             # System architecture diagram illustrating the end-to-end ingestion, hybrid ranking, claim guard, and outreach pipeline
│
├── backend/                                  # FastAPI Python backend, domain logic, SQLite storage, and automated test suite
│   ├── main.py                               # FastAPI application entrypoint, CORS middleware, lifespan SQLite seeder, router mounts, and /api/health endpoint
│   ├── requirements.txt                      # Core production Python dependencies (fastapi, uvicorn, pydantic, pypdf, python-multipart)
│   ├── requirements-dev.txt                  # Development and test Python dependencies (-r requirements.txt, pytest, httpx)
│   │
│   ├── api/                                  # HTTP API layer (Pydantic schemas and modular route handlers)
│   │   ├── __init__.py                       # API package marker
│   │   ├── schemas.py                        # Pydantic v1/v2 request and response DTO schemas with field length and type validation
│   │   └── routes/                           # Modular FastAPI route controllers
│   │       ├── __init__.py                   # API routes package marker
│   │       ├── profile.py                    # Step 1 routes (/api/profile): get active profile, upload & parse CV, extract facts, save profile, load demo profile
│   │       ├── matches.py                    # Step 2 routes (/api/matches): list ranked founder matches and fetch individual founder detail with optional DNS checks
│   │       ├── outreach.py                   # Steps 3 & 4 routes (/api/outreach): generate email drafts, live claim validation, guarded self-test send, and tracker CRUD
│   │       ├── startups.py                   # Directory expansion routes (/api/startups): list startups/founders, add a startup & founder, and bulk-import validated CSVs
│   │       └── diagnostics.py                # Email intelligence routes (/api/diagnostics): live DNS-over-HTTPS MX/SPF/DMARC lookup and pattern waterfall + cost model
│   │
│   ├── core/                                 # Domain logic packages (configuration, ingestion, intelligence, verification, outreach, and SQLite storage)
│   │   ├── __init__.py                       # Core package marker
│   │   ├── config.py                         # Central application settings, file paths, upload size limits (5 MB), canonical tracker statuses, and sequence stages
│   │   │
│   │   ├── ingestion/                        # Multi-format CV parsing, fact extraction, spike mining, and CSV directory import
│   │   │   ├── __init__.py                   # Exports ingestion functions and ResumeValidationError
│   │   │   ├── resume_parser.py              # Parses PDF, DOCX, TXT, and Markdown resumes with header/size validation and section segmentation
│   │   │   ├── spike_miner.py                # Extracts genuine quantified proof-of-work metrics (F1, AUC, QPS, latency, % gains) without fabricating achievements
│   │   │   ├── fact_extractor.py             # Extracts candidate name, email, education, past companies, taxonomy skills, explicit/inferred interests, and links
│   │   │   └── csv_importer.py               # Validates and imports custom startup/founder CSV files with domain normalization and duplicate detection
│   │   │
│   │   ├── intelligence/                     # Hybrid information retrieval and explainable commonality graph ranking engine
│   │   │   ├── __init__.py                   # Exports rank_matches and build_commonalities
│   │   │   ├── normalizer.py                 # Taxonomy-aware tokenizer with stopword filtering, skill alias expansion, and adjacent word bigrams
│   │   │   ├── hybrid_retriever.py           # Implements Okapi BM25, Sublinear TF-IDF Cosine similarity, and Reciprocal Rank Fusion (RRF)
│   │   │   ├── commonality_graph.py          # Builds bipartite candidate-founder overlap edges (shared stack, project alignment, exact campus alumni, research/OSS, domain)
│   │   │   └── ranker.py                     # Combines RRF retrieval scores with commonality graph signals into a 0–99 relative fit score and plain-English reason
│   │   │
│   │   ├── verification/                     # Founder email pattern inference, cost breakdown, and domain DNS diagnostics
│   │   │   ├── __init__.py                   # Exports generate_email_candidates, get_cost_model_breakdown, and verify_domain_dns
│   │   │   ├── email_guesser.py              # Generates RFC-5322 founder email permutations (firstname@domain, first.last@domain, etc.) with prior weights and cost model
│   │   │   └── dns_verifier.py               # Queries Google DNS-over-HTTPS for domain MX, SPF, and DMARC records with TTL caching and mail provider detection
│   │   │
│   │   ├── outreach/                         # Grounded email synthesis, deterministic claim verification, safe self-test guard, and outreach tracker
│   │   │   ├── __init__.py                   # Exports draft_email, validate_email_draft, dispatch_safe_test_email, and tracker helpers
│   │   │   ├── email_synthesizer.py          # Synthesizes candidate-grounded outreach drafts across 4 stages (day0, short, day3, day7) with optional local Ollama support
│   │   │   ├── claim_guard.py                # Deterministic personalisation validator checking word count (25–155), banned clichés, company mention, and numeric claims
│   │   │   ├── sending_guard.py              # Assignment-mode safety guard locking dispatch strictly to TEST_TO_OWN_EMAIL (candidate's saved email) or saving local .eml previews
│   │   │   └── tracker_service.py            # Service layer for listing outreach records and enforcing canonical status transitions
│   │   │
│   │   └── storage/                          # SQLite WAL persistence, non-destructive UPSERT repositories, and transactional JSON seeding
│   │       ├── __init__.py                   # Exports schema helpers, repository classes, and JSON seeder functions
│   │       ├── schema.py                     # SQLite connection manager (WAL mode + foreign keys), table DDL, indexes, and idempotent schema migrations
│   │       ├── repositories.py               # Repository pattern (CandidateRepository, DirectoryRepository, EvidenceRepository, TrackerRepository) using safe UPSERTs
│   │       └── json_seeder.py                # Transactional startup seeder synchronizing curated JSON records while preserving user-added data and outreach history
│   │
│   ├── data/                                 # Curated startup directory, skill taxonomy, and email verification cost model
│   │   ├── curated_indian_startups.json      # Curated dataset of 19 Indian startups, 24 founders, 12 evidence records, and a sanitised demo candidate profile
│   │   ├── taxonomy.json                     # Skill catalog (45 skills), skill aliases, domain clusters, Indian ecosystem bridges, and interest keywords
│   │   └── email_cost_model.json             # Transparent cost breakdown per 1,000 founders comparing ₹0 local pattern/DNS checks vs optional paid APIs
│   │
│   └── tests/                                # Automated unit, integration, and security regression test suite (20 tests)
│       ├── __init__.py                       # Tests package marker
│       ├── test_ingestion.py                 # Tests TXT/DOCX/PDF resume parsing, name heading skip, skill boundary matching, spike mining, and CSV import validation
│       ├── test_ranking.py                   # Tests BM25, TF-IDF, RRF zero-signal behavior, relevant vs unrelated candidate scoring, and exact alumni institution matching
│       ├── test_email_and_safety.py          # Tests 4-stage email generation, claim guard metric/cliché rejection, 10-case sending guard matrix, and SMTP outcome handling
│       ├── test_persistence_and_api.py       # Tests idempotent JSON seeding, legacy SQLite migration, and full FastAPI TestClient integration across all HTTP endpoints
│       └── test_final_regressions.py         # Regression tests for non-cascading UPSERTs, history preservation on reseed, numeric claim guard, and tracker status immutability
│
└── frontend/                                 # React 18 + Vite + Tailwind CSS single-page application
    ├── index.html                            # HTML shell mounting the React root and setting the ProofMap page title
    ├── package.json                          # Frontend dependencies (react, react-dom, lucide-react) and Vite dev/build/preview scripts
    ├── package-lock.json                     # Deterministic npm dependency lockfile
    ├── vite.config.js                        # Vite config with /api proxy for dev & preview servers plus an auto-backend plugin that spawns FastAPI on port 8000 if needed
    ├── tailwind.config.js                    # Tailwind CSS content scanning and theme configuration
    ├── postcss.config.js                     # PostCSS pipeline configuration for Tailwind CSS and Autoprefixer
    │
    └── src/                                  # React application source code
        ├── main.jsx                          # React DOM entrypoint rendering <App /> inside React.StrictMode
        ├── index.css                         # Tailwind CSS base/components/utilities directives and global warm-stone background styling
        ├── App.jsx                           # Root stateful controller coordinating the 4 workflow tabs, background API sync, modal drawer, and toast notifications
        │
        ├── api/                              # Frontend-to-backend HTTP client layer
        │   └── client.js                     # Multi-origin API client trying Vite /api proxy, 127.0.0.1:8000, and localhost:8000 with seamless local parity fallback
        │
        ├── data/                             # Client-side parity engine and embedded curated dataset
        │   └── fallbackEngine.js             # Full 24-founder dataset, taxonomy, CV parser, BM25+TF-IDF+RRF ranker, claim validator, DNS-over-HTTPS checker, and local storage
        │
        └── components/                       # Modular UI components for the 4-step outreach workflow
            ├── Header.jsx                    # Sticky top navigation bar with step switcher, live founder/outreach count badges, and self-test safe mode indicator
            ├── BackgroundStep.jsx            # Step 1 UI: CV file upload (PDF/DOCX/TXT/MD), demo profile loader, identity inputs, and editable extracted skills/companies/spikes
            ├── PeopleDirectory.jsx           # Step 2 UI: Ranked founder cards with match scores, plain-English overlap reasons, search/sector filters, CSV import, and Add Startup modal
            ├── PersonDetailDrawer.jsx        # Slide-over profile drawer: startup thesis, tech stack, founder experience, commonality edges, evidence links, and live DNS MX/SPF/DMARC check
            ├── EmailReviewStep.jsx           # Step 3 UI: Founder switcher, 4-stage sequence tabs (Day 0, Short, Day 3, Day 7), live debounced claim checker, and guarded self-test dispatch
            └── OutreachTracker.jsx           # Step 4 UI: Logged previews and self-test sends with delivery outcomes, timestamps, status dropdown updates, and quick re-open links
```

## Run locally

**Quickest launch (starts both Backend and Frontend automatically):**

- **Windows:** Double-click or run `start_windows.bat`
- **macOS / Linux:** Run `./start_unix.sh`

**Or run manually:**

**Backend (Python 3.10+):**

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
python -m pytest tests -q
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

**Frontend (Node.js 18+):**

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The API runs at `http://127.0.0.1:8000` (if you run `npm run dev` in `frontend/` while port 8000 is not yet running, Vite's auto-backend plugin automatically launches the FastAPI server in the background).

On first API startup, the curated directory is seeded into `backend/proofmap.db`. Set `PROOFMAP_DB_PATH` to use another database path.

## Safety and limitations

- Assignment mode permits only a test recipient matching the candidate email saved in the profile. SMTP tests also require the SMTP login to match that address.
- Without SMTP credentials, ProofMap saves a local `.eml` preview; it does not send an email.
- MX, SPF, and DMARC checks describe domain configuration only. They do not verify an individual mailbox.
- Pattern-generated addresses are inferred, not verified.
- Automated email checks cover structure, clichés, selected numeric claims, and selected profile matches. They are not a complete fact-check; review source links and all factual statements manually.
- The bundled directory is a small curated sample, not a comprehensive or continuously updated startup database.

## Tests

```bash
cd backend
python -m pytest tests -q
```

See `METHODOLOGY.md` for the assignment methodology, sourcing approach, matching design, cost assumptions, limitations, and possible next steps.
