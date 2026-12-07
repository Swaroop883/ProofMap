"""Regression tests for the final audit fixes."""

import json

from core.intelligence.commonality_graph import build_commonalities
from core.outreach.claim_guard import validate_email_draft
from core.outreach.sending_guard import dispatch_safe_test_email
from core.ingestion.csv_importer import import_startups_csv_bytes
from core.storage import CandidateRepository, DirectoryRepository, EvidenceRepository, TrackerRepository, seed_from_json
from core.storage.schema import init_schema


def _basic_seed(path):
    path.write_text(json.dumps({
        "startups": [{
            "startup_id": "st_alpha", "name": "Alpha", "domain": "alpha.in",
            "sector": "DevTools", "tech_stack": ["Python"],
        }],
        "founders": [{
            "founder_id": "f_alpha", "startup_id": "st_alpha", "name": "Curated Founder",
            "role": "Founder", "origin": "curated",
        }],
        "evidence_sources": [{
            "evidence_id": "ev_alpha", "founder_id": "f_alpha", "startup_id": "st_alpha",
            "source_url": "https://alpha.in/about", "verified_claim": "Founder of Alpha",
            "verification_method": "Official page checked", "origin": "curated",
        }],
    }), encoding="utf-8")


def test_repository_upserts_do_not_cascade_delete_children(tmp_path):
    db = str(tmp_path / "upsert.db")
    init_schema(db)
    DirectoryRepository.upsert_startup({
        "startup_id": "st_a", "name": "Alpha", "domain": "alpha.in", "origin": "user"
    }, db)
    DirectoryRepository.upsert_founder({
        "founder_id": "f_a", "startup_id": "st_a", "name": "Founder A", "origin": "user"
    }, db)
    CandidateRepository.upsert({"profile_id": "cand_a", "name": "A", "email": "a@example.com"}, db)
    TrackerRepository.upsert({
        "track_id": "trk_a", "founder_id": "f_a", "tested_address": "a@example.com",
        "status": "Preview Saved", "delivery_outcome": "Preview Saved",
    }, db)

    DirectoryRepository.upsert_startup({
        "startup_id": "st_a", "name": "Alpha Updated", "domain": "alpha.in", "origin": "user"
    }, db)
    DirectoryRepository.upsert_founder({
        "founder_id": "f_a", "startup_id": "st_a", "name": "Founder A Updated", "origin": "user"
    }, db)

    assert DirectoryRepository.get_founder_by_id("f_a", db)["name"] == "Founder A Updated"
    assert TrackerRepository.list_all(db)[0]["track_id"] == "trk_a"


def test_reseed_preserves_user_founder_and_tracker_history(tmp_path):
    db = str(tmp_path / "seed_preserve.db")
    seed_file = tmp_path / "curated.json"
    _basic_seed(seed_file)
    seed_from_json(str(seed_file), db)

    DirectoryRepository.upsert_founder({
        "founder_id": "f_user", "startup_id": "st_alpha", "name": "User Founder",
        "role": "Founder", "origin": "user",
    }, db)
    EvidenceRepository.upsert({
        "evidence_id": "ev_user_note", "founder_id": "f_alpha", "startup_id": "st_alpha",
        "source_type": "User note", "source_title": "Candidate research note",
        "source_url": "https://alpha.in/about", "verified_claim": "User-added note",
        "verification_method": "User supplied", "origin": "user",
    }, db)
    TrackerRepository.upsert({
        "track_id": "trk_history", "founder_id": "f_alpha", "tested_address": "candidate@example.com",
        "status": "Preview Saved", "delivery_outcome": "Preview Saved",
    }, db)

    seed_from_json(str(seed_file), db)
    founders = {row["founder_id"]: row for row in DirectoryRepository.list_founders(db)}
    assert "f_user" in founders
    assert TrackerRepository.list_all(db)[0]["track_id"] == "trk_history"

    seed_file.write_text(json.dumps({"startups": [], "founders": [], "evidence_sources": []}), encoding="utf-8")
    result = seed_from_json(str(seed_file), db)
    assert result["retained_for_history"] >= 1
    startups = {row["startup_id"]: row for row in DirectoryRepository.list_startups(db)}
    founders = {row["founder_id"]: row for row in DirectoryRepository.list_founders(db)}
    assert startups["st_alpha"]["origin"] == "retired_curated"
    assert founders["f_alpha"]["origin"] == "retired_curated"
    assert "f_user" in founders
    assert TrackerRepository.list_all(db)[0]["track_id"] == "trk_history"
    assert any(row["evidence_id"] == "ev_user_note" for row in EvidenceRepository.list_all(db))


