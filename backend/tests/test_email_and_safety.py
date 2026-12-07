"""Unit tests for Email Drafting, Evidence Critic, and Strict Self-Test Safety Guard."""

from unittest.mock import patch

from core.outreach import dispatch_safe_test_email, draft_email, validate_email_draft
from core.storage import CandidateRepository, DirectoryRepository, TrackerRepository
from core.storage.schema import init_schema


def _seed_safety_db(db_path: str, candidate_email: str = "candidate@example.com"):
    init_schema(db_path)
    DirectoryRepository.upsert_startup(
        {
            "startup_id": "st_safe",
            "name": "SafeStartup",
            "domain": "safestartup.in",
            "sector": "AI",
            "city": "Bengaluru",
            "stage": "Seed",
            "thesis": "Building developer tools in Python.",
            "tech_stack": ["Python", "FastAPI"],
            "origin": "user",
        },
        db_path,
    )
    DirectoryRepository.upsert_founder(
        {
            "founder_id": "f_safe_1",
            "startup_id": "st_safe",
            "name": "Rhea Kapoor",
            "role": "Co-Founder & CEO",
            "public_email": "rhea@safestartup.in",
            "inferred_email": "",
            "email_status": "publicly_published",
            "origin": "user",
        },
        db_path,
    )
    DirectoryRepository.upsert_founder(
        {
            "founder_id": "f_safe_2",
            "startup_id": "st_safe",
            "name": "Dev Mehta",
            "role": "Co-Founder & CTO",
            "public_email": "",
            "inferred_email": "dev@safestartup.in",
            "email_status": "pattern_inferred",
            "origin": "user",
        },
        db_path,
    )
    if candidate_email is not None:
        CandidateRepository.upsert(
            {
                "profile_id": "cand_test",
                "name": "Tanya Bose",
                "email": candidate_email,
                "college": "NIT Surathkal",
                "raw_resume_text": "Built FastAPI service at 250 QPS.",
                "skills": ["Python", "FastAPI"],
                "spikes": [{"spike_id": "s1", "title": "FastAPI Service", "metric": "250 QPS", "detail": "Built FastAPI service at 250 QPS.", "keywords": ["fastapi"]}],
            },
            db_path,
        )


def test_email_sequences_and_evidence_critic():
    candidate = {
        "name": "Tanya Bose",
        "college": "NIT Surathkal",
        "raw_resume_text": "Built FastAPI service handling 250 QPS.",
        "skills": ["Python", "FastAPI"],
        "spikes": [{"spike_id": "s1", "title": "FastAPI Service", "metric": "250 QPS", "detail": "Built FastAPI service handling 250 QPS.", "keywords": ["fastapi"]}],
    }
    ranked_founder = {
        "founder_id": "f_safe_1",
        "name": "Rhea Kapoor",
        "role": "Co-Founder & CEO",
        "founder_hook": "Building SafeStartup tools.",
        "startup": {"name": "SafeStartup", "sector": "AI", "thesis": "Developer tools in Python."},
        "evidence_sources": [{"evidence_id": "ev1", "source_title": "Company Site", "verified_claim": "Building SafeStartup tools."}],
        "match": {
            "shared_skills": ["Python", "FastAPI"],
            "best_spike": candidate["spikes"][0],
            "edges": [{"connection_type": "shared_technical_stack", "matched_value": "Python", "candidate_evidence": "Listed in CV", "confidence": 0.9}],
        },
    }

    for step in ("day0", "short", "day3", "day7"):
        draft = draft_email(candidate, ranked_founder, step=step)
        assert draft["sequence_step"] == step
        assert "Tanya Bose" in draft["body"]
        assert "SafeStartup" in draft["body"]
        assert "Swaroop" not in draft["body"]
        assert draft["validation"]["passed"] is True

    # Follow-ups must not invent prior GitHub scripts or benchmarks
    day3 = draft_email(candidate, ranked_founder, step="day3")
    assert "reproduction scripts" not in day3["body"].lower()

    # Edited draft with invented metric MUST fail validation
    bad_metric = validate_email_draft(
        "Hello SafeStartup",
        "Hi Rhea, I improved accuracy by 99.8% and achieved 5000 QPS at SafeStartup.",
        candidate,
        ranked_founder,
    )
    assert bad_metric["passed"] is False
    assert len(bad_metric["unsupported_metrics"]) >= 1
    assert bad_metric["overall_status"] == "Unsupported"

    # Cliché detection
    cliche_draft = validate_email_draft(
        "Hello SafeStartup",
        "Hi Rhea, I hope this email finds you well! I am thrilled to reach out to SafeStartup.",
        candidate,
        ranked_founder,
    )
    assert cliche_draft["passed"] is False
    assert "thrilled" in cliche_draft["detected_cliches"]


