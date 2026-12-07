"""Matching endpoints: ranked founders with plain-English relevance reasons."""

from fastapi import APIRouter, HTTPException

from core.config import DEFAULT_DB_PATH
from core.intelligence import rank_matches
from core.storage import (
    CandidateRepository,
    DirectoryRepository,
    EvidenceRepository,
)
from core.verification import generate_email_candidates, verify_domain_dns

router = APIRouter(prefix="/api/matches", tags=["matches"])


@router.get("")
def list_ranked_matches():
    candidate = CandidateRepository.get_active(DEFAULT_DB_PATH)
    startups = DirectoryRepository.list_startups(DEFAULT_DB_PATH)
    founders = DirectoryRepository.list_founders(DEFAULT_DB_PATH)
    evidence = EvidenceRepository.list_all(DEFAULT_DB_PATH)

    if not candidate:
        # Return directory without claiming personalised match scores when no profile exists yet
        startup_map = {s["startup_id"]: s for s in startups}
        ev_map = {}
        for ev in evidence:
            ev_map.setdefault(ev["founder_id"], []).append(ev)
        neutral = []
        for f in founders:
            evs = ev_map.get(f["founder_id"], [])
            neutral.append({
                **f,
                "startup": startup_map.get(f["startup_id"], {}),
                "evidence_sources": evs,
                "evidence_status": "sourced" if evs else "missing",
                "match": {
                    "relative_score": 0,
                    "fit_label": "Profile Required",
                    "reason": "Save your background to compute personalised matches.",
                    "shared_skills": [],
                    "best_spike": None,
                    "edges": [],
                    "shared_domains": [],
                },
            })
        return {"matches": neutral, "total": len(neutral), "has_profile": False}

    ranked = rank_matches(candidate, startups, founders, evidence)
    return {"matches": ranked, "total": len(ranked), "has_profile": True}


@router.get("/{founder_id}")
def get_founder_detail(founder_id: str, check_dns: bool = False):
    startups = DirectoryRepository.list_startups(DEFAULT_DB_PATH)
    founders = DirectoryRepository.list_founders(DEFAULT_DB_PATH)
    evidence = EvidenceRepository.list_all(DEFAULT_DB_PATH)
    candidate = CandidateRepository.get_active(DEFAULT_DB_PATH) or {}

    ranked = rank_matches(candidate, startups, founders, evidence)
    target = next((f for f in ranked if f["founder_id"] == founder_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Founder not found")

    domain = target.get("startup", {}).get("domain", "")
    dns_info = verify_domain_dns(domain) if (check_dns and domain) else None
    patterns = generate_email_candidates(target["name"], domain) if domain else []
    return {"person": target, "dns": dns_info, "pattern_candidates": patterns}
