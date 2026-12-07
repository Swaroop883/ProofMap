"""Honest DNS-over-HTTPS verifier for domain MX, SPF, and DMARC configuration."""

import json
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Tuple

_DNS_CACHE: Dict[str, Tuple[float, Dict[str, Any]]] = {}
_CACHE_TTL_SEC = 600


def _query_google_doh(name: str, record_type: str) -> Dict[str, Any]:
    url = f"https://dns.google/resolve?name={urllib.parse.quote(name)}&type={record_type}"
    req = urllib.request.Request(
        url,
        headers={"Accept": "application/dns-json", "User-Agent": "ProofMap-DNS-Diagnostics/3.1"},
    )
    try:
        with urllib.request.urlopen(req, timeout=4) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            status = data.get("Status", 0)  # 3 = NXDOMAIN
            answers = [ans.get("data", "") for ans in data.get("Answer", []) if ans.get("data")]
            return {"ok": True, "nxdomain": status == 3, "answers": answers}
    except Exception:
        return {"ok": False, "nxdomain": False, "answers": []}


def verify_domain_dns(domain: str) -> Dict[str, Any]:
    clean_domain = (
        (domain or "")
        .strip()
        .lower()
        .removeprefix("https://")
        .removeprefix("http://")
        .split("/")[0]
    )
    if not clean_domain or "." not in clean_domain:
        return {
            "domain": clean_domain,
            "dns_status": "domain_not_found",
            "live_lookup": False,
            "mx_available": False,
            "spf_available": False,
            "dmarc_available": False,
            "mailbox_verified": False,
            "mx_provider": "Unknown",
            "mx_records": [],
            "spf_record": "",
            "dmarc_record": "",
            "note": "Invalid or missing domain.",
        }

    now = time.time()
    cached = _DNS_CACHE.get(clean_domain)
    if cached and (now - cached[0]) < _CACHE_TTL_SEC:
        return cached[1]

    mx_res = _query_google_doh(clean_domain, "MX")
    txt_res = _query_google_doh(clean_domain, "TXT")
    dmarc_res = _query_google_doh(f"_dmarc.{clean_domain}", "TXT")

    live_lookup = mx_res["ok"] or txt_res["ok"] or dmarc_res["ok"]
    mx_records: List[str] = mx_res["answers"]
    spf = next((t.strip('"') for t in txt_res["answers"] if "v=spf1" in t.lower()), "")
    dmarc = next((t.strip('"') for t in dmarc_res["answers"] if "v=dmarc1" in t.lower()), "")

    mx_joined = " ".join(mx_records).lower()
    if "google" in mx_joined or "aspmx" in mx_joined:
        provider = "Google Workspace"
    elif "outlook" in mx_joined or "protection" in mx_joined:
        provider = "Microsoft 365"
    elif "zoho" in mx_joined:
        provider = "Zoho Mail"
    elif "cloudflare" in mx_joined:
        provider = "Cloudflare Email"
    elif mx_records:
        provider = "Custom Mail Exchange"
    else:
        provider = "Unknown"

    if not live_lookup:
        dns_status = "dns_lookup_failure"
        note = "DNS lookup failed (network or resolver unavailable). No records were fabricated."
    elif mx_res["nxdomain"] and not mx_records:
        dns_status = "domain_not_found"
        note = "Domain does not exist (NXDOMAIN)."
    elif not mx_records:
        dns_status = "no_mx"
        note = "Domain exists but publishes no MX mail-exchange records."
    else:
        dns_status = "mx_available"
        note = "Domain MX records are configured; note that DNS checks cannot confirm an individual founder mailbox."

    result = {
        "domain": clean_domain,
        "dns_status": dns_status,
        "live_lookup": live_lookup,
        "mx_available": bool(mx_records),
        "spf_available": bool(spf),
        "dmarc_available": bool(dmarc),
        "mailbox_verified": False,  # Honest: DNS never verifies an individual mailbox!
        "mx_provider": provider,
        "mx_records": mx_records,
        "spf_record": spf,
        "dmarc_record": dmarc,
        "note": note,
    }
    _DNS_CACHE[clean_domain] = (now, result)
    return result