def test_sending_guard_strict_security_matrix(tmp_path):
    db_path = str(tmp_path / "safety.db")
    _seed_safety_db(db_path, candidate_email="tanya.bose@gmail.com")

    # 1. Exact candidate email -> allowed (Preview Saved when no SMTP)
    ok = dispatch_safe_test_email(
        founder_id="f_safe_1",
        requested_recipient_email="Tanya.Bose@gmail.com",
        send_mode="TEST_TO_OWN_EMAIL",
        subject="Test Subject",
        body="Hi Rhea, reaching out to SafeStartup.",
        sequence_step="day0",
        db_path=db_path,
    )
    assert ok["allowed"] is True
    assert ok["delivery_outcome"] == "Preview Saved"
    assert ok["smtp_success"] is False

    # 2. Founder email -> blocked 403
    r_founder = dispatch_safe_test_email("f_safe_1", "rhea@safestartup.in", "TEST_TO_OWN_EMAIL", "Sub", "Body", db_path=db_path)
    assert r_founder["allowed"] is False and r_founder["status_code"] == 403

    # 3. Other founder email -> blocked 403
    r_other = dispatch_safe_test_email("f_safe_1", "dev@safestartup.in", "TEST_TO_OWN_EMAIL", "Sub", "Body", db_path=db_path)
    assert r_other["allowed"] is False and r_other["status_code"] == 403

    # 4. Startup domain email -> blocked 403
    r_domain = dispatch_safe_test_email("f_safe_1", "hello@safestartup.in", "TEST_TO_OWN_EMAIL", "Sub", "Body", db_path=db_path)
    assert r_domain["allowed"] is False and r_domain["status_code"] == 403

    # 5. Unrelated personal email -> blocked 403
    r_unrelated = dispatch_safe_test_email("f_safe_1", "someone.else@gmail.com", "TEST_TO_OWN_EMAIL", "Sub", "Body", db_path=db_path)
    assert r_unrelated["allowed"] is False and r_unrelated["status_code"] == 403

    # 6. Arbitrary business email -> blocked 403
    r_biz = dispatch_safe_test_email("f_safe_1", "ceo@othercompany.com", "TEST_TO_OWN_EMAIL", "Sub", "Body", db_path=db_path)
    assert r_biz["allowed"] is False and r_biz["status_code"] == 403

    # 7. Empty recipient -> blocked 403
    r_empty = dispatch_safe_test_email("f_safe_1", "", "TEST_TO_OWN_EMAIL", "Sub", "Body", db_path=db_path)
    assert r_empty["allowed"] is False and r_empty["status_code"] == 403

    # 8. Invalid send mode -> blocked 403
    r_mode = dispatch_safe_test_email("f_safe_1", "tanya.bose@gmail.com", "REAL_FOUNDER_EMAIL", "Sub", "Body", db_path=db_path)
    assert r_mode["allowed"] is False and r_mode["status_code"] == 403

    # 9. Missing candidate email -> blocked 403
    db_no_email = str(tmp_path / "no_email.db")
    _seed_safety_db(db_no_email, candidate_email="")
    r_no_cand_email = dispatch_safe_test_email("f_safe_1", "tanya@gmail.com", "TEST_TO_OWN_EMAIL", "Sub", "Body", db_path=db_no_email)
    assert r_no_cand_email["allowed"] is False and r_no_cand_email["status_code"] == 403

    # 10. Missing candidate profile -> blocked 403
    db_no_prof = str(tmp_path / "no_prof.db")
    _seed_safety_db(db_no_prof, candidate_email=None)
    r_no_prof = dispatch_safe_test_email("f_safe_1", "tanya@gmail.com", "TEST_TO_OWN_EMAIL", "Sub", "Body", db_path=db_no_prof)
    assert r_no_prof["allowed"] is False and r_no_prof["status_code"] == 403


def test_smtp_success_vs_failure_honest_outcomes(tmp_path):
    db_path = str(tmp_path / "smtp.db")
    _seed_safety_db(db_path, candidate_email="tanya.bose@gmail.com")

    with patch("core.outreach.sending_guard._send_via_smtp") as mock_smtp:
        res_ok = dispatch_safe_test_email(
            "f_safe_1",
            "tanya.bose@gmail.com",
            "TEST_TO_OWN_EMAIL",
            "Subject",
            "Body",
            smtp_config={"host": "smtp.gmail.com", "port": 465, "username": "tanya.bose@gmail.com", "password": "secret"},
            db_path=db_path,
        )
        assert mock_smtp.called
        assert res_ok["smtp_success"] is True
        assert res_ok["delivery_outcome"] == "Test Sent"
        assert res_ok["outreach_record"]["status"] == "Test Sent"

    with patch("core.outreach.sending_guard._send_via_smtp", side_effect=RuntimeError("Auth failed")):
        res_fail = dispatch_safe_test_email(
            "f_safe_1",
            "tanya.bose@gmail.com",
            "TEST_TO_OWN_EMAIL",
            "Subject",
            "Body",
            smtp_config={"host": "smtp.gmail.com", "port": 465, "username": "tanya.bose@gmail.com", "password": "bad"},
            db_path=db_path,
        )
        assert res_fail["smtp_success"] is False
        assert res_fail["delivery_outcome"] == "Preview Saved After SMTP Failure"
        assert res_fail["outreach_record"]["status"] == "Preview Saved"
        # Ensure password never leaked into tracker notes
        assert "bad" not in res_fail["outreach_record"]["notes"]
