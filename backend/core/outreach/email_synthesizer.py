"""Candidate-aware email drafts with Day 0 / Short / Day 3 / Day 7 variants.

The default templates use candidate profile facts and direct profile overlap.
Founder-specific biographies are not inserted merely because a source row
exists: source links still require manual review before factual use.
"""

from __future__ import annotations

import json
import re
import urllib.request
from typing import Any, Dict, Optional

from .claim_guard import validate_email_draft


def _clean_first_name(full_name: str) -> str:
    stripped = re.sub(
        r"^(dr\.|mr\.|ms\.|mrs\.|prof\.)\s+", "", (full_name or "").strip(), flags=re.I
    )
    return stripped.split()[0] if stripped else "there"


def _sentence_case(value: str) -> str:
    value = (value or "").strip()
    if not value:
        return ""
    return value[0].lower() + value[1:]


def _try_local_ollama(prompt: str, model: str = "llama3.2") -> Optional[str]:
    try:
        request = urllib.request.Request(
            "http://localhost:11434/api/generate",
            data=json.dumps({"model": model, "prompt": prompt, "stream": False}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(request, timeout=2.0) as response:
            payload = json.loads(response.read().decode("utf-8"))
            result = (payload.get("response") or "").strip()
            return result if 25 <= len(result.split()) <= 155 else None
    except Exception:
        return None


def _candidate_intro(candidate: Dict[str, Any]) -> str:
    name = (candidate.get("name") or "Candidate").strip()
    role = (candidate.get("role_headline") or "").strip()
    college = (candidate.get("college") or "").split("·")[0].strip()
    if role and college:
        return f"I'm {name}, {role} at {college}"
    if college:
        return f"I'm {name}, studying at {college}"
    if role:
        return f"I'm {name}, {role}"
    return f"I'm {name}"


def _candidate_work_sentence(candidate: Dict[str, Any], spike: Optional[Dict[str, Any]], company: str) -> str:
    if spike:
        detail = (spike.get("detail") or spike.get("title") or "").strip()
        if detail:
            return f"One project in my profile: {detail.rstrip('.')} .".replace(" .", ".")
    past_companies = [str(value).strip() for value in (candidate.get("past_companies") or []) if str(value).strip()]
    if past_companies:
        return f"I previously worked at {', '.join(past_companies[:2])}."
    skills = [str(value).strip() for value in (candidate.get("skills") or []) if str(value).strip()]
    if skills:
        return f"My profile lists hands-on experience with {', '.join(skills[:4])}."
    return f"I'm keen to apply my current skills to a practical engineering problem at {company}."


def draft_email(
    candidate: Dict[str, Any],
    ranked_founder: Dict[str, Any],
    step: str = "day0",
    use_local_llm: bool = False,
) -> Dict[str, Any]:
    startup = ranked_founder.get("startup") or {}
    match = ranked_founder.get("match") or {}
    spike = match.get("best_spike")
    shared_skills = [str(value) for value in (match.get("shared_skills") or []) if str(value).strip()]
    edges = match.get("edges") or []
    evidence = ranked_founder.get("evidence_sources") or []

    founder_first = _clean_first_name(ranked_founder.get("name", ""))
    candidate_name = (candidate.get("name") or "Candidate").strip()
    company = (startup.get("name") or "the selected startup").strip()
    sector = (startup.get("sector") or "technology").strip().lower()
    intro = _candidate_intro(candidate)
    work_sentence = _candidate_work_sentence(candidate, spike, company)
    link = next((str(value).strip() for value in (candidate.get("links") or []) if str(value).strip()), "")
    link_sentence = f"My profile and work samples are available here: {link}." if link else "I can share a short work sample if useful."

    clean_step = (step or "day0").strip().lower()
    aliases = {"initial": "day0", "followup": "day3"}
    clean_step = aliases.get(clean_step, clean_step)
    if clean_step not in {"day0", "short", "day3", "day7"}:
        clean_step = "day0"

    overlap = ""
    if shared_skills:
        overlap = (
            f"My listed skills include {', '.join(shared_skills[:3])}, which also appear in "
            f"{company}'s listed technical areas."
        )
    else:
        overlap = (
            f"I'm interested in learning how my background could be useful to a team working in {sector}."
        )

    if clean_step == "day3":
        subject = f"Re: Internship interest — {candidate_name} / {company}"
        body = (
            f"Hi {founder_first},\n\n"
            f"A short follow-up in case this is a better time to connect. {intro}. "
            f"I'm exploring internship opportunities with teams such as {company}.\n\n"
            f"{overlap} {link_sentence}\n\n"
            f"Would you be open to a brief conversation about whether there may be a suitable way to contribute?\n\n"
            f"Best,\n{candidate_name}"
        )
    elif clean_step == "day7":
        subject = f"One final note — {candidate_name} / {company}"
        body = (
            f"Hi {founder_first},\n\n"
            f"One final note in case a later time is more convenient. {intro}. "
            f"I'm still interested in internship opportunities with {company}.\n\n"
            f"{work_sentence} {overlap} {link_sentence}\n\n"
            f"Thank you for considering my note.\n\nBest,\n{candidate_name}"
        )
    elif clean_step == "short":
        subject = f"{candidate_name} — internship interest at {company}"
        body = (
            f"Hi {founder_first},\n\n"
            f"{intro}. I'm interested in {company} because I'm exploring opportunities in {sector}.\n\n"
            f"{work_sentence} {overlap}\n\n"
            f"Would you be open to a short conversation?\n\nBest,\n{candidate_name}"
        )
    else:
        clean_step = "day0"
        subject = f"Internship interest — {candidate_name} / {company}"
        body = (
            f"Hi {founder_first},\n\n"
            f"{intro}. I'm reaching out because I'm exploring internship opportunities with teams in {sector}, "
            f"and {company} is relevant to that interest.\n\n"
            f"{work_sentence} {overlap}\n\n"
            f"{link_sentence} Would you be open to a brief conversation about a possible way to contribute?\n\n"
            f"Best,\n{candidate_name}"
        )

    engine = "commonality-graph-synthesizer"
    if use_local_llm:
        prompt = (
            f"Write a concise professional internship outreach email under 155 words. "
            f"Use only these supplied facts: candidate introduction={intro}; candidate work={work_sentence}; "
            f"startup={company}; sector={sector}; verified profile overlap={', '.join(shared_skills) or 'none'}; "
            f"candidate link={link or 'none'}. Do not invent founder biography, metrics, funding, prior contact, "
            f"or achievements. Output only subject and body, with the subject first."
        )
        llm_result = _try_local_ollama(prompt)
        if llm_result:
            # Keep the deterministic subject to avoid model-generated unsupported facts.
            body = llm_result
            engine = "local-ollama"

    validation = validate_email_draft(subject, body, candidate, ranked_founder)
    return {
        "founder_id": ranked_founder["founder_id"],
        "sequence_step": clean_step,
        "engine": engine,
        "subject": subject,
        "body": body,
        "references": {
            "candidate_facts": [intro],
            "candidate_achievements": [spike] if spike else [],
            "founder_evidence": evidence,
            "shared_edges": edges[:4],
            "startup_facts": {"name": company, "sector": sector},
        },
        "validation": validation,
    }
