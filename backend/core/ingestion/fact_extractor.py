"""Structured CV Fact Extractor: Education, Experience, Skills, Interests, Projects, Links, Spikes."""

from functools import lru_cache
import json
import re
from typing import Any, Dict, List

from core.config import DEFAULT_TAXONOMY_JSON
from .resume_parser import segment_sections
from .spike_miner import mine_proof_of_work_spikes

NON_NAME_HEADINGS = {
    "resume", "curriculum", "vitae", "cv", "education", "experience", "projects",
    "skills", "summary", "objective", "profile", "software", "engineer", "developer",
    "undergraduate", "graduate", "student", "researcher", "intern", "scientist",
    "computer", "science", "artificial", "intelligence", "data", "full", "stack",
    "backend", "frontend", "machine", "learning", "btech", "mtech", "bachelor", "master",
}


@lru_cache(maxsize=1)
def _load_taxonomy() -> Dict[str, Any]:
    with open(DEFAULT_TAXONOMY_JSON, "r", encoding="utf-8") as f:
        return json.load(f)


def _extract_email(text: str) -> str:
    m = re.search(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", text or "")
    return m.group(0) if m else ""


def _extract_links(text: str) -> List[str]:
    found = re.findall(
        r"(?:https?://)?(?:github\.com|linkedin\.com/in)/[A-Za-z0-9_.-]+",
        text or "",
        re.I,
    )
    return list(dict.fromkeys(found))


def _extract_name(text: str, email: str) -> str:
    for line in (text or "").splitlines()[:8]:
        clean = line.strip()
        if not clean:
            continue
        first_chunk = re.split(r"[|•·,\-]", clean)[0].strip()
        words = first_chunk.split()
        if 2 <= len(words) <= 4 and all(re.match(r"^[A-Za-z.]+$", w) for w in words):
            lower_words = {w.lower().strip(".") for w in words}
            if lower_words & NON_NAME_HEADINGS:
                continue
            return first_chunk
    if email:
        local = email.split("@")[0]
        parts = [p.capitalize() for p in re.split(r"[._-]+", local) if p.isalpha() and len(p) > 1]
        if parts:
            return " ".join(parts[:2])
    return ""


def _extract_education(raw_text: str, sections: Dict[str, List[str]]) -> List[str]:
    edu_lines = [l.lstrip("-*• ").strip() for l in sections.get("education", []) if l.strip()]
    if edu_lines:
        return edu_lines[:4]
    edu_pattern = re.compile(
        r"(?:IIT|NIT|BITS|IIIT|IIM|University|Institute of Technology|College|B\.Tech|M\.Tech|B\.E\.|B\.Sc|BCA|MCA|MBA)[^\n|]*",
        re.I,
    )
    matches = [m.group(0).strip(" .,-") for m in edu_pattern.finditer(raw_text or "")]
    return list(dict.fromkeys(matches))[:3]


def _extract_past_companies(raw_text: str, sections: Dict[str, List[str]]) -> List[str]:
    candidates: List[str] = []
    exp_lines = sections.get("experience", [])
    for line in exp_lines:
        clean = line.lstrip("-•* ").strip()
        if not clean:
            continue
        m = re.search(r"(?:at|@)\s+([A-Z][A-Za-z0-9.&\- ]{2,35})", clean)
        if m:
            comp = m.group(1).strip(" .,-:")
            if comp and comp not in candidates:
                candidates.append(comp)
        elif len(clean) <= 75 and not re.search(r"^(built|engineered|developed|designed|led|implemented)\b", clean, re.I):
            role_part = clean.split(":")[0].strip()
            if role_part and role_part not in candidates:
                candidates.append(role_part)

    if not candidates:
        for line in (raw_text or "").splitlines():
            m = re.search(r"(?:intern|engineer|researcher|developer|analyst|fellow)\s+(?:at|@)\s+([A-Z][A-Za-z0-9.&\- ]{2,30})", line, re.I)
            if m:
                comp = m.group(1).strip(" .,-:")
                if comp and comp not in candidates:
                    candidates.append(comp)
    return candidates[:6]


def _extract_projects(sections: Dict[str, List[str]]) -> List[str]:
    projects: List[str] = []
    for line in sections.get("projects", []):
        clean = line.lstrip("-*• ").strip()
        if len(clean) >= 12:
            projects.append(clean[:180])
    return projects[:6]


def _extract_skills(raw_text: str, taxonomy: Dict[str, Any]) -> List[str]:
    text = raw_text or ""
    lower_text = text.lower()
    detected: List[str] = []
    for skill in taxonomy.get("skill_catalog", []):
        sk_lower = skill.lower()
        pattern = r"(?<![a-z0-9+#])" + re.escape(sk_lower) + r"(?![a-z0-9+#])"
        if re.search(pattern, lower_text):
            detected.append(skill)
    return list(dict.fromkeys(detected))


def _extract_explicit_interests(user_answers: str, sections: Dict[str, List[str]], taxonomy: Dict[str, Any]) -> List[str]:
    combined = f"{user_answers} {' '.join(sections.get('header', []))}".lower()
    explicit: List[str] = []
    for kw in taxonomy.get("interest_keywords", []):
        if kw.lower() in combined:
            explicit.append(kw)
    return list(dict.fromkeys(explicit))


def _infer_interests(raw_text: str, user_answers: str, skills: List[str], taxonomy: Dict[str, Any]) -> List[str]:
    combined = f"{raw_text} {user_answers} {' '.join(skills)}".lower()
    cluster_labels = {
        "agent_infra": "AI Agents & DevTools",
        "rag_nlp": "Applied LLMs & Search",
        "data_engineering": "Data Infrastructure",
        "vision_deeptech": "Computer Vision & DeepTech",
        "systems_security": "Systems & Security",
        "fintech_saas": "B2B SaaS & FinTech",
    }
    scored: List[tuple] = []
    for key, keywords in taxonomy.get("domain_clusters", {}).items():
        hits = sum(
            1 for kw in keywords
            if re.search(r"(?<![a-z0-9])" + re.escape(kw.lower()) + r"(?![a-z0-9])", combined)
        )
        if hits >= 2:
            scored.append((hits, cluster_labels.get(key, key)))
    scored.sort(reverse=True)
    return [label for _, label in scored[:4]]


def extract_structured_facts(raw_text: str, user_answers: str = "") -> Dict[str, Any]:
    taxonomy = _load_taxonomy()
    sections = segment_sections(raw_text)
    email = _extract_email(raw_text)
    name = _extract_name(raw_text, email)
    education_facts = _extract_education(raw_text, sections)
    past_companies = _extract_past_companies(raw_text, sections)
    projects = _extract_projects(sections)
    skills = _extract_skills(f"{raw_text}\n{user_answers}", taxonomy)
    explicit_interests = _extract_explicit_interests(user_answers, sections, taxonomy)
    inferred_interests = [
        inf for inf in _infer_interests(raw_text, user_answers, skills, taxonomy)
        if inf not in explicit_interests
    ]
    spike_candidates = sections.get("projects", []) + sections.get("experience", []) + sections.get("achievements", [])
    spikes = mine_proof_of_work_spikes(raw_text, spike_candidates or None)
    if not spikes:
        spikes = mine_proof_of_work_spikes(raw_text)
    links = _extract_links(raw_text)

    return {
        "name": name,
        "email": email,
        "education": " · ".join(education_facts[:2])[:180],
        "education_facts": education_facts,
        "past_companies": past_companies,
        "projects": projects,
        "detected_skills": skills,
        "explicit_interests": explicit_interests,
        "inferred_interests": inferred_interests,
        "interests": list(dict.fromkeys(explicit_interests + inferred_interests)),
        "spikes": spikes,
        "links": links,
        "quantified_bullets": [s["detail"] for s in spikes],
        "line_count": len((raw_text or "").splitlines()),
    }


def build_candidate_profile(payload: Dict[str, Any]) -> Dict[str, Any]:
    raw_text = payload.get("raw_resume_text", "")
    user_answers = f"{payload.get('hometown_answer', '')} {payload.get('outside_work_answer', '')}"
    facts = extract_structured_facts(raw_text, user_answers)

    skills = (
        payload["skills"]
        if payload.get("skills") is not None and len(payload.get("skills", [])) > 0
        else facts["detected_skills"]
    )
    education_facts = payload.get("education_facts") or facts["education_facts"]
    college = (payload.get("college") or "").strip() or facts["education"]
    past_companies = (
        payload["past_companies"]
        if payload.get("past_companies") is not None and len(payload.get("past_companies", [])) > 0
        else facts["past_companies"]
    )
    explicit_interests = payload.get("explicit_interests") or payload.get("interests") or facts["explicit_interests"]
    inferred_interests = payload.get("inferred_interests") if payload.get("inferred_interests") is not None else facts["inferred_interests"]

    # Respect user-edited spikes if provided; otherwise use genuine mined spikes (never fabricate!)
    spikes = payload["spikes"] if "spikes" in payload and payload["spikes"] is not None else facts["spikes"]

    return {
        "profile_id": payload.get("profile_id") or "cand_active",
        "name": (payload.get("name") or "").strip() or facts["name"],
        "email": (payload.get("email") or "").strip() or facts["email"],
        "college": college,
        "education_facts": education_facts,
        "role_headline": (payload.get("role_headline") or "").strip() or (past_companies[0] if past_companies else ""),
        "distinctions": (payload.get("distinctions") or "").strip(),
        "hometown_answer": (payload.get("hometown_answer") or "").strip(),
        "outside_work_answer": (payload.get("outside_work_answer") or "").strip(),
        "raw_resume_text": raw_text,
        "skills": list(dict.fromkeys(skills)),
        "spikes": spikes,
        "explicit_interests": list(dict.fromkeys(explicit_interests)),
        "inferred_interests": list(dict.fromkeys(inferred_interests)),
        "interests": list(dict.fromkeys(list(explicit_interests) + list(inferred_interests))),
        "past_companies": past_companies,
        "links": payload.get("links") or facts["links"],
    }
