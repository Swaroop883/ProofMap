"""Bipartite Commonality Graph & Bridge Selector (Candidate -> Commonality -> Founder/Startup)."""

import re
from typing import Any, Dict, List

from .normalizer import load_taxonomy


def _has_token(text: str, token: str) -> bool:
    return bool(re.search(r"(?<![a-z0-9+#])" + re.escape(token.lower()) + r"(?![a-z0-9+#])", (text or "").lower()))




# Institution aliases are deliberately specific. Generic acronyms such as
# "IIT" or "NIT" are not enough to claim an alumni connection.
_INSTITUTION_ALIASES = {
    "IIT Bombay": ("iit bombay", "indian institute of technology bombay", "iitb"),
    "IIT Delhi": ("iit delhi", "indian institute of technology delhi", "iitd"),
    "IIT Madras": ("iit madras", "indian institute of technology madras", "iitm"),
    "IIT Kanpur": ("iit kanpur", "indian institute of technology kanpur", "iitk"),
    "IIT Kharagpur": ("iit kharagpur", "indian institute of technology kharagpur", "iitkgp"),
    "IIT Roorkee": ("iit roorkee", "indian institute of technology roorkee"),
    "IIT Guwahati": ("iit guwahati", "indian institute of technology guwahati"),
    "IIT Hyderabad": ("iit hyderabad", "indian institute of technology hyderabad"),
    "NIT Trichy": ("nit trichy", "national institute of technology tiruchirappalli", "nit tiruchirappalli"),
    "NIT Warangal": ("nit warangal", "national institute of technology warangal"),
    "NIT Surathkal": ("nit surathkal", "nitk", "national institute of technology karnataka"),
    "NIT Calicut": ("nit calicut", "national institute of technology calicut"),
    "NIT Rourkela": ("nit rourkela", "national institute of technology rourkela"),
    "NIT Durgapur": ("nit durgapur", "national institute of technology durgapur"),
    "NIT Silchar": ("nit silchar", "national institute of technology silchar"),
    "MNIT Jaipur": ("mnit jaipur", "malaviya national institute of technology jaipur"),
    "MNNIT Allahabad": ("mnnit allahabad", "motilal nehru national institute of technology"),
    "VNIT Nagpur": ("vnit nagpur", "visvesvaraya national institute of technology"),
    "BITS Pilani": ("bits pilani", "birla institute of technology and science pilani"),
    "IIIT Hyderabad": ("iiit hyderabad", "international institute of information technology hyderabad"),
    "IIIT Bangalore": ("iiit bangalore", "international institute of information technology bangalore"),
    "IIIT Delhi": ("iiit delhi", "indraprastha institute of information technology"),
    "IIM Ahmedabad": ("iim ahmedabad", "indian institute of management ahmedabad"),
    "IIM Bangalore": ("iim bangalore", "indian institute of management bangalore"),
    "IIM Calcutta": ("iim calcutta", "indian institute of management calcutta"),
    "IIM Lucknow": ("iim lucknow", "indian institute of management lucknow"),
}


def _known_institutions(text: str) -> set[str]:
    normalized = re.sub(r"[^a-z0-9]+", " ", (text or "").lower()).strip()
    found: set[str] = set()
    for canonical, aliases in _INSTITUTION_ALIASES.items():
        for alias in aliases:
            alias_norm = re.sub(r"[^a-z0-9]+", " ", alias.lower()).strip()
            if re.search(r"(?<![a-z0-9])" + re.escape(alias_norm) + r"(?![a-z0-9])", normalized):
                found.add(canonical)
                break
    return found


