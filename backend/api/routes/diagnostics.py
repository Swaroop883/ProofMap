"""Backend Email Intelligence & DNS Diagnostics endpoints."""

from fastapi import APIRouter

from core.verification import (
    generate_email_candidates,
    get_cost_model_breakdown,
    verify_domain_dns,
)

router = APIRouter(prefix="/api/diagnostics", tags=["diagnostics"])


@router.get("/dns/{domain}")
def get_dns_diagnostics(domain: str):
    return verify_domain_dns(domain)


@router.get("/waterfall")
def get_email_waterfall(name: str = "Karan Vaidya", domain: str = "composio.dev"):
    return {
        "pattern_candidates": generate_email_candidates(name, domain),
        "dns": verify_domain_dns(domain),
        "cost_model": get_cost_model_breakdown(),
    }
