"""Safe, transactional seeding for curated directory data.

The seeder updates curated rows in place (never REPLACE), preserves user/CSV
records, and retires records referenced by outreach history instead of deleting
history through foreign-key cascades.
"""

from __future__ import annotations

import json
from typing import Any, Dict, Iterable, Set

from core.config import DEFAULT_DB_PATH, DEFAULT_SEED_JSON
from .repositories import fetch_all_tables
from .schema import get_connection, init_schema


def _unique_ids(rows: Iterable[Dict[str, Any]], key: str, label: str) -> Set[str]:
    values = [str(row.get(key, "")).strip() for row in rows]
    if any(not value for value in values):
        raise ValueError(f"Every {label} record must have a non-empty {key}.")
    if len(values) != len(set(values)):
        raise ValueError(f"Duplicate {key} found in curated {label} data.")
    return set(values)


def _validate_payload(payload: Dict[str, Any]) -> tuple[list, list, list]:
    if not isinstance(payload, dict):
        raise ValueError("Curated startup JSON must contain an object at its root.")
    startups = payload.get("startups", [])
    founders = payload.get("founders", [])
    evidence = payload.get("evidence_sources", [])
    if not all(isinstance(x, list) for x in (startups, founders, evidence)):
        raise ValueError("startups, founders, and evidence_sources must be arrays.")

    startup_ids = _unique_ids(startups, "startup_id", "startup")
    founder_ids = _unique_ids(founders, "founder_id", "founder")
    _unique_ids(evidence, "evidence_id", "evidence")

    for founder in founders:
        if founder.get("startup_id") not in startup_ids:
            raise ValueError(
                f"Founder {founder.get('founder_id')} references missing startup_id "
                f"{founder.get('startup_id')!r}."
            )
    for record in evidence:
        if record.get("founder_id") not in founder_ids:
            raise ValueError(
                f"Evidence {record.get('evidence_id')} references missing founder_id "
                f"{record.get('founder_id')!r}."
            )
        if record.get("startup_id") not in startup_ids:
            raise ValueError(
                f"Evidence {record.get('evidence_id')} references missing startup_id "
                f"{record.get('startup_id')!r}."
            )
    return startups, founders, evidence


def _sync_stale_curated_rows(cur, table: str, id_col: str, valid_ids: Set[str]) -> tuple[int, int]:
    """Remove stale curated rows while preserving user data and tracked history.

    Returns (deleted_count, retired_count). For founders/startups referenced by
    the tracker or user-owned child records, retain the parent with a
    `retired_curated` origin so history and custom records remain addressable.
    """
    rows = cur.execute(
        f"SELECT {id_col} FROM {table} WHERE origin = 'curated'"
    ).fetchall()
    stale_ids = [row[id_col] for row in rows if row[id_col] not in valid_ids]
    deleted = retired = 0

    for record_id in stale_ids:
        if table == "evidence_sources":
            cur.execute(
                "DELETE FROM evidence_sources WHERE evidence_id = ? AND origin = 'curated'",
                (record_id,),
            )
            deleted += cur.rowcount
            continue

        if table == "founders":
            tracked = cur.execute(
                "SELECT 1 FROM outreach_tracker WHERE founder_id = ? LIMIT 1", (record_id,)
            ).fetchone()
            user_evidence = cur.execute(
                "SELECT 1 FROM evidence_sources WHERE founder_id = ? AND origin != 'curated' LIMIT 1",
                (record_id,),
            ).fetchone()
            if tracked or user_evidence:
                cur.execute(
                    "UPDATE founders SET origin = 'retired_curated' WHERE founder_id = ? AND origin = 'curated'",
                    (record_id,),
                )
                retired += cur.rowcount
            else:
                cur.execute(
                    "DELETE FROM founders WHERE founder_id = ? AND origin = 'curated'",
                    (record_id,),
                )
                deleted += cur.rowcount
            continue

        if table == "startups":
            referenced = cur.execute(
                "SELECT 1 FROM founders WHERE startup_id = ? LIMIT 1", (record_id,)
            ).fetchone()
            if referenced:
                cur.execute(
                    "UPDATE startups SET origin = 'retired_curated' WHERE startup_id = ? AND origin = 'curated'",
                    (record_id,),
                )
                retired += cur.rowcount
            else:
                cur.execute(
                    "DELETE FROM startups WHERE startup_id = ? AND origin = 'curated'",
                    (record_id,),
                )
                deleted += cur.rowcount

    return deleted, retired


