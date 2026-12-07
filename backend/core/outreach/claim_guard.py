"""Honest deterministic checks for personalised email drafts.

This module checks formatting, clichés, company-name presence, and numeric
claims against the candidate's supplied profile. It does NOT claim to
fact-check arbitrary natural-language statements or independently validate
external source pages; the UI and API must communicate that limitation.
"""

from __future__ import annotations

import re
from typing import Any, Dict, List

from core.config import settings

BANNED_CLICHES = (
    "hope this email finds you well",
    "thrilled",
    "esteemed",
    "synergy",
    "rockstar",
    "game-changing",
    "delighted to",
    "to whom it may concern",
)

# Numeric phrases likely to represent accomplishments or factual metrics.
# Scheduling phrases such as "15-minute chat" are intentionally excluded.
NUMERIC_CLAIM_RE = re.compile(
    r"(?<![A-Za-z0-9])(?:₹|rs\.?\s*)?\d[\d,]*(?:\.\d+)?\s*"
    r"(?:%|percent|ms|milliseconds?|seconds?|secs?|qps|rps|req(?:uests)?/s|"
    r"f1(?:\s*score)?|auc|dice|iou|ragas|x\s*(?:faster|improvement)?|"
    r"times?|score|accuracy|precision|recall|orders?|users?|students?|"
    r"customers?|engineers?|developers?|employees?|clients?|projects?|"
    r"dollars?|usd|inr|rupees?|crore|lakhs?|million|billion)\b",
    re.IGNORECASE,
)


def _normalise_phrase(value: str) -> str:
    value = (value or "").lower().replace(",", "")
    return re.sub(r"\s+", " ", value).strip()


def _extract_numeric_claims(text: str) -> List[str]:
    found: List[str] = []
    for match in NUMERIC_CLAIM_RE.finditer(text or ""):
        claim = _normalise_phrase(match.group(0))
        if claim and claim not in found:
            found.append(claim)
    return found


def _candidate_source_text(candidate: Dict[str, Any]) -> str:
    parts = [
        candidate.get("raw_resume_text", ""),
        candidate.get("college", ""),
        candidate.get("role_headline", ""),
        candidate.get("distinctions", ""),
        " ".join(candidate.get("past_companies") or []),
        " ".join(candidate.get("skills") or []),
    ]
    for spike in candidate.get("spikes") or []:
        parts.extend([
            spike.get("title", ""),
            spike.get("metric", ""),
            spike.get("detail", ""),
        ])
    return _normalise_phrase(" ".join(str(part) for part in parts if part))


def _source_link_status(evidence: Dict[str, Any]) -> str:
    method = (evidence.get("verification_method") or "").lower()
    source_url = (evidence.get("source_url") or "").strip().lower()
    if not source_url.startswith(("https://", "http://")):
        return "No source URL"
    if any(marker in method for marker in ("user", "csv", "submitted", "unverified", "pattern")):
        return "User-supplied source — not independently checked"
    return "Source linked — manual review required"