def test_alumni_match_requires_exact_institution_not_shared_acronym():
    startup = {"name": "Example", "tech_stack": [], "thesis": ""}
    founder = {"name": "Founder", "pedigree": "NIT Warangal alumnus", "experience": []}
    candidate = {"college": "NIT Trichy", "education_facts": [], "skills": [], "raw_resume_text": ""}
    graph = build_commonalities(candidate, founder, startup, [])
    assert not any(edge["connection_type"] == "alumni_connection" for edge in graph["edges"])

    founder["pedigree"] = "NIT Trichy alumnus"
    graph_same = build_commonalities(candidate, founder, startup, [])
    alumni = [edge for edge in graph_same["edges"] if edge["connection_type"] == "alumni_connection"]
    assert len(alumni) == 1
    assert alumni[0]["matched_value"] == "NIT Trichy alumni network"


def test_claim_guard_rejects_unsupported_natural_language_metrics():
    candidate = {
        "name": "Candidate", "email": "candidate@example.com",
        "raw_resume_text": "Built a small FastAPI project using Python.",
        "skills": ["Python", "FastAPI"], "spikes": [],
    }
    founder = {
        "name": "Founder", "startup": {"name": "Alpha Systems", "sector": "DevTools"},
        "evidence_sources": [], "match": {"edges": [], "best_spike": None},
    }
    body = (
        "Hi Founder, I led a team of 40 engineers and saved 500000 dollars through a production migration. "
        "I am interested in Alpha Systems and would appreciate the chance to discuss how my Python and "
        "FastAPI background could contribute to your engineering work. Thank you for your time. "
        "Best, Candidate"
    )
    result = validate_email_draft("Internship interest at Alpha Systems", body, candidate, founder)
    assert result["passed"] is False
    assert "40 engineers" in result["unsupported_numeric_claims"]
    assert "500000 dollars" in result["unsupported_numeric_claims"]
    assert result["manual_review_required"] is True


def test_csv_supplied_email_is_not_labelled_publicly_verified(tmp_path):
    db = str(tmp_path / "csv_email.db")
    result = import_startups_csv_bytes(
        b"founder_name,startup_name,domain,email,source_url\n"
        b"Meera Sen,PulseDB,pulsedb.in,meera@pulsedb.in,https://pulsedb.in/about",
        db,
    )
    assert result["imported_count"] == 1
    founder = DirectoryRepository.list_founders(db)[0]
    assert founder["email_status"] == "user_supplied_unverified"
    assert "not independently verified" in founder["email_source"].lower()


def test_smtp_login_must_match_saved_candidate_email(tmp_path):
    db = str(tmp_path / "smtp_identity.db")
    init_schema(db)
    DirectoryRepository.upsert_startup({
        "startup_id": "st_x", "name": "Example", "domain": "example.in", "origin": "user"
    }, db)
    DirectoryRepository.upsert_founder({
        "founder_id": "f_x", "startup_id": "st_x", "name": "Founder X", "origin": "user"
    }, db)
    CandidateRepository.upsert({
        "profile_id": "cand_x", "name": "Candidate X", "email": "candidate@example.com"
    }, db)

    result = dispatch_safe_test_email(
        founder_id="f_x",
        requested_recipient_email="candidate@example.com",
        send_mode="TEST_TO_OWN_EMAIL",
        subject="Test subject",
        body="A preview body for the test message.",
        smtp_config={"host": "smtp.example.com", "port": 465, "username": "someoneelse@example.com", "password": "not-used"},
        db_path=db,
    )
    assert result["allowed"] is False
    assert result["decision"] == "smtp_identity_mismatch"


def test_preview_cannot_be_manually_relabelled_as_test_sent(tmp_path):
    db = str(tmp_path / "tracker_status.db")
    init_schema(db)
    DirectoryRepository.upsert_startup({
        "startup_id": "st_status", "name": "Status Co", "domain": "status.in", "origin": "user"
    }, db)
    DirectoryRepository.upsert_founder({
        "founder_id": "f_status", "startup_id": "st_status", "name": "Founder", "origin": "user"
    }, db)
    TrackerRepository.upsert({
        "track_id": "trk_preview", "founder_id": "f_status",
        "tested_address": "candidate@example.com", "status": "Preview Saved",
        "delivery_outcome": "Preview Saved",
    }, db)

    try:
        TrackerRepository.update_status("trk_preview", "Test Sent", db_path=db)
    except ValueError as exc:
        assert "successful SMTP self-test" in str(exc)
    else:
        raise AssertionError("A local preview must never be relabelled as Test Sent")

    assert TrackerRepository.list_all(db)[0]["status"] == "Preview Saved"
