"""Storage package: Repository Pattern, schema migrations, and deterministic JSON seeding."""

from .schema import get_connection, init_schema
from .repositories import (
    CandidateRepository,
    DirectoryRepository,
    EvidenceRepository,
    TrackerRepository,
    fetch_all_tables,
)
from .json_seeder import (
    seed_from_json,
    load_demo_profile_from_json,
    export_snapshot_json,
)

__all__ = [
    "get_connection",
    "init_schema",
    "CandidateRepository",
    "DirectoryRepository",
    "EvidenceRepository",
    "TrackerRepository",
    "fetch_all_tables",
    "seed_from_json",
    "load_demo_profile_from_json",
    "export_snapshot_json",
]
