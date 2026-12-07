import React, { useEffect, useState } from "react";
import { X, ArrowRight, ExternalLink, Sparkles, AlertCircle, Globe } from "lucide-react";

function formatEmailStatus(person) {
  if (person.email_status === "publicly_published" && person.public_email) {
    return {
      address: person.public_email,
      badge: "Publicly published",
      tone: "bg-emerald-50 text-emerald-800 border-emerald-200",
    };
  }
  if (person.email_status === "user_supplied_unverified" && person.public_email) {
    return {
      address: person.public_email,
      badge: "User-supplied (unverified)",
      tone: "bg-amber-50 text-amber-900 border-amber-200",
    };
  }
  if (person.inferred_email) {
    return {
      address: person.inferred_email,
      badge: "Pattern inferred (unverified)",
      tone: "bg-amber-50 text-amber-900 border-amber-200",
    };
  }
  return {
    address: "No email recorded",
    badge: "Unknown",
    tone: "bg-stone-100 text-stone-600 border-stone-200",
  };
}

export default function PersonDetailDrawer({
  person,
  onClose,
  onGoToReview,
  onCheckDns,
}) {
  const [dnsInfo, setDnsInfo] = useState(null);
  const [dnsLoading, setDnsLoading] = useState(false);

  useEffect(() => {
    setDnsInfo(null);
    setDnsLoading(false);
  }, [person?.founder_id]);

  if (!person) return null;

  const emailInfo = formatEmailStatus(person);
  const evList = person.evidence_sources || [];
  const edges = person.match?.edges || [];

  const handleDns = async () => {
    setDnsLoading(true);
    try {
      const res = await onCheckDns(person.founder_id);
      setDnsInfo(res?.dns || null);
    } catch {
      setDnsInfo({ note: "Could not check domain DNS right now." });
    } finally {
      setDnsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/35 backdrop-blur-xs flex justify-end">
      <div className="bg-[#FAF9F6] w-full max-w-xl h-full overflow-y-auto border-l border-stone-200 shadow-2xl flex flex-col">
        {/* Top Bar */}
        <div className="sticky top-0 z-10 bg-[#FAF9F6]/95 backdrop-blur border-b border-stone-200 px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-lg text-stone-900">{person.name}</h2>
            <p className="text-xs text-stone-500">
              {person.role} at <span className="text-stone-800 font-medium">{person.startup?.name}</span> · {person.startup?.city}
            </p>
          </div>
          <button
            onClick={() => {
              setDnsInfo(null);
              onClose();
            }}
            className="p-2 rounded-xl hover:bg-stone-200/70 text-stone-500 hover:text-stone-900"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 flex-1">
          {/* Startup Summary */}
          <section className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-stone-500">
                {person.startup?.sector} · {person.startup?.stage}
              </span>
              <span className="font-mono text-stone-500">{person.startup?.domain}</span>
            </div>

            {person.startup?.thesis && (
              <p className="text-sm text-stone-700 leading-relaxed">{person.startup.thesis}</p>
            )}

            {(person.startup?.tech_stack || []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {person.startup.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-600 text-[11px]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Experience & Background */}
          <section className="bg-white border border-stone-200 rounded-2xl p-5 space-y-2.5">
            <div className="text-xs font-medium text-stone-400 uppercase tracking-wider">
              Experience &amp; Background
            </div>
            {person.pedigree && <p className="text-xs text-stone-500">{person.pedigree}</p>}
            <ul className="space-y-1.5 text-sm text-stone-700">
              {(person.experience || []).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-stone-400 mt-2 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Shared Connections */}
          <section className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-stone-800">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Why this founder is relevant to you</span>
            </div>
            <p className="text-sm text-stone-600">{person.match?.reason}</p>
            {edges.length > 0 && (
              <div className="space-y-2 pt-1">
                {edges.slice(0, 4).map((edge, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/70 text-xs"
                  >
                    <div className="font-medium text-stone-800">{edge.matched_value}</div>
                    <div className="text-stone-500 mt-0.5">{edge.candidate_evidence}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Evidence & Sources */}
          <section className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
            <div className="text-xs font-medium text-stone-400 uppercase tracking-wider">
              Sources &amp; Evidence ({evList.length})
            </div>
            {evList.length === 0 ? (
              <div className="flex items-start gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  No external source record is linked to this founder yet. Keep outreach focused on general startup thesis rather than unverified biographical claims.
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {evList.map((ev) => (
                  <div key={ev.evidence_id} className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 space-y-1 text-xs">
                    <div className="font-medium text-stone-900">{ev.source_title}</div>
                    <p className="text-stone-600">{ev.verified_claim}</p>
                    {ev.source_url && (
                      <a
                        href={ev.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-stone-500 hover:text-stone-900 underline"
                      >
                        <span>{ev.source_url}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Founder Email Status (Honest provenance) */}
          <section className="bg-white border border-stone-200 rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-medium text-stone-400 uppercase tracking-wider">
                Contact Address Status
              </div>
              <span className={`text-[11px] px-2.5 py-0.5 rounded-full border font-medium ${emailInfo.tone}`}>
                {emailInfo.badge}
              </span>
            </div>
            <div className="text-sm font-mono text-stone-800">{emailInfo.address}</div>
            <p className="text-xs text-stone-500">{person.email_source}</p>

            {person.startup?.domain && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleDns}
                  disabled={dnsLoading}
                  className="text-xs text-stone-600 hover:text-stone-900 inline-flex items-center gap-1.5 underline underline-offset-2"
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>{dnsLoading ? "Checking domain DNS..." : "Check domain mail DNS (MX/SPF/DMARC)"}</span>
                </button>
                {dnsInfo && (
                  <div className="mt-2 p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-1">
                    <div>
                      <strong>Domain:</strong> {dnsInfo.domain} · <strong>Status:</strong> {dnsInfo.dns_status} · <strong>Provider:</strong> {dnsInfo.mx_provider}
                    </div>
                    <div className="text-[11px] text-stone-500">{dnsInfo.note}</div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* Bottom Sticky CTA */}
        <div className="sticky bottom-0 bg-[#FAF9F6]/95 backdrop-blur border-t border-stone-200 px-6 py-4 flex justify-end">
          <button
            type="button"
            onClick={() => {
              setDnsInfo(null);
              onGoToReview(person);
            }}
            className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-medium inline-flex items-center gap-2"
          >
            <span>Review &amp; draft email</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
