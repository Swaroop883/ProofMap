"""SQLite repositories using non-destructive UPSERT operations.

Avoid SQLite's INSERT OR REPLACE for parent records: REPLACE deletes the
existing row before inserting it, which can trigger ON DELETE CASCADE and
silently remove linked founders, evidence, or outreach history.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from core.config import CANONICAL_TRACKER_STATUSES, DEFAULT_DB_PATH
from .schema import get_connection, init_schema


def _now_utc() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="microseconds")


def _json_list(value: Any) -> str:
    return json.dumps(value if isinstance(value, list) else [], ensure_ascii=False)


def _decode_candidate(row: Any) -> Dict[str, Any]:
    data = dict(row)
    data["education_facts"] = json.loads(data.pop("education_json", None) or "[]")
    data["past_companies"] = json.loads(data.pop("past_companies_json", None) or "[]")
    data["skills"] = json.loads(data.pop("skills_json", None) or "[]")
    explicit = json.loads(data.pop("explicit_interests_json", None) or "[]")
    inferred = json.loads(data.pop("inferred_interests_json", None) or "[]")
    legacy = json.loads(data.pop("interests_json", None) or "[]")
    data["explicit_interests"] = explicit or legacy
    data["inferred_interests"] = inferred
    data["interests"] = list(dict.fromkeys(data["explicit_interests"] + inferred))
    data["spikes"] = json.loads(data.pop("spikes_json", None) or "[]")
    data["links"] = json.loads(data.pop("links_json", None) or "[]")
    return data


class CandidateRepository:
    @staticmethod
    def get_active(db_path: str = DEFAULT_DB_PATH) -> Optional[Dict[str, Any]]:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            row = conn.execute(
                "SELECT * FROM candidate_profiles ORDER BY updated_at DESC, profile_id DESC LIMIT 1"
            ).fetchone()
            return _decode_candidate(row) if row else None

    @staticmethod
    def get_by_id(profile_id: str, db_path: str = DEFAULT_DB_PATH) -> Optional[Dict[str, Any]]:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            row = conn.execute(
                "SELECT * FROM candidate_profiles WHERE profile_id = ?", (profile_id,)
            ).fetchone()
            return _decode_candidate(row) if row else None

    @staticmethod
    def upsert(profile: Dict[str, Any], db_path: str = DEFAULT_DB_PATH) -> Dict[str, Any]:
        init_schema(db_path)
        profile_id = (profile.get("profile_id") or "cand_active").strip()
        if not profile_id:
            raise ValueError("profile_id cannot be empty")

        explicit = profile.get("explicit_interests") or profile.get("interests") or []
        inferred = profile.get("inferred_interests") or []
        now = _now_utc()
        values = (
            profile_id,
            (profile.get("name") or "").strip(),
            (profile.get("email") or "").strip(),
            (profile.get("college") or "").strip(),
            (profile.get("role_headline") or "").strip(),
            (profile.get("distinctions") or "").strip(),
            (profile.get("hometown_answer") or "").strip(),
            (profile.get("outside_work_answer") or "").strip(),
            profile.get("raw_resume_text") or "",
            _json_list(profile.get("education_facts")),
            _json_list(profile.get("past_companies")),
            _json_list(profile.get("skills")),
            _json_list(explicit),
            _json_list(inferred),
            _json_list(list(dict.fromkeys(explicit + inferred))),
            _json_list(profile.get("spikes")),
            _json_list(profile.get("links")),
            now,
        )
        with get_connection(db_path) as conn:
            conn.execute(
                """
                INSERT INTO candidate_profiles (
                    profile_id, name, email, college, role_headline, distinctions,
                    hometown_answer, outside_work_answer, raw_resume_text,
                    education_json, past_companies_json, skills_json,
                    explicit_interests_json, inferred_interests_json, interests_json,
                    spikes_json, links_json, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(profile_id) DO UPDATE SET
                    name=excluded.name,
                    email=excluded.email,
                    college=excluded.college,
                    role_headline=excluded.role_headline,
                    distinctions=excluded.distinctions,
                    hometown_answer=excluded.hometown_answer,
                    outside_work_answer=excluded.outside_work_answer,
                    raw_resume_text=excluded.raw_resume_text,
                    education_json=excluded.education_json,
                    past_companies_json=excluded.past_companies_json,
                    skills_json=excluded.skills_json,
                    explicit_interests_json=excluded.explicit_interests_json,
                    inferred_interests_json=excluded.inferred_interests_json,
                    interests_json=excluded.interests_json,
                    spikes_json=excluded.spikes_json,
                    links_json=excluded.links_json,
                    updated_at=excluded.updated_at
                """,
                values,
            )
        saved = CandidateRepository.get_by_id(profile_id, db_path)
        return saved or {**profile, "profile_id": profile_id}


class DirectoryRepository:
    @staticmethod
    def list_startups(db_path: str = DEFAULT_DB_PATH) -> List[Dict[str, Any]]:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            rows = conn.execute("SELECT * FROM startups ORDER BY name COLLATE NOCASE").fetchall()
            result: List[Dict[str, Any]] = []
            for row in rows:
                item = dict(row)
                item["tech_stack"] = json.loads(item.pop("tech_stack_json", None) or "[]")
                result.append(item)
            return result

    @staticmethod
    def list_founders(db_path: str = DEFAULT_DB_PATH) -> List[Dict[str, Any]]:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            rows = conn.execute("SELECT * FROM founders ORDER BY name COLLATE NOCASE").fetchall()
            result: List[Dict[str, Any]] = []
            for row in rows:
                item = dict(row)
                item["experience"] = json.loads(item.pop("experience_json", None) or "[]")
                result.append(item)
            return result

    @staticmethod
    def get_founder_by_id(founder_id: str, db_path: str = DEFAULT_DB_PATH) -> Optional[Dict[str, Any]]:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            row = conn.execute("SELECT * FROM founders WHERE founder_id = ?", (founder_id,)).fetchone()
            if not row:
                return None
            item = dict(row)
            item["experience"] = json.loads(item.pop("experience_json", None) or "[]")
            return item

    @staticmethod
    def find_startup_by_domain_or_name(
        domain: str, name: str, db_path: str = DEFAULT_DB_PATH
    ) -> Optional[Dict[str, Any]]:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            row = conn.execute(
                """SELECT * FROM startups
                   WHERE LOWER(domain) = LOWER(?) OR LOWER(name) = LOWER(?)
                   ORDER BY CASE WHEN LOWER(domain) = LOWER(?) THEN 0 ELSE 1 END
                   LIMIT 1""",
                (domain.strip(), name.strip(), domain.strip()),
            ).fetchone()
            if not row:
                return None
            item = dict(row)
            item["tech_stack"] = json.loads(item.pop("tech_stack_json", None) or "[]")
            return item

    @staticmethod
    def find_founder_duplicate(
        name: str, startup_id: str, db_path: str = DEFAULT_DB_PATH
    ) -> Optional[Dict[str, Any]]:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            row = conn.execute(
                "SELECT * FROM founders WHERE startup_id = ? AND LOWER(name) = LOWER(?) LIMIT 1",
                (startup_id, name.strip()),
            ).fetchone()
            return dict(row) if row else None

    @staticmethod
    def upsert_startup(startup: Dict[str, Any], db_path: str = DEFAULT_DB_PATH) -> None:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            conn.execute(
                """
                INSERT INTO startups (
                    startup_id, name, domain, sector, city, stage, thesis,
                    tech_stack_json, source_url, origin
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(startup_id) DO UPDATE SET
                    name=excluded.name,
                    domain=excluded.domain,
                    sector=excluded.sector,
                    city=excluded.city,
                    stage=excluded.stage,
                    thesis=excluded.thesis,
                    tech_stack_json=excluded.tech_stack_json,
                    source_url=excluded.source_url,
                    origin=excluded.origin
                """,
                (
                    startup["startup_id"], startup["name"], startup["domain"],
                    startup.get("sector", ""), startup.get("city", ""),
                    startup.get("stage", ""), startup.get("thesis", ""),
                    _json_list(startup.get("tech_stack")), startup.get("source_url", ""),
                    startup.get("origin", "user"),
                ),
            )

    @staticmethod
    def upsert_founder(founder: Dict[str, Any], db_path: str = DEFAULT_DB_PATH) -> None:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            conn.execute(
                """
                INSERT INTO founders (
                    founder_id, startup_id, name, role, role_category, pedigree,
                    public_email, inferred_email, email_pattern, email_status,
                    email_source, email_confidence, founder_hook, why_work_here,
                    experience_json, origin
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(founder_id) DO UPDATE SET
                    startup_id=excluded.startup_id,
                    name=excluded.name,
                    role=excluded.role,
                    role_category=excluded.role_category,
                    pedigree=excluded.pedigree,
                    public_email=excluded.public_email,
                    inferred_email=excluded.inferred_email,
                    email_pattern=excluded.email_pattern,
                    email_status=excluded.email_status,
                    email_source=excluded.email_source,
                    email_confidence=excluded.email_confidence,
                    founder_hook=excluded.founder_hook,
                    why_work_here=excluded.why_work_here,
                    experience_json=excluded.experience_json,
                    origin=excluded.origin
                """,
                (
                    founder["founder_id"], founder["startup_id"], founder["name"],
                    founder.get("role", ""), founder.get("role_category", "Founder"),
                    founder.get("pedigree", ""), founder.get("public_email", ""),
                    founder.get("inferred_email", ""), founder.get("email_pattern", ""),
                    founder.get("email_status", "unknown"), founder.get("email_source", ""),
                    float(founder.get("email_confidence", 0.0)), founder.get("founder_hook", ""),
                    founder.get("why_work_here", ""), _json_list(founder.get("experience")),
                    founder.get("origin", "user"),
                ),
            )


class EvidenceRepository:
    @staticmethod
    def list_all(db_path: str = DEFAULT_DB_PATH) -> List[Dict[str, Any]]:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            return [dict(row) for row in conn.execute("SELECT * FROM evidence_sources").fetchall()]

    @staticmethod
    def list_by_founder(founder_id: str, db_path: str = DEFAULT_DB_PATH) -> List[Dict[str, Any]]:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            return [
                dict(row) for row in conn.execute(
                    "SELECT * FROM evidence_sources WHERE founder_id = ? ORDER BY date_checked DESC",
                    (founder_id,),
                ).fetchall()
            ]

    @staticmethod
    def upsert(evidence: Dict[str, Any], db_path: str = DEFAULT_DB_PATH) -> None:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            conn.execute(
                """
                INSERT INTO evidence_sources (
                    evidence_id, founder_id, startup_id, source_type, source_title,
                    source_url, verified_claim, verification_method,
                    publication_date, date_checked, origin
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(evidence_id) DO UPDATE SET
                    founder_id=excluded.founder_id,
                    startup_id=excluded.startup_id,
                    source_type=excluded.source_type,
                    source_title=excluded.source_title,
                    source_url=excluded.source_url,
                    verified_claim=excluded.verified_claim,
                    verification_method=excluded.verification_method,
                    publication_date=excluded.publication_date,
                    date_checked=excluded.date_checked,
                    origin=excluded.origin
                """,
                (
                    evidence["evidence_id"], evidence["founder_id"], evidence["startup_id"],
                    evidence.get("source_type", ""), evidence.get("source_title", ""),
                    evidence.get("source_url", ""), evidence.get("verified_claim", ""),
                    evidence.get("verification_method", ""), evidence.get("publication_date", ""),
                    evidence.get("date_checked", ""), evidence.get("origin", "user"),
                ),
            )


class TrackerRepository:
    @staticmethod
    def list_all(db_path: str = DEFAULT_DB_PATH) -> List[Dict[str, Any]]:
        init_schema(db_path)
        with get_connection(db_path) as conn:
            rows = conn.execute(
                "SELECT * FROM outreach_tracker ORDER BY updated_at DESC, track_id DESC"
            ).fetchall()
            return [dict(row) for row in rows]

    @staticmethod
    def upsert(record: Dict[str, Any], db_path: str = DEFAULT_DB_PATH) -> Dict[str, Any]:
        init_schema(db_path)
        status = record.get("status", "Preview Saved")
        if status not in CANONICAL_TRACKER_STATUSES:
            raise ValueError(f"Unsupported tracker status: {status}")
        with get_connection(db_path) as conn:
            conn.execute(
                """
                INSERT INTO outreach_tracker (
                    track_id, founder_id, recipient_mode, tested_address,
                    intended_founder_email, delivery_outcome, status, sequence_step,
                    subject, validation_status, updated_at, notes
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(track_id) DO UPDATE SET
                    founder_id=excluded.founder_id,
                    recipient_mode=excluded.recipient_mode,
                    tested_address=excluded.tested_address,
                    intended_founder_email=excluded.intended_founder_email,
                    delivery_outcome=excluded.delivery_outcome,
                    status=excluded.status,
                    sequence_step=excluded.sequence_step,
                    subject=excluded.subject,
                    validation_status=excluded.validation_status,
                    updated_at=excluded.updated_at,
                    notes=excluded.notes
                """,
                (
                    record["track_id"], record["founder_id"],
                    record.get("recipient_mode", "TEST_TO_OWN_EMAIL"),
                    record.get("tested_address", ""), record.get("intended_founder_email", ""),
                    record.get("delivery_outcome", "Preview Saved"), status,
                    record.get("sequence_step", "day0"), record.get("subject", ""),
                    record.get("validation_status", ""), record.get("updated_at", _now_utc()),
                    record.get("notes", ""),
                ),
            )
        return record

    @staticmethod
    def update_status(
        track_id: str,
        status: str,
        notes: Optional[str] = None,
        db_path: str = DEFAULT_DB_PATH,
    ) -> bool:
        init_schema(db_path)
        if status not in CANONICAL_TRACKER_STATUSES:
            raise ValueError(f"Invalid status '{status}'. Must be one of {CANONICAL_TRACKER_STATUSES}")
        now = _now_utc()
        with get_connection(db_path) as conn:
            existing = conn.execute(
                "SELECT delivery_outcome FROM outreach_tracker WHERE track_id = ?",
                (track_id,),
            ).fetchone()
            if existing is None:
                return False
            # Test Sent is a factual delivery outcome, not a user-editable label.
            # Only the guarded SMTP dispatcher may create that status after a
            # successful send; a saved preview must not be relabelled as sent.
            if status == "Test Sent" and existing["delivery_outcome"] != "Test Sent":
                raise ValueError(
                    "Test Sent can only be recorded after a successful SMTP self-test."
                )
            if notes is not None:
                cur = conn.execute(
                    "UPDATE outreach_tracker SET status=?, notes=?, updated_at=? WHERE track_id=?",
                    (status, notes, now, track_id),
                )
            else:
                cur = conn.execute(
                    "UPDATE outreach_tracker SET status=?, updated_at=? WHERE track_id=?",
                    (status, now, track_id),
                )
            return cur.rowcount > 0


def fetch_all_tables(db_path: str = DEFAULT_DB_PATH) -> Dict[str, List[Dict[str, Any]]]:
    candidate = CandidateRepository.get_active(db_path)
    return {
        "candidate_profiles": [candidate] if candidate else [],
        "startups": DirectoryRepository.list_startups(db_path),
        "founders": DirectoryRepository.list_founders(db_path),
        "evidence_sources": EvidenceRepository.list_all(db_path),
        "outreach_tracker": TrackerRepository.list_all(db_path),
    }
