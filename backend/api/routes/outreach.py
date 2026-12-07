"""Outreach endpoints: draft email, validate edits, safe self-test send, tracker."""

from fastapi import APIRouter, HTTPException

from api.schemas import (
    EmailDraftRequest,
    EmailValidateRequest,
    SendTestEmailRequest,
    TrackerStatusUpdate,
)
from core.config import DEFAULT_DB_PATH
from core.intelligence import rank_matches
from core.outreach import (
    dispatch_safe_test_email,
    draft_email,
    get_tracker_items,
    set_tracker_status,
    validate_email_draft,
)
from core.storage import (
    CandidateRepository,
    DirectoryRepository,
    EvidenceRepository,
)

router = APIRouter(prefix="/api/outreach", tags=["outreach"])


def _get_ranked_target(founder_id: str):
    candidate = CandidateRepository.get_active(DEFAULT_DB_PATH)
    if not candidate:
        raise HTTPException(status_code=400, detail="Save your candidate profile before drafting emails.")

    startups = DirectoryRepository.list_startups(DEFAULT_DB_PATH)
    founders = DirectoryRepository.list_founders(DEFAULT_DB_PATH)
    evidence = EvidenceRepository.list_all(DEFAULT_DB_PATH)
    ranked = rank_matches(candidate, startups, founders, evidence)
    target = next((f for f in ranked if f["founder_id"] == founder_id), None)
    if not target:
        raise HTTPException(status_code=404, detail="Founder not found")
    return candidate, target


@router.post("/draft")
def create_email_draft(req: EmailDraftRequest):
    candidate, target = _get_ranked_target(req.founder_id)
    return draft_email(
        candidate=candidate,
        ranked_founder=target,
        step=req.step,
        use_local_llm=req.use_local_llm,
    )


@router.post("/validate")
def validate_edited_email(req: EmailValidateRequest):
    candidate, target = _get_ranked_target(req.founder_id)
    validation = validate_email_draft(req.subject, req.body, candidate, target)
    return {"validation": validation}


@router.post("/send-test")
def send_test_email(req: SendTestEmailRequest):
    candidate, target = _get_ranked_target(req.founder_id)
    validation = validate_email_draft(req.subject, req.body, candidate, target)
    smtp_requested = bool(req.smtp and req.smtp.username.strip() and req.smtp.password)
    if smtp_requested and not validation.get("passed"):
        raise HTTPException(
            status_code=422,
            detail={
                "message": "SMTP self-test blocked because the draft did not pass deterministic checks.",
                "validation": validation,
            },
        )

    result = dispatch_safe_test_email(
        founder_id=req.founder_id,
        requested_recipient_email=req.recipient_email,
        send_mode=req.send_mode,
        subject=req.subject,
        body=req.body,
        sequence_step=req.sequence_step,
        smtp_config=req.smtp.model_dump() if req.smtp else None,
        db_path=DEFAULT_DB_PATH,
        validation_status=(
            "Draft checks passed; manual fact review required"
            if validation.get("passed")
            else "Needs review — preview only"
        ),
    )
    if not result["allowed"]:
        raise HTTPException(status_code=result["status_code"], detail=result)
    return {**result, "validation": validation}


@router.get("/tracker")
def list_tracker():
    founders_map = {f["founder_id"]: f for f in DirectoryRepository.list_founders(DEFAULT_DB_PATH)}
    startups_map = {s["startup_id"]: s for s in DirectoryRepository.list_startups(DEFAULT_DB_PATH)}
    items = []
    for row in get_tracker_items(DEFAULT_DB_PATH):
        f = founders_map.get(row["founder_id"], {})
        st = startups_map.get(f.get("startup_id", ""), {})
        items.append({
            **row,
            "founder_name": f.get("name", "Unknown"),
            "founder_role": f.get("role", ""),
            "startup_name": st.get("name", ""),
        })
    return {"items": items}


@router.patch("/tracker/{track_id}")
def update_tracker(track_id: str, req: TrackerStatusUpdate):
    try:
        updated = set_tracker_status(track_id, req.status, req.notes, DEFAULT_DB_PATH)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if not updated:
        raise HTTPException(status_code=404, detail="Outreach record not found")
    return {"status": "ok", "track_id": track_id, "new_status": req.status}
