"""Unit tests for BM25, TF-IDF, RRF, Commonality Graph, and Ranker honesty."""

from core.intelligence import build_commonalities, rank_matches
from core.intelligence.hybrid_retriever import (
    compute_bm25_scores,
    compute_tfidf_cosine_scores,
    reciprocal_rank_fusion,
)
from core.intelligence.normalizer import tokenize_with_aliases


SAMPLE_STARTUPS = [
    {
        "startup_id": "st_1",
        "name": "AgentBox",
        "domain": "agentbox.in",
        "sector": "Agent Infra",
        "city": "Bengaluru",
        "stage": "Seed",
        "thesis": "Isolated Python sandboxes and FastAPI tool execution for AI agents.",
        "tech_stack": ["Python", "FastAPI", "Agents", "PostgreSQL"],
    },
    {
        "startup_id": "st_2",
        "name": "BioScan",
        "domain": "bioscan.in",
        "sector": "MedTech",
        "city": "Mumbai",
        "stage": "Series A",
        "thesis": "3D CT medical imaging diagnostics using PyTorch and DINOv2.",
        "tech_stack": ["PyTorch", "DINOv2", "Computer Vision"],
    },
]

SAMPLE_FOUNDERS = [
    {
        "founder_id": "f_1",
        "startup_id": "st_1",
        "name": "Vikram Sen",
        "role": "Co-Founder & CTO",
        "pedigree": "IIT Bombay Alum",
        "founder_hook": "Building isolated agent sandboxes in Python.",
        "experience": ["CTO at AgentBox"],
    },
    {
        "founder_id": "f_2",
        "startup_id": "st_2",
        "name": "Dr. Kavita Nair",
        "role": "Founder & CEO",
        "pedigree": "Clinical Imaging Researcher",
        "founder_hook": "Deploying CT radiology models.",
        "experience": ["CEO at BioScan"],
    },
]

SAMPLE_EVIDENCE = [
    {
        "evidence_id": "ev_1",
        "founder_id": "f_1",
        "startup_id": "st_1",
        "source_title": "AgentBox Engineering Blog",
        "source_url": "https://agentbox.in/blog",
        "verified_claim": "Built Python sandboxes for AI agents.",
    }
]


def test_bm25_tfidf_rrf_and_zero_signal_behavior():
    docs = [tokenize_with_aliases("python fastapi agent sandbox"), tokenize_with_aliases("medical imaging pytorch")]
    q_match = tokenize_with_aliases("python fastapi")
    bm25 = compute_bm25_scores(q_match, docs)
    tfidf = compute_tfidf_cosine_scores(q_match, docs)
    assert bm25[0] > bm25[1]
    assert tfidf[0] > tfidf[1]

    q_unrelated = tokenize_with_aliases("culinary pastry baking")
    assert reciprocal_rank_fusion(compute_bm25_scores(q_unrelated, docs), compute_tfidf_cosine_scores(q_unrelated, docs)) == [0.0, 0.0]


def test_positive_vs_unrelated_and_empty_profile_ranking():
    relevant_candidate = {
        "name": "Arjun Das",
        "college": "IIT Delhi",
        "skills": ["Python", "FastAPI", "PostgreSQL"],
        "raw_resume_text": "Built Python FastAPI microservices and AI agent tools at IIT Delhi.",
        "spikes": [],
    }
    ranked_pos = rank_matches(relevant_candidate, SAMPLE_STARTUPS, SAMPLE_FOUNDERS, SAMPLE_EVIDENCE)
    assert ranked_pos[0]["founder_id"] == "f_1"
    assert ranked_pos[0]["match"]["relative_score"] > ranked_pos[1]["match"]["relative_score"]
    # Only genuine shared skills (NOT BioScan's PyTorch/DINOv2!)
    assert set(ranked_pos[0]["match"]["shared_skills"]).issubset({"Python", "FastAPI", "PostgreSQL"})
    assert ranked_pos[1]["match"]["shared_skills"] == []
    # Missing evidence for f_2 must NOT be fabricated
    assert ranked_pos[1]["evidence_status"] == "missing"
    assert ranked_pos[1]["evidence_sources"] == []

    # Unrelated candidate must receive 0 score (no artificial minimum of 40)
    unrelated_candidate = {
        "name": "Chef Kabir",
        "college": "Culinary Institute",
        "skills": ["Pastry", "Sourdough"],
        "raw_resume_text": "Managed commercial bakery operations and menu pricing.",
        "spikes": [],
    }
    ranked_neg = rank_matches(unrelated_candidate, SAMPLE_STARTUPS, SAMPLE_FOUNDERS, SAMPLE_EVIDENCE)
    assert all(item["match"]["relative_score"] == 0 for item in ranked_neg)
    assert all(item["match"]["shared_skills"] == [] for item in ranked_neg)

    # Empty profile must also return 0 and be deterministic
    empty_ranked_1 = rank_matches({}, SAMPLE_STARTUPS, SAMPLE_FOUNDERS, SAMPLE_EVIDENCE)
    empty_ranked_2 = rank_matches({}, SAMPLE_STARTUPS, SAMPLE_FOUNDERS, SAMPLE_EVIDENCE)
    assert [r["founder_id"] for r in empty_ranked_1] == [r["founder_id"] for r in empty_ranked_2]
    assert all(item["match"]["relative_score"] == 0 for item in empty_ranked_1)


def test_alumni_bridge_requires_concrete_shared_institution():
    cand = {"college": "Delhi Technological University", "skills": ["Python"], "raw_resume_text": "Indian tech developer"}
    comm = build_commonalities(cand, SAMPLE_FOUNDERS[0], SAMPLE_STARTUPS[0], SAMPLE_EVIDENCE)
    assert not any(e["connection_type"] == "alumni_connection" for e in comm["edges"])
