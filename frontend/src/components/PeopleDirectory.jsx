import React, { useMemo, useState } from "react";
import { Search, Plus, ArrowUpRight, X, Upload } from "lucide-react";

export default function PeopleDirectory({
  matches,
  hasProfile,
  onSelectPerson,
  onAddStartup,
  onImportCsv,
  isOffline,
}) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("ALL");
  const [showAddModal, setShowAddModal] = useState(false);
  const [csvSummary, setCsvSummary] = useState(null);
  const [importingCsv, setImportingCsv] = useState(false);
  const [formError, setFormError] = useState("");
  const [newEntry, setNewEntry] = useState({
    startup_name: "",
    domain: "",
    sector: "AI & Foundation Models",
    city: "Bengaluru",
    stage: "Seed / Series A",
    thesis: "",
    tech_stack: "Python, FastAPI",
    founder_name: "",
    founder_role: "Co-Founder & CTO",
    founder_hook: "",
    public_email: "",
    source_url: "",
  });

  const sectors = useMemo(() => {
    const s = new Set(matches.map((m) => m.startup?.sector).filter(Boolean));
    return ["ALL", ...Array.from(s)];
  }, [matches]);

  const filtered = useMemo(() => {
    return matches.filter((person) => {
      if (sector !== "ALL" && person.startup?.sector !== sector) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = [
          person.name,
          person.role,
          person.startup?.name,
          person.startup?.city,
          person.match?.reason,
          ...(person.match?.shared_skills || []),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [matches, query, sector]);

  const handleCsvPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportingCsv(true);
    setCsvSummary(null);
    try {
      const res = await onImportCsv(file);
      setCsvSummary({ ok: true, data: res });
    } catch (err) {
      setCsvSummary({ ok: false, error: err.message });
    } finally {
      setImportingCsv(false);
      e.target.value = "";
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    try {
      const ok = await onAddStartup({
        ...newEntry,
        tech_stack: newEntry.tech_stack
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      if (ok) {
        setShowAddModal(false);
        setNewEntry({
          startup_name: "",
          domain: "",
          sector: "AI & Foundation Models",
          city: "Bengaluru",
          stage: "Seed / Series A",
          thesis: "",
          tech_stack: "Python, FastAPI",
          founder_name: "",
          founder_role: "Co-Founder & CTO",
          founder_hook: "",
          public_email: "",
          source_url: "",
        });
      }
    } catch (err) {
      setFormError(err.message || "Could not save startup.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-stone-400">
            Step 2 of 4
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Find the right people
          </h1>
          <p className="text-sm text-stone-500">
            {hasProfile
              ? `Ranked across ${matches.length} Indian startup founders based on real overlap with your background.`
              : `Showing ${matches.length} curated Indian startup founders. Save your background in Step 1 to personalise ranking.`}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <label
            className={`px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700 inline-flex items-center gap-1.5 ${
              isOffline || importingCsv ? "opacity-50 pointer-events-none" : "cursor-pointer"
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{importingCsv ? "Importing..." : "Import CSV"}</span>
            <input
              type="file"
              accept=".csv"
              disabled={isOffline || importingCsv}
              onChange={handleCsvPick}
              className="hidden"
            />
          </label>

          <button
            type="button"
            disabled={isOffline}
            onClick={() => setShowAddModal(true)}
            className="px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700 inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add startup</span>
          </button>
        </div>
      </div>

      {csvSummary && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between gap-2 ${
            csvSummary.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {csvSummary.ok ? (
            <span>
              CSV import complete: <strong>{csvSummary.data.imported_count}</strong> imported,{" "}
              <strong>{csvSummary.data.skipped_count}</strong> duplicates skipped,{" "}
              <strong>{csvSummary.data.invalid_count}</strong> invalid rows.
            </span>
          ) : (
            <span>{csvSummary.error}</span>
          )}
          <button onClick={() => setCsvSummary(null)} className="text-stone-500 hover:text-stone-800">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search & Sector Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by person, startup, skill..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-stone-400"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {sectors.map((sec) => (
            <button
              key={sec}
              onClick={() => setSector(sec)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                sector === sec
                  ? "bg-stone-900 text-white"
                  : "bg-white border border-stone-200 text-stone-600 hover:text-stone-900"
              }`}
            >
              {sec === "ALL" ? "All" : sec}
            </button>
          ))}
        </div>
      </div>

      {/* Ranked People List */}
      <div className="space-y-2.5">
        {filtered.map((person, index) => {
          const shared = person.match?.shared_skills || [];
          const score = person.match?.relative_score ?? 0;
          const fitLabel = person.match?.fit_label || "Low Overlap";
          return (
            <button
              key={person.founder_id}
              onClick={() => onSelectPerson(person)}
              className="w-full text-left bg-white border border-stone-200 hover:border-stone-400 rounded-2xl p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-stone-400">#{index + 1}</span>
                  <span className="font-semibold text-stone-900 text-base">{person.name}</span>
                  <span className="text-xs text-stone-500">
                    {person.role} · <span className="text-stone-800 font-medium">{person.startup?.name}</span>
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                    {person.startup?.city}
                  </span>
                </div>

                <p className="text-sm text-stone-600">{person.match?.reason}</p>

                {shared.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {shared.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded-md bg-stone-100 text-stone-700 text-[11px]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                    score >= 50
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200/70"
                      : score > 0
                      ? "bg-stone-100 text-stone-700 border-stone-200"
                      : "bg-stone-50 text-stone-500 border-stone-200"
                  }`}
                >
                  {fitLabel}
                  {hasProfile ? ` · ${score}` : ""}
                </span>
                <span className="text-xs font-medium text-stone-500 group-hover:text-stone-900 inline-flex items-center gap-1">
                  <span>View profile</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-sm text-stone-500">
            No people match your search or filter.
          </div>
        )}
      </div>

      {/* Add Startup Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-2xl border border-stone-200 max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base text-stone-900">Add an Indian startup</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-sm">
              <input
                required
                placeholder="Startup name"
                value={newEntry.startup_name}
                onChange={(e) => setNewEntry({ ...newEntry, startup_name: e.target.value })}
                className="px-3 py-2 rounded-xl border border-stone-200"
              />
              <input
                required
                placeholder="Domain (e.g. company.in)"
                value={newEntry.domain}
                onChange={(e) => setNewEntry({ ...newEntry, domain: e.target.value })}
                className="px-3 py-2 rounded-xl border border-stone-200"
              />
              <input
                required
                placeholder="Founder name"
                value={newEntry.founder_name}
                onChange={(e) => setNewEntry({ ...newEntry, founder_name: e.target.value })}
                className="px-3 py-2 rounded-xl border border-stone-200"
              />
              <input
                placeholder="Role"
                value={newEntry.founder_role}
                onChange={(e) => setNewEntry({ ...newEntry, founder_role: e.target.value })}
                className="px-3 py-2 rounded-xl border border-stone-200"
              />
            </div>

            <input
              placeholder="Tech stack (comma-separated)"
              value={newEntry.tech_stack}
              onChange={(e) => setNewEntry({ ...newEntry, tech_stack: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200"
            />

            <div className="grid grid-cols-2 gap-3 text-sm">
              <input
                type="email"
                placeholder="Public email (optional)"
                value={newEntry.public_email}
                onChange={(e) => setNewEntry({ ...newEntry, public_email: e.target.value })}
                className="px-3 py-2 rounded-xl border border-stone-200"
              />
              <input
                type="url"
                placeholder="Source URL (optional)"
                value={newEntry.source_url}
                onChange={(e) => setNewEntry({ ...newEntry, source_url: e.target.value })}
                className="px-3 py-2 rounded-xl border border-stone-200"
              />
            </div>

            <textarea
              rows={2}
              placeholder="What are they building?"
              value={newEntry.founder_hook}
              onChange={(e) => setNewEntry({ ...newEntry, founder_hook: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-stone-600 hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-stone-900 text-white text-xs font-medium"
              >
                Save &amp; Rank
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
