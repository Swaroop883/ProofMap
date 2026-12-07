"""Strict Sending Permission Guard & Honest Test Dispatcher."""

from email.message import EmailMessage
import os
import re
import smtplib
import time
import uuid
from typing import Any, Dict, Optional

from core.config import CANONICAL_SEQUENCE_STAGES, DEFAULT_DB_PATH, OUTBOX_DIR, settings
from core.storage.repositories import CandidateRepository, DirectoryRepository, TrackerRepository

EMAIL_RE = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")


def _write_outbox_eml(sender: str, recipient: str, subject: str, body: str) -> str:
    os.makedirs(OUTBOX_DIR, exist_ok=True)
    msg = EmailMessage()
    msg["From"] = sender
    msg["To"] = recipient
    msg["Subject"] = f"[ProofMap Preview] {subject}"
    msg.set_content(body)

    filename = f"preview_{int(time.time() * 1000)}.eml"
    filepath = os.path.join(OUTBOX_DIR, filename)
    with open(filepath, "wb") as f:
        f.write(bytes(msg))
    return filepath


def _send_via_smtp(
    smtp_host: str,
    smtp_port: int,
    username: str,
    password: str,
    recipient: str,
    subject: str,
    body: str,
) -> None:
    msg = EmailMessage()
    msg["From"] = username
    msg["To"] = recipient
    msg["Subject"] = f"[ProofMap Test] {subject}"
    msg.set_content(body)

    if smtp_port == 465:
        with smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=10) as server:
            server.login(username, password)
            server.send_message(msg)
    else:
        with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
            server.starttls()
            server.login(username, password)
            server.send_message(msg)


