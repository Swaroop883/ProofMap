"""Verification package: founder email pattern inference, cost breakdown, and honest DNS checks."""

from .email_guesser import generate_email_candidates, get_cost_model_breakdown
from .dns_verifier import verify_domain_dns

__all__ = [
    "generate_email_candidates",
    "get_cost_model_breakdown",
    "verify_domain_dns",
]
