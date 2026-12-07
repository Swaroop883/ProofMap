"""Persistence, migration, mocked DNS, and FastAPI integration tests."""

import json
import sqlite3
from unittest.mock import patch

from fastapi.testclient import TestClient

from core.config import DEFAULT_SEED_JSON
from core.storage import (
    CandidateRepository,
    DirectoryRepository,
    TrackerRepository,
    seed_from_json,
)
from core.storage.schema import init_schema
from main import app


def test_deterministic_seeding_stale_cleanup_and_user_preservation(tmp_path):
    db_path = str(tmp_path / "seed_test.db")
    seed_file = tmp_path / "seed.json"
    seed_file.write_text(
        json.dumps({
            "startups": [
                {"startup_id": "st_a", "name": "Alpha", "domain": "alpha.in", "tech_stack": ["Python"]},
                {"startup_id": "st_b", "name": "Beta", "domain": "beta.in", "tech_stack": ["Rust"]},
            ],
            "founders": [
                {"founder_id": "f_a", "startup_id": "st_a", "name": "Founder A", "inferred_email": "a@alpha.in"},
                {"founder_id": "f_b", "startup_id": "st_b", "name": "Founder B", "inferred_email": "b@beta.in"},
            ],
            "evidence_sources": [],
        }),
        encoding="utf-8",
    )

    seed_from_json(str(seed_file), db_path)
    # Add user custom startup & candidate profile
    DirectoryRepository.upsert_startup({"startup_id": "st_user_1", "name": "UserCo", "domain": "userco.in", "origin": "user"}, db_path)
    CandidateRepository.upsert({"profile_id": "cand_1", "name": "Riya", "email": "riya@example.com"}, db_path)

    # Idempotent re-seed
    seed_from_json(str(seed_file), db_path)
    assert len(DirectoryRepository.list_startups(db_path)) == 3

    # Remove st_b / f_b from curated JSON -> stale curated removed, user startup & candidate preserved!
    seed_file.write_text(
        json.dumps({
            "startups": [{"startup_id": "st_a", "name": "Alpha", "domain": "alpha.in", "tech_stack": ["Python"]}],
            "founders": [{"founder_id": "f_a", "startup_id": "st_a", "name": "Founder A", "inferred_email": "a@alpha.in"}],
            "evidence_sources": [],
        }),
        encoding="utf-8",
    )
    res = seed_from_json(str(seed_file), db_path)
    assert res["removed_stale"] == 2
    ids = {s["startup_id"] for s in DirectoryRepository.list_startups(db_path)}
    assert ids == {"st_a", "st_user_1"}
    assert CandidateRepository.get_active(db_path)["name"] == "Riya"


def test_legacy_database_migration_and_tracker_persistence(tmp_path):
    db_path = str(tmp_path / "legacy.db")
    conn = sqlite3.connect(db_path)
    conn.executescript(
        """
        CREATE TABLE candidate_profiles (profile_id TEXT PRIMARY KEY, name TEXT, email TEXT);
        CREATE TABLE startups (startup_id TEXT PRIMARY KEY, name TEXT, domain TEXT);
        CREATE TABLE founders (founder_id TEXT PRIMARY KEY, startup_id TEXT, name TEXT, verified_email TEXT);
        CREATE TABLE outreach_tracker (
            track_id TEXT PRIMARY KEY, founder_id TEXT, recipient_mode TEXT,
            tested_address TEXT, intended_founder_email TEXT, status TEXT, sequence_step TEXT
        );
        INSERT INTO startups VALUES ('st_1', 'TestCo', 'testco.in');
        INSERT INTO founders VALUES ('f_1', 'st_1', 'Alice', 'alice@testco.in');
        INSERT INTO outreach_tracker VALUES ('trk_1', 'f_1', 'TEST_TO_OWN_EMAIL', 'me@example.com', 'alice@testco.in', 'Test Sent (Day 0)', 'Day 0 Initial');
        """
    )
    conn.commit()
    conn.close()

    init_schema(db_path)
    founders = DirectoryRepository.list_founders(db_path)
    assert founders[0]["inferred_email"] == "alice@testco.in"
    assert founders[0]["email_status"] == "pattern_inferred"

    rows = TrackerRepository.list_all(db_path)
    assert rows[0]["status"] == "Test Sent"
    assert rows[0]["sequence_step"] == "day0"

    assert TrackerRepository.update_status("trk_1", "Replied", db_path=db_path) is True
    assert TrackerRepository.list_all(db_path)[0]["status"] == "Replied"


