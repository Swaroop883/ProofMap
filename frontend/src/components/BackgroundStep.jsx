import React, { useState } from "react";
import { UploadCloud, ArrowRight, Check, Plus, X, Sparkles } from "lucide-react";

function emptyForm(profile) {
  return {
    name: profile?.name || "",
    email: profile?.email || "",
    college: profile?.college || "",
    role_headline: profile?.role_headline || "",
    hometown_answer: profile?.hometown_answer || "",
    outside_work_answer: profile?.outside_work_answer || "",
    raw_resume_text: profile?.raw_resume_text || "",
    education_facts: profile?.education_facts || [],
    past_companies: profile?.past_companies || [],
    skills: profile?.skills || [],
    explicit_interests: profile?.explicit_interests || [],
    inferred_interests: profile?.inferred_interests || [],
    spikes: profile?.spikes || [],
    links: profile?.links || [],
  };
}

export default function BackgroundStep({
  profile,
  onUploadCv,
  onSaveProfile,
  onLoadDemo,
  onNext,
  saving,
}) {
  const [form, setForm] = useState(() => emptyForm(profile));
  const [showResumeText, setShowResumeText] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [newSkill, setNewSkill] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newInterest, setNewInterest] = useState("");
  const [newSpikeTitle, setNewSpikeTitle] = useState("");
  const [newSpikeMetric, setNewSpikeMetric] = useState("");
  const [newSpikeDetail, setNewSpikeDetail] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setUploading(true);
    try {
      const res = await onUploadCv(file);
      if (res) {
        setUploadedFileName(file.name);
        const ext = res.extracted || {};
        setForm((prev) => ({
          ...prev,
          name: ext.name || prev.name,
          email: ext.email || prev.email,
          college: ext.education || prev.college,
          raw_resume_text: res.raw_resume_text || prev.raw_resume_text,
          education_facts: ext.education_facts || prev.education_facts,
          past_companies: ext.past_companies || prev.past_companies,
          skills: ext.detected_skills || prev.skills,
          explicit_interests: ext.explicit_interests || prev.explicit_interests,
          inferred_interests: ext.inferred_interests || prev.inferred_interests,
          spikes: ext.spikes || [],
          links: ext.links || prev.links,
        }));
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not parse CV.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDemo = async () => {
    setErrorMsg("");
    try {
      const demo = await onLoadDemo();
      if (demo) {
        setForm(emptyForm(demo));
        setUploadedFileName("Sanitised Demo Profile");
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not load demo profile.");
    }
  };

  const addSkill = () => {
    const val = newSkill.trim();
    if (val && !form.skills.includes(val)) {
      setForm((prev) => ({ ...prev, skills: [...prev.skills, val] }));
    }
    setNewSkill("");
  };

  const addCompany = () => {
    const val = newCompany.trim();
    if (val && !form.past_companies.includes(val)) {
      setForm((prev) => ({ ...prev, past_companies: [...prev.past_companies, val] }));
    }
    setNewCompany("");
  };

  const addInterest = () => {
    const val = newInterest.trim();
    if (val && !form.explicit_interests.includes(val)) {
      setForm((prev) => ({ ...prev, explicit_interests: [...prev.explicit_interests, val] }));
    }
    setNewInterest("");
  };

  const addManualSpike = () => {
    if (!newSpikeTitle.trim() || !newSpikeMetric.trim()) return;
    const spike = {
      spike_id: `spk_manual_${Date.now()}`,
      title: newSpikeTitle.trim(),
      metric: newSpikeMetric.trim(),
      detail: newSpikeDetail.trim() || `${newSpikeTitle.trim()} (${newSpikeMetric.trim()})`,
      keywords: newSpikeTitle
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length >= 2),
      evidence: "Manually added by candidate",
      confidence: "user_provided",
    };
    setForm((prev) => ({ ...prev, spikes: [...prev.spikes, spike] }));
    setNewSpikeTitle("");
    setNewSpikeMetric("");
    setNewSpikeDetail("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const payload = { ...form };
    if (newSkill.trim() && !payload.skills.includes(newSkill.trim())) {
      payload.skills = [...payload.skills, newSkill.trim()];
      setNewSkill("");
    }
    if (newCompany.trim() && !payload.past_companies.includes(newCompany.trim())) {
      payload.past_companies = [...payload.past_companies, newCompany.trim()];
      setNewCompany("");
    }
    if (newInterest.trim() && !payload.explicit_interests.includes(newInterest.trim())) {
      payload.explicit_interests = [...payload.explicit_interests, newInterest.trim()];
      setNewInterest("");
    }
    if (newSpikeTitle.trim() && newSpikeMetric.trim()) {
      payload.spikes = [
        ...payload.spikes,
        {
          spike_id: `spk_manual_${Date.now()}`,
          title: newSpikeTitle.trim(),
          metric: newSpikeMetric.trim(),
          detail: newSpikeDetail.trim() || `${newSpikeTitle.trim()} (${newSpikeMetric.trim()})`,
          keywords: newSpikeTitle
            .toLowerCase()
            .split(/\W+/)
            .filter((w) => w.length >= 2),
          evidence: "Manually added by candidate",
          confidence: "user_provided",
        },
      ];
      setNewSpikeTitle("");
      setNewSpikeMetric("");
      setNewSpikeDetail("");
    }

    try {
      const saved = await onSaveProfile(payload);
      if (saved) {
        setForm(emptyForm(saved));
        onNext();
      }
    } catch (err) {
      setErrorMsg(err.message || "Could not save profile.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <span className="text-xs font-medium uppercase tracking-wider text-stone-400">
            Step 1 of 4
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            Add your background
          </h1>
          <p className="text-sm text-stone-500">
            Upload your CV and answer two quick questions so we can match you with relevant founders.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDemo}
          className="px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-medium text-stone-700 inline-flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-600" />
          <span>Load Demo Profile</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-stone-200 rounded-2xl p-6 space-y-5 shadow-sm"
      >
        {/* CV Upload */}
        <label className="block border border-dashed border-stone-300 hover:border-stone-500 rounded-xl p-5 text-center cursor-pointer bg-stone-50/70 transition-colors">
          <UploadCloud className="w-5 h-5 mx-auto text-stone-500 mb-1.5" />
          <p className="text-sm font-medium text-stone-800">
            {uploading
              ? "Reading CV..."
              : uploadedFileName
              ? `Loaded: ${uploadedFileName}`
              : "Upload your CV (PDF, DOCX, TXT, or MD)"}
          </p>
          <p className="text-xs text-stone-400 mt-0.5">
            Max 5 MB · Extracts education, experience, skills, interests, and quantified work
          </p>
          <input
            type="file"
            accept=".pdf,.docx,.txt,.md"
            disabled={uploading}
            className="hidden"
            onChange={handleFileChange}
          />
        </label>

        {/* Core Identity */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Your name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Ananya Sharma"
              className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Your email (for safe self-test sends)
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Education</label>
            <input
              type="text"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              placeholder="e.g. B.Tech Computer Science, IIIT Hyderabad"
              className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Current headline</label>
            <input
              type="text"
              value={form.role_headline}
              onChange={(e) => setForm({ ...form, role_headline: e.target.value })}
              placeholder="e.g. Backend & Applied AI Student"
              className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
            />
          </div>
        </div>

        {/* Short Humanizing Questions */}
        <div className="space-y-4 pt-2 border-t border-stone-100">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Where are you from, and what kind of startups excite you?
            </label>
            <input
              type="text"
              value={form.hometown_answer}
              onChange={(e) => setForm({ ...form, hometown_answer: e.target.value })}
              placeholder="e.g. Grew up in Pune; excited about developer tools and data infra"
              className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">
              What do you spend real time on outside classes or work?
            </label>
            <textarea
              rows={2}
              value={form.outside_work_answer}
              onChange={(e) => setForm({ ...form, outside_work_answer: e.target.value })}
              placeholder="e.g. Open-source Python tools, mentoring juniors, side projects"
              className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-stone-400"
            />
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowResumeText(!showResumeText)}
            className="text-xs text-stone-500 hover:text-stone-800 underline underline-offset-2"
          >
            {showResumeText ? "Hide raw resume text" : "Paste or review resume text"}
          </button>
          {showResumeText && (
            <textarea
              rows={5}
              value={form.raw_resume_text}
              onChange={(e) => setForm({ ...form, raw_resume_text: e.target.value })}
              placeholder="Paste your resume bullets, education, and experience..."
              className="mt-2 w-full p-3 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-stone-400 leading-relaxed"
            />
          )}
        </div>

        {/* Editable Extracted Facts */}
        <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-stone-700">
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span>Extracted facts (review &amp; edit before matching)</span>
          </div>

          {/* Skills */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-stone-500">Skills</div>
            <div className="flex flex-wrap gap-1.5">
              {form.skills.map((sk) => (
                <span
                  key={sk}
                  className="px-2.5 py-0.5 rounded-full bg-white border border-stone-200 text-xs text-stone-700 inline-flex items-center gap-1"
                >
                  <span>{sk}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        skills: prev.skills.filter((s) => s !== sk),
                      }))
                    }
                    className="text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <div className="inline-flex items-center gap-1">
                <input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                  placeholder="+ Add skill"
                  className="px-2 py-0.5 text-xs rounded-full border border-stone-200 bg-white w-28"
                />
                {newSkill.trim() && (
                  <button type="button" onClick={addSkill} className="text-xs text-stone-700">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Past Companies */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-stone-500">Past companies &amp; roles</div>
            <div className="flex flex-wrap gap-1.5">
              {form.past_companies.map((c) => (
                <span
                  key={c}
                  className="px-2.5 py-0.5 rounded-full bg-white border border-stone-200 text-xs text-stone-700 inline-flex items-center gap-1"
                >
                  <span>{c}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        past_companies: prev.past_companies.filter((x) => x !== c),
                      }))
                    }
                    className="text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <div className="inline-flex items-center gap-1">
                <input
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCompany();
                    }
                  }}
                  placeholder="+ Add company"
                  className="px-2 py-0.5 text-xs rounded-full border border-stone-200 bg-white w-32"
                />
                {newCompany.trim() && (
                  <button type="button" onClick={addCompany} className="text-xs text-stone-700">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Interests: Explicit vs Inferred */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-medium text-stone-500">
              Interests (stated vs inferred from CV)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {form.explicit_interests.map((item) => (
                <span
                  key={`exp_${item}`}
                  className="px-2.5 py-0.5 rounded-full bg-white border border-stone-300 text-xs text-stone-800 inline-flex items-center gap-1"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        explicit_interests: prev.explicit_interests.filter((x) => x !== item),
                      }))
                    }
                    className="text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {form.inferred_interests.map((item) => (
                <span
                  key={`inf_${item}`}
                  className="px-2.5 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-xs text-stone-600 inline-flex items-center gap-1"
                  title="Inferred from resume"
                >
                  <span>{item} (inferred)</span>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        inferred_interests: prev.inferred_interests.filter((x) => x !== item),
                      }))
                    }
                    className="text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              <div className="inline-flex items-center gap-1">
                <input
                  value={newInterest}
                  onChange={(e) => setNewInterest(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addInterest();
                    }
                  }}
                  placeholder="+ Add interest"
                  className="px-2 py-0.5 text-xs rounded-full border border-stone-200 bg-white w-28"
                />
                {newInterest.trim() && (
                  <button type="button" onClick={addInterest} className="text-xs text-stone-700">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quantified Project Achievements (Never fabricated) */}
          <div className="space-y-2 pt-2 border-t border-stone-200/70">
            <div className="text-[11px] font-medium text-stone-500">
              Quantified project achievements
            </div>
            {form.spikes.length === 0 ? (
              <p className="text-xs text-stone-500">
                No quantified achievement detected yet. Add a genuine project metric below if you have one.
              </p>
            ) : (
              <div className="space-y-1.5">
                {form.spikes.map((sp) => (
                  <div
                    key={sp.spike_id}
                    className="p-2.5 rounded-lg bg-white border border-stone-200 flex items-start justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-medium text-stone-800">{sp.title}</span>{" "}
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-mono text-[10px]">
                        {sp.metric}
                      </span>
                      <p className="text-stone-500 mt-0.5">{sp.detail}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          spikes: prev.spikes.filter((s) => s.spike_id !== sp.spike_id),
                        }))
                      }
                      className="text-stone-400 hover:text-stone-700 shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                value={newSpikeTitle}
                onChange={(e) => setNewSpikeTitle(e.target.value)}
                placeholder="Project title"
                className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-200 bg-white"
              />
              <input
                value={newSpikeMetric}
                onChange={(e) => setNewSpikeMetric(e.target.value)}
                placeholder="Metric (e.g. 92% F1)"
                className="px-2.5 py-1.5 text-xs rounded-lg border border-stone-200 bg-white"
              />
              <button
                type="button"
                onClick={addManualSpike}
                className="px-3 py-1.5 text-xs rounded-lg border border-stone-300 bg-white hover:bg-stone-100 font-medium text-stone-700"
              >
                + Add achievement
              </button>
            </div>
            {(newSpikeTitle || newSpikeMetric) && (
              <input
                value={newSpikeDetail}
                onChange={(e) => setNewSpikeDetail(e.target.value)}
                placeholder="One-sentence supporting detail"
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-stone-200 bg-white"
              />
            )}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <span>{saving ? "Saving & ranking..." : "Save & find people"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