def dispatch_safe_test_email(
    founder_id: str,
    requested_recipient_email: str,
    send_mode: str,
    subject: str,
    body: str,
    sequence_step: str = "day0",
    smtp_config: Optional[Dict[str, Any]] = None,
    db_path: str = DEFAULT_DB_PATH,
    validation_status: str = "Not validated",
) -> Dict[str, Any]:
    """
    Enforces strict assignment-mode safety purely from SQLite state:
    1. Rejects any mode != 'TEST_TO_OWN_EMAIL'.
    2. Requires saved candidate profile & valid candidate email in SQLite.
    3. Rejects founder addresses, startup domains, unrelated/arbitrary emails, and empty/malformed emails.
    4. Requires requested_recipient_email to match saved candidate email exactly (case-insensitive).
    5. Separates Preview Saved vs Test Sent vs SMTP Failed vs Preview Saved After SMTP Failure.
    """
    if send_mode != "TEST_TO_OWN_EMAIL":
        return {
            "allowed": False,
            "status_code": 403,
            "decision": "blocked_send_mode",
            "message": "Blocked: only 'TEST_TO_OWN_EMAIL' mode is permitted during the assignment.",
        }

    candidate = CandidateRepository.get_active(db_path)
    if not candidate:
        return {
            "allowed": False,
            "status_code": 403,
            "decision": "missing_candidate_profile",
            "message": "Blocked: save your candidate profile with your own email address first.",
        }

    saved_candidate_email = (candidate.get("email") or "").strip()
    if not EMAIL_RE.match(saved_candidate_email):
        return {
            "allowed": False,
            "status_code": 403,
            "decision": "invalid_candidate_email",
            "message": "Blocked: your saved candidate profile does not contain a valid email address.",
        }

    req_email = (requested_recipient_email or "").strip()
    if not EMAIL_RE.match(req_email):
        return {
            "allowed": False,
            "status_code": 403,
            "decision": "invalid_recipient_email",
            "message": "Blocked: recipient email address is missing or malformed.",
        }

    founders = DirectoryRepository.list_founders(db_path)
    startups = DirectoryRepository.list_startups(db_path)
    target_founder = next((f for f in founders if f["founder_id"] == founder_id), None)
    if not target_founder:
        return {
            "allowed": False,
            "status_code": 404,
            "decision": "founder_not_found",
            "message": "Target founder record not found.",
        }

    founder_emails = {
        e.strip().lower()
        for f in founders
        for e in (f.get("public_email", ""), f.get("inferred_email", ""))
        if e and e.strip()
    }
    startup_domains = {
        s.get("domain", "").strip().lower()
        for s in startups
        if s.get("domain")
    }

    req_lower = req_email.lower()
    cand_lower = saved_candidate_email.lower()
    req_domain = req_lower.split("@")[-1]

    if req_lower in founder_emails or req_domain in startup_domains:
        return {
            "allowed": False,
            "status_code": 403,
            "decision": "blocked_real_founder_or_startup_domain",
            "message": "Blocked: sending to real founders or startup domains is strictly forbidden during the assignment.",
        }

    if req_lower != cand_lower:
        return {
            "allowed": False,
            "status_code": 403,
            "decision": "blocked_non_owner_recipient",
            "message": (
                f"Blocked: recipient '{req_email}' does not match your saved candidate email "
                f"('{saved_candidate_email}'). Self-test only."
            ),
        }

    step_norm = (sequence_step or "day0").lower()
    if step_norm not in CANONICAL_SEQUENCE_STAGES:
        step_norm = "day0"

    intended_founder_email = target_founder.get("public_email") or target_founder.get("inferred_email") or ""
    has_smtp = bool(smtp_config and smtp_config.get("username") and smtp_config.get("password"))

    # For a real SMTP test, require the authenticated mailbox identity to be
    # the same address saved as the candidate's own email. This is stronger
    # than trusting a recipient field supplied by the browser.
    if has_smtp and (smtp_config.get("username") or "").strip().lower() != cand_lower:
        return {
            "allowed": False,
            "status_code": 403,
            "decision": "smtp_identity_mismatch",
            "message": "Blocked: SMTP login must match the candidate email saved in the profile.",
        }

    smtp_success = False
    if has_smtp:
        try:
            _send_via_smtp(
                smtp_host=(smtp_config.get("host") or "smtp.gmail.com").strip(),
                smtp_port=int(smtp_config.get("port") or 465),
                username=smtp_config["username"].strip(),
                password=smtp_config["password"],
                recipient=saved_candidate_email,
                subject=subject,
                body=body,
            )
            smtp_success = True
            delivery_outcome = "Test Sent"
            tracker_status = "Test Sent"
            message = f"Real SMTP test email sent to {saved_candidate_email}."
        except Exception:
            _write_outbox_eml(saved_candidate_email, saved_candidate_email, subject, body)
            delivery_outcome = "Preview Saved After SMTP Failure"
            tracker_status = "Preview Saved"
            message = (
                "SMTP delivery failed (check host, port, or app password). "
                "A local .eml preview was saved instead; no email was dispatched."
            )
    else:
        _write_outbox_eml(saved_candidate_email, saved_candidate_email, subject, body)
        delivery_outcome = "Preview Saved"
        tracker_status = "Preview Saved"
        message = (
            f"Local .eml preview saved for {saved_candidate_email} (no SMTP configured, so no real email was sent)."
        )

    track_record = {
        "track_id": f"trk_{uuid.uuid4().hex[:16]}",
        "founder_id": founder_id,
        "recipient_mode": "TEST_TO_OWN_EMAIL",
        "tested_address": saved_candidate_email,
        "intended_founder_email": intended_founder_email,
        "delivery_outcome": delivery_outcome,
        "status": tracker_status,
        "sequence_step": step_norm,
        "subject": subject,
        "validation_status": validation_status,
        "updated_at": time.strftime("%Y-%m-%d %H:%M IST"),
        "notes": message,
    }
    TrackerRepository.upsert(track_record, db_path=db_path)

    return {
        "allowed": True,
        "status_code": 200,
        "smtp_attempted": has_smtp,
        "smtp_success": smtp_success,
        "delivery_outcome": delivery_outcome,
        "dispatched_to": saved_candidate_email,
        "outreach_record": track_record,
        "message": message,
    }
