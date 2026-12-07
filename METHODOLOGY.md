# 1. Approach

ProofMap turns a candidate CV into a structured profile, ranks founders at a curated sample of Indian startups, explains relevant overlaps, drafts editable outreach messages, and records local previews or self-test outcomes. The product is intentionally limited to a review-first workflow. Assignment mode does not permit sending to founders.

# 2. Data sourcing

The bundled directory contains a small curated sample of Indian startups and founder records. Records are maintained in JSON and loaded into SQLite at startup. Users can add records manually or import a validated CSV. Public source links should be recorded for founder claims; a user-provided link is not automatically treated as independently verified. The current dataset has 19 startups, 24 founders, and 12 evidence records, so evidence coverage is incomplete and should be disclosed rather than represented as comprehensive.

# 3. Email-finding method

ProofMap generates common address patterns from a founder name and company domain. These are pattern-inferred candidates, not confirmed mailboxes. DNS-over-HTTPS queries inspect MX, SPF, and DMARC records at the domain level. DNS configuration cannot establish that a specific individual's mailbox exists. The current implementation does not perform SMTP RCPT probing or use a paid mailbox-verification API.

# 4. Matching and personalisation

The matching pipeline combines Okapi BM25 and sublinear TF-IDF cosine similarity using Reciprocal Rank Fusion. A lightweight commonality graph adds explicit overlaps such as shared technology, related project keywords, and exact institution matches. The ranker returns relative ordering and plain-English reasons; its score is not a probability of getting a reply or an internship.

Email drafts use candidate profile details and selected commonality signals. Users can edit the subject and body and review validation warnings. Automated checks are deterministic and limited: they do not prove every free-text statement. Users must manually review any source-linked founder detail before using it.

# 5. Tools and AI used

The core workflow uses React, Vite, Tailwind CSS, FastAPI, Pydantic, SQLite, and Python libraries. No paid API key is required. An optional local Ollama integration may be enabled when a compatible model is installed locally; the deterministic template remains the default.

# 6. Tech stack and architecture

The backend separates HTTP routes and DTOs from ingestion, intelligence, verification, outreach, and storage services. Repositories isolate SQLite access. JSON remains the canonical curated directory input, while SQLite provides runtime persistence for profiles, directory records, evidence, and tracker entries. The frontend is organised around Background, People, Email Review, and Outreach Tracker stages.

# 7. Costs

The current implemented path has no per-record fee for local CV parsing, local matching, pattern generation, or DNS-over-HTTPS queries. Hosting and internet costs are separate. The bundled cost model includes optional third-party verification and VPS figures as planning assumptions, not measured quotes. No live SMTP mailbox verification is implemented, so no hit rate or mailbox-verification cost should be claimed as measured.

# 8. Limitations and trade-offs

The startup directory is a small manually curated sample and is not continuously refreshed. Evidence coverage is incomplete. Inferred email patterns can be wrong. DNS checks do not verify mailboxes. Matching uses deterministic lexical and rule-based signals rather than a trained ranking model. Automated claim validation cannot reliably fact-check arbitrary natural language. SMTP test delivery requires the candidate's saved email and matching SMTP login; without SMTP, only a local `.eml` preview is saved.

# 9. Beyond the product (brownie points)

A production version could introduce source freshness checks, a richer evidence/provenance model, independently verified founder contact channels, opt-in user authentication, stronger multi-user isolation, rate limiting, database migrations, monitoring, and a review queue for uncertain matches. Any external data collection would need to follow each source's terms and applicable privacy rules. A future ranking model could be evaluated on labelled relevance judgements rather than optimising an arbitrary score.
