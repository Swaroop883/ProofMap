/**
 * Read-Only Offline Fallback Engine
 * Only activated if the FastAPI backend is unreachable.
 * Provides local preview ranking/drafting without simulating sends or persistence.
 */

export const CACHED_SAMPLE_DIRECTORY = {
  startups: [
    {
      startup_id: "st_composio",
      name: "Composio",
      domain: "composio.dev",
      sector: "Agent Infra & DevTools",
      city: "Bengaluru / SF",
      stage: "Series A",
      thesis: "Agentic tool execution layer, managed authentication, and isolated sandboxes for AI agents.",
      tech_stack: ["Python", "FastAPI", "Agents", "Sandboxes", "PostgreSQL", "LLM"],
    },
    {
      startup_id: "st_portkey",
      name: "Portkey.ai",
      domain: "portkey.ai",
      sector: "Agent Infra & DevTools",
      city: "Bengaluru",
      stage: "Series A ($18.1M)",
      thesis: "Open-source AI Gateway, deterministic guardrails, prompt management, and LLM observability.",
      tech_stack: ["LLM", "Observability", "FastAPI", "Python", "RAG", "Agents", "Security"],
    },
    {
      startup_id: "st_sarvam",
      name: "Sarvam AI",
      domain: "sarvam.ai",
      sector: "AI & Foundation Models",
      city: "Bengaluru",
      stage: "Series A ($41M)",
      thesis: "Sovereign Indian-language LLMs and multimodal vision-language models across 22 languages.",
      tech_stack: ["PyTorch", "Deep Learning", "Foundation Models", "LLM", "Computer Vision", "Python"],
    },
    {
      startup_id: "st_qure",
      name: "Qure.ai",
      domain: "qure.ai",
      sector: "MedTech & DeepTech",
      city: "Bengaluru / Mumbai",
      stage: "Growth (105+ Countries)",
      thesis: "Clinical AI medical imaging diagnostics for head CT, chest CT, and X-ray.",
      tech_stack: ["PyTorch", "3D CT Medical Imaging", "DINOv2", "Computer Vision", "Python"],
    },
    {
      startup_id: "st_atlan",
      name: "Atlan",
      domain: "atlan.com",
      sector: "Data & Observability",
      city: "Bengaluru / Delhi",
      stage: "Series C ($105M)",
      thesis: "Active metadata platform, data catalog, dbt lineage, and semantic context layer for enterprise AI.",
      tech_stack: ["dbt", "MotherDuck", "PostgreSQL", "SQLGlot", "Text-to-SQL", "Python", "ChromaDB"],
    },
  ],
  founders: [
    {
      founder_id: "f_karan_composio",
      startup_id: "st_composio",
      name: "Karan Vaidya",
      role: "Co-Founder & CTO",
      pedigree: "IIT Bombay ('13–'17) · Ex-Google & Rubrik",
      inferred_email: "karan@composio.dev",
      public_email: "",
      email_status: "pattern_inferred",
      email_source: "Pattern inferred (firstname@domain) — unverified",
      founder_hook: "Architecting Composio's just-in-time tool discovery and isolated agent sandboxes.",
      experience: ["Co-Founder & CTO at Composio", "Software Engineer at Rubrik & Google"],
    },
    {
      founder_id: "f_ayush_portkey",
      startup_id: "st_portkey",
      name: "Ayush Garg",
      role: "Co-Founder & CTO",
      pedigree: "Open-Source AI Gateway & Guardrails Architect",
      inferred_email: "ayush@portkey.ai",
      public_email: "",
      email_status: "pattern_inferred",
      email_source: "Pattern inferred (firstname@domain) — unverified",
      founder_hook: "Engineering Portkey's open-source AI Gateway and deterministic output guardrails.",
      experience: ["Co-Founder & CTO at Portkey.ai"],
    },
    {
      founder_id: "f_pratyush_sarvam",
      startup_id: "st_sarvam",
      name: "Dr. Pratyush Kumar",
      role: "Co-Founder",
      pedigree: "Former IIT Madras Faculty & AI4Bharat Co-Founder",
      inferred_email: "pratyush@sarvam.ai",
      public_email: "",
      email_status: "pattern_inferred",
      email_source: "Pattern inferred (firstname@domain) — unverified",
      founder_hook: "Leading Sarvam open-weight models and Sarvam Vision across 22 Indian languages.",
      experience: ["Co-Founder at Sarvam AI", "Co-Founder at AI4Bharat & Faculty at IIT Madras"],
    },
    {
      founder_id: "f_prashant_qure",
      startup_id: "st_qure",
      name: "Prashant Warier",
      role: "Co-Founder & CEO",
      pedigree: "Clinical Radiology AI Pioneer",
      inferred_email: "prashant.warier@qure.ai",
      public_email: "",
      email_status: "pattern_inferred",
      email_source: "Pattern inferred (first.last@domain) — unverified",
      founder_hook: "Deploying clinical head CT, chest CT, and X-ray deep-learning models.",
      experience: ["Co-Founder & CEO at Qure.ai"],
    },
    {
      founder_id: "f_varun_atlan",
      startup_id: "st_atlan",
      name: "Varun Banka",
      role: "Co-Founder",
      pedigree: "Active Metadata & Lineage Architect",
      inferred_email: "varun@atlan.com",
      public_email: "",
      email_status: "pattern_inferred",
      email_source: "Pattern inferred (firstname@domain) — unverified",
      founder_hook: "Building Atlan's active metadata catalog, dbt lineage graph, and semantic context layer.",
      experience: ["Co-Founder at Atlan"],
    },
  ],
};

