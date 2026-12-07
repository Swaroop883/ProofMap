import React, { useEffect, useRef, useState } from "react";
import { Send, Lock, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";

const SEQUENCE_TABS = [
  { id: "day0", label: "Initial (Day 0)" },
  { id: "short", label: "Short" },
  { id: "day3", label: "Follow-up (Day 3)" },
  { id: "day7", label: "Follow-up (Day 7)" },
];

function getClaimTone(status) {
  if (status === "Present in saved profile" || status === "Evidence-backed") {
    return "bg-emerald-50 text-emerald-800";
  }
  if (
    status === "Source linked — manual review required" ||
    status === "User-supplied source — not independently checked" ||
    status === "User-provided"
  ) {
    return "bg-stone-100 text-stone-700";
  }
  if (
    status === "Inferred from profile and directory fields" ||
    status === "Inferred"
  ) {
    return "bg-blue-50 text-blue-800";
  }
  return "bg-amber-50 text-amber-800";
}

export default function EmailReviewStep({
  matches,
  selectedPerson,
  onSelectPerson,
  candidateEmail,
  onDraftEmail,
  onValidateEmail,
  onSendTest,
}) {
  const [step, setStep] = useState("day0");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [validation, setValidation] = useState(null);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [validating, setValidating] = useState(false);
  const [draftError, setDraftError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState(null);
  const [showSmtp, setShowSmtp] = useState(false);
  const [smtp, setSmtp] = useState({
    host: "smtp.gmail.com",
    port: 465,
    username: candidateEmail || "",
    password: "",
  });

  const validateTimerRef = useRef(null);

  useEffect(() => {
    setSmtp((prev) => ({ ...prev, username: candidateEmail || prev.username }));
  }, [candidateEmail]);

  useEffect(() => {
    if (!selectedPerson) return;
    const controller = new AbortController();
    setLoadingDraft(true);
    setValidating(false);
    setDraftError("");
    setSendResult(null);
    setSubject("");
    setBody("");
    setValidation(null);

    onDraftEmail(selectedPerson.founder_id, step, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted && res) {
          setSubject(res.subject || "");
          setBody(res.body || "");
          setValidation(res.validation || null);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && err.name !== "AbortError") {
          setSubject("");
          setBody("");
          setValidation(null);
          setDraftError(err.message || "Could not generate email draft.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingDraft(false);
      });

    return () => controller.abort();
  }, [selectedPerson?.founder_id, step]);

  // Live debounced revalidation after candidate edits subject or body
  useEffect(() => {
    setValidating(false);
    if (!selectedPerson || loadingDraft || (!subject && !body)) return;
    clearTimeout(validateTimerRef.current);
    const controller = new AbortController();
    validateTimerRef.current = setTimeout(() => {
      setValidating(true);
      onValidateEmail(selectedPerson.founder_id, subject, body, controller.signal)
        .then((res) => {
          if (!controller.signal.aborted && res?.validation) {
            setValidation(res.validation);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!controller.signal.aborted) setValidating(false);
        });
    }, 350);

    return () => {
      clearTimeout(validateTimerRef.current);
      controller.abort();
    };
  }, [subject, body, selectedPerson?.founder_id]);

  if (!selectedPerson) {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-stone-200 rounded-2xl p-10 text-center text-sm text-stone-500">
        Select a founder from Step 2 (People) to draft and review an email.
      </div>
    );
  }

  const wordCount = body.trim() ? body.trim().split(/\s+/).length : 0;
  const smtpConfigured = Boolean(showSmtp && smtp.username.trim() && smtp.password);
  const draftReady = Boolean(subject.trim() && body.trim() && !loadingDraft && !draftError);
  const canDispatch = draftReady && !sending && !validating && (!smtpConfigured || Boolean(validation?.passed));

  const handleSelfTestSend = async () => {
    setSending(true);
    setSendResult(null);
    try {
      const res = await onSendTest({
        founder_id: selectedPerson.founder_id,
        recipient_email: candidateEmail,
        send_mode: "TEST_TO_OWN_EMAIL",
        subject,
        body,
        sequence_step: step,
        smtp: showSmtp && smtp.password ? smtp : null,
      });
      setSendResult({
        ok: true,
        smtpSuccess: Boolean(res.smtp_success),
        outcome: res.delivery_outcome,
        message: res.message,
      });
    } catch (err) {
      setSendResult({
        ok: false,
        smtpSuccess: false,
        outcome: "Blocked",
        message: err.message || "Could not process test email.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-medium uppercase tracking-wider text-stone-400">
          Step 3 of 4
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Review and send test email
        </h1>
        <p className="text-sm text-stone-500">
          Edit your personalised draft, check that every claim is grounded, and send a safe test to your own inbox.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Quick Founder Switcher */}
        <aside className="lg:col-span-4 bg-white border border-stone-200 rounded-2xl p-3 max-h-[560px] overflow-y-auto space-y-1">
          <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-stone-400">
            Matched Founders
          </div>
          {matches.map((person, idx) => {
            const active = person.founder_id === selectedPerson.founder_id;
            return (
              <button
                key={person.founder_id}
                onClick={() => {
                  onSelectPerson(person);
                  setSendResult(null);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 ${
                  active ? "bg-stone-900 text-white" : "hover:bg-stone-100 text-stone-800"
                }`}
              >
                <div className="truncate">
                  <div className="font-medium truncate">
                    {idx + 1}. {person.name}
                  </div>
                  <div className={`text-[11px] truncate ${active ? "text-stone-300" : "text-stone-500"}`}>
                    {person.role} · {person.startup?.name}
                  </div>
                </div>
                <span className={`text-[11px] shrink-0 ${active ? "text-amber-300" : "text-stone-500"}`}>
                  {person.match?.relative_score ?? 0}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Right Composer */}
        <div className="lg:col-span-8 bg-white border border-stone-200 rounded-2xl p-6 space-y-5">
          {/* Header & Sequence Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
            <div>
              <h2 className="font-semibold text-base text-stone-900">
                {selectedPerson.name} · {selectedPerson.startup?.name}
              </h2>
              <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>{selectedPerson.match?.reason}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-1 bg-stone-100 p-1 rounded-xl">
              {SEQUENCE_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  disabled={loadingDraft}
                  onClick={() => setStep(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    step === tab.id
                      ? "bg-white text-stone-900 shadow-xs"
                      : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {draftError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
              {draftError}
            </div>
          )}

          {/* Subject & Body */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-stone-500 mb-1">Subject</label>
              <input
                type="text"
                value={subject}
                disabled={loadingDraft}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setValidation(null);
                }}
                className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-stone-500">Message</label>
                <span className="text-[11px] text-stone-400">
                  {loadingDraft ? "Generating draft..." : validating ? "Checking claims..." : `${wordCount} words`}
                </span>
              </div>
              <textarea
                rows={9}
                value={body}
                disabled={loadingDraft}
                onChange={(e) => {
                  setBody(e.target.value);
                  setValidation(null);
                }}
                className="w-full p-3.5 text-sm rounded-xl border border-stone-200 bg-stone-50/50 focus:outline-none focus:border-stone-400 leading-relaxed"
              />
            </div>
          </div>

          {/* Evidence-Aware Claim Validation Summary */}
          {validation && (
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-stone-800 flex items-center gap-1.5">
                  {validation.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                  )}
                  <span>Personalisation Check: {validation.overall_status}</span>
                </span>
              </div>

              {validation.claims?.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {validation.claims.map((cl, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-white border border-stone-200 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-stone-700">{cl.claim_type}</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${getClaimTone(
                            cl.status
                          )}`}
                        >
                          {cl.status}
                        </span>
                      </div>
                      <p className="text-stone-600 mt-1 line-clamp-2">{cl.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[11px] text-stone-500">
                Automated checks are limited to structure and selected profile claims. Review source links and all factual statements yourself before using this draft.
              </p>
              {validation.warnings?.length > 0 && (
                <ul className="space-y-1 text-xs text-amber-800 pt-1">
                  {validation.warnings.map((w, i) => (
                    <li key={i}>• {w}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Safe Self-Test Dispatch */}
          <div className="pt-3 border-t border-stone-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-stone-100 text-xs text-stone-700">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-stone-500" />
                <span>
                  Assignment safe mode: test sends are locked server-side to{" "}
                  <strong>{candidateEmail || "your saved email (set in Step 1)"}</strong>
                </span>
              </span>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowSmtp(!showSmtp)}
                className="text-xs text-stone-500 hover:text-stone-800 underline underline-offset-2"
              >
                {showSmtp
                  ? "Hide optional SMTP settings"
                  : "Optional: configure your own SMTP to send to your real inbox"}
              </button>
              {showSmtp && (
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs p-3 rounded-xl bg-stone-50 border border-stone-200">
                  <input
                    placeholder="SMTP host (smtp.gmail.com)"
                    value={smtp.host}
                    onChange={(e) => setSmtp({ ...smtp, host: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white"
                  />
                  <input
                    type="number"
                    placeholder="Port (465)"
                    value={smtp.port}
                    onChange={(e) => setSmtp({ ...smtp, port: Number(e.target.value) })}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white"
                  />
                  <input
                    placeholder="Your SMTP email"
                    value={smtp.username}
                    onChange={(e) => setSmtp({ ...smtp, username: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white"
                  />
                  <input
                    type="password"
                    placeholder="App password (used once, never saved)"
                    value={smtp.password}
                    onChange={(e) => setSmtp({ ...smtp, password: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={!canDispatch || !candidateEmail}
                onClick={handleSelfTestSend}
                className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-medium inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>
                  {sending
                    ? "Processing..."
                    : smtpConfigured
                    ? "Send Test Email to Myself"
                    : "Save Local Preview & Log"}
                </span>
              </button>
            </div>

            {sendResult && (
              <div
                className={`p-3.5 rounded-xl border text-xs ${
                  !sendResult.ok || sendResult.outcome === "Preview Saved After SMTP Failure"
                    ? "bg-amber-50 text-amber-900 border-amber-200"
                    : sendResult.smtpSuccess
                    ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                    : "bg-stone-100 text-stone-800 border-stone-200"
                }`}
              >
                <strong>{sendResult.outcome}:</strong> {sendResult.message}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
