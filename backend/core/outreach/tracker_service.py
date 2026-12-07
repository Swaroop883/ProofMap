"""Outreach Tracker service with canonical status validation."""

from typing import Any, Dict, List, Optional

from core.config import CANONICAL_TRACKER_STATUSES, DEFAULT_DB_PATH
from core.storage.repositories import TrackerRepository


def get_tracker_items(db_path: str = DEFAULT_DB_PATH) -> List[Dict[str, Any]]:
    return TrackerRepository.list_all(db_path=db_path)


def set_tracker_status(
    track_id: str, status: str, notes: Optional[str] = None, db_path: str = DEFAULT_DB_PATH
) -> bool:
    if status not in CANONICAL_TRACKER_STATUSES:
        raise ValueError(f"Invalid status '{status}'. Allowed: {', '.join(CANONICAL_TRACKER_STATUSES)}")
    return TrackerRepository.update_status(track_id=track_id, status=status, notes=notes, db_path=db_path)
