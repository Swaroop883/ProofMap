"""Candidate profile endpoints: upload CV, extract facts, save profile, load demo."""

import re
from fastapi import APIRouter, File, HTTPException, UploadFile

from api.schemas import ExtractTextRequest, ProfileUpdateRequest
from core.config import DEFAULT_DB_PATH, DEFAULT_SEED_JSON, MAX_UPLOAD_BYTES
from core.ingestion import (
    ResumeValidationError,
    build_candidate_profile,
    extract_structured_facts,
    parse_resume_bytes,
)
from core.storage import CandidateRepository, load_demo_profile_from_json

router = APIRouter(prefix="/api/profile", tags=["profile"])

EMAIL_RE = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")


@router.get("")
def get_active_profile():
    profile = CandidateRepository.get_active(DEFAULT_DB_PATH)
    return {"profile": profile}


@router.post("/upload-cv")
async def upload_cv(file: UploadFile = File(...)):
    try:
        content = await file.read(MAX_UPLOAD_BYTES + 1)
        raw_text = parse_resume_bytes(content, file.filename or "resume.txt")
        facts = extract_structured_facts(raw_text)
        return {
            "filename": file.filename,
            "raw_resume_text": raw_text,
            "extracted": facts,
        }
    except ResumeValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/extract")
def extract_from_text(payload: ExtractTextRequest):
    user_answers = f"{payload.hometown_answer} {payload.outside_work_answer}"
    facts = extract_structured_facts(payload.raw_resume_text, user_answers)
    return {"extracted": facts}


@router.post("/save")
def save_profile(payload: ProfileUpdateRequest):
    if not EMAIL_RE.match(payload.email.strip()):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    built = build_candidate_profile(payload.model_dump())
    saved = CandidateRepository.upsert(built, DEFAULT_DB_PATH)
    return {"status": "ok", "profile": saved}


@router.post("/demo")
def load_demo_profile():
    demo = load_demo_profile_from_json(DEFAULT_SEED_JSON)
    if not demo:
        raise HTTPException(status_code=404, detail="Demo profile not available.")
    saved = CandidateRepository.upsert(demo, DEFAULT_DB_PATH)
    return {"status": "ok", "profile": saved}
