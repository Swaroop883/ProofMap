"""Founder email pattern inference and transparent cost model."""

from functools import lru_cache
import json
import re
from typing import Any, Dict, List

from core.config import DEFAULT_COST_MODEL_JSON


def generate_email_candidates(full_name: str, domain: str) -> List[Dict[str, Any]]:
    clean_name = re.sub(r"^(dr\.|mr\.|ms\.|mrs\.|prof\.)\s+", "", (full_name or "").strip(), flags=re.I)
    parts = [re.sub(r"[^a-z0-9]", "", p.lower()) for p in clean_name.split() if p.strip()]
    parts = [p for p in parts if p]
    clean_domain = (domain or "").strip().lower().removeprefix("https://").removeprefix("http://").split("/")[0]
    if not parts or not clean_domain or "." not in clean_domain:
        return []

    first = parts[0]
    last = parts[-1] if len(parts) > 1 else ""
    f_init = first[0]

    candidates = [
        {
            "pattern": "firstname@domain",
            "email": f"{first}@{clean_domain}",
            "email_status": "pattern_inferred",
            "confidence_label": "Common startup convention (unverified)",
            "prior_weight": 0.55,
        }
    ]
    if last:
        candidates.extend([
            {
                "pattern": "firstname.lastname@domain",
                "email": f"{first}.{last}@{clean_domain}",
                "email_status": "pattern_inferred",
                "confidence_label": "Secondary convention (unverified)",
                "prior_weight": 0.25,
            },
            {
                "pattern": "f.lastname@domain",
                "email": f"{f_init}.{last}@{clean_domain}",
                "email_status": "pattern_inferred",
                "confidence_label": "Alternative convention (unverified)",
                "prior_weight": 0.10,
            },
            {
                "pattern": "flastname@domain",
                "email": f"{f_init}{last}@{clean_domain}",
                "email_status": "pattern_inferred",
                "confidence_label": "Alternative convention (unverified)",
                "prior_weight": 0.06,
            },
            {
                "pattern": "firstname_lastname@domain",
                "email": f"{first}_{last}@{clean_domain}",
                "email_status": "pattern_inferred",
                "confidence_label": "Low-frequency convention (unverified)",
                "prior_weight": 0.04,
            },
        ])
    return candidates


@lru_cache(maxsize=1)
def get_cost_model_breakdown() -> Dict[str, Any]:
    with open(DEFAULT_COST_MODEL_JSON, "r", encoding="utf-8") as f:
        return json.load(f)
