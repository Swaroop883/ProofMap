"""Pydantic request/response schemas for ProofMap API."""

from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class _BaseSchema(BaseModel):
    """Cross-version Pydantic v1/v2 compatibility base schema."""

    if not hasattr(BaseModel, "model_dump"):

        def model_dump(self, *args: Any, **kwargs: Any) -> Dict[str, Any]:
            return self.dict(*args, **kwargs)


class ProfileUpdateRequest(_BaseSchema):
    profile_id: str = "cand_active"
    name: str = Field(..., min_length=1, max_length=120)
    email: str = Field(..., min_length=3, max_length=180)
    college: str = Field(default="", max_length=240)
    role_headline: str = Field(default="", max_length=200)
    distinctions: str = Field(default="", max_length=300)
    hometown_answer: str = Field(default="", max_length=500)
    outside_work_answer: str = Field(default="", max_length=800)
    raw_resume_text: str = Field(default="", max_length=50000)
    education_facts: List[str] = Field(default_factory=list)
    past_companies: List[str] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    explicit_interests: List[str] = Field(default_factory=list)
    inferred_interests: List[str] = Field(default_factory=list)
    interests: List[str] = Field(default_factory=list)
    spikes: List[Dict[str, Any]] = Field(default_factory=list)
    links: List[str] = Field(default_factory=list)


class ExtractTextRequest(_BaseSchema):
    raw_resume_text: str = Field(default="", max_length=50000)
    hometown_answer: str = Field(default="", max_length=500)
    outside_work_answer: str = Field(default="", max_length=800)


class EmailDraftRequest(_BaseSchema):
    founder_id: str = Field(..., min_length=1)
    step: Literal["day0", "short", "day3", "day7", "initial", "followup"] = "day0"
    use_local_llm: bool = False


class EmailValidateRequest(_BaseSchema):
    founder_id: str = Field(..., min_length=1)
    subject: str = Field(default="", max_length=300)
    body: str = Field(default="", max_length=5000)


class SmtpRuntimeConfig(_BaseSchema):
    host: str = Field(default="smtp.gmail.com", max_length=120)
    port: int = Field(default=465, ge=1, le=65535)
    username: str = Field(default="", max_length=180)
    password: str = Field(default="", max_length=256)


class SendTestEmailRequest(_BaseSchema):
    founder_id: str = Field(..., min_length=1)
    recipient_email: str = Field(default="", max_length=180)
    send_mode: str = Field(default="TEST_TO_OWN_EMAIL", max_length=40)
    subject: str = Field(..., min_length=1, max_length=300)
    body: str = Field(..., min_length=1, max_length=5000)
    sequence_step: str = Field(default="day0", max_length=20)
    smtp: Optional[SmtpRuntimeConfig] = None


class TrackerStatusUpdate(_BaseSchema):
    status: Literal["Preview Saved", "Test Sent", "Follow-up Due", "Replied", "Archived"]
    notes: Optional[str] = Field(default=None, max_length=1000)


class AddStartupFounderRequest(_BaseSchema):
    startup_name: str = Field(..., min_length=1, max_length=120)
    domain: str = Field(..., min_length=3, max_length=120)
    sector: str = Field(default="AI & DevTools", max_length=80)
    city: str = Field(default="Bengaluru", max_length=80)
    stage: str = Field(default="Early Stage", max_length=80)
    thesis: str = Field(default="", max_length=600)
    tech_stack: List[str] = Field(default_factory=list)
    founder_name: str = Field(..., min_length=1, max_length=120)
    founder_role: str = Field(default="Co-Founder", max_length=100)
    public_email: str = Field(default="", max_length=180)
    founder_pedigree: str = Field(default="", max_length=240)
    founder_hook: str = Field(default="", max_length=500)
    source_url: str = Field(default="", max_length=300)