def validate_email_draft(
    subject: str,
    body: str,
    candidate: Dict[str, Any],
    ranked_founder: Dict[str, Any],
) -> Dict[str, Any]:
    body_text = (body or "").strip()
    subject_text = (subject or "").strip()
    word_count = len(body_text.split())
    lower_body = body_text.lower()
    cliches = [phrase for phrase in BANNED_CLICHES if phrase in lower_body]

    startup = ranked_founder.get("startup") or {}
    company_name = (startup.get("name") or "").strip()
    company_mentioned = bool(company_name and company_name.casefold() in lower_body)

    candidate_source = _candidate_source_text(candidate)
    numeric_claims = _extract_numeric_claims(f"{subject_text}\n{body_text}")
    unsupported_numeric_claims = [
        claim for claim in numeric_claims
        if _normalise_phrase(claim) not in candidate_source
    ]

    match = ranked_founder.get("match") or {}
    best_spike = match.get("best_spike")
    edges = match.get("edges") or []
    evidence_rows = ranked_founder.get("evidence_sources") or []

    claims: List[Dict[str, str]] = []
    if best_spike:
        spike_parts = [
            str(best_spike.get("title", "")).strip(),
            str(best_spike.get("metric", "")).strip(),
            str(best_spike.get("detail", "")).strip(),
        ]
        spike_parts = [part for part in spike_parts if part]
        spike_detail = " — ".join(spike_parts)
        spike_is_present = bool(spike_parts) and all(
            _normalise_phrase(part) in candidate_source for part in spike_parts
        )
        claims.append({
            "claim_type": "Candidate achievement",
            "detail": spike_detail.strip(),
            "status": "Present in saved profile" if spike_is_present else "Unsupported",
            "source": "Uploaded CV / saved profile" if candidate.get("raw_resume_text") else "Manually supplied profile",
        })

    founder_source = next(
        (row for row in evidence_rows if row.get("source_url")),
        None,
    )
    if founder_source:
        claims.append({
            "claim_type": "Founder context",
            "detail": founder_source.get("verified_claim") or founder_source.get("source_title", "Source record"),
            "status": _source_link_status(founder_source),
            "source": founder_source.get("source_title") or founder_source.get("source_url", ""),
        })
    else:
        claims.append({
            "claim_type": "Founder context",
            "detail": "No founder-specific external source is attached.",
            "status": "Not verified",
            "source": "No source URL available",
        })

    if edges:
        edge = edges[0]
        claims.append({
            "claim_type": "Candidate-founder connection",
            "detail": str(edge.get("matched_value") or "Profile overlap"),
            "status": "Inferred from profile and directory fields",
            "source": str(edge.get("connection_type") or "Commonality graph"),
        })

    if unsupported_numeric_claims:
        claims.append({
            "claim_type": "Numeric claim check",
            "detail": ", ".join(unsupported_numeric_claims),
            "status": "Unsupported",
            "source": "Not found in supplied candidate profile",
        })

    word_count_ok = settings.min_email_words <= word_count <= settings.max_email_words
    cliches_ok = not cliches
    numeric_claims_ok = not unsupported_numeric_claims
    subject_ok = len(subject_text) >= 4
    achievement_ok = not best_spike or any(c["claim_type"] == "Candidate achievement" and c["status"] == "Present in saved profile" for c in claims)

    warnings: List[str] = []
    if not subject_ok:
        warnings.append("Subject line must contain at least four characters.")
    if not word_count_ok:
        warnings.append(
            f"Keep the body between {settings.min_email_words} and {settings.max_email_words} words (currently {word_count})."
        )
    if cliches:
        warnings.append("Remove generic cliché(s): " + ", ".join(cliches) + ".")
    if not company_mentioned:
        warnings.append(f"Mention {company_name or 'the selected startup'} explicitly.")
    if unsupported_numeric_claims:
        warnings.append(
            "Numeric claim(s) not found in your profile: " + ", ".join(unsupported_numeric_claims) + "."
        )
    if not achievement_ok:
        warnings.append("The selected achievement is not present in the saved candidate profile.")
    if not founder_source:
        warnings.append("No founder source is attached; avoid biographical or founder-specific factual claims.")
    else:
        warnings.append("A source link is attached, but automated checks do not prove every natural-language claim. Review the linked source manually.")
    warnings.append("Automated validation checks structure and selected numeric claims; it is not a complete fact-check of free text.")

    passed = all((subject_ok, word_count_ok, cliches_ok, company_mentioned, numeric_claims_ok, achievement_ok))
    if unsupported_numeric_claims or not achievement_ok:
        overall_status = "Unsupported"
    elif passed:
        overall_status = "Draft checks passed — manual fact review required"
    else:
        overall_status = "Needs revision"

    return {
        "passed": passed,
        "overall_status": overall_status,
        "manual_review_required": True,
        "validation_scope": "Structure, clichés, company mention, selected numeric claims, and selected achievement presence. Free-text factual claims still require human review.",
        "word_count": word_count,
        "word_count_ok": word_count_ok,
        "detected_cliches": cliches,
        "cliches_ok": cliches_ok,
        "mentions_company": company_mentioned,
        "unsupported_metrics": unsupported_numeric_claims,
        "unsupported_numeric_claims": unsupported_numeric_claims,
        "has_founder_evidence": bool(founder_source),
        "warnings": warnings,
        "claims": claims,
    }
