"""Explainable Match Ranker: Hybrid BM25 + TF-IDF RRF + Commonality Graph."""

from typing import Any, Dict, List

from .commonality_graph import build_commonalities
from .hybrid_retriever import (
    compute_bm25_scores,
    compute_tfidf_cosine_scores,
    reciprocal_rank_fusion,
)
from .normalizer import tokenize_with_aliases


def _fit_label(score: int) -> str:
    if score >= 75:
        return "Strong Fit"
    if score >= 50:
        return "Good Fit"
    if score >= 25:
        return "Partial Fit"
    if score > 0:
        return "Low Overlap"
    return "No Overlap"


def rank_matches(
    candidate: Dict[str, Any],
    startups: List[Dict[str, Any]],
    founders: List[Dict[str, Any]],
    evidence_sources: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    startup_map = {s["startup_id"]: s for s in startups}
    evidence_by_founder: Dict[str, List[Dict[str, Any]]] = {}
    for ev in evidence_sources:
        evidence_by_founder.setdefault(ev["founder_id"], []).append(ev)

    cand_doc = " ".join([
        candidate.get("raw_resume_text", ""),
        candidate.get("college", ""),
        " ".join(candidate.get("education_facts", [])),
        " ".join(candidate.get("past_companies", [])),
        candidate.get("role_headline", ""),
        candidate.get("hometown_answer", ""),
        candidate.get("outside_work_answer", ""),
        " ".join(candidate.get("skills", [])),
        " ".join(candidate.get("interests", [])),
        " ".join(
            f"{sp.get('title', '')} {sp.get('detail', '')} {' '.join(sp.get('keywords', []))}"
            for sp in candidate.get("spikes", [])
        ),
    ]).strip()
    cand_tokens = tokenize_with_aliases(cand_doc)

    founder_docs_tokens: List[List[str]] = []
    for f in founders:
        st = startup_map.get(f["startup_id"], {})
        evs = evidence_by_founder.get(f["founder_id"], [])
        f_doc = " ".join([
            f.get("name", ""),
            f.get("role", ""),
            f.get("pedigree", ""),
            f.get("founder_hook", ""),
            " ".join(f.get("experience", [])),
            st.get("name", ""),
            st.get("sector", ""),
            st.get("thesis", ""),
            " ".join(st.get("tech_stack", [])),
            " ".join(e.get("verified_claim", "") for e in evs),
        ])
        founder_docs_tokens.append(tokenize_with_aliases(f_doc))

    bm25_scores = compute_bm25_scores(cand_tokens, founder_docs_tokens)
    tfidf_scores = compute_tfidf_cosine_scores(cand_tokens, founder_docs_tokens)
    rrf_scores = reciprocal_rank_fusion(bm25_scores, tfidf_scores)

    ranked: List[Dict[str, Any]] = []
    for idx, f in enumerate(founders):
        st = startup_map.get(f["startup_id"], {})
        evs = evidence_by_founder.get(f["founder_id"], [])
        evidence_status = "sourced" if evs else "missing"

        commonality = build_commonalities(candidate, f, st, evs)

        if not cand_tokens or (
            bm25_scores[idx] <= 0.0
            and tfidf_scores[idx] <= 0.0
            and len(commonality["edges"]) == 0
        ):
            relative_score = 0
        else:
            stack_len = max(1, len(st.get("tech_stack", [])))
            skill_ratio = min(1.0, len(commonality["shared_skills"]) / min(4.0, stack_len))
            spike_bonus = min(1.0, commonality["spike_keyword_hits"] / 3.0)
            edge_bonus = min(1.0, len(commonality["edges"]) / 4.0)
            evidence_bonus = 0.05 if evs else 0.0

            raw_score = 100.0 * (
                0.45 * rrf_scores[idx]
                + 0.25 * skill_ratio
                + 0.15 * spike_bonus
                + 0.10 * edge_bonus
                + evidence_bonus
            )
            relative_score = max(0, min(99, round(raw_score)))

        ranked.append({
            **f,
            "startup": st,
            "evidence_sources": evs,
            "evidence_status": evidence_status,
            "match": {
                "relative_score": relative_score,
                "fit_label": _fit_label(relative_score),
                "reason": commonality["reason"],
                "shared_skills": commonality["shared_skills"],  # ONLY real overlap!
                "best_spike": commonality["best_spike"],
                "edges": commonality["edges"],
                "shared_domains": commonality["shared_domains"],
                "signals": {
                    "rrf": round(rrf_scores[idx], 4),
                    "bm25": round(bm25_scores[idx], 3),
                    "tfidf_cosine": round(tfidf_scores[idx], 4),
                },
            },
        })

    ranked.sort(key=lambda item: (-item["match"]["relative_score"], -len(item["evidence_sources"]), item["founder_id"]))
    return ranked