def test_api_integration_all_endpoints(tmp_path, monkeypatch):
    test_db = str(tmp_path / "api_test.db")
    monkeypatch.setattr("core.config.DEFAULT_DB_PATH", test_db)
    monkeypatch.setattr("main.DEFAULT_DB_PATH", test_db)
    monkeypatch.setattr("api.routes.profile.DEFAULT_DB_PATH", test_db)
    monkeypatch.setattr("api.routes.matches.DEFAULT_DB_PATH", test_db)
    monkeypatch.setattr("api.routes.outreach.DEFAULT_DB_PATH", test_db)
    monkeypatch.setattr("api.routes.startups.DEFAULT_DB_PATH", test_db)

    mock_dns = {
        "domain": "composio.dev",
        "dns_status": "mx_available",
        "live_lookup": True,
        "mx_available": True,
        "spf_available": True,
        "dmarc_available": True,
        "mailbox_verified": False,
        "mx_provider": "Google Workspace",
        "mx_records": ["1 aspmx.l.google.com."],
        "spf_record": "v=spf1 include:_spf.google.com ~all",
        "dmarc_record": "v=DMARC1; p=quarantine",
        "note": "Mocked DNS response.",
    }

    with patch("api.routes.matches.verify_domain_dns", return_value=mock_dns), patch(
        "api.routes.diagnostics.verify_domain_dns", return_value=mock_dns
    ):
        with TestClient(app) as client:
            assert client.get("/api/health").status_code == 200
            assert client.get("/api/profile").json()["profile"] is None

            # Upload CV
            cv_res = client.post(
                "/api/profile/upload-cv",
                files={"file": ("resume.txt", b"Karan Malhotra | karan.m@example.com\nEducation: IIT Delhi\nSkills: Python, FastAPI, Agents", "text/plain")},
            )
            assert cv_res.status_code == 200
            assert cv_res.json()["extracted"]["name"] == "Karan Malhotra"

            # Save profile
            save_res = client.post(
                "/api/profile/save",
                json={
                    "name": "Karan Malhotra",
                    "email": "karan.m@example.com",
                    "college": "IIT Delhi",
                    "raw_resume_text": "Built Python FastAPI agents at 300 QPS.",
                    "skills": ["Python", "FastAPI", "Agents"],
                },
            )
            assert save_res.status_code == 200

            # Matches & detail
            matches_res = client.get("/api/matches")
            assert matches_res.status_code == 200
            assert matches_res.json()["total"] == 24
            top_id = matches_res.json()["matches"][0]["founder_id"]

            detail_res = client.get(f"/api/matches/{top_id}?check_dns=true")
            assert detail_res.status_code == 200
            assert detail_res.json()["dns"]["mailbox_verified"] is False

            # Draft & Validate
            draft_res = client.post("/api/outreach/draft", json={"founder_id": top_id, "step": "day0"})
            assert draft_res.status_code == 200
            draft = draft_res.json()

            val_res = client.post(
                "/api/outreach/validate",
                json={"founder_id": top_id, "subject": draft["subject"], "body": draft["body"]},
            )
            assert val_res.status_code == 200

            # Safety guard check via HTTP
            blocked_res = client.post(
                "/api/outreach/send-test",
                json={
                    "founder_id": top_id,
                    "recipient_email": "someone.else@gmail.com",
                    "send_mode": "TEST_TO_OWN_EMAIL",
                    "subject": draft["subject"],
                    "body": draft["body"],
                    "sequence_step": "day0",
                },
            )
            assert blocked_res.status_code == 403

            allowed_res = client.post(
                "/api/outreach/send-test",
                json={
                    "founder_id": top_id,
                    "recipient_email": "karan.m@example.com",
                    "send_mode": "TEST_TO_OWN_EMAIL",
                    "subject": draft["subject"],
                    "body": draft["body"],
                    "sequence_step": "day0",
                },
            )
            assert allowed_res.status_code == 200
            track_id = allowed_res.json()["outreach_record"]["track_id"]

            # Tracker list & PATCH
            assert len(client.get("/api/outreach/tracker").json()["items"]) == 1
            assert client.patch(f"/api/outreach/tracker/{track_id}", json={"status": "Replied"}).status_code == 200
            assert client.get("/api/outreach/tracker").json()["items"][0]["status"] == "Replied"

            # Startups, CSV import, & Diagnostics
            assert client.get("/api/startups").status_code == 200
            csv_res = client.post(
                "/api/startups/import-csv",
                files={"file": ("startups.csv", b"founder_name,startup_name,domain\nMeera Sen,PulseDB,pulsedb.in", "text/csv")},
            )
            assert csv_res.status_code == 200
            assert csv_res.json()["imported_count"] == 1

            assert client.get("/api/diagnostics/dns/composio.dev").status_code == 200
            assert client.get("/api/diagnostics/waterfall").status_code == 200
