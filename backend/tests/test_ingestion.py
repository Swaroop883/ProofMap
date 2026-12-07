"""Unit tests for CV parsing, fact extraction, spike mining, and CSV import."""

from contextlib import contextmanager
import io
import zipfile

try:
    import pytest
except ImportError:  # pragma: no cover

    class _PytestFallback:
        @staticmethod
        @contextmanager
        def raises(exc_type):
            try:
                yield
            except exc_type:
                return
            raise AssertionError(f"Expected {exc_type} to be raised")

    pytest = _PytestFallback()

from core.ingestion import (
    ResumeValidationError,
    build_candidate_profile,
    extract_structured_facts,
    import_startups_csv_bytes,
    mine_proof_of_work_spikes,
    parse_resume_bytes,
)
from core.storage import DirectoryRepository, EvidenceRepository


def _build_minimal_docx(text: str) -> bytes:
    buf = io.BytesIO()
    xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
        f"<w:body><w:p><w:r><w:t>{text}</w:t></w:r></w:p></w:body></w:document>"
    )
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("word/document.xml", xml)
    return buf.getvalue()


def _build_minimal_pdf(text: str) -> bytes:
    # Valid single-page PDF with Helvetica text stream
    stream = f"BT /F1 12 Tf 72 720 Td ({text}) Tj ET".encode("latin-1")
    objects = [
        b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
        b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
        b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj\n",
        b"4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
        f"5 0 obj << /Length {len(stream)} >> stream\n".encode("latin-1") + stream + b"\nendstream endobj\n",
    ]
    out = bytearray(b"%PDF-1.4\n")
    offsets = []
    for obj in objects:
        offsets.append(len(out))
        out.extend(obj)
    xref_pos = len(out)
    out.extend(f"xref\n0 {len(objects) + 1}\n0000000000 65535 f \n".encode("latin-1"))
    for off in offsets:
        out.extend(f"{off:010d} 00000 n \n".encode("latin-1"))
    out.extend(f"trailer << /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("latin-1"))
    return bytes(out)


def test_parse_txt_docx_pdf_and_reject_malformed():
    assert "Python" in parse_resume_bytes(b"Riya Verma\nSkills: Python, FastAPI", "cv.txt")
    docx_bytes = _build_minimal_docx("Kiran Rao - Backend Intern at FinTech Co")
    assert "Kiran Rao" in parse_resume_bytes(docx_bytes, "cv.docx")
    pdf_bytes = _build_minimal_pdf("Neha Gupta IIT Bombay PyTorch")
    assert "Neha Gupta" in parse_resume_bytes(pdf_bytes, "cv.pdf")

    with pytest.raises(ResumeValidationError):
        parse_resume_bytes(b"", "empty.txt")
    with pytest.raises(ResumeValidationError):
        parse_resume_bytes(b"not a pdf", "broken.pdf")
    with pytest.raises(ResumeValidationError):
        parse_resume_bytes(b"not a zip", "broken.docx")
    with pytest.raises(ResumeValidationError):
        parse_resume_bytes(b"hello", "malware.exe")


def test_name_heading_skip_skill_boundaries_and_no_fake_spikes():
    cv_without_metrics = """
    Software Engineer
    Computer Science Undergraduate
    meera.iyer@example.com
    Education:
    B.Tech Computer Science, NIT Trichy (2027)
    Experience:
    Backend Intern at GoodData Labs
    Skills:
    Python, FastAPI, PostgreSQL
    Projects:
    Built an internal dashboard and REST service for course schedules.
    """
    facts = extract_structured_facts(cv_without_metrics, "Interested in Developer Tools")
    # Must not treat "Software Engineer" as person's name
    assert facts["name"] != "Software Engineer"
    assert facts["name"] == "Meera Iyer"
    assert any("NIT Trichy" in ed for ed in facts["education_facts"])
    assert "Python" in facts["detected_skills"]
    assert "FastAPI" in facts["detected_skills"]
    # Partial word check: "GoodData" must not falsely trigger "Go"
    assert "Go" not in facts["detected_skills"]
    # Must NEVER fabricate spikes when no quantified metric exists
    assert facts["spikes"] == []
    assert mine_proof_of_work_spikes(cv_without_metrics) == []


def test_quantified_spike_mining_and_profile_build():
    cv_with_metrics = """
    Rohan Nair | rohan.nair@example.com
    Education:
    B.Tech AI, IIT Madras
    Projects:
    - Clinical Vision Classifier: Trained DINOv2 segmentation reaching 91.4% F1 and 0.94 AUC.
    - Query Engine: Reduced p95 latency to 18 ms at 420 QPS across PostgreSQL.
    """
    profile = build_candidate_profile({"raw_resume_text": cv_with_metrics})
    assert profile["name"] == "Rohan Nair"
    assert len(profile["spikes"]) == 2
    assert any("91.4% F1" in sp["metric"] or "0.94 AUC" in sp["metric"] for sp in profile["spikes"])


def test_csv_importer_validation_duplicates_and_no_fake_evidence(tmp_path):
    db_path = str(tmp_path / "csv_test.db")
    csv_data = (
        "founder_name,startup_name,website,role,tech_stack,public_email,source_url\n"
        "Aditi Rao,VectorPulse,https://vectorpulse.in,Co-Founder & CTO,Python;FastAPI,,https://vectorpulse.in/about\n"
        "Aditi Rao,VectorPulse,vectorpulse.in,Co-Founder & CTO,Python,,,\n"
        "NoDomain Founder,MysteryCo,,CEO,Python,,\n"
        "BadEmail Founder,BadMailCo,badmail.in,CEO,Python,not-an-email,\n"
        "Unsourced Founder,QuietAI,quietai.in,Founder,PyTorch,,\n"
    ).encode("utf-8")

    res = import_startups_csv_bytes(csv_data, db_path=db_path)
    assert res["imported_count"] == 2
    assert res["skipped_count"] == 1
    assert res["invalid_count"] == 2

    founders = DirectoryRepository.list_founders(db_path)
    quiet = next(f for f in founders if f["name"] == "Unsourced Founder")
    assert quiet["email_status"] == "unknown"
    assert quiet["inferred_email"] == ""
    # Must NOT fabricate evidence when source_url is missing
    assert EvidenceRepository.list_by_founder(quiet["founder_id"], db_path) == []
