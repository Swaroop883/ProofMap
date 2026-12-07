"""Outreach package: grounded email drafting, claim verification, safe sending, and tracking."""

from .email_synthesizer import draft_email
from .claim_guard import validate_email_draft
from .sending_guard import dispatch_safe_test_email
from .tracker_service import get_tracker_items, set_tracker_status

__all__ = [
    "draft_email",
    "validate_email_draft",
    "dispatch_safe_test_email",
    "get_tracker_items",
    "set_tracker_status",
]
