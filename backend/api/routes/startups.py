"""Startups & CSV Import endpoints."""

import hashlib
import re
from fastapi import APIRouter, File, HTTPException, UploadFile

from api.schemas import AddStartupFounderRequest
from core.config import DEFAULT_DB_PATH, MAX_UPLOAD_BYTES
from core.ingestion import import_startups_csv_bytes
from core.storage import DirectoryRepository, EvidenceRepository
from core.verification import generate_email_candidates, get_cost_model_breakdown

router = APIRouter(prefix="/api/startups", tags=["startups"])

DOMAIN_RE = re.compile(r"^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,15}$")
EMAIL_RE = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")


def _clean_domain(raw: str) -> str:
    d = (raw or "").strip().lower().removeprefix("https://").removeprefix("http://").split("/")[0]
    return d[4:] if d.startswith("www.") else d


@router.get("")
def list_startups():
    return {
        "startups": DirectoryRepository.list_startups(DEFAULT_DB_PATH),
        "founders": DirectoryRepository.list_founders(DEFAULT_DB_PATH),
        "cost_model": get_cost_model_breakdown(),
    }


@router.post("")
def add_startup_founder(req: AddStartupFounderRequest):
    domain = _clean_domain(req.domain)
    if not DOMAIN_RE.match(domain):
        raise HTTPException(status_code=400, detail="Please enter a valid startup domain (e.g. company.in).")

    public_email = req.public_email.strip()
    if public_email and not EMAIL_RE.match(public_email):
        raise HTTPException(status_code=400, detail="Invalid public email format.")

    existing_startup = DirectoryRepository.find_startup_by_domain_or_name(domain, req.startup_name, DEFAULT_DB_PATH)
    st_hash = hashlib.sha1(domain.encode("utf-8")).hexdigest()[:8]
    startup_id = existing_startup["startup_id"] if existing_startup else f"st_user_{st_hash}"

    if DirectoryRepository.find_founder_duplicate(req.founder_name, startup_id, DEFAULT_DB_PATH):
        raise HTTPException(status_code=409, detail="This founder already exists for the startup.")

    f_hash = hashlib.sha1(f"{req.founder_name.lower()}|{startup_id}".encode("utf-8")).hexdigest()[:8]
    founder_id = f"f_user_{f_hash}"

    candidates = generate_email_candidates(req.founder_name, domain)
    top_guess = candidates[0]["email"] if candidates else ""
    top_pattern = candidates[0]["pattern"] if candidates else ""

    startup = {
        "startup_id": startup_id,
        "name": req.startup_name.strip(),
        "domain": domain,
        "sector": req.sector.strip(),
        "city": req.city.strip(),
        "stage": req.stage.strip(),
        "thesis": req.thesis.strip(),
        "tech_stack": req.tech_stack,
        "source_url": req.source_url.strip() or f"https://{domain}",
        "origin": "user",
    }
    founder = {
        "founder_id": founder_id,
        "startup_id": startup_id,
        "name": req.founder_name.strip(),
        "role": req.founder_role.strip(),
        "role_category": "CTO" if "cto" in req.founder_role.lower() else ("COO" if "coo" in req.founder_role.lower() else "CEO"),
        "pedigree": req.founder_pedigree.strip(),
        "public_email": public_email,
        "inferred_email": "" if public_email else top_guess,
        "email_pattern": top_pattern,
        "email_status": "user_supplied_unverified" if public_email else ("pattern_inferred" if top_guess else "unknown"),
        "email_source": "User-supplied address; publication not independently verified" if public_email else f"Pattern inferred ({top_pattern}) — unverified",
        "email_confidence": 0.2 if public_email else (0.55 if top_guess else 0.0),
        "founder_hook": req.founder_hook.strip() or req.thesis.strip(),
        "why_work_here": req.thesis.strip(),
        "experience": [f"{req.founder_role.strip()} at {req.startup_name.strip()}"],
        "origin": "user",
    }

    if not existing_startup:
        DirectoryRepository.upsert_startup(startup, DEFAULT_DB_PATH)
    DirectoryRepository.upsert_founder(founder, DEFAULT_DB_PATH)

    if req.source_url.strip():
        EvidenceRepository.upsert(
            {
                "evidence_id": f"ev_user_{f_hash}",
                "founder_id": founder_id,
                "startup_id": startup_id,
                "source_type": "User Provided Source",
                "source_title": f"{req.startup_name.strip()} — {req.founder_name.strip()}",
                "source_url": req.source_url.strip(),
                "verified_claim": founder["founder_hook"],
                "verification_method": "User Submitted",
                "origin": "user",
            },
            DEFAULT_DB_PATH,
        )

    return {"status": "ok", "startup": startup, "founder": founder, "pattern_candidates": candidates}


@router.post("/import-csv")
async def import_startups_csv(file: UploadFile = File(...)):
    if not (file.filename or "").lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a .csv file.")
    try:
        content = await file.read(MAX_UPLOAD_BYTES + 1)
        return import_startups_csv_bytes(content, DEFAULT_DB_PATH)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
