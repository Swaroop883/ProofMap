# ProofMap — Indian Startup Outreach Assistant

A minimal, zero-API-key tool for building a candidate profile, finding relevant founders at Indian startups, reviewing personalised email drafts, and tracking self-test previews.

## Stack

- **Frontend:** React, Vite, Tailwind CSS
- **Backend:** FastAPI, Pydantic
- **Storage:** SQLite with JSON-seeded startup data
- **Matching:** BM25, TF-IDF, Reciprocal Rank Fusion, and an explainable commonality graph
- **Email:** Deterministic drafts, optional local Ollama, domain DNS diagnostics, and self-test-only dispatch

## Architecture

![ProofMap architecture](docs/proofmap-architecture.png)

## Run locally

**Backend (Python 3.10+):**

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
python -m pytest tests -q
python -m uvicorn main:app --reload --port 8000
```

**Frontend (Node.js 18+):**

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The API runs at `http://localhost:8000`.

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
