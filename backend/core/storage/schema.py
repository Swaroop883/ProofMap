"""SQLite schema, WAL connection helper, indexes, and lightweight migrations."""

from contextlib import contextmanager
import sqlite3
from typing import Iterator

from core.config import DEFAULT_DB_PATH


@contextmanager
def get_connection(db_path: str = DEFAULT_DB_PATH) -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(db_path, timeout=15.0)
    conn.row_factory = sqlite3.Row
    try:
        conn.execute("PRAGMA foreign_keys = ON;")
        conn.execute("PRAGMA journal_mode = WAL;")
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def _column_names(cur: sqlite3.Cursor, table: str) -> set:
    return {row["name"] for row in cur.execute(f"PRAGMA table_info({table})").fetchall()}


def _ensure_column(cur: sqlite3.Cursor, table: str, column: str, col_def: str) -> None:
    if column not in _column_names(cur, table):
        cur.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_def}")


def init_schema(db_path: str = DEFAULT_DB_PATH) -> None:
    with get_connection(db_path) as conn:
        cur = conn.cursor()
        cur.executescript(
            """
            CREATE TABLE IF NOT EXISTS candidate_profiles (
                profile_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                college TEXT DEFAULT '',
                role_headline TEXT DEFAULT '',
                distinctions TEXT DEFAULT '',
                hometown_answer TEXT DEFAULT '',
                outside_work_answer TEXT DEFAULT '',
                raw_resume_text TEXT DEFAULT '',
                education_json TEXT DEFAULT '[]',
                past_companies_json TEXT DEFAULT '[]',
                skills_json TEXT DEFAULT '[]',
                explicit_interests_json TEXT DEFAULT '[]',
                inferred_interests_json TEXT DEFAULT '[]',
                spikes_json TEXT DEFAULT '[]',
                links_json TEXT DEFAULT '[]',
                updated_at TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS startups (
                startup_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                domain TEXT NOT NULL,
                sector TEXT DEFAULT '',
                city TEXT DEFAULT '',
                stage TEXT DEFAULT '',
                thesis TEXT DEFAULT '',
                tech_stack_json TEXT DEFAULT '[]',
                source_url TEXT DEFAULT '',
                origin TEXT NOT NULL DEFAULT 'curated'
            );

            CREATE TABLE IF NOT EXISTS founders (
                founder_id TEXT PRIMARY KEY,
                startup_id TEXT NOT NULL,
                name TEXT NOT NULL,
                role TEXT DEFAULT '',
                role_category TEXT DEFAULT 'CEO',
                pedigree TEXT DEFAULT '',
                public_email TEXT DEFAULT '',
                inferred_email TEXT DEFAULT '',
                email_pattern TEXT DEFAULT '',
                email_status TEXT NOT NULL DEFAULT 'unknown',
                email_source TEXT DEFAULT '',
                email_confidence REAL DEFAULT 0.0,
                founder_hook TEXT DEFAULT '',
                why_work_here TEXT DEFAULT '',
                experience_json TEXT DEFAULT '[]',
                origin TEXT NOT NULL DEFAULT 'curated',
                FOREIGN KEY (startup_id) REFERENCES startups(startup_id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS evidence_sources (
                evidence_id TEXT PRIMARY KEY,
                founder_id TEXT NOT NULL,
                startup_id TEXT NOT NULL,
                source_type TEXT DEFAULT '',
                source_title TEXT DEFAULT '',
                source_url TEXT DEFAULT '',
                verified_claim TEXT DEFAULT '',
                verification_method TEXT DEFAULT '',
                publication_date TEXT DEFAULT '',
                date_checked TEXT DEFAULT '',
                origin TEXT NOT NULL DEFAULT 'curated',
                FOREIGN KEY (founder_id) REFERENCES founders(founder_id) ON DELETE CASCADE,
                FOREIGN KEY (startup_id) REFERENCES startups(startup_id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS outreach_tracker (
                track_id TEXT PRIMARY KEY,
                founder_id TEXT NOT NULL,
                recipient_mode TEXT NOT NULL,
                tested_address TEXT NOT NULL,
                intended_founder_email TEXT DEFAULT '',
                delivery_outcome TEXT NOT NULL DEFAULT 'Preview Saved',
                status TEXT NOT NULL DEFAULT 'Preview Saved',
                sequence_step TEXT NOT NULL DEFAULT 'day0',
                subject TEXT DEFAULT '',
                validation_status TEXT DEFAULT '',
                updated_at TEXT DEFAULT '',
                notes TEXT DEFAULT '',
                FOREIGN KEY (founder_id) REFERENCES founders(founder_id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_founders_startup ON founders(startup_id);
            CREATE INDEX IF NOT EXISTS idx_evidence_founder ON evidence_sources(founder_id);
            CREATE INDEX IF NOT EXISTS idx_tracker_founder ON outreach_tracker(founder_id);
            CREATE INDEX IF NOT EXISTS idx_tracker_status ON outreach_tracker(status);
            """
        )

        # Safe migrations for pre-existing databases
        _ensure_column(cur, "candidate_profiles", "college", "TEXT DEFAULT ''")
        _ensure_column(cur, "candidate_profiles", "role_headline", "TEXT DEFAULT ''")
        _ensure_column(cur, "candidate_profiles", "distinctions", "TEXT DEFAULT ''")
        _ensure_column(cur, "candidate_profiles", "hometown_answer", "TEXT DEFAULT ''")
        _ensure_column(cur, "candidate_profiles", "outside_work_answer", "TEXT DEFAULT ''")
        _ensure_column(cur, "candidate_profiles", "raw_resume_text", "TEXT DEFAULT ''")
        _ensure_column(cur, "candidate_profiles", "education_json", "TEXT DEFAULT '[]'")
        _ensure_column(cur, "candidate_profiles", "past_companies_json", "TEXT DEFAULT '[]'")
        _ensure_column(cur, "candidate_profiles", "skills_json", "TEXT DEFAULT '[]'")
        _ensure_column(cur, "candidate_profiles", "explicit_interests_json", "TEXT DEFAULT '[]'")
        _ensure_column(cur, "candidate_profiles", "inferred_interests_json", "TEXT DEFAULT '[]'")
        _ensure_column(cur, "candidate_profiles", "interests_json", "TEXT DEFAULT '[]'")
        _ensure_column(cur, "candidate_profiles", "spikes_json", "TEXT DEFAULT '[]'")
        _ensure_column(cur, "candidate_profiles", "links_json", "TEXT DEFAULT '[]'")
        _ensure_column(cur, "candidate_profiles", "updated_at", "TEXT DEFAULT ''")

        _ensure_column(cur, "startups", "sector", "TEXT DEFAULT ''")
        _ensure_column(cur, "startups", "city", "TEXT DEFAULT ''")
        _ensure_column(cur, "startups", "stage", "TEXT DEFAULT ''")
        _ensure_column(cur, "startups", "thesis", "TEXT DEFAULT ''")
        _ensure_column(cur, "startups", "tech_stack_json", "TEXT DEFAULT '[]'")
        _ensure_column(cur, "startups", "source_url", "TEXT DEFAULT ''")
        _ensure_column(cur, "startups", "origin", "TEXT NOT NULL DEFAULT 'curated'")

        founder_cols = _column_names(cur, "founders")
        _ensure_column(cur, "founders", "role", "TEXT DEFAULT ''")
        _ensure_column(cur, "founders", "role_category", "TEXT DEFAULT 'CEO'")
        _ensure_column(cur, "founders", "pedigree", "TEXT DEFAULT ''")
        _ensure_column(cur, "founders", "public_email", "TEXT DEFAULT ''")
        _ensure_column(cur, "founders", "inferred_email", "TEXT DEFAULT ''")
        _ensure_column(cur, "founders", "email_pattern", "TEXT DEFAULT ''")
        _ensure_column(cur, "founders", "email_status", "TEXT NOT NULL DEFAULT 'unknown'")
        _ensure_column(cur, "founders", "email_source", "TEXT DEFAULT ''")
        _ensure_column(cur, "founders", "email_confidence", "REAL DEFAULT 0.0")
        _ensure_column(cur, "founders", "founder_hook", "TEXT DEFAULT ''")
        _ensure_column(cur, "founders", "why_work_here", "TEXT DEFAULT ''")
        _ensure_column(cur, "founders", "experience_json", "TEXT DEFAULT '[]'")
        _ensure_column(cur, "founders", "origin", "TEXT NOT NULL DEFAULT 'curated'")
        if "verified_email" in founder_cols:
            cur.execute(
                """
                UPDATE founders
                SET inferred_email = CASE
                        WHEN COALESCE(inferred_email, '') = '' AND COALESCE(verified_email, '') != '' THEN verified_email
                        ELSE inferred_email
                    END,
                    email_status = CASE
                        WHEN email_status = 'unknown' AND COALESCE(verified_email, '') != '' THEN 'pattern_inferred'
                        ELSE email_status
                    END
                """
            )

        _ensure_column(cur, "evidence_sources", "publication_date", "TEXT DEFAULT ''")
        _ensure_column(cur, "evidence_sources", "date_checked", "TEXT DEFAULT ''")
        _ensure_column(cur, "evidence_sources", "origin", "TEXT NOT NULL DEFAULT 'curated'")

        tracker_cols = _column_names(cur, "outreach_tracker")
        _ensure_column(cur, "outreach_tracker", "delivery_outcome", "TEXT NOT NULL DEFAULT 'Preview Saved'")
        _ensure_column(cur, "outreach_tracker", "subject", "TEXT DEFAULT ''")
        _ensure_column(cur, "outreach_tracker", "validation_status", "TEXT DEFAULT ''")
        _ensure_column(cur, "outreach_tracker", "updated_at", "TEXT DEFAULT ''")
        _ensure_column(cur, "outreach_tracker", "notes", "TEXT DEFAULT ''")

        # Migrate legacy tracker statuses & sequence_step strings to canonical values
        cur.execute(
            """
            UPDATE outreach_tracker
            SET status = CASE
                WHEN status IN ('Preview Saved', 'Test Sent', 'Follow-up Due', 'Replied', 'Archived') THEN status
                WHEN LOWER(status) LIKE '%replied%' THEN 'Replied'
                WHEN LOWER(status) LIKE '%follow%' THEN 'Follow-up Due'
                WHEN LOWER(status) LIKE '%draft%' THEN 'Preview Saved'
                WHEN LOWER(status) LIKE '%preview%' THEN 'Preview Saved'
                WHEN LOWER(status) LIKE '%sent%' THEN 'Test Sent'
                ELSE 'Preview Saved'
            END,
            sequence_step = CASE
                WHEN LOWER(sequence_step) IN ('day0', 'short', 'day3', 'day7') THEN LOWER(sequence_step)
                WHEN LOWER(sequence_step) LIKE '%3%' THEN 'day3'
                WHEN LOWER(sequence_step) LIKE '%7%' THEN 'day7'
                WHEN LOWER(sequence_step) LIKE '%short%' THEN 'short'
                ELSE 'day0'
            END
            """
        )
        if "validation_score" in tracker_cols:
            cur.execute(
                """
                UPDATE outreach_tracker
                SET validation_status = CASE
                    WHEN COALESCE(validation_status, '') = '' THEN COALESCE(validation_score, '')
                    ELSE validation_status
                END
                """
            )