def build_commonalities(
    candidate: Dict[str, Any],
    founder: Dict[str, Any],
    startup: Dict[str, Any],
    evidence_list: List[Dict[str, Any]],
) -> Dict[str, Any]:
    taxonomy = load_taxonomy()
    aliases = taxonomy.get("skill_aliases", {})

    cand_skills_list = [s for s in (candidate.get("skills") or []) if s.strip()]
    cand_skills_norm = {s.lower() for s in cand_skills_list}
    cand_edu_text = " ".join([
        candidate.get("college", ""),
        " ".join(candidate.get("education_facts", [])),
        candidate.get("hometown_answer", ""),
    ])
    cand_research_text = " ".join([
        candidate.get("raw_resume_text", ""),
        candidate.get("role_headline", ""),
        candidate.get("distinctions", ""),
        candidate.get("outside_work_answer", ""),
    ])
    cand_all_text = f"{cand_edu_text} {cand_research_text} {' '.join(cand_skills_list)} {' '.join(candidate.get('interests', []))}"

    ev_claims = " ".join(e.get("verified_claim", "") for e in evidence_list)
    founder_text = " ".join([
        founder.get("pedigree", ""),
        founder.get("founder_hook", ""),
        " ".join(founder.get("experience", [])),
        startup.get("thesis", ""),
        startup.get("sector", ""),
        " ".join(startup.get("tech_stack", [])),
        ev_claims,
    ])

    edges: List[Dict[str, Any]] = []

    # 1. Genuine Shared Technical Stack (only when candidate actually has the skill)
    shared_skills: List[str] = []
    for tech in startup.get("tech_stack", []):
        tl = tech.lower()
        alias_expanded = aliases.get(tl, "")
        matched = (
            tl in cand_skills_norm
            or _has_token(cand_all_text, tl)
            or (alias_expanded and _has_token(cand_all_text, alias_expanded))
        )
        if matched and tech not in shared_skills:
            shared_skills.append(tech)
            edges.append({
                "connection_type": "shared_technical_stack",
                "matched_value": tech,
                "candidate_evidence": f"Listed in your skills/resume ({tech})",
                "founder_evidence": f"Used in {startup.get('name', 'startup')}'s stack",
                "confidence": 0.9,
            })

    # 2. Quantified Proof-of-Work / Similar Engineering Project alignment
    spikes = candidate.get("spikes") or []
    best_spike: Dict[str, Any] | None = None
    best_hits = 0
    for sp in spikes:
        hits = sum(1 for kw in sp.get("keywords", []) if len(kw) >= 3 and _has_token(founder_text, kw))
        if hits > best_hits:
            best_hits = hits
            best_spike = sp

    if best_spike and best_hits > 0:
        edges.append({
            "connection_type": "similar_engineering_project",
            "matched_value": best_spike.get("title", ""),
            "candidate_evidence": best_spike.get("detail") or best_spike.get("title", ""),
            "founder_evidence": founder.get("founder_hook") or startup.get("thesis", ""),
            "confidence": round(min(0.95, 0.55 + 0.1 * best_hits), 2),
        })

    # 3. Exact institution match only. Shared acronyms (e.g. NIT) are not
    # evidence that two people attended the same campus.
    founder_education_text = " ".join([
        founder.get("pedigree", ""),
        " ".join(founder.get("experience", [])),
        ev_claims,
    ])
    candidate_institutions = _known_institutions(cand_edu_text)
    founder_institutions = _known_institutions(founder_education_text)
    common_institutions = sorted(candidate_institutions & founder_institutions)
    if common_institutions:
        institution = common_institutions[0]
        edges.append({
            "connection_type": "alumni_connection",
            "matched_value": f"{institution} alumni network",
            "candidate_evidence": candidate.get("college") or "Listed in your education",
            "founder_evidence": founder.get("pedigree") or "Founder background",
            "confidence": 0.85,
        })

    # 4. Research / Open-source similarities (only when evidenced on both sides)
    if any(_has_token(cand_all_text, t) for t in ("research", "lab", "arxiv", "paper", "publication")) and any(
        _has_token(founder_text, t) for t in ("research", "arxiv", "faculty", "lab", "model", "clinical")
    ):
        edges.append({
            "connection_type": "research_similarity",
            "matched_value": "Applied research background",
            "candidate_evidence": "Research experience in your profile",
            "founder_evidence": founder.get("pedigree") or founder.get("founder_hook", ""),
            "confidence": 0.78,
        })

    if any(_has_token(cand_all_text, t) for t in ("open source", "open-source", "gssoc", "gsoc", "github")) and any(
        _has_token(founder_text, t) for t in ("open-source", "open source", "github")
    ):
        edges.append({
            "connection_type": "open_source",
            "matched_value": "Open-source engineering",
            "candidate_evidence": "Open-source work in your profile",
            "founder_evidence": founder.get("founder_hook") or startup.get("thesis", ""),
            "confidence": 0.82,
        })

    # 5. Common Domain Interests / Startup Thesis Alignment
    shared_domains: List[str] = []
    for cluster, keywords in taxonomy.get("domain_clusters", {}).items():
        cand_hits = [kw for kw in keywords if _has_token(cand_all_text, kw)]
        f_hits = [kw for kw in keywords if _has_token(founder_text, kw)]
        if len(cand_hits) >= 1 and len(f_hits) >= 2:
            domain_label = cluster.replace("_", " ").title()
            shared_domains.append(domain_label)
            edges.append({
                "connection_type": "domain_interest_alignment",
                "matched_value": domain_label,
                "candidate_evidence": f"Aligned with {', '.join(cand_hits[:2])}",
                "founder_evidence": startup.get("thesis", ""),
                "confidence": 0.72,
            })

    edges.sort(key=lambda e: (-e["confidence"], e["connection_type"], e["matched_value"]))

    # Build 1-2 strongest human-readable connections (never fabricate)
    top_reasons: List[str] = []
    seen_types = set()
    for edge in edges:
        ct = edge["connection_type"]
        if ct in seen_types:
            continue
        if ct == "shared_technical_stack":
            top_reasons.append(f"Shared stack in {', '.join(shared_skills[:3])}")
            seen_types.add(ct)
        elif ct == "similar_engineering_project":
            top_reasons.append(f"Your {edge['matched_value']} aligns with {startup.get('name', 'their')} focus")
            seen_types.add(ct)
        elif ct == "alumni_connection":
            top_reasons.append(f"Shared {edge['matched_value']}")
            seen_types.add(ct)
        elif ct == "open_source":
            top_reasons.append("Shared open-source engineering background")
            seen_types.add(ct)
        elif ct == "research_similarity":
            top_reasons.append("Shared applied research background")
            seen_types.add(ct)
        elif ct == "domain_interest_alignment":
            top_reasons.append(f"Aligned interest in {edge['matched_value']}")
            seen_types.add(ct)
        if len(top_reasons) >= 2:
            break

    if not top_reasons:
        if not cand_all_text.strip():
            reason = "Add your skills or resume details to see why this founder matches you."
        else:
            reason = f"No direct skill or background overlap detected with {startup.get('name', 'this startup')}."
    else:
        reason = " · ".join(top_reasons)

    return {
        "shared_skills": shared_skills,
        "best_spike": best_spike,
        "spike_keyword_hits": best_hits,
        "shared_domains": shared_domains,
        "edges": edges,
        "reason": reason,
    }