const KNOWN_SKILLS = [
  "Python", "PyTorch", "FastAPI", "PostgreSQL", "DuckDB", "MotherDuck",
  "dbt", "SQLGlot", "ChromaDB", "RAG", "LLM", "Agents", "React", "TypeScript",
  "Docker", "Computer Vision", "DINOv2", "Security",
];

export function extractProfileLocally(rawText = "") {
  const lower = rawText.toLowerCase();
  const skills = KNOWN_SKILLS.filter((sk) => lower.includes(sk.toLowerCase()));
  return {
    skills,
    spikes: [],
    education_facts: [],
    past_companies: [],
    explicit_interests: [],
    inferred_interests: [],
  };
}

export function rankLocallyOffline(candidate) {
  const skills = new Set((candidate?.skills || []).map((s) => s.toLowerCase()));
  const stMap = Object.fromEntries(CACHED_SAMPLE_DIRECTORY.startups.map((s) => [s.startup_id, s]));

  return CACHED_SAMPLE_DIRECTORY.founders
    .map((f) => {
      const st = stMap[f.startup_id] || {};
      const shared = (st.tech_stack || []).filter((t) => skills.has(t.toLowerCase()));
      const score = skills.size === 0 ? 0 : Math.min(95, shared.length * 22);
      return {
        ...f,
        startup: st,
        evidence_sources: [],
        evidence_status: "missing",
        match: {
          relative_score: score,
          fit_label: score >= 50 ? "Good Fit" : score > 0 ? "Partial Fit" : "No Overlap",
          reason:
            shared.length > 0
              ? `Shared stack in ${shared.slice(0, 3).join(", ")} (offline preview)`
              : "No direct skill overlap detected in offline sample.",
          shared_skills: shared,
          best_spike: null,
          edges: [],
        },
      };
    })
    .sort((a, b) => b.match.relative_score - a.match.relative_score);
}

export function buildPreviewEmailLocally(candidate, founder, step = "day0") {
  const st = founder?.startup || {};
  const shared = founder?.match?.shared_skills || [];
  const first = (founder?.name || "there").replace(/^Dr\.\s+/i, "").split(" ")[0];
  const candName = candidate?.name || "Candidate";
  const company = st.name || "your team";
  const stackLine = shared.length ? ` across ${shared.slice(0, 3).join(", ")}` : "";

  const subject =
    step === "day3" || step === "day7"
      ? `Re: Reaching out to ${company} — ${candName}`
      : `Reaching out to ${company} — ${candName}`;

  const body =
    `Hi ${first},\n\n` +
    `I'm ${candName}${candidate?.college ? ` (${candidate.college})` : ""}. ` +
    `I've been following ${company}'s work${st.thesis ? ` on ${st.thesis.toLowerCase()}` : ""}.\n\n` +
    `I'd love to explore contributing as an engineering intern${stackLine}. Open to a brief chat this week?\n\n` +
    `Best,\n${candName}`;

  return {
    founder_id: founder.founder_id,
    sequence_step: step,
    engine: "offline-preview-only",
    subject,
    body,
    validation: {
      passed: Boolean(company && body.split(/\s+/).length <= 155),
      overall_status: "Validation unavailable",
      word_count: body.trim().split(/\s+/).length,
      warnings: ["Offline preview mode: connect the Python backend for full evidence validation and test dispatch."],
      claims: [],
    },
  };
}
