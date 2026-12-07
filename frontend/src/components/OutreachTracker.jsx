import React from "react";
import { Mail, ArrowUpRight } from "lucide-react";

// Test Sent is deliberately excluded from editable choices. It is a factual
// delivery outcome set only by a successful, guarded SMTP self-test.
const EDITABLE_STATUS_OPTIONS = [
  "Preview Saved",
  "Follow-up Due",
  "Replied",
  "Archived",
];

const STAGE_LABELS = {
  day0: "Day 0 Initial",
  short: "Short",
  day3: "Day 3 Follow-up",
  day7: "Day 7 Follow-up",
};

export default function OutreachTracker({
  items,
  onUpdateStatus,
  onOpenReview,
  onGoToPeople,
}) {
  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <span className="text-xs font-medium uppercase tracking-wider text-stone-400">
          Step 4 of 4
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
          Outreach tracker
        </h1>
        <p className="text-sm text-stone-500">
          Track saved previews, test sends, and follow-up outcomes.
        </p>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const status = item.status || "Preview Saved";
          const knownStatus =
            status === "Test Sent" || EDITABLE_STATUS_OPTIONS.includes(status);
          return (
            <div
              key={item.track_id}
              className="bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-stone-900 text-sm">
                    {item.founder_name}
                  </span>
                  <span className="text-xs text-stone-500">
                    {item.founder_role} · {item.startup_name}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                    {STAGE_LABELS[item.sequence_step] || item.sequence_step}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                    {item.delivery_outcome || "Preview Saved"} → {item.tested_address}
                  </span>
                </div>
                <p className="text-sm text-stone-800 break-words">{item.subject}</p>
                <p className="text-xs text-stone-400">
                  {item.updated_at} {item.notes ? `· ${item.notes}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  value={knownStatus ? status : ""}
                  disabled={status === "Test Sent"}
                  onChange={(e) => onUpdateStatus(item.track_id, e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-stone-200 bg-stone-50 text-xs font-medium text-stone-800 focus:outline-none disabled:opacity-50"
                  aria-label={`Outreach status for ${item.founder_name}`}
                >
                  {!knownStatus && (
                    <option value="" disabled>
                      {status}
                    </option>
                  )}
                  {status === "Test Sent" && (
                    <option value="Test Sent" disabled>
                      Test Sent
                    </option>
                  )}
                  {EDITABLE_STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => onOpenReview(item.founder_id)}
                  className="p-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-stone-600 hover:text-stone-900"
                  title="Review email"
                  aria-label={`Review email for ${item.founder_name}`}
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {items.length === 0 && (
          <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center space-y-3">
            <Mail className="w-6 h-6 text-stone-300 mx-auto" />
            <p className="text-sm text-stone-500">
              No outreach logged yet. Review a founder email in Step 3 to save a preview or send a self-test.
            </p>
            <button
              type="button"
              onClick={onGoToPeople}
              className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-medium"
            >
              Browse founders
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