def seed_from_json(
    json_path: str = DEFAULT_SEED_JSON,
    db_path: str = DEFAULT_DB_PATH,
) -> Dict[str, int]:
    init_schema(db_path)
    with open(json_path, "r", encoding="utf-8") as handle:
        payload = json.load(handle)

    startups, founders, evidence_sources = _validate_payload(payload)
    startup_ids = {row["startup_id"] for row in startups}
    founder_ids = {row["founder_id"] for row in founders}
    evidence_ids = {row["evidence_id"] for row in evidence_sources}

    deleted_total = retired_total = 0
    with get_connection(db_path) as conn:
        cur = conn.cursor()

        # Delete stale evidence before considering its parent records.
        deleted, retired = _sync_stale_curated_rows(
            cur, "evidence_sources", "evidence_id", evidence_ids
        )
        deleted_total += deleted
        retired_total += retired
        deleted, retired = _sync_stale_curated_rows(
            cur, "founders", "founder_id", founder_ids
        )
        deleted_total += deleted
        retired_total += retired
        deleted, retired = _sync_stale_curated_rows(
            cur, "startups", "startup_id", startup_ids
        )
        deleted_total += deleted
        retired_total += retired

        for startup in startups:
            cur.execute(
                """
                INSERT INTO startups (
                    startup_id, name, domain, sector, city, stage, thesis,
                    tech_stack_json, source_url, origin
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'curated')
                ON CONFLICT(startup_id) DO UPDATE SET
                    name=excluded.name,
                    domain=excluded.domain,
                    sector=excluded.sector,
                    city=excluded.city,
                    stage=excluded.stage,
                    thesis=excluded.thesis,
                    tech_stack_json=excluded.tech_stack_json,
                    source_url=excluded.source_url,
                    origin='curated'
                WHERE startups.origin IN ('curated', 'retired_curated')
                """,
                (
                    startup["startup_id"], startup["name"], startup["domain"],
                    startup.get("sector", ""), startup.get("city", ""),
                    startup.get("stage", ""), startup.get("thesis", ""),
                    json.dumps(startup.get("tech_stack", []), ensure_ascii=False),
                    startup.get("source_url", ""),
                ),
            )

        for founder in founders:
            cur.execute(
                """
                INSERT INTO founders (
                    founder_id, startup_id, name, role, role_category, pedigree,
                    public_email, inferred_email, email_pattern, email_status,
                    email_source, email_confidence, founder_hook, why_work_here,
                    experience_json, origin
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'curated')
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
                    origin='curated'
                WHERE founders.origin IN ('curated', 'retired_curated')
                """,
                (
                    founder["founder_id"], founder["startup_id"], founder["name"],
                    founder.get("role", ""), founder.get("role_category", "Founder"),
                    founder.get("pedigree", ""), founder.get("public_email", ""),
                    founder.get("inferred_email", ""), founder.get("email_pattern", ""),
                    founder.get("email_status", "pattern_inferred" if founder.get("inferred_email") else "unknown"),
                    founder.get("email_source", ""), float(founder.get("email_confidence", 0.0)),
                    founder.get("founder_hook", ""), founder.get("why_work_here", ""),
                    json.dumps(founder.get("experience", []), ensure_ascii=False),
                ),
            )

        for evidence in evidence_sources:
            cur.execute(
                """
                INSERT INTO evidence_sources (
                    evidence_id, founder_id, startup_id, source_type, source_title,
                    source_url, verified_claim, verification_method,
                    publication_date, date_checked, origin
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'curated')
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
                    origin='curated'
                WHERE evidence_sources.origin IN ('curated', 'retired_curated')
                """,
                (
                    evidence["evidence_id"], evidence["founder_id"], evidence["startup_id"],
                    evidence.get("source_type", ""), evidence.get("source_title", ""),
                    evidence.get("source_url", ""), evidence.get("verified_claim", ""),
                    evidence.get("verification_method", ""), evidence.get("publication_date", ""),
                    evidence.get("date_checked", ""),
                ),
            )

    return {
        "startups": len(startups),
        "founders": len(founders),
        "evidence_sources": len(evidence_sources),
        "removed_stale": deleted_total,
        "retained_for_history": retired_total,
    }


def load_demo_profile_from_json(json_path: str = DEFAULT_SEED_JSON) -> Dict[str, Any]:
    with open(json_path, "r", encoding="utf-8") as handle:
        payload = json.load(handle)
    return payload.get("demo_profile", {})


def export_snapshot_json(db_path: str = DEFAULT_DB_PATH) -> Dict[str, Any]:
    return fetch_all_tables(db_path)
