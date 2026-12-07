/**
 * Full Client-Side Fallback & Local Parity Engine for ProofMap.
 * Embeds the complete 19-startup, 24-founder, 12-evidence dataset and taxonomy
 * so all 4 workflow stages operate seamlessly if the FastAPI backend is starting
 * up or when the frontend is served as a standalone static build.
 */

export const CACHED_SAMPLE_DIRECTORY = {
  "demo_profile": {
    "profile_id": "cand_demo",
    "name": "Aarav Mehta",
    "email": "aarav.mehta@example.com",
    "college": "B.Tech Computer Science, IIIT Hyderabad (2027)",
    "role_headline": "Backend & Applied AI Undergraduate Researcher",
    "distinctions": "Open-Source Contributor · Campus Systems Lab",
    "hometown_answer": "Grew up in Pune; excited about developer tools, data infrastructure, and applied AI startups in India.",
    "outside_work_answer": "Contributing to open-source Python libraries, mentoring first-year coding clubs, and building local RAG prototypes.",
    "raw_resume_text": "Aarav Mehta | aarav.mehta@example.com | B.Tech Computer Science, IIIT Hyderabad (2027)\nEducation:\n- B.Tech in Computer Science, IIIT Hyderabad (2023-2027)\nExperience:\n- Software Engineering Intern at FinStack Labs (Summer 2025): Built FastAPI services and PostgreSQL query pipelines handling 320 QPS with 99.9% uptime.\nProjects:\n- HybridDoc RAG: Built ChromaDB + BM25 retrieval pipeline with 0.88 RAGAS faithfulness across 1,200 technical docs.\n- GuardSQL: AST-validated Text-to-SQL engine using SQLGlot and DuckDB reducing invalid query rate by 94%.\nSkills: Python, FastAPI, PostgreSQL, PyTorch, ChromaDB, SQLGlot, DuckDB, React, TypeScript, Docker",
    "education_facts": [
      "B.Tech in Computer Science, IIIT Hyderabad (2023-2027)"
    ],
    "past_companies": [
      "FinStack Labs (Software Engineering Intern)"
    ],
    "skills": [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "PyTorch",
      "ChromaDB",
      "SQLGlot",
      "DuckDB",
      "React",
      "TypeScript",
      "Docker"
    ],
    "explicit_interests": [
      "Developer Tools",
      "Data Infrastructure",
      "Applied AI"
    ],
    "inferred_interests": [
      "AI Agents & DevTools",
      "Applied LLMs & Search"
    ],
    "spikes": [
      {
        "spike_id": "spk_demo_1",
        "title": "FinStack Labs Backend Pipeline",
        "metric": "320 QPS",
        "detail": "Built FastAPI services and PostgreSQL query pipelines handling 320 QPS with 99.9% uptime.",
        "keywords": [
          "fastapi",
          "postgresql",
          "qps",
          "backend",
          "pipeline"
        ],
        "evidence": "Software Engineering Intern at FinStack Labs (Summer 2025): Built FastAPI services and PostgreSQL query pipelines handling 320 QPS with 99.9% uptime.",
        "confidence": "high"
      },
      {
        "spike_id": "spk_demo_2",
        "title": "GuardSQL AST Text-to-SQL",
        "metric": "94% reduction",
        "detail": "AST-validated Text-to-SQL engine using SQLGlot and DuckDB reducing invalid query rate by 94%.",
        "keywords": [
          "sqlglot",
          "duckdb",
          "sql",
          "text-to-sql",
          "guardrails"
        ],
        "evidence": "GuardSQL: AST-validated Text-to-SQL engine using SQLGlot and DuckDB reducing invalid query rate by 94%.",
        "confidence": "high"
      }
    ],
    "links": []
  },
  "startups": [
    {
      "startup_id": "st_composio",
      "name": "Composio",
      "domain": "composio.dev",
      "sector": "Agent Infra & DevTools",
      "city": "Bengaluru / SF",
      "stage": "Series A",
      "thesis": "Agentic tool execution layer, managed authentication, and isolated sandboxes for AI agents.",
      "tech_stack": [
        "Python",
        "FastAPI",
        "Agents",
        "Sandboxes",
        "Tool Execution",
        "SQL",
        "PostgreSQL",
        "LLM"
      ],
      "source_url": "https://composio.dev",
      "origin": "curated"
    },
    {
      "startup_id": "st_sarvam",
      "name": "Sarvam AI",
      "domain": "sarvam.ai",
      "sector": "AI & Foundation Models",
      "city": "Bengaluru",
      "stage": "Series B ($300M announced; $234M first close; Jun 2026)",
      "thesis": "Sovereign Indian-language LLMs (Sarvam 105B) and multimodal vision-language models (Sarvam Vision across 22 languages).",
      "tech_stack": [
        "PyTorch",
        "Deep Learning",
        "Foundation Models",
        "LLM",
        "Computer Vision",
        "RAG",
        "Python"
      ],
      "source_url": "https://sarvam.ai",
      "origin": "curated"
    },
    {
      "startup_id": "st_portkey",
      "name": "Portkey.ai",
      "domain": "portkey.ai",
      "sector": "Agent Infra & DevTools",
      "city": "Bengaluru",
      "stage": "Series A ($15M; Feb 2026)",
      "thesis": "Open-source AI Gateway, deterministic guardrails, prompt management, and LLM observability.",
      "tech_stack": [
        "LLM",
        "Observability",
        "FastAPI",
        "Python",
        "RAG",
        "Agents",
        "Security"
      ],
      "source_url": "https://portkey.ai",
      "origin": "curated"
    },
    {
      "startup_id": "st_qure",
      "name": "Qure.ai",
      "domain": "qure.ai",
      "sector": "MedTech & DeepTech",
      "city": "Bengaluru / Mumbai",
      "stage": "Growth (105+ Countries)",
      "thesis": "Clinical AI medical imaging diagnostics for head CT (qER), chest CT (qCT), and X-ray (qXR).",
      "tech_stack": [
        "PyTorch",
        "3D CT Medical Imaging",
        "DINOv2",
        "Computer Vision",
        "Deep Learning",
        "Python"
      ],
      "source_url": "https://qure.ai",
      "origin": "curated"
    },
    {
      "startup_id": "st_atlan",
      "name": "Atlan",
      "domain": "atlan.com",
      "sector": "Data & Observability",
      "city": "Bengaluru / Delhi",
      "stage": "Series C ($105M)",
      "thesis": "Active metadata platform, data catalog, dbt lineage, and semantic context layer for enterprise AI.",
      "tech_stack": [
        "dbt",
        "MotherDuck",
        "PostgreSQL",
        "SQLGlot",
        "Text-to-SQL",
        "Airflow",
        "Python",
        "ChromaDB"
      ],
      "source_url": "https://atlan.com",
      "origin": "curated"
    },
    {
      "startup_id": "st_acceldata",
      "name": "Acceldata",
      "domain": "acceldata.io",
      "sector": "Data & Observability",
      "city": "Bengaluru",
      "stage": "Series B/C",
      "thesis": "Enterprise data observability, pipeline reliability, and anomaly detection at scale.",
      "tech_stack": [
        "Data",
        "SQL",
        "Airflow",
        "dbt",
        "MotherDuck",
        "Python",
        "Observability"
      ],
      "source_url": "https://acceldata.io",
      "origin": "curated"
    },
    {
      "startup_id": "st_pixxel",
      "name": "Pixxel",
      "domain": "pixxel.space",
      "sector": "MedTech & DeepTech",
      "city": "Bengaluru",
      "stage": "Series B ($36M Google-led)",
      "thesis": "Constellation of hyperspectral earth-imaging satellites and AI remote-sensing analytics platform.",
      "tech_stack": [
        "PyTorch",
        "Computer Vision",
        "Deep Learning",
        "Python",
        "C++",
        "Hyperspectral"
      ],
      "source_url": "https://pixxel.space",
      "origin": "curated"
    },
    {
      "startup_id": "st_agnikul",
      "name": "Agnikul Cosmos",
      "domain": "agnikul.in",
      "sector": "MedTech & DeepTech",
      "city": "Chennai (IIT-M Research Park)",
      "stage": "Series B",
      "thesis": "Single-piece 3D-printed rocket engine (Agnilet) and on-demand small satellite launch vehicles.",
      "tech_stack": [
        "C++",
        "Python",
        "Reinforcement Learning",
        "Simulation",
        "Flight Software"
      ],
      "source_url": "https://agnikul.in",
      "origin": "curated"
    },
    {
      "startup_id": "st_skyroot",
      "name": "Skyroot Aerospace",
      "domain": "skyroot.in",
      "sector": "MedTech & DeepTech",
      "city": "Hyderabad",
      "stage": "Series B/C",
      "thesis": "India's first private orbital launch vehicle company (Vikram-S) with mission-critical flight software.",
      "tech_stack": [
        "C++",
        "Python",
        "Reinforcement Learning",
        "CI/CD",
        "Simulation"
      ],
      "source_url": "https://skyroot.in",
      "origin": "curated"
    },
    {
      "startup_id": "st_hasura",
      "name": "Hasura",
      "domain": "hasura.io",
      "sector": "Data & Observability",
      "city": "Bengaluru",
      "stage": "Series C ($136M)",
      "thesis": "Instant GraphQL and PromptQL deterministic data access over PostgreSQL and enterprise databases.",
      "tech_stack": [
        "PostgreSQL",
        "SQLGlot",
        "Text-to-SQL",
        "FastAPI",
        "GraphQL",
        "Data"
      ],
      "source_url": "https://hasura.io",
      "origin": "curated"
    },
    {
      "startup_id": "st_scrut",
      "name": "Scrut Automation",
      "domain": "scrut.io",
      "sector": "Enterprise SaaS & FinTech",
      "city": "Bengaluru",
      "stage": "Series A/B",
      "thesis": "Information security, cloud compliance automation, and risk monitoring for modern tech companies.",
      "tech_stack": [
        "Security",
        "FastAPI",
        "Python",
        "PostgreSQL",
        "Agents",
        "Compliance"
      ],
      "source_url": "https://scrut.io",
      "origin": "curated"
    },
    {
      "startup_id": "st_yellow",
      "name": "Yellow.ai",
      "domain": "yellow.ai",
      "sector": "AI & Foundation Models",
      "city": "Bengaluru",
      "stage": "Series C",
      "thesis": "Autonomous enterprise conversational AI and multi-LLM voice/chat customer service agents.",
      "tech_stack": [
        "Hybrid RAG",
        "ChromaDB",
        "LLM",
        "FastAPI",
        "Python",
        "Agents"
      ],
      "source_url": "https://yellow.ai",
      "origin": "curated"
    },
    {
      "startup_id": "st_atomicwork",
      "name": "Atomicwork",
      "domain": "atomicwork.com",
      "sector": "Agent Infra & DevTools",
      "city": "Bengaluru",
      "stage": "Series A ($25M)",
      "thesis": "AI-native enterprise service management and workplace IT agents.",
      "tech_stack": [
        "Hybrid RAG",
        "Agents",
        "FastAPI",
        "PostgreSQL",
        "LLM",
        "Python"
      ],
      "source_url": "https://atomicwork.com",
      "origin": "curated"
    },
    {
      "startup_id": "st_rocketlane",
      "name": "Rocketlane",
      "domain": "rocketlane.com",
      "sector": "Enterprise SaaS & FinTech",
      "city": "Chennai",
      "stage": "Series B ($45M)",
      "thesis": "Collaborative customer onboarding and professional services automation platform.",
      "tech_stack": [
        "FastAPI",
        "PostgreSQL",
        "Data",
        "Agents",
        "Python"
      ],
      "source_url": "https://rocketlane.com",
      "origin": "curated"
    },
    {
      "startup_id": "st_moengage",
      "name": "MoEngage",
      "domain": "moengage.com",
      "sector": "Data & Observability",
      "city": "Bengaluru",
      "stage": "Growth",
      "thesis": "Insights-led customer engagement and real-time OLAP behavioral cohort analytics.",
      "tech_stack": [
        "Data",
        "SQL",
        "dbt",
        "MotherDuck",
        "Airflow",
        "Python"
      ],
      "source_url": "https://moengage.com",
      "origin": "curated"
    },
    {
      "startup_id": "st_xflow",
      "name": "Xflow",
      "domain": "xflowpay.com",
      "sector": "Enterprise SaaS & FinTech",
      "city": "Bengaluru",
      "stage": "Series A",
      "thesis": "Programmable cross-border B2B payments infrastructure for Indian SaaS exporters.",
      "tech_stack": [
        "PostgreSQL",
        "FastAPI",
        "Python",
        "Security",
        "SQL"
      ],
      "source_url": "https://xflowpay.com",
      "origin": "curated"
    },
    {
      "startup_id": "st_rattle",
      "name": "Rattle",
      "domain": "gorattle.com",
      "sector": "Agent Infra & DevTools",
      "city": "Bengaluru",
      "stage": "Series A ($28M)",
      "thesis": "Bi-directional revenue orchestration and automated CRM data workflows.",
      "tech_stack": [
        "Agents",
        "FastAPI",
        "PostgreSQL",
        "SQL",
        "Python"
      ],
      "source_url": "https://gorattle.com",
      "origin": "curated"
    },
    {
      "startup_id": "st_pepper",
      "name": "Pepper Content",
      "domain": "peppercontent.io",
      "sector": "AI & Foundation Models",
      "city": "Mumbai / Bengaluru",
      "stage": "Series A/B",
      "thesis": "AI-powered content intelligence, search ranking, and enterprise marketing workflows.",
      "tech_stack": [
        "Hybrid RAG",
        "LLM",
        "ChromaDB",
        "FastAPI",
        "Python"
      ],
      "source_url": "https://peppercontent.io",
      "origin": "curated"
    },
    {
      "startup_id": "st_headout",
      "name": "Headout",
      "domain": "headout.com",
      "sector": "Enterprise SaaS & FinTech",
      "city": "Bengaluru",
      "stage": "Series B/C",
      "thesis": "Real-time global travel experience marketplace, review enrichment, and ranking pipelines.",
      "tech_stack": [
        "Data",
        "SQL",
        "dbt",
        "MotherDuck",
        "Hybrid RAG",
        "Python"
      ],
      "source_url": "https://headout.com",
      "origin": "curated"
    }
  ],
  "founders": [
    {
      "founder_id": "f_karan_composio",
      "startup_id": "st_composio",
      "name": "Karan Vaidya",
      "role": "Co-Founder & CTO",
      "role_category": "CTO",
      "pedigree": "IIT Bombay ('13–'17) · Ex-Google & Rubrik",
      "email_pattern": "firstname@domain",
      "founder_hook": "Architecting Composio's just-in-time tool discovery and isolated agent sandboxes after researching database query optimization at IIT Bombay.",
      "why_work_here": "Building foundational tool-execution and sandbox infrastructure for AI agents.",
      "experience": [
        "Co-Founder & CTO at Composio (2023–Present)",
        "Software Engineer at Rubrik & Google",
        "B.Tech CS at IIT Bombay (2013–2017)"
      ],
      "inferred_email": "karan@composio.dev",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_soham_composio",
      "startup_id": "st_composio",
      "name": "Soham Ganatra",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "IIT Bombay Alum · Physics Olympiad Teammate",
      "email_pattern": "firstname@domain",
      "founder_hook": "Scaling Composio's managed auth and middleware layer that reduces compound AI agent integration time by 95%.",
      "why_work_here": "Building foundational tool-execution and sandbox infrastructure for AI agents.",
      "experience": [
        "Co-Founder & CEO at Composio (2023–Present)",
        "B.Tech at IIT Bombay"
      ],
      "inferred_email": "soham@composio.dev",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_pratyush_sarvam",
      "startup_id": "st_sarvam",
      "name": "Dr. Pratyush Kumar",
      "role": "Co-Founder",
      "role_category": "CTO",
      "pedigree": "Former IIT Madras Faculty & AI4Bharat Co-Founder",
      "email_pattern": "firstname@domain",
      "founder_hook": "Leading Sarvam 30B/105B open-weight models and Sarvam Vision (document VLM across 22 Indian languages) under the IndiaAI Mission.",
      "why_work_here": "Developing sovereign Indian-language LLMs and multimodal vision-language models.",
      "experience": [
        "Co-Founder at Sarvam AI (Aug 2023–Present)",
        "Co-Founder at AI4Bharat & Faculty at IIT Madras"
      ],
      "inferred_email": "pratyush@sarvam.ai",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_vivek_sarvam",
      "startup_id": "st_sarvam",
      "name": "Dr. Vivek Raghavan",
      "role": "Co-Founder",
      "role_category": "CEO",
      "pedigree": "TIME100 AI 2026 · Aadhaar DPI Architect & AI4Bharat",
      "email_pattern": "firstname@domain",
      "founder_hook": "Building India's sovereign full-stack AI platform after spending a decade architecting Aadhaar's population-scale biometric stack.",
      "why_work_here": "Developing sovereign Indian-language LLMs and multimodal vision-language models.",
      "experience": [
        "Co-Founder at Sarvam AI (2023–Present)",
        "Aadhaar / EkStep DPI Architect"
      ],
      "inferred_email": "vivek@sarvam.ai",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_ayush_portkey",
      "startup_id": "st_portkey",
      "name": "Ayush Garg",
      "role": "Co-Founder & CTO",
      "role_category": "CTO",
      "pedigree": "Open-Source AI Gateway & Guardrails Architect",
      "email_pattern": "firstname@domain",
      "founder_hook": "Engineering Portkey's open-source AI Gateway, deterministic output guardrails, and sub-millisecond multi-LLM routing layer.",
      "why_work_here": "Shipping open-source AI gateway, guardrails, and LLM observability at scale.",
      "experience": [
        "Co-Founder & CTO at Portkey.ai (2023–Present)"
      ],
      "inferred_email": "ayush@portkey.ai",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_rohit_portkey",
      "startup_id": "st_portkey",
      "name": "Rohit Agarwal",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "Second-Time Founder · Lightspeed Limitless Builder",
      "email_pattern": "firstname@domain",
      "founder_hook": "Scaling Portkey's LLM observability and control plane with a lean 19-person engineering team following their Feb 2026 Series A.",
      "why_work_here": "Shipping open-source AI gateway, guardrails, and LLM observability at scale.",
      "experience": [
        "Co-Founder & CEO at Portkey.ai (2023–Present)"
      ],
      "inferred_email": "rohit@portkey.ai",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_prashant_qure",
      "startup_id": "st_qure",
      "name": "Prashant Warier",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "Clinical Radiology AI Pioneer (105+ Countries)",
      "email_pattern": "first.last@domain",
      "founder_hook": "Deploying clinical head CT (qER), chest CT (qCT), and X-ray (qXR) deep-learning models for stroke, TB, and oncology diagnostics.",
      "why_work_here": "Deploying clinical deep-learning radiology models across 105+ countries.",
      "experience": [
        "Co-Founder & CEO at Qure.ai"
      ],
      "inferred_email": "prashant.warier@qure.ai",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (first.last@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_varun_atlan",
      "startup_id": "st_atlan",
      "name": "Varun Banka",
      "role": "Co-Founder",
      "role_category": "CTO",
      "pedigree": "Hurun Global Gazelle · Active Metadata & Lineage Architect",
      "email_pattern": "firstname@domain",
      "founder_hook": "Building Atlan's active metadata catalog, dbt lineage graph, and semantic context layer for enterprise AI agents.",
      "why_work_here": "Building active metadata catalogs, lineage graphs, and semantic context layers.",
      "experience": [
        "Co-Founder at Atlan (2019–Present)"
      ],
      "inferred_email": "varun@atlan.com",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_prukalpa_atlan",
      "startup_id": "st_atlan",
      "name": "Prukalpa Sankar",
      "role": "Co-Founder",
      "role_category": "CEO",
      "pedigree": "Co-Founder of Atlan & SocialCops",
      "email_pattern": "firstname@domain",
      "founder_hook": "Leading Atlan's transformation into the metadata control plane for enterprise AI across 400+ global data organizations.",
      "why_work_here": "Building active metadata catalogs, lineage graphs, and semantic context layers.",
      "experience": [
        "Co-Founder at Atlan (2019–Present)"
      ],
      "inferred_email": "prukalpa@atlan.com",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_rohit_acceldata",
      "startup_id": "st_acceldata",
      "name": "Rohit Choudhary",
      "role": "Founder & CEO",
      "role_category": "CEO",
      "pedigree": "Enterprise Data Observability Pioneer",
      "email_pattern": "firstname@domain",
      "founder_hook": "Building multi-layer data observability to eliminate fan-trap aggregation errors, schema drift, and compute bottlenecks.",
      "why_work_here": "Engineering enterprise data observability and pipeline reliability systems.",
      "experience": [
        "Founder & CEO at Acceldata"
      ],
      "inferred_email": "rohit@acceldata.io",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_kshitij_pixxel",
      "startup_id": "st_pixxel",
      "name": "Kshitij Khandelwal",
      "role": "Co-Founder & CTO",
      "role_category": "CTO",
      "pedigree": "BITS Pilani Alum · Hyperspectral Satellite CTO",
      "email_pattern": "firstname@domain",
      "founder_hook": "Leading hyperspectral orbital payload telemetry and AI remote-sensing computer vision pipelines across 3D spectral cubes.",
      "why_work_here": "Combining hyperspectral satellite imagery with deep-learning remote sensing.",
      "experience": [
        "Co-Founder & CTO at Pixxel (2019–Present)"
      ],
      "inferred_email": "kshitij@pixxel.space",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_awais_pixxel",
      "startup_id": "st_pixxel",
      "name": "Awais Ahmed",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "BITS Pilani Alum · Built 'Anand' & 'Shakuntala' Satellites",
      "email_pattern": "firstname@domain",
      "founder_hook": "Building an 'MRI for the Earth' through Pixxel's constellation of hyperspectral earth-imaging satellites and AI analytics platform.",
      "why_work_here": "Combining hyperspectral satellite imagery with deep-learning remote sensing.",
      "experience": [
        "Co-Founder & CEO at Pixxel (2019–Present)"
      ],
      "inferred_email": "awais@pixxel.space",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_srinath_agnikul",
      "startup_id": "st_agnikul",
      "name": "Srinath Ravichandran",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "IIT Madras Incubated · World's First 3D-Printed Rocket Engine",
      "email_pattern": "firstname@domain",
      "founder_hook": "Built and test-fired Agnilet at IIT Madras National Centre for Combustion Research with Prof. Satya Chakravarty.",
      "why_work_here": "Developing 3D-printed rocket propulsion and flight-software systems.",
      "experience": [
        "Co-Founder & CEO at Agnikul Cosmos (2017–Present)"
      ],
      "inferred_email": "srinath@agnikul.in",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_pawan_skyroot",
      "startup_id": "st_skyroot",
      "name": "Pawan Kumar Chandana",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "Former ISRO Scientist & IIT Kharagpur Alum",
      "email_pattern": "firstname@domain",
      "founder_hook": "Launched Vikram-S, India's first privately developed rocket, and leads mission-critical C++ flight simulation and testing.",
      "why_work_here": "Building private orbital launch vehicles and mission-critical flight software.",
      "experience": [
        "Co-Founder & CEO at Skyroot Aerospace (2018–Present)"
      ],
      "inferred_email": "pawan@skyroot.in",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_rajoshi_hasura",
      "startup_id": "st_hasura",
      "name": "Rajoshi Ghosh",
      "role": "Co-Founder & COO",
      "role_category": "COO",
      "pedigree": "Co-Founder of Hasura · PromptQL & GraphQL Engine",
      "email_pattern": "firstname@domain",
      "founder_hook": "Scaling Hasura and PromptQL to give enterprise AI agents deterministic, guarded query access over PostgreSQL.",
      "why_work_here": "Providing instant GraphQL and deterministic PromptQL access over enterprise databases.",
      "experience": [
        "Co-Founder & COO at Hasura (2017–Present)"
      ],
      "inferred_email": "rajoshi@hasura.io",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_aayush_scrut",
      "startup_id": "st_scrut",
      "name": "Aayush Ghosh Choudhury",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "Cloud Security & GRC Automation Leader",
      "email_pattern": "firstname@domain",
      "founder_hook": "Automating infosec compliance, cloud risk verification, and security posture monitoring across 1,000+ enterprises.",
      "why_work_here": "Automating cloud security, compliance, and risk monitoring for tech teams.",
      "experience": [
        "Co-Founder & CEO at Scrut Automation"
      ],
      "inferred_email": "aayush@scrut.io",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_raghu_yellow",
      "startup_id": "st_yellow",
      "name": "Raghu Ravinutala",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "NIT Warangal Alum · Enterprise Conversational AI",
      "email_pattern": "firstname@domain",
      "founder_hook": "Scaling multi-LLM enterprise voice and chat agents with high-faithfulness RAG retrieval across 1,100+ enterprises.",
      "why_work_here": "Building multi-LLM conversational and voice AI agents for global enterprises.",
      "experience": [
        "Co-Founder & CEO at Yellow.ai"
      ],
      "inferred_email": "raghu@yellow.ai",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_vijay_atomicwork",
      "startup_id": "st_atomicwork",
      "name": "Vijay Rayapati",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "Second-Time Founder (Minjar acquired by Nutanix)",
      "email_pattern": "firstname@domain",
      "founder_hook": "Building Atom—an enterprise IT service management AI agent powered by hybrid knowledge retrieval and workflow actions.",
      "why_work_here": "Developing AI-native enterprise service management and retrieval agents.",
      "experience": [
        "Co-Founder & CEO at Atomicwork"
      ],
      "inferred_email": "vijay@atomicwork.com",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_srikrishnan_rocketlane",
      "startup_id": "st_rocketlane",
      "name": "Srikrishnan Ganesan",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "Second-Time Founder (Freshchat acquired by Freshworks)",
      "email_pattern": "firstname@domain",
      "founder_hook": "Building AI-driven customer onboarding and project delivery intelligence in Chennai.",
      "why_work_here": "Shipping collaborative customer onboarding and workflow automation software.",
      "experience": [
        "Co-Founder & CEO at Rocketlane"
      ],
      "inferred_email": "sri@rocketlane.com",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_raviteja_moengage",
      "startup_id": "st_moengage",
      "name": "Raviteja Dodda",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "IIT Kharagpur Alum · High-Throughput Behavioral Analytics",
      "email_pattern": "firstname@domain",
      "founder_hook": "Processing billions of customer events into real-time OLAP segmentation cubes.",
      "why_work_here": "Operating real-time behavioral analytics and customer engagement pipelines.",
      "experience": [
        "Co-Founder & CEO at MoEngage"
      ],
      "inferred_email": "raviteja@moengage.com",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_anand_xflow",
      "startup_id": "st_xflow",
      "name": "Anand Balaji",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "Ex-Stripe India Head · Cross-Border Payments Infra",
      "email_pattern": "firstname@domain",
      "founder_hook": "Building programmable cross-border B2B payment and treasury rails for Indian SaaS exporters.",
      "why_work_here": "Building programmable cross-border B2B payment infrastructure.",
      "experience": [
        "Co-Founder & CEO at Xflow"
      ],
      "inferred_email": "anand@xflowpay.com",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_sahil_rattle",
      "startup_id": "st_rattle",
      "name": "Sahil Aggarwal",
      "role": "Co-Founder & CEO",
      "role_category": "CEO",
      "pedigree": "Revenue Orchestration & Bi-Directional CRM Workflows",
      "email_pattern": "firstname@domain",
      "founder_hook": "Automating revenue data pipelines and bi-directional Slack/CRM agent workflows.",
      "why_work_here": "Automating revenue data orchestration and CRM workflows.",
      "experience": [
        "Co-Founder & CEO at Rattle"
      ],
      "inferred_email": "sahil@gorattle.com",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_anirudh_pepper",
      "startup_id": "st_pepper",
      "name": "Anirudh Singla",
      "role": "Founder & CEO",
      "role_category": "CEO",
      "pedigree": "BITS Pilani Dorm-Room Founder · AI Content & Search Engine",
      "email_pattern": "firstname@domain",
      "founder_hook": "Built Pepper Content from his college dorm into an enterprise GenAI search and content intelligence platform.",
      "why_work_here": "Developing GenAI content intelligence and enterprise search workflows.",
      "experience": [
        "Founder & CEO at Pepper Content"
      ],
      "inferred_email": "anirudh@peppercontent.io",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    },
    {
      "founder_id": "f_suren_headout",
      "startup_id": "st_headout",
      "name": "Suren Sultania",
      "role": "Co-Founder & COO",
      "role_category": "COO",
      "pedigree": "IIT Roorkee Alum · Global E-Commerce & Review Analytics",
      "email_pattern": "firstname@domain",
      "founder_hook": "Scaling global real-time inventory, review enrichment, and recommendation ranking across 100+ cities.",
      "why_work_here": "Scaling real-time inventory, review enrichment, and recommendation ranking.",
      "experience": [
        "Co-Founder & COO at Headout"
      ],
      "inferred_email": "suren@headout.com",
      "public_email": "",
      "email_status": "pattern_inferred",
      "email_source": "Pattern inferred (firstname@domain) — unverified",
      "email_confidence": 0.55,
      "origin": "curated"
    }
  ],
  "evidence_sources": [
    {
      "evidence_id": "ev_01",
      "founder_id": "f_karan_composio",
      "startup_id": "st_composio",
      "source_type": "Technical Profile & Wiki",
      "source_title": "Latent Space & AI Engineer Speaker Profile — Karan Vaidya",
      "source_url": "https://latent.space/wiki/karan-vaidya/",
      "verified_claim": "Studied at IIT Bombay (2013–2017) with research on DB query optimization; worked at Google & Rubrik; building Composio's just-in-time tool discovery & agent sandboxes.",
      "verification_method": "OSINT + GitHub Commit .patch Header",
      "publication_date": "2025/2026",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_02",
      "founder_id": "f_soham_composio",
      "startup_id": "st_composio",
      "source_type": "Press Feature",
      "source_title": "Forbes India AI Special — Soham Ganatra & Karan Vaidya's Composio",
      "source_url": "https://www.forbesindia.com/article/ai-special-2025/soham-ganatra-and-karan-vaidyas-composio-enabling-ai-systems-to-talk-to-each-other-and-the-real-world/96246/1",
      "verified_claim": "IIT Bombay graduates & 2013 Physics Olympiad teammates; cutting developer integration effort by 95%.",
      "verification_method": "Public Editorial Verification",
      "publication_date": "2025/2026",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_03",
      "founder_id": "f_pratyush_sarvam",
      "startup_id": "st_sarvam",
      "source_type": "Official About & Wikipedia",
      "source_title": "Sarvam AI — Dr. Vivek Raghavan & Dr. Pratyush Kumar",
      "source_url": "https://www.sarvam.ai/about-us",
      "verified_claim": "Co-founded Sarvam AI in Aug 2023 after leading AI4Bharat at IIT Madras; shipped Sarvam 105B and Sarvam Vision across 22 Indian languages.",
      "verification_method": "ArXiv Author Block + Official Site",
      "publication_date": "2025/2026",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_04",
      "founder_id": "f_vivek_sarvam",
      "startup_id": "st_sarvam",
      "source_type": "TIME100 AI 2026",
      "source_title": "TIME100 Most Influential People in AI 2026 — Vivek Raghavan",
      "source_url": "https://time.com/collection/time100-ai/2026/vivek-raghavan/",
      "verified_claim": "Spent 10+ years building Aadhaar DPI before co-founding AI4Bharat and Sarvam AI ($41M Seed + Series A).",
      "verification_method": "TIME100 Profile Verification",
      "publication_date": "2025/2026",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_05",
      "founder_id": "f_ayush_portkey",
      "startup_id": "st_portkey",
      "source_type": "Venture & Tracxn Profile",
      "source_title": "Portkey.ai — Lightspeed India & Tracxn 2026 Profile",
      "source_url": "https://lsip.com/company/portkey/",
      "verified_claim": "Co-founded by Rohit Agarwal (CEO) and Ayush Garg (CTO); raised $18.1M across 4 rounds including Feb 2026 Series A.",
      "verification_method": "GitHub Open-Source Repo + Lightspeed Portfolio",
      "publication_date": "2025/2026",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_06",
      "founder_id": "f_rohit_portkey",
      "startup_id": "st_portkey",
      "source_type": "Operator Directory",
      "source_title": "Limitless Builders by Lightspeed — Rohit Agarwal",
      "source_url": "https://www.limitless.builders/all-author",
      "verified_claim": "Co-Founder & CEO of Portkey.ai building enterprise LLM observability and prompt management.",
      "verification_method": "Lightspeed Author Directory",
      "publication_date": "2025/2026",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_07",
      "founder_id": "f_prashant_qure",
      "startup_id": "st_qure",
      "source_type": "B2B Funded Tracker",
      "source_title": "The Builders Club & Hurun Index — Qure.ai (Prashant Warier)",
      "source_url": "https://thebuildersclub.me/b2bfunded/",
      "verified_claim": "AI medical imaging software (qXR chest X-ray, qER head CT, qCT) deployed across 105+ countries.",
      "verification_method": "Clinical & B2B Tracker Verification",
      "publication_date": "2025/2026",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_08",
      "founder_id": "f_varun_atlan",
      "startup_id": "st_atlan",
      "source_type": "B2B Funded Tracker",
      "source_title": "Atlan — Prukalpa Sankar & Varun Banka ($105M Series C)",
      "source_url": "https://thebuildersclub.me/b2bfunded/",
      "verified_claim": "Active metadata platform and context layer for enterprise AI serving 300–400+ enterprises.",
      "verification_method": "Hurun Index & Builders Club",
      "publication_date": "2025/2026",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_09",
      "founder_id": "f_prukalpa_atlan",
      "startup_id": "st_atlan",
      "source_type": "Global Gazelles Index",
      "source_title": "Hurun Future Unicorns — Atlan",
      "source_url": "https://www.hurun.net/en-us/info/detail?num=GCIFXN4SLF2V",
      "verified_claim": "Co-founded Atlan with Varun Banka after building SocialCops.",
      "verification_method": "Hurun Global Index",
      "publication_date": "2025/2026",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_10",
      "founder_id": "f_kshitij_pixxel",
      "startup_id": "st_pixxel",
      "source_type": "SpaceTech Career Guide",
      "source_title": "Frontlines Media 2026 Space Startup Guide — Pixxel",
      "source_url": "https://www.frontlinesmedia.in/private-space-startup-jobs-india/",
      "verified_claim": "Founded in 2019 by BITS Pilani alumni Awais Ahmed and Kshitij Khandelwal; hiring ML & remote-sensing engineers for hyperspectral satellite analytics.",
      "verification_method": "SpaceTech Directory + Google Series B Release",
      "publication_date": "2025/2026",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_sarvam_series_b_2026",
      "founder_id": "f_pratyush_sarvam",
      "startup_id": "st_sarvam",
      "source_type": "Official Funding Announcement",
      "source_title": "Sarvam announces $300M Series B; $234M first close",
      "source_url": "https://www.sarvam.ai/announcing-series-b",
      "verified_claim": "On June 15, 2026, Sarvam announced a $300 million Series B, with $234 million in the first close.",
      "verification_method": "Official Sarvam announcement",
      "publication_date": "2026-06-15",
      "date_checked": "2026-12-07",
      "origin": "curated"
    },
    {
      "evidence_id": "ev_portkey_series_a_2026",
      "founder_id": "f_rohit_portkey",
      "startup_id": "st_portkey",
      "source_type": "Official Funding Announcement",
      "source_title": "Portkey announces $15M Series A",
      "source_url": "https://portkey.ai/blog/series-a-funding/",
      "verified_claim": "On February 19, 2026, Portkey announced a $15 million Series A led by Elevation Capital, with participation from Lightspeed.",
      "verification_method": "Official Portkey company blog",
      "publication_date": "2026-02-19",
      "date_checked": "2026-12-07",
      "origin": "curated"
    }
  ]
};

export const TAXONOMY = {
  "skill_aliases": {
    "ml": "machine learning",
    "ai": "artificial intelligence",
    "dl": "deep learning",
    "cv": "computer vision",
    "nlp": "natural language processing",
    "llm": "large language model",
    "llms": "large language model",
    "rag": "retrieval augmented generation",
    "k8s": "kubernetes",
    "js": "javascript",
    "ts": "typescript",
    "py": "python",
    "cpp": "c++",
    "postgres": "postgresql",
    "pg": "postgresql",
    "sql": "sql",
    "gql": "graphql",
    "rl": "reinforcement learning",
    "ct": "medical imaging",
    "mri": "medical imaging",
    "dicom": "medical imaging",
    "genai": "generative ai",
    "devops": "ci/cd",
    "cicd": "ci/cd"
  },
  "skill_catalog": [
    "Python",
    "PyTorch",
    "TensorFlow",
    "FastAPI",
    "Django",
    "Flask",
    "TypeScript",
    "JavaScript",
    "React",
    "Next.js",
    "Node.js",
    "C++",
    "Rust",
    "Go",
    "Java",
    "SQL",
    "PostgreSQL",
    "DuckDB",
    "MotherDuck",
    "dbt",
    "Airflow",
    "Spark",
    "Kafka",
    "SQLGlot",
    "GraphQL",
    "ChromaDB",
    "FAISS",
    "Hybrid RAG",
    "Text-to-SQL",
    "LLM",
    "Agents",
    "Sandboxes",
    "Observability",
    "Evaluation",
    "Reinforcement Learning",
    "Computer Vision",
    "DINOv2",
    "3D CT Medical Imaging",
    "Hyperspectral",
    "Docker",
    "Kubernetes",
    "CI/CD",
    "Security",
    "Compliance",
    "AWS",
    "GCP"
  ],
  "domain_clusters": {
    "agent_infra": [
      "agents",
      "agentic",
      "sandbox",
      "sandboxes",
      "tool execution",
      "observability",
      "llm",
      "prompt",
      "gateway",
      "guardrails"
    ],
    "rag_nlp": [
      "rag",
      "retrieval",
      "chromadb",
      "faiss",
      "bm25",
      "reranking",
      "nlp",
      "text-to-sql",
      "embeddings",
      "llm"
    ],
    "data_engineering": [
      "dbt",
      "motherduck",
      "duckdb",
      "postgresql",
      "sql",
      "sqlglot",
      "airflow",
      "olap",
      "lineage",
      "metadata",
      "etl",
      "warehouse"
    ],
    "vision_deeptech": [
      "pytorch",
      "computer vision",
      "dinov2",
      "ct",
      "medical",
      "imaging",
      "segmentation",
      "unet",
      "hyperspectral",
      "satellite"
    ],
    "systems_security": [
      "c++",
      "rust",
      "go",
      "security",
      "xss",
      "compliance",
      "ci/cd",
      "testing",
      "reinforcement learning",
      "simulation"
    ],
    "fintech_saas": [
      "payments",
      "api",
      "fastapi",
      "postgresql",
      "ledger",
      "saas",
      "workflow",
      "crm",
      "onboarding"
    ]
  },
  "indian_ecosystem_bridges": [
    {
      "key": "iit",
      "tokens": [
        "iit",
        "indian institute of technology"
      ],
      "label": "Shared IIT alumni network"
    },
    {
      "key": "bits",
      "tokens": [
        "bits",
        "pilani"
      ],
      "label": "Shared BITS Pilani network"
    },
    {
      "key": "nit",
      "tokens": [
        "nit",
        "national institute of technology"
      ],
      "label": "Shared NIT engineering background"
    },
    {
      "key": "iiit",
      "tokens": [
        "iiit"
      ],
      "label": "Shared IIIT research background"
    },
    {
      "key": "opensource",
      "tokens": [
        "gssoc",
        "gsoc",
        "open source",
        "open-source",
        "github"
      ],
      "label": "Open-source builder DNA"
    },
    {
      "key": "research",
      "tokens": [
        "research",
        "lab",
        "paper",
        "arxiv",
        "publication",
        "mmvl"
      ],
      "label": "Applied research background"
    }
  ],
  "email_patterns": [
    "{first}@{domain}",
    "{first}.{last}@{domain}",
    "{f}{last}@{domain}",
    "{first}_{last}@{domain}",
    "{first}{l}@{domain}"
  ],
  "interest_keywords": [
    "AI Agents",
    "Developer Tools",
    "Data Infrastructure",
    "Foundation Models",
    "Medical AI",
    "Computer Vision",
    "DeepTech & Space",
    "FinTech Infrastructure",
    "Open Source",
    "Security & Compliance",
    "B2B SaaS",
    "Reinforcement Learning"
  ]
};

export const EMAIL_COST_MODEL = {
  "cohort_size": 1000,
  "currency": "INR",
  "usd_to_inr_assumption": 84.0,
  "note": "All figures below are transparent engineering estimates and assumptions, not measured commercial benchmark hit rates. This codebase implements pattern generation and DNS MX/SPF/DMARC inspection only; it does not execute live SMTP RCPT probing.",
  "implemented_in_code": [
    {
      "stage": "Public-Data & Directory Ingestion",
      "cost_inr": 0.0,
      "cost_usd": 0.0,
      "implemented": true,
      "description": "Manual curation + CSV import of startups, founders, and public source URLs (GitHub, ArXiv, company pages)."
    },
    {
      "stage": "Email Pattern Permutation",
      "cost_inr": 0.0,
      "cost_usd": 0.0,
      "implemented": true,
      "description": "Local RFC-5322 pattern generation (firstname@domain, first.last@domain, etc.) with prior confidence labels."
    },
    {
      "stage": "Domain DNS Lookup (MX / SPF / DMARC)",
      "cost_inr": 0.0,
      "cost_usd": 0.0,
      "implemented": true,
      "description": "Free Google DNS-over-HTTPS queries confirming domain mail-exchange infrastructure (does not verify an individual mailbox)."
    }
  ],
  "optional_production_estimates": [
    {
      "stage": "Optional External Mailbox Verifier API (Assumption)",
      "estimated_cost_inr_per_1000": 250.0,
      "estimated_cost_usd_per_1000": 3.0,
      "implemented": false,
      "description": "Estimated budget if integrating a third-party SMTP/catch-all verification API at scale (~$0.003/check)."
    },
    {
      "stage": "Self-Hosted VPS Infrastructure (Assumption)",
      "estimated_cost_inr_per_month": 420.0,
      "estimated_cost_usd_per_month": 5.0,
      "implemented": false,
      "description": "Optional $5/month VPS for hosting the FastAPI backend and SQLite database; amortized to ~₹7–₹20 per 1,000 records depending on monthly volume."
    }
  ],
  "total_implemented_tool_cost_per_1000_inr": 0.0,
  "estimated_production_cost_per_1000_inr": 250.0
};

const STORAGE_KEY = "proofmap_local_state_v3_1";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_UPLOAD_EXTENSIONS = [".pdf", ".docx", ".txt", ".md"];
const CANONICAL_TRACKER_STATUSES = [
  "Preview Saved",
  "Test Sent",
  "Follow-up Due",
  "Replied",
  "Archived",
];
const CANONICAL_SEQUENCE_STAGES = ["day0", "short", "day3", "day7"];

const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "into", "over",
  "across", "using", "built", "after", "under", "their", "your", "have",
  "has", "been", "are", "was", "were", "who", "what", "when", "where",
]);

const NON_NAME_HEADINGS = new Set([
  "resume", "curriculum", "vitae", "cv", "education", "experience", "projects",
  "skills", "summary", "objective", "profile", "software", "engineer", "developer",
  "undergraduate", "graduate", "student", "researcher", "intern", "scientist",
  "computer", "science", "artificial", "intelligence", "data", "full", "stack",
  "backend", "frontend", "machine", "learning", "btech", "mtech", "bachelor", "master",
]);

const SECTION_HEADERS = {
  education: ["education", "academic", "academics", "qualifications", "degree"],
  experience: ["experience", "work experience", "employment", "internships", "work history"],
  projects: ["projects", "key projects", "selected projects", "research", "publications"],
  skills: ["skills", "technical skills", "tech stack", "technologies", "tools"],
  achievements: ["achievements", "honors", "awards", "distinctions", "leadership", "extracurricular"],
};

const INSTITUTION_ALIASES = {
  "IIT Bombay": ["iit bombay", "indian institute of technology bombay", "iitb"],
  "IIT Delhi": ["iit delhi", "indian institute of technology delhi", "iitd"],
  "IIT Madras": ["iit madras", "indian institute of technology madras", "iitm"],
  "IIT Kanpur": ["iit kanpur", "indian institute of technology kanpur", "iitk"],
  "IIT Kharagpur": ["iit kharagpur", "indian institute of technology kharagpur", "iitkgp"],
  "IIT Roorkee": ["iit roorkee", "indian institute of technology roorkee"],
  "IIT Guwahati": ["iit guwahati", "indian institute of technology guwahati"],
  "IIT Hyderabad": ["iit hyderabad", "indian institute of technology hyderabad"],
  "IIT Jodhpur": ["iit jodhpur", "indian institute of technology jodhpur", "iitj"],
  "NIT Trichy": ["nit trichy", "national institute of technology tiruchirappalli", "nit tiruchirappalli"],
  "NIT Warangal": ["nit warangal", "national institute of technology warangal"],
  "NIT Surathkal": ["nit surathkal", "nitk", "national institute of technology karnataka"],
  "NIT Calicut": ["nit calicut", "national institute of technology calicut"],
  "NIT Rourkela": ["nit rourkela", "national institute of technology rourkela"],
  "NIT Durgapur": ["nit durgapur", "national institute of technology durgapur"],
  "NIT Silchar": ["nit silchar", "national institute of technology silchar"],
  "MNIT Jaipur": ["mnit jaipur", "malaviya national institute of technology jaipur"],
  "MNNIT Allahabad": ["mnnit allahabad", "motilal nehru national institute of technology"],
  "VNIT Nagpur": ["vnit nagpur", "visvesvaraya national institute of technology"],
  "BITS Pilani": ["bits pilani", "birla institute of technology and science pilani"],
  "IIIT Hyderabad": ["iiit hyderabad", "international institute of information technology hyderabad"],
  "IIIT Bangalore": ["iiit bangalore", "international institute of information technology bangalore"],
  "IIIT Delhi": ["iiit delhi", "indraprastha institute of information technology"],
  "IIM Ahmedabad": ["iim ahmedabad", "indian institute of management ahmedabad"],
  "IIM Bangalore": ["iim bangalore", "indian institute of management bangalore"],
  "IIM Calcutta": ["iim calcutta", "indian institute of management calcutta"],
  "IIM Lucknow": ["iim lucknow", "indian institute of management lucknow"],
};

const BANNED_CLICHES = [
  "hope this email finds you well",
  "thrilled",
  "esteemed",
  "synergy",
  "rockstar",
  "game-changing",
  "delighted to",
  "to whom it may concern",
];

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,15}$/;
const METRIC_REGEX = /(?:\b\d+(?:[.,]\d+)?\s*(?:%|ms|s\b|qps|rps|x\b|k\+?|m\+?|users|orders|students|customers|requests|documents|docs)\b|\b\d+(?:\.\d+)?\s*(?:f1|auc|dice|iou|ragas|accuracy|precision|recall)\b|\b(?:f1|auc|dice|iou|ragas|accuracy|top)\s*(?:of|:|=)?\s*\d+(?:\.\d+)?%?)/gi;
const NUMERIC_CLAIM_RE = /(?<![A-Za-z0-9])(?:₹|rs\.?\s*)?\d[\d,]*(?:\.\d+)?\s*(?:%|percent|ms|milliseconds?|seconds?|secs?|qps|rps|req(?:uests)?\/s|f1(?:\s*score)?|auc|dice|iou|ragas|x\s*(?:faster|improvement)?|times?|score|accuracy|precision|recall|orders?|users?|students?|customers?|engineers?|developers?|employees?|clients?|projects?|dollars?|usd|inr|rupees?|crore|lakhs?|million|billion)\b/gi;

let memoryState = null;

function createInitialState() {
  return {
    profile: null,
    userStartups: [],
    userFounders: [],
    userEvidence: [],
    tracker: [],
  };
}

function loadState() {
  if (memoryState) return memoryState;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        memoryState = {
          ...createInitialState(),
          ...parsed,
        };
        return memoryState;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  memoryState = createInitialState();
  return memoryState;
}

function saveState(nextState) {
  memoryState = nextState;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function allStartups() {
  const state = loadState();
  const byId = new Map();
  for (const st of CACHED_SAMPLE_DIRECTORY.startups || []) {
    byId.set(st.startup_id, { ...st, origin: st.origin || "curated" });
  }
  for (const st of state.userStartups || []) {
    byId.set(st.startup_id, st);
  }
  return Array.from(byId.values());
}

function allFounders() {
  const state = loadState();
  const byId = new Map();
  for (const f of CACHED_SAMPLE_DIRECTORY.founders || []) {
    byId.set(f.founder_id, { ...f, origin: f.origin || "curated" });
  }
  for (const f of state.userFounders || []) {
    byId.set(f.founder_id, f);
  }
  return Array.from(byId.values());
}

function allEvidence() {
  const state = loadState();
  const byId = new Map();
  for (const ev of CACHED_SAMPLE_DIRECTORY.evidence_sources || []) {
    byId.set(ev.evidence_id, { ...ev, origin: ev.origin || "curated" });
  }
  for (const ev of state.userEvidence || []) {
    byId.set(ev.evidence_id, ev);
  }
  return Array.from(byId.values());
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasToken(text, token) {
  if (!text || !token) return false;
  const re = new RegExp(`(?<![a-z0-9+#])${escapeRegex(token.toLowerCase())}(?![a-z0-9+#])`, "i");
  return re.test(text.toLowerCase());
}

function uniqueList(items) {
  return Array.from(new Set((items || []).filter(Boolean)));
}

function simpleHash(input) {
  let h = 2166136261;
  const str = String(input || "");
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

export function generateEmailCandidatesLocal(fullName, domain) {
  const cleanName = String(fullName || "")
    .trim()
    .replace(/^(dr\.|mr\.|ms\.|mrs\.|prof\.)\s+/i, "");
  const parts = cleanName
    .split(/\s+/)
    .map((p) => p.toLowerCase().replace(/[^a-z0-9]/g, ""))
    .filter(Boolean);
  const cleanDomain = String(domain || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .replace(/^www\./, "");

  if (parts.length === 0 || !cleanDomain || !cleanDomain.includes(".")) {
    return [];
  }

  const first = parts[0];
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  const fInit = first[0];

  const candidates = [
    {
      pattern: "firstname@domain",
      email: `${first}@${cleanDomain}`,
      email_status: "pattern_inferred",
      confidence_label: "Common startup convention (unverified)",
      prior_weight: 0.55,
    },
  ];

  if (last) {
    candidates.push(
      {
        pattern: "firstname.lastname@domain",
        email: `${first}.${last}@${cleanDomain}`,
        email_status: "pattern_inferred",
        confidence_label: "Secondary convention (unverified)",
        prior_weight: 0.25,
      },
      {
        pattern: "f.lastname@domain",
        email: `${fInit}.${last}@${cleanDomain}`,
        email_status: "pattern_inferred",
        confidence_label: "Alternative convention (unverified)",
        prior_weight: 0.1,
      },
      {
        pattern: "flastname@domain",
        email: `${fInit}${last}@${cleanDomain}`,
        email_status: "pattern_inferred",
        confidence_label: "Alternative convention (unverified)",
        prior_weight: 0.06,
      },
      {
        pattern: "firstname_lastname@domain",
        email: `${first}_${last}@${cleanDomain}`,
        email_status: "pattern_inferred",
        confidence_label: "Low-frequency convention (unverified)",
        prior_weight: 0.04,
      }
    );
  }
  return candidates;
}

function segmentSections(rawText) {
  const sections = {
    header: [],
    education: [],
    experience: [],
    projects: [],
    skills: [],
    achievements: [],
  };
  let current = "header";
  for (const rawLine of String(rawText || "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const normalized = line.toLowerCase().replace(/[^a-z\s]/g, "").trim();
    let matchedSection = null;
    if (line.length <= 42) {
      for (const [secName, aliases] of Object.entries(SECTION_HEADERS)) {
        if (
          aliases.includes(normalized) ||
          aliases.some((a) => normalized.startsWith(a) && normalized.length < a.length + 8)
        ) {
          matchedSection = secName;
          break;
        }
      }
    }
    if (matchedSection) {
      current = matchedSection;
      continue;
    }
    sections[current].push(line);
  }
  return sections;
}

export function mineProofOfWorkSpikesLocal(rawText, candidateLines = null) {
  const lines = candidateLines || String(rawText || "").split(/\r?\n/);
  const mined = [];
  const seen = new Set();

  for (const rawLine of lines) {
    const clean = rawLine.trim().replace(/^[-*•\s]+/, "");
    if (clean.length < 18 || seen.has(clean)) continue;
    const matches = Array.from(clean.matchAll(METRIC_REGEX)).map((m) => m[0].trim());
    if (matches.length === 0) continue;

    seen.add(clean);
    const uniqueMatches = uniqueList(matches);
    const metricStr = uniqueMatches.slice(0, 2).join(" · ").slice(0, 48);
    const title = clean.includes(":") ? clean.split(":")[0].trim() : clean.slice(0, 75);
    const keywords = uniqueList(
      (clean.toLowerCase().match(/[a-z0-9+.#-]+/g) || []).filter(
        (tok) => tok.length >= 2 && !/^\d+$/.test(tok)
      )
    ).slice(0, 12);

    const confidence =
      matches.length >= 2 ||
      ["%", "qps", "ms", "f1", "auc", "dice", "iou", "ragas", "x"].some((u) =>
        metricStr.toLowerCase().includes(u)
      )
        ? "high"
        : "medium";

    mined.push({
      spike_id: `spk_mined_${mined.length + 1}`,
      title: title.slice(0, 95),
      metric: metricStr,
      bullet: clean,
      detail: clean.slice(0, 240),
      keywords,
      evidence: clean,
      confidence,
    });
    if (mined.length >= 6) break;
  }
  return mined;
}

export function extractStructuredFactsLocal(rawText = "", userAnswers = "") {
  const sections = segmentSections(rawText);
  const emailMatch = String(rawText || "").match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : "";

  let name = "";
  for (const line of String(rawText || "").split(/\r?\n/).slice(0, 8)) {
    const clean = line.trim();
    if (!clean) continue;
    const firstChunk = clean.split(/[|•·,\-]/)[0].trim();
    const words = firstChunk.split(/\s+/).filter(Boolean);
    if (words.length >= 2 && words.length <= 4 && words.every((w) => /^[A-Za-z.]+$/.test(w))) {
      const lowerWords = words.map((w) => w.toLowerCase().replace(/\./g, ""));
      if (lowerWords.some((w) => NON_NAME_HEADINGS.has(w))) continue;
      name = firstChunk;
      break;
    }
  }
  if (!name && email) {
    const local = email.split("@")[0];
    const parts = local
      .split(/[._-]+/)
      .filter((p) => /^[A-Za-z]+$/.test(p) && p.length > 1)
      .map((p) => p[0].toUpperCase() + p.slice(1).toLowerCase());
    if (parts.length > 0) name = parts.slice(0, 2).join(" ");
  }

  let educationFacts = sections.education
    .map((l) => l.replace(/^[-*•\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 4);
  if (educationFacts.length === 0) {
    const eduRe = /(?:IIT|NIT|BITS|IIIT|IIM|University|Institute of Technology|College|B\.Tech|M\.Tech|B\.E\.|B\.Sc|BCA|MCA|MBA)[^\n|]*/gi;
    educationFacts = uniqueList(
      Array.from(String(rawText || "").matchAll(eduRe)).map((m) =>
        m[0].replace(/^[\s.,-]+|[\s.,-]+$/g, "")
      )
    ).slice(0, 3);
  }

  const pastCompanies = [];
  for (const line of sections.experience) {
    const clean = line.replace(/^[-•*\s]+/, "").trim();
    if (!clean) continue;
    const m = clean.match(/(?:at|@)\s+([A-Z][A-Za-z0-9.&\- ]{2,35})/);
    if (m) {
      const comp = m[1].replace(/^[\s.,-:]+|[\s.,-:]+$/g, "");
      if (comp && !pastCompanies.includes(comp)) pastCompanies.push(comp);
    } else if (
      clean.length <= 75 &&
      !/^(built|engineered|developed|designed|led|implemented)\b/i.test(clean)
    ) {
      const rolePart = clean.split(":")[0].trim();
      if (rolePart && !pastCompanies.includes(rolePart)) pastCompanies.push(rolePart);
    }
  }
  if (pastCompanies.length === 0) {
    for (const line of String(rawText || "").split(/\r?\n/)) {
      const m = line.match(
        /(?:intern|engineer|researcher|developer|analyst|fellow)\s+(?:at|@)\s+([A-Z][A-Za-z0-9.&\- ]{2,30})/i
      );
      if (m) {
        const comp = m[1].replace(/^[\s.,-:]+|[\s.,-:]+$/g, "");
        if (comp && !pastCompanies.includes(comp)) pastCompanies.push(comp);
      }
    }
  }

  const projects = sections.projects
    .map((l) => l.replace(/^[-*•\s]+/, "").trim())
    .filter((l) => l.length >= 12)
    .map((l) => l.slice(0, 180))
    .slice(0, 6);

  const combinedForSkills = `${rawText}\n${userAnswers}`;
  const skills = [];
  for (const skill of TAXONOMY.skill_catalog || []) {
    if (hasToken(combinedForSkills, skill)) {
      skills.push(skill);
    }
  }

  const combinedHeader = `${userAnswers} ${sections.header.join(" ")}`.toLowerCase();
  const explicitInterests = (TAXONOMY.interest_keywords || []).filter((kw) =>
    combinedHeader.includes(kw.toLowerCase())
  );

  const combinedAll = `${rawText} ${userAnswers} ${skills.join(" ")}`.toLowerCase();
  const clusterLabels = {
    agent_infra: "AI Agents & DevTools",
    rag_nlp: "Applied LLMs & Search",
    data_engineering: "Data Infrastructure",
    vision_deeptech: "Computer Vision & DeepTech",
    systems_security: "Systems & Security",
    fintech_saas: "B2B SaaS & FinTech",
  };
  const scoredClusters = [];
  for (const [key, keywords] of Object.entries(TAXONOMY.domain_clusters || {})) {
    const hits = keywords.filter((kw) => hasToken(combinedAll, kw)).length;
    if (hits >= 2) {
      scoredClusters.push([hits, clusterLabels[key] || key]);
    }
  }
  scoredClusters.sort((a, b) => b[0] - a[0]);
  const inferredInterests = scoredClusters
    .map((pair) => pair[1])
    .filter((label) => !explicitInterests.includes(label))
    .slice(0, 4);

  const spikeCandidates = [
    ...sections.projects,
    ...sections.experience,
    ...sections.achievements,
  ];
  let spikes = mineProofOfWorkSpikesLocal(
    rawText,
    spikeCandidates.length > 0 ? spikeCandidates : null
  );
  if (spikes.length === 0) {
    spikes = mineProofOfWorkSpikesLocal(rawText);
  }

  const links = uniqueList(
    Array.from(
      String(rawText || "").matchAll(
        /(?:https?:\/\/)?(?:github\.com|linkedin\.com\/in)\/[A-Za-z0-9_.-]+/gi
      )
    ).map((m) => m[0])
  );

  return {
    name,
    email,
    education: educationFacts.slice(0, 2).join(" · ").slice(0, 180),
    education_facts: educationFacts,
    past_companies: pastCompanies.slice(0, 6),
    projects,
    detected_skills: uniqueList(skills),
    explicit_interests: uniqueList(explicitInterests),
    inferred_interests: uniqueList(inferredInterests),
    interests: uniqueList([...explicitInterests, ...inferredInterests]),
    spikes,
    links,
    quantified_bullets: spikes.map((s) => s.detail),
    line_count: String(rawText || "").split(/\r?\n/).length,
  };
}

export function extractProfileLocally(rawText = "") {
  const facts = extractStructuredFactsLocal(rawText);
  return {
    skills: facts.detected_skills,
    spikes: facts.spikes,
    education_facts: facts.education_facts,
    past_companies: facts.past_companies,
    explicit_interests: facts.explicit_interests,
    inferred_interests: facts.inferred_interests,
  };
}

export function buildCandidateProfileLocal(payload = {}) {
  const rawText = payload.raw_resume_text || "";
  const userAnswers = `${payload.hometown_answer || ""} ${payload.outside_work_answer || ""}`;
  const facts = extractStructuredFactsLocal(rawText, userAnswers);

  const skills =
    Array.isArray(payload.skills) && payload.skills.length > 0
      ? payload.skills
      : facts.detected_skills;
  const educationFacts =
    Array.isArray(payload.education_facts) && payload.education_facts.length > 0
      ? payload.education_facts
      : facts.education_facts;
  const college = String(payload.college || "").trim() || facts.education;
  const pastCompanies =
    Array.isArray(payload.past_companies) && payload.past_companies.length > 0
      ? payload.past_companies
      : facts.past_companies;
  const explicitInterests =
    (Array.isArray(payload.explicit_interests) && payload.explicit_interests.length > 0
      ? payload.explicit_interests
      : Array.isArray(payload.interests) && payload.interests.length > 0
      ? payload.interests
      : facts.explicit_interests) || [];
  const inferredInterests =
    payload.inferred_interests !== undefined && payload.inferred_interests !== null
      ? payload.inferred_interests
      : facts.inferred_interests;
  const spikes =
    payload.spikes !== undefined && payload.spikes !== null
      ? payload.spikes
      : facts.spikes;

  return {
    profile_id: payload.profile_id || "cand_active",
    name: String(payload.name || "").trim() || facts.name,
    email: String(payload.email || "").trim() || facts.email,
    college,
    education_facts: educationFacts,
    role_headline:
      String(payload.role_headline || "").trim() || (pastCompanies[0] || ""),
    distinctions: String(payload.distinctions || "").trim(),
    hometown_answer: String(payload.hometown_answer || "").trim(),
    outside_work_answer: String(payload.outside_work_answer || "").trim(),
    raw_resume_text: rawText,
    skills: uniqueList(skills),
    spikes,
    explicit_interests: uniqueList(explicitInterests),
    inferred_interests: uniqueList(inferredInterests),
    interests: uniqueList([...explicitInterests, ...inferredInterests]),
    past_companies: pastCompanies,
    links:
      Array.isArray(payload.links) && payload.links.length > 0
        ? payload.links
        : facts.links,
    updated_at: new Date().toISOString(),
  };
}

function tokenizeWithAliases(text, includeBigrams = true) {
  const aliases = TAXONOMY.skill_aliases || {};
  const clean = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ");
  const baseTokens = clean
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));

  const expanded = [];
  for (const tok of baseTokens) {
    expanded.push(tok);
    if (aliases[tok]) {
      expanded.push(...aliases[tok].split(/\s+/));
    }
  }
  if (includeBigrams && baseTokens.length >= 2) {
    for (let i = 0; i < baseTokens.length - 1; i += 1) {
      expanded.push(`${baseTokens[i]}_${baseTokens[i + 1]}`);
    }
  }
  return expanded;
}

function computeBm25Scores(queryTokens, docsTokens, k1 = 1.5, b = 0.75) {
  if (!docsTokens.length || !queryTokens.length) {
    return docsTokens.map(() => 0.0);
  }
  const nDocs = docsTokens.length;
  const avgdl =
    docsTokens.reduce((acc, d) => acc + d.length, 0) / Math.max(1, nDocs);
  const df = {};
  for (const doc of docsTokens) {
    for (const tok of new Set(doc)) {
      df[tok] = (df[tok] || 0) + 1;
    }
  }
  const uniqueQuery = uniqueList(queryTokens);
  return docsTokens.map((doc) => {
    const dl = doc.length;
    const tf = {};
    for (const tok of doc) {
      tf[tok] = (tf[tok] || 0) + 1;
    }
    let score = 0.0;
    for (const q of uniqueQuery) {
      const freq = tf[q] || 0;
      if (freq === 0) continue;
      const nQ = df[q] || 0;
      const idf = Math.log(1.0 + (nDocs - nQ + 0.5) / (nQ + 0.5));
      const denom = freq + k1 * (1.0 - b + b * (dl / Math.max(1.0, avgdl)));
      score += idf * ((freq * (k1 + 1.0)) / Math.max(1e-9, denom));
    }
    return score;
  });
}

function computeTfidfCosineScores(queryTokens, docsTokens) {
  if (!docsTokens.length || !queryTokens.length) {
    return docsTokens.map(() => 0.0);
  }
  const allDocs = [queryTokens, ...docsTokens];
  const nDocs = allDocs.length;
  const df = {};
  for (const doc of allDocs) {
    for (const tok of new Set(doc)) {
      df[tok] = (df[tok] || 0) + 1;
    }
  }
  const toVec = (tokens) => {
    const tf = {};
    for (const t of tokens) tf[t] = (tf[t] || 0) + 1;
    const vec = {};
    for (const [t, cnt] of Object.entries(tf)) {
      const sublinearTf = 1.0 + Math.log(cnt);
      const idf = Math.log((1.0 + nDocs) / (1.0 + (df[t] || 1))) + 1.0;
      vec[t] = sublinearTf * idf;
    }
    return vec;
  };
  const qVec = toVec(queryTokens);
  const qNorm = Math.sqrt(
    Object.values(qVec).reduce((acc, v) => acc + v * v, 0)
  );
  if (qNorm === 0.0) return docsTokens.map(() => 0.0);

  return docsTokens.map((doc) => {
    const dVec = toVec(doc);
    const dNorm = Math.sqrt(
      Object.values(dVec).reduce((acc, v) => acc + v * v, 0)
    );
    if (dNorm === 0.0) return 0.0;
    let dot = 0.0;
    for (const [tok, val] of Object.entries(qVec)) {
      dot += val * (dVec[tok] || 0.0);
    }
    return dot / (qNorm * dNorm);
  });
}

function reciprocalRankFusion(bm25Scores, tfidfScores, rrfK = 12) {
  const n = bm25Scores.length;
  if (n === 0) return [];
  const maxBm25 = Math.max(0.0, ...bm25Scores);
  const maxTfidf = Math.max(0.0, ...tfidfScores);
  if (maxBm25 <= 0.0 && maxTfidf <= 0.0) {
    return bm25Scores.map(() => 0.0);
  }

  const bm25Order = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => bm25Scores[b] - bm25Scores[a] || a - b
  );
  const tfidfOrder = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => tfidfScores[b] - tfidfScores[a] || a - b
  );

  const bm25Ranks = {};
  bm25Order.forEach((idx, rank) => {
    bm25Ranks[idx] = rank + 1;
  });
  const tfidfRanks = {};
  tfidfOrder.forEach((idx, rank) => {
    tfidfRanks[idx] = rank + 1;
  });

  const maxPossible = 2.0 / (rrfK + 1);
  return bm25Scores.map((bScore, i) => {
    if (bScore <= 0.0 && tfidfScores[i] <= 0.0) return 0.0;
    const rawRrf = 1.0 / (rrfK + bm25Ranks[i]) + 1.0 / (rrfK + tfidfRanks[i]);
    return rawRrf / maxPossible;
  });
}

function knownInstitutions(text) {
  const normalized = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const found = new Set();
  for (const [canonical, aliases] of Object.entries(INSTITUTION_ALIASES)) {
    for (const alias of aliases) {
      const aliasNorm = alias.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      const re = new RegExp(`(?<![a-z0-9])${escapeRegex(aliasNorm)}(?![a-z0-9])`, "i");
      if (re.test(normalized)) {
        found.add(canonical);
        break;
      }
    }
  }
  return found;
}

function buildCommonalities(candidate, founder, startup, evidenceList) {
  const aliases = TAXONOMY.skill_aliases || {};
  const candSkillsList = (candidate.skills || []).filter((s) => String(s || "").trim());
  const candSkillsNorm = new Set(candSkillsList.map((s) => s.toLowerCase()));
  const candEduText = [
    candidate.college || "",
    (candidate.education_facts || []).join(" "),
    candidate.hometown_answer || "",
  ].join(" ");
  const candResearchText = [
    candidate.raw_resume_text || "",
    candidate.role_headline || "",
    candidate.distinctions || "",
    candidate.outside_work_answer || "",
  ].join(" ");
  const candAllText = `${candEduText} ${candResearchText} ${candSkillsList.join(" ")} ${(
    candidate.interests || []
  ).join(" ")}`;

  const evClaims = (evidenceList || []).map((e) => e.verified_claim || "").join(" ");
  const founderText = [
    founder.pedigree || "",
    founder.founder_hook || "",
    (founder.experience || []).join(" "),
    startup.thesis || "",
    startup.sector || "",
    (startup.tech_stack || []).join(" "),
    evClaims,
  ].join(" ");

  const edges = [];
  const sharedSkills = [];
  for (const tech of startup.tech_stack || []) {
    const tl = tech.toLowerCase();
    const aliasExpanded = aliases[tl] || "";
    const matched =
      candSkillsNorm.has(tl) ||
      hasToken(candAllText, tl) ||
      (aliasExpanded && hasToken(candAllText, aliasExpanded));
    if (matched && !sharedSkills.includes(tech)) {
      sharedSkills.push(tech);
      edges.push({
        connection_type: "shared_technical_stack",
        matched_value: tech,
        candidate_evidence: `Listed in your skills/resume (${tech})`,
        founder_evidence: `Used in ${startup.name || "startup"}'s stack`,
        confidence: 0.9,
      });
    }
  }

  const spikes = candidate.spikes || [];
  let bestSpike = null;
  let bestHits = 0;
  for (const sp of spikes) {
    const hits = (sp.keywords || []).filter(
      (kw) => kw.length >= 3 && hasToken(founderText, kw)
    ).length;
    if (hits > bestHits) {
      bestHits = hits;
      bestSpike = sp;
    }
  }

  if (bestSpike && bestHits > 0) {
    edges.push({
      connection_type: "similar_engineering_project",
      matched_value: bestSpike.title || "",
      candidate_evidence: bestSpike.detail || bestSpike.title || "",
      founder_evidence: founder.founder_hook || startup.thesis || "",
      confidence: Number(Math.min(0.95, 0.55 + 0.1 * bestHits).toFixed(2)),
    });
  }

  const founderEduText = [
    founder.pedigree || "",
    (founder.experience || []).join(" "),
    evClaims,
  ].join(" ");
  const candInsts = knownInstitutions(candEduText);
  const founderInsts = knownInstitutions(founderEduText);
  const commonInsts = Array.from(candInsts).filter((x) => founderInsts.has(x)).sort();
  if (commonInsts.length > 0) {
    const inst = commonInsts[0];
    edges.push({
      connection_type: "alumni_connection",
      matched_value: `${inst} alumni network`,
      candidate_evidence: candidate.college || "Listed in your education",
      founder_evidence: founder.pedigree || "Founder background",
      confidence: 0.85,
    });
  }

  if (
    ["research", "lab", "arxiv", "paper", "publication"].some((t) =>
      hasToken(candAllText, t)
    ) &&
    ["research", "arxiv", "faculty", "lab", "model", "clinical"].some((t) =>
      hasToken(founderText, t)
    )
  ) {
    edges.push({
      connection_type: "research_similarity",
      matched_value: "Applied research background",
      candidate_evidence: "Research experience in your profile",
      founder_evidence: founder.pedigree || founder.founder_hook || "",
      confidence: 0.78,
    });
  }

  if (
    ["open source", "open-source", "gssoc", "gsoc", "github"].some((t) =>
      hasToken(candAllText, t)
    ) &&
    ["open-source", "open source", "github"].some((t) =>
      hasToken(founderText, t)
    )
  ) {
    edges.push({
      connection_type: "open_source",
      matched_value: "Open-source engineering",
      candidate_evidence: "Open-source work in your profile",
      founder_evidence: founder.founder_hook || startup.thesis || "",
      confidence: 0.82,
    });
  }

  const sharedDomains = [];
  for (const [cluster, keywords] of Object.entries(TAXONOMY.domain_clusters || {})) {
    const candHits = keywords.filter((kw) => hasToken(candAllText, kw));
    const fHits = keywords.filter((kw) => hasToken(founderText, kw));
    if (candHits.length >= 1 && fHits.length >= 2) {
      const domainLabel = cluster
        .split("_")
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join(" ");
      sharedDomains.push(domainLabel);
      edges.push({
        connection_type: "domain_interest_alignment",
        matched_value: domainLabel,
        candidate_evidence: `Aligned with ${candHits.slice(0, 2).join(", ")}`,
        founder_evidence: startup.thesis || "",
        confidence: 0.72,
      });
    }
  }

  edges.sort(
    (a, b) =>
      b.confidence - a.confidence ||
      a.connection_type.localeCompare(b.connection_type) ||
      a.matched_value.localeCompare(b.matched_value)
  );

  const topReasons = [];
  const seenTypes = new Set();
  for (const edge of edges) {
    const ct = edge.connection_type;
    if (seenTypes.has(ct)) continue;
    if (ct === "shared_technical_stack") {
      topReasons.push(`Shared stack in ${sharedSkills.slice(0, 3).join(", ")}`);
      seenTypes.add(ct);
    } else if (ct === "similar_engineering_project") {
      topReasons.push(
        `Your ${edge.matched_value} aligns with ${startup.name || "their"} focus`
      );
      seenTypes.add(ct);
    } else if (ct === "alumni_connection") {
      topReasons.push(`Shared ${edge.matched_value}`);
      seenTypes.add(ct);
    } else if (ct === "open_source") {
      topReasons.push("Shared open-source engineering background");
      seenTypes.add(ct);
    } else if (ct === "research_similarity") {
      topReasons.push("Shared applied research background");
      seenTypes.add(ct);
    } else if (ct === "domain_interest_alignment") {
      topReasons.push(`Aligned interest in ${edge.matched_value}`);
      seenTypes.add(ct);
    }
    if (topReasons.length >= 2) break;
  }

  let reason = "";
  if (topReasons.length === 0) {
    if (!candAllText.trim()) {
      reason = "Add your skills or resume details to see why this founder matches you.";
    } else {
      reason = `No direct skill or background overlap detected with ${startup.name || "this startup"}.`;
    }
  } else {
    reason = topReasons.join(" · ");
  }

  return {
    shared_skills: sharedSkills,
    best_spike: bestSpike,
    spike_keyword_hits: bestHits,
    shared_domains: sharedDomains,
    edges,
    reason,
  };
}

function fitLabel(score) {
  if (score >= 75) return "Strong Fit";
  if (score >= 50) return "Good Fit";
  if (score >= 25) return "Partial Fit";
  if (score > 0) return "Low Overlap";
  return "No Overlap";
}

export function rankLocallyOffline(candidate = null) {
  const startups = allStartups();
  const founders = allFounders();
  const evidence = allEvidence();

  const startupMap = Object.fromEntries(startups.map((s) => [s.startup_id, s]));
  const evByFounder = {};
  for (const ev of evidence) {
    if (!evByFounder[ev.founder_id]) evByFounder[ev.founder_id] = [];
    evByFounder[ev.founder_id].push(ev);
  }

  const hasCandidate = Boolean(
    candidate &&
      (candidate.name ||
        candidate.email ||
        candidate.raw_resume_text ||
        (candidate.skills && candidate.skills.length > 0))
  );

  if (!hasCandidate) {
    return founders.map((f) => {
      const evs = evByFounder[f.founder_id] || [];
      return {
        ...f,
        startup: startupMap[f.startup_id] || {},
        evidence_sources: evs,
        evidence_status: evs.length > 0 ? "sourced" : "missing",
        match: {
          relative_score: 0,
          fit_label: "Profile Required",
          reason: "Save your background to compute personalised matches.",
          shared_skills: [],
          best_spike: null,
          edges: [],
          shared_domains: [],
        },
      };
    });
  }

  const candDoc = [
    candidate.raw_resume_text || "",
    candidate.college || "",
    (candidate.education_facts || []).join(" "),
    (candidate.past_companies || []).join(" "),
    candidate.role_headline || "",
    candidate.hometown_answer || "",
    candidate.outside_work_answer || "",
    (candidate.skills || []).join(" "),
    (candidate.interests || []).join(" "),
    (candidate.spikes || [])
      .map((sp) => `${sp.title || ""} ${sp.detail || ""} ${(sp.keywords || []).join(" ")}`)
      .join(" "),
  ]
    .join(" ")
    .trim();

  const candTokens = tokenizeWithAliases(candDoc);
  const founderDocsTokens = founders.map((f) => {
    const st = startupMap[f.startup_id] || {};
    const evs = evByFounder[f.founder_id] || [];
    const fDoc = [
      f.name || "",
      f.role || "",
      f.pedigree || "",
      f.founder_hook || "",
      (f.experience || []).join(" "),
      st.name || "",
      st.sector || "",
      st.thesis || "",
      (st.tech_stack || []).join(" "),
      evs.map((e) => e.verified_claim || "").join(" "),
    ].join(" ");
    return tokenizeWithAliases(fDoc);
  });

  const bm25Scores = computeBm25Scores(candTokens, founderDocsTokens);
  const tfidfScores = computeTfidfCosineScores(candTokens, founderDocsTokens);
  const rrfScores = reciprocalRankFusion(bm25Scores, tfidfScores);

  const ranked = founders.map((f, idx) => {
    const st = startupMap[f.startup_id] || {};
    const evs = evByFounder[f.founder_id] || [];
    const commonality = buildCommonalities(candidate, f, st, evs);

    let relativeScore = 0;
    if (
      candTokens.length > 0 &&
      (bm25Scores[idx] > 0.0 ||
        tfidfScores[idx] > 0.0 ||
        commonality.edges.length > 0)
    ) {
      const stackLen = Math.max(1, (st.tech_stack || []).length);
      const skillRatio = Math.min(
        1.0,
        commonality.shared_skills.length / Math.min(4.0, stackLen)
      );
      const spikeBonus = Math.min(1.0, commonality.spike_keyword_hits / 3.0);
      const edgeBonus = Math.min(1.0, commonality.edges.length / 4.0);
      const evidenceBonus = evs.length > 0 ? 0.05 : 0.0;
      const rawScore =
        100.0 *
        (0.45 * rrfScores[idx] +
          0.25 * skillRatio +
          0.15 * spikeBonus +
          0.1 * edgeBonus +
          evidenceBonus);
      relativeScore = Math.max(0, Math.min(99, Math.round(rawScore)));
    }

    return {
      ...f,
      startup: st,
      evidence_sources: evs,
      evidence_status: evs.length > 0 ? "sourced" : "missing",
      match: {
        relative_score: relativeScore,
        fit_label: fitLabel(relativeScore),
        reason: commonality.reason,
        shared_skills: commonality.shared_skills,
        best_spike: commonality.best_spike,
        edges: commonality.edges,
        shared_domains: commonality.shared_domains,
        signals: {
          rrf: Number(rrfScores[idx].toFixed(4)),
          bm25: Number(bm25Scores[idx].toFixed(3)),
          tfidf_cosine: Number(tfidfScores[idx].toFixed(4)),
        },
      },
    };
  });

  ranked.sort(
    (a, b) =>
      b.match.relative_score - a.match.relative_score ||
      b.evidence_sources.length - a.evidence_sources.length ||
      a.founder_id.localeCompare(b.founder_id)
  );
  return ranked;
}

function normalisePhrase(val) {
  return String(val || "")
    .toLowerCase()
    .replace(/,/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractNumericClaims(text) {
  const found = [];
  for (const m of String(text || "").matchAll(NUMERIC_CLAIM_RE)) {
    const claim = normalisePhrase(m[0]);
    if (claim && !found.includes(claim)) found.push(claim);
  }
  return found;
}

function candidateSourceText(candidate = {}) {
  const parts = [
    candidate.raw_resume_text || "",
    candidate.college || "",
    candidate.role_headline || "",
    candidate.distinctions || "",
    (candidate.past_companies || []).join(" "),
    (candidate.skills || []).join(" "),
  ];
  for (const sp of candidate.spikes || []) {
    parts.push(sp.title || "", sp.metric || "", sp.detail || "");
  }
  return normalisePhrase(parts.filter(Boolean).join(" "));
}

function sourceLinkStatus(evidence) {
  const method = String(evidence?.verification_method || "").toLowerCase();
  const sourceUrl = String(evidence?.source_url || "").trim().toLowerCase();
  if (!sourceUrl.startsWith("https://") && !sourceUrl.startsWith("http://")) {
    return "No source URL";
  }
  if (["user", "csv", "submitted", "unverified", "pattern"].some((m) => method.includes(m))) {
    return "User-supplied source — not independently checked";
  }
  return "Source linked — manual review required";
}

export function validateEmailDraftLocal(subject, body, candidate, rankedFounder) {
  const bodyText = String(body || "").trim();
  const subjectText = String(subject || "").trim();
  const wordCount = bodyText ? bodyText.split(/\s+/).length : 0;
  const lowerBody = bodyText.toLowerCase();
  const cliches = BANNED_CLICHES.filter((phrase) => lowerBody.includes(phrase));

  const startup = rankedFounder?.startup || {};
  const companyName = String(startup.name || "").trim();
  const companyMentioned = Boolean(
    companyName && lowerBody.includes(companyName.toLowerCase())
  );

  const candSource = candidateSourceText(candidate || {});
  const numericClaims = extractNumericClaims(`${subjectText}\n${bodyText}`);
  const unsupportedNumericClaims = numericClaims.filter(
    (claim) => !candSource.includes(normalisePhrase(claim))
  );

  const match = rankedFounder?.match || {};
  const bestSpike = match.best_spike;
  const edges = match.edges || [];
  const evidenceRows = rankedFounder?.evidence_sources || [];

  const claims = [];
  if (bestSpike) {
    const spikeParts = [bestSpike.title, bestSpike.metric, bestSpike.detail]
      .map((p) => String(p || "").trim())
      .filter(Boolean);
    const spikeDetail = spikeParts.join(" — ");
    const spikeIsPresent =
      spikeParts.length > 0 &&
      spikeParts.every((part) => candSource.includes(normalisePhrase(part)));
    claims.push({
      claim_type: "Candidate achievement",
      detail: spikeDetail,
      status: spikeIsPresent ? "Present in saved profile" : "Unsupported",
      source: candidate?.raw_resume_text
        ? "Uploaded CV / saved profile"
        : "Manually supplied profile",
    });
  }

  const founderSource = evidenceRows.find((r) => r.source_url);
  if (founderSource) {
    claims.push({
      claim_type: "Founder context",
      detail:
        founderSource.verified_claim ||
        founderSource.source_title ||
        "Source record",
      status: sourceLinkStatus(founderSource),
      source: founderSource.source_title || founderSource.source_url || "",
    });
  } else {
    claims.push({
      claim_type: "Founder context",
      detail: "No founder-specific external source is attached.",
      status: "Not verified",
      source: "No source URL available",
    });
  }

  if (edges.length > 0) {
    const edge = edges[0];
    claims.push({
      claim_type: "Candidate-founder connection",
      detail: String(edge.matched_value || "Profile overlap"),
      status: "Inferred from profile and directory fields",
      source: String(edge.connection_type || "Commonality graph"),
    });
  }

  if (unsupportedNumericClaims.length > 0) {
    claims.push({
      claim_type: "Numeric claim check",
      detail: unsupportedNumericClaims.join(", "),
      status: "Unsupported",
      source: "Not found in supplied candidate profile",
    });
  }

  const wordCountOk = wordCount >= 25 && wordCount <= 155;
  const clichesOk = cliches.length === 0;
  const numericClaimsOk = unsupportedNumericClaims.length === 0;
  const subjectOk = subjectText.length >= 4;
  const achievementOk =
    !bestSpike ||
    claims.some(
      (c) =>
        c.claim_type === "Candidate achievement" &&
        c.status === "Present in saved profile"
    );

  const warnings = [];
  if (!subjectOk) {
    warnings.push("Subject line must contain at least four characters.");
  }
  if (!wordCountOk) {
    warnings.push(
      `Keep the body between 25 and 155 words (currently ${wordCount}).`
    );
  }
  if (cliches.length > 0) {
    warnings.push(`Remove generic cliché(s): ${cliches.join(", ")}.`);
  }
  if (!companyMentioned) {
    warnings.push(`Mention ${companyName || "the selected startup"} explicitly.`);
  }
  if (unsupportedNumericClaims.length > 0) {
    warnings.push(
      `Numeric claim(s) not found in your profile: ${unsupportedNumericClaims.join(", ")}.`
    );
  }
  if (!achievementOk) {
    warnings.push(
      "The selected achievement is not present in the saved candidate profile."
    );
  }
  if (!founderSource) {
    warnings.push(
      "No founder source is attached; avoid biographical or founder-specific factual claims."
    );
  } else {
    warnings.push(
      "A source link is attached, but automated checks do not prove every natural-language claim. Review the linked source manually."
    );
  }
  warnings.push(
    "Automated validation checks structure and selected numeric claims; it is not a complete fact-check of free text."
  );

  const passed =
    subjectOk &&
    wordCountOk &&
    clichesOk &&
    companyMentioned &&
    numericClaimsOk &&
    achievementOk;
  let overallStatus = "Needs revision";
  if (unsupportedNumericClaims.length > 0 || !achievementOk) {
    overallStatus = "Unsupported";
  } else if (passed) {
    overallStatus = "Draft checks passed — manual fact review required";
  }

  return {
    passed,
    overall_status: overallStatus,
    manual_review_required: true,
    validation_scope:
      "Structure, clichés, company mention, selected numeric claims, and selected achievement presence. Free-text factual claims still require human review.",
    word_count: wordCount,
    word_count_ok: wordCountOk,
    detected_cliches: cliches,
    cliches_ok: clichesOk,
    mentions_company: companyMentioned,
    unsupported_metrics: unsupportedNumericClaims,
    unsupported_numeric_claims: unsupportedNumericClaims,
    has_founder_evidence: Boolean(founderSource),
    warnings,
    claims,
  };
}

function candidateIntro(candidate = {}) {
  const name = String(candidate.name || "Candidate").trim();
  const role = String(candidate.role_headline || "").trim();
  const college = String(candidate.college || "").split("·")[0].trim();
  if (role && college) return `I'm ${name}, ${role} at ${college}`;
  if (college) return `I'm ${name}, studying at ${college}`;
  if (role) return `I'm ${name}, ${role}`;
  return `I'm ${name}`;
}

function candidateWorkSentence(candidate = {}, spike = null, company = "") {
  if (spike) {
    const detail = String(spike.detail || spike.title || "").trim();
    if (detail) {
      return `One project in my profile: ${detail.replace(/\.+$/, "")}.`;
    }
  }
  const pastCompanies = (candidate.past_companies || [])
    .map((v) => String(v || "").trim())
    .filter(Boolean);
  if (pastCompanies.length > 0) {
    return `I previously worked at ${pastCompanies.slice(0, 2).join(", ")}.`;
  }
  const skills = (candidate.skills || [])
    .map((v) => String(v || "").trim())
    .filter(Boolean);
  if (skills.length > 0) {
    return `My profile lists hands-on experience with ${skills.slice(0, 4).join(", ")}.`;
  }
  return `I'm keen to apply my current skills to a practical engineering problem at ${company}.`;
}

export function buildPreviewEmailLocally(candidate = {}, rankedFounder = {}, step = "day0") {
  const startup = rankedFounder?.startup || {};
  const match = rankedFounder?.match || {};
  const spike = match.best_spike || null;
  const sharedSkills = (match.shared_skills || [])
    .map((v) => String(v || "").trim())
    .filter(Boolean);
  const edges = match.edges || [];
  const evidence = rankedFounder?.evidence_sources || [];

  const founderFirst =
    String(rankedFounder?.name || "there")
      .trim()
      .replace(/^(dr\.|mr\.|ms\.|mrs\.|prof\.)\s+/i, "")
      .split(/\s+/)[0] || "there";
  const candidateName = String(candidate?.name || "Candidate").trim();
  const company = String(startup.name || "the selected startup").trim();
  const sector = String(startup.sector || "technology").trim().toLowerCase();
  const intro = candidateIntro(candidate);
  const workSentence = candidateWorkSentence(candidate, spike, company);
  const link = ((candidate?.links || []).find((v) => String(v || "").trim()) || "").trim();
  const linkSentence = link
    ? `My profile and work samples are available here: ${link}.`
    : "I can share a short work sample if useful.";

  const aliases = { initial: "day0", followup: "day3" };
  let cleanStep = String(step || "day0").trim().toLowerCase();
  cleanStep = aliases[cleanStep] || cleanStep;
  if (!CANONICAL_SEQUENCE_STAGES.includes(cleanStep)) cleanStep = "day0";

  const overlap =
    sharedSkills.length > 0
      ? `My listed skills include ${sharedSkills.slice(0, 3).join(", ")}, which also appear in ${company}'s listed technical areas.`
      : `I'm interested in learning how my background could be useful to a team working in ${sector}.`;

  let subject = "";
  let body = "";
  if (cleanStep === "day3") {
    subject = `Re: Internship interest — ${candidateName} / ${company}`;
    body =
      `Hi ${founderFirst},\n\n` +
      `A short follow-up in case this is a better time to connect. ${intro}. ` +
      `I'm exploring internship opportunities with teams such as ${company}.\n\n` +
      `${overlap} ${linkSentence}\n\n` +
      `Would you be open to a brief conversation about whether there may be a suitable way to contribute?\n\n` +
      `Best,\n${candidateName}`;
  } else if (cleanStep === "day7") {
    subject = `One final note — ${candidateName} / ${company}`;
    body =
      `Hi ${founderFirst},\n\n` +
      `One final note in case a later time is more convenient. ${intro}. ` +
      `I'm still interested in internship opportunities with ${company}.\n\n` +
      `${workSentence} ${overlap} ${linkSentence}\n\n` +
      `Thank you for considering my note.\n\nBest,\n${candidateName}`;
  } else if (cleanStep === "short") {
    subject = `${candidateName} — internship interest at ${company}`;
    body =
      `Hi ${founderFirst},\n\n` +
      `${intro}. I'm interested in ${company} because I'm exploring opportunities in ${sector}.\n\n` +
      `${workSentence} ${overlap}\n\n` +
      `Would you be open to a short conversation?\n\nBest,\n${candidateName}`;
  } else {
    cleanStep = "day0";
    subject = `Internship interest — ${candidateName} / ${company}`;
    body =
      `Hi ${founderFirst},\n\n` +
      `${intro}. I'm reaching out because I'm exploring internship opportunities with teams in ${sector}, ` +
      `and ${company} is relevant to that interest.\n\n` +
      `${workSentence} ${overlap}\n\n` +
      `${linkSentence} Would you be open to a brief conversation about a possible way to contribute?\n\n` +
      `Best,\n${candidateName}`;
  }

  const validation = validateEmailDraftLocal(subject, body, candidate, rankedFounder);
  return {
    founder_id: rankedFounder.founder_id,
    sequence_step: cleanStep,
    engine: "commonality-graph-synthesizer",
    subject,
    body,
    references: {
      candidate_facts: [intro],
      candidate_achievements: spike ? [spike] : [],
      founder_evidence: evidence,
      shared_edges: edges.slice(0, 4),
      startup_facts: { name: company, sector },
    },
    validation,
  };
}

// --- Local API parity functions ---

export function getLocalHealth() {
  return {
    status: "ok",
    app: "ProofMap",
    version: "3.1.0",
    safe_mode: true,
    zero_api_key_mode: true,
  };
}

export function getLocalProfile() {
  const state = loadState();
  return { profile: state.profile || null };
}

export function syncProfileToLocalState(profile) {
  const state = loadState();
  saveState({ ...state, profile });
}

export function loadLocalDemoProfile() {
  const demo = buildCandidateProfileLocal(CACHED_SAMPLE_DIRECTORY.demo_profile || {});
  const state = loadState();
  saveState({ ...state, profile: demo });
  return { status: "ok", profile: demo };
}

async function extractTextFromUploadedFile(file) {
  if (!file) throw new Error("Uploaded file is empty.");
  const size = file.size ?? 0;
  if (size === 0) throw new Error("Uploaded file is empty.");
  if (size > MAX_UPLOAD_BYTES) throw new Error("Uploaded file exceeds the 5 MB limit.");

  const filename = String(file.name || "resume.txt").toLowerCase();
  const dotIdx = filename.lastIndexOf(".");
  const ext = dotIdx >= 0 ? filename.slice(dotIdx) : "";
  if (!ALLOWED_UPLOAD_EXTENSIONS.includes(ext)) {
    throw new Error(
      `Unsupported file type '${ext || "unknown"}'. Upload PDF, DOCX, TXT, or Markdown.`
    );
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (ext === ".txt" || ext === ".md") {
    const text = new TextDecoder("utf-8").decode(bytes).trim();
    if (!text) throw new Error("Uploaded text document contains no readable content.");
    return text;
  }

  if (ext === ".pdf") {
    const header = new TextDecoder("latin1").decode(bytes.slice(0, 16)).trimStart();
    if (!header.startsWith("%PDF")) {
      throw new Error("Invalid PDF header. Please upload a valid PDF file.");
    }
    const rawLatin = new TextDecoder("latin1").decode(bytes);
    const chunks = [];
    for (const m of rawLatin.matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*(?:Tj|')/g)) {
      chunks.push(m[1]);
    }
    for (const m of rawLatin.matchAll(/\[((?:\([^()]*\)|[^\]])*)\]\s*TJ/g)) {
      for (const sub of m[1].matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g)) {
        chunks.push(sub[1]);
      }
    }
    const combined = chunks.join(" ").replace(/\\n/g, "\n").trim();
    if (combined.length >= 10) return combined;
    const printable = (rawLatin.match(/[A-Za-z0-9@._+\-/,:;() ]{6,}/g) || [])
      .filter((s) => !/^(obj|endobj|stream|endstream|xref|trailer|startxref)/i.test(s.trim()))
      .join("\n")
      .trim();
    if (!printable) throw new Error("PDF contains no extractable text.");
    return printable;
  }

  if (ext === ".docx") {
    if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
      throw new Error("Invalid DOCX archive header.");
    }
    const rawText = new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    const xmlMatches = Array.from(rawText.matchAll(/<w:t[^>]*>([^<]+)<\/w:t>/g)).map(
      (m) => m[1]
    );
    if (xmlMatches.length > 0) {
      return xmlMatches.join(" ").trim();
    }
    // Parse ZIP local file entries and inflate word/document.xml using DecompressionStream when available
    if (typeof DecompressionStream !== "undefined") {
      let offset = 0;
      const view = new DataView(buffer);
      while (offset + 30 <= bytes.length) {
        if (view.getUint32(offset, true) !== 0x04034b50) break;
        const compression = view.getUint16(offset + 8, true);
        const compSize = view.getUint32(offset + 18, true);
        const nameLen = view.getUint16(offset + 26, true);
        const extraLen = view.getUint16(offset + 28, true);
        const entryName = new TextDecoder("utf-8").decode(
          bytes.slice(offset + 30, offset + 30 + nameLen)
        );
        const dataStart = offset + 30 + nameLen + extraLen;
        const dataEnd = dataStart + compSize;
        if (entryName === "word/document.xml" && dataEnd <= bytes.length) {
          const slice = bytes.slice(dataStart, dataEnd);
          let xmlStr = "";
          if (compression === 0) {
            xmlStr = new TextDecoder("utf-8").decode(slice);
          } else if (compression === 8) {
            const ds = new DecompressionStream("deflate-raw");
            const writer = ds.writable.getWriter();
            writer.write(slice);
            writer.close();
            const decompressed = await new Response(ds.readable).arrayBuffer();
            xmlStr = new TextDecoder("utf-8").decode(decompressed);
          }
          const paragraphs = [];
          for (const pMatch of xmlStr.matchAll(/<w:p[\s>[][\s\S]*?<\/w:p>/g)) {
            const tNodes = Array.from(
              pMatch[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)
            ).map((m) => m[1]);
            if (tNodes.length > 0) paragraphs.push(tNodes.join(""));
          }
          if (paragraphs.length > 0) return paragraphs.join("\n").trim();
        }
        offset = dataEnd;
      }
    }
    throw new Error("Could not extract text from DOCX file.");
  }

  throw new Error("Unsupported file format.");
}

export async function uploadLocalCv(file) {
  const rawText = await extractTextFromUploadedFile(file);
  const extracted = extractStructuredFactsLocal(rawText);
  return {
    filename: file.name || "resume.txt",
    raw_resume_text: rawText,
    extracted,
  };
}

export function saveLocalProfile(payload) {
  const email = String(payload?.email || "").trim();
  if (!EMAIL_RE.test(email)) {
    throw new Error("Please enter a valid email address.");
  }
  const built = buildCandidateProfileLocal(payload);
  const state = loadState();
  saveState({ ...state, profile: built });
  return { status: "ok", profile: built };
}

export function getLocalMatches() {
  const state = loadState();
  const hasProfile = Boolean(state.profile);
  const matches = rankLocallyOffline(state.profile);
  return {
    matches,
    total: matches.length,
    has_profile: hasProfile,
  };
}

async function queryGoogleDoh(name, type, signal) {
  const url = `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`;
  try {
    const res = await fetch(url, {
      headers: { Accept: "application/dns-json" },
      signal,
    });
    if (!res.ok) return { ok: false, nxdomain: false, answers: [] };
    const data = await res.json();
    const answers = (data.Answer || []).map((a) => a.data).filter(Boolean);
    return { ok: true, nxdomain: data.Status === 3, answers };
  } catch {
    return { ok: false, nxdomain: false, answers: [] };
  }
}

export async function verifyDomainDnsLocal(domain, signal) {
  const cleanDomain = String(domain || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .replace(/^www\./, "");

  if (!cleanDomain || !cleanDomain.includes(".")) {
    return {
      domain: cleanDomain,
      dns_status: "domain_not_found",
      live_lookup: false,
      mx_available: false,
      spf_available: false,
      dmarc_available: false,
      mailbox_verified: false,
      mx_provider: "Unknown",
      mx_records: [],
      spf_record: "",
      dmarc_record: "",
      note: "Invalid or missing domain.",
    };
  }

  const [mxRes, txtRes, dmarcRes] = await Promise.all([
    queryGoogleDoh(cleanDomain, "MX", signal),
    queryGoogleDoh(cleanDomain, "TXT", signal),
    queryGoogleDoh(`_dmarc.${cleanDomain}`, "TXT", signal),
  ]);

  const liveLookup = mxRes.ok || txtRes.ok || dmarcRes.ok;
  const mxRecords = mxRes.answers;
  const spf =
    (txtRes.answers.find((t) => t.toLowerCase().includes("v=spf1")) || "").replace(
      /^"|"$/g,
      ""
    );
  const dmarc =
    (dmarcRes.answers.find((t) => t.toLowerCase().includes("v=dmarc1")) || "").replace(
      /^"|"$/g,
      ""
    );

  const mxJoined = mxRecords.join(" ").toLowerCase();
  let provider = "Unknown";
  if (mxJoined.includes("google") || mxJoined.includes("aspmx")) {
    provider = "Google Workspace";
  } else if (mxJoined.includes("outlook") || mxJoined.includes("protection")) {
    provider = "Microsoft 365";
  } else if (mxJoined.includes("zoho")) {
    provider = "Zoho Mail";
  } else if (mxJoined.includes("cloudflare")) {
    provider = "Cloudflare Email";
  } else if (mxRecords.length > 0) {
    provider = "Custom Mail Exchange";
  }

  let dnsStatus = "mx_available";
  let note =
    "Domain MX records are configured; note that DNS checks cannot confirm an individual founder mailbox.";
  if (!liveLookup) {
    dnsStatus = "dns_lookup_failure";
    note = "DNS lookup failed (network or resolver unavailable). No records were fabricated.";
  } else if (mxRes.nxdomain && mxRecords.length === 0) {
    dnsStatus = "domain_not_found";
    note = "Domain does not exist (NXDOMAIN).";
  } else if (mxRecords.length === 0) {
    dnsStatus = "no_mx";
    note = "Domain exists but publishes no MX mail-exchange records.";
  }

  return {
    domain: cleanDomain,
    dns_status: dnsStatus,
    live_lookup: liveLookup,
    mx_available: mxRecords.length > 0,
    spf_available: Boolean(spf),
    dmarc_available: Boolean(dmarc),
    mailbox_verified: false,
    mx_provider: provider,
    mx_records: mxRecords,
    spf_record: spf,
    dmarc_record: dmarc,
    note,
  };
}

export async function getLocalPersonDetail(founderId, checkDns = false, signal) {
  const state = loadState();
  const ranked = rankLocallyOffline(state.profile);
  const target = ranked.find((f) => f.founder_id === founderId);
  if (!target) {
    const err = new Error("Founder not found");
    err.status = 404;
    throw err;
  }
  const domain = target.startup?.domain || "";
  const dns = checkDns && domain ? await verifyDomainDnsLocal(domain, signal) : null;
  const patternCandidates = domain
    ? generateEmailCandidatesLocal(target.name, domain)
    : [];
  return {
    person: target,
    dns,
    pattern_candidates: patternCandidates,
  };
}

export function draftLocalEmail(founderId, step = "day0") {
  const state = loadState();
  const candidate = state.profile || buildCandidateProfileLocal(CACHED_SAMPLE_DIRECTORY.demo_profile || {});
  const ranked = rankLocallyOffline(candidate);
  const target = ranked.find((f) => f.founder_id === founderId) || ranked[0];
  if (!target) {
    const err = new Error("Founder not found");
    err.status = 404;
    throw err;
  }
  return buildPreviewEmailLocally(candidate, target, step);
}

export function validateLocalEmail(founderId, subject, body) {
  const state = loadState();
  const candidate = state.profile || buildCandidateProfileLocal(CACHED_SAMPLE_DIRECTORY.demo_profile || {});
  const ranked = rankLocallyOffline(candidate);
  const target = ranked.find((f) => f.founder_id === founderId) || ranked[0];
  if (!target) {
    const err = new Error("Founder not found");
    err.status = 404;
    throw err;
  }
  return {
    validation: validateEmailDraftLocal(subject, body, candidate, target),
  };
}

export function sendLocalTestEmail(payload = {}) {
  const state = loadState();
  const candidate = state.profile;
  if (!candidate || !EMAIL_RE.test(String(candidate.email || "").trim())) {
    const err = new Error(
      "Blocked: save your candidate profile with your own email address first."
    );
    err.status = 403;
    throw err;
  }

  if (payload.send_mode !== "TEST_TO_OWN_EMAIL") {
    const err = new Error(
      "Blocked: only 'TEST_TO_OWN_EMAIL' mode is permitted during the assignment."
    );
    err.status = 403;
    throw err;
  }

  const savedEmail = String(candidate.email).trim();
  const reqEmail = String(payload.recipient_email || "").trim();
  if (!EMAIL_RE.test(reqEmail)) {
    const err = new Error("Blocked: recipient email address is missing or malformed.");
    err.status = 403;
    throw err;
  }

  const founders = allFounders();
  const startups = allStartups();
  const targetFounder = founders.find((f) => f.founder_id === payload.founder_id);
  if (!targetFounder) {
    const err = new Error("Target founder record not found.");
    err.status = 404;
    throw err;
  }

  const founderEmails = new Set(
    founders
      .flatMap((f) => [f.public_email, f.inferred_email])
      .map((e) => String(e || "").trim().toLowerCase())
      .filter(Boolean)
  );
  const startupDomains = new Set(
    startups
      .map((s) => String(s.domain || "").trim().toLowerCase())
      .filter(Boolean)
  );

  const reqLower = reqEmail.toLowerCase();
  const candLower = savedEmail.toLowerCase();
  const reqDomain = reqLower.split("@").pop();

  if (founderEmails.has(reqLower) || startupDomains.has(reqDomain)) {
    const err = new Error(
      "Blocked: sending to real founders or startup domains is strictly forbidden during the assignment."
    );
    err.status = 403;
    throw err;
  }

  if (reqLower !== candLower) {
    const err = new Error(
      `Blocked: recipient '${reqEmail}' does not match your saved candidate email ('${savedEmail}'). Self-test only.`
    );
    err.status = 403;
    throw err;
  }

  const ranked = rankLocallyOffline(candidate);
  const rankedTarget =
    ranked.find((f) => f.founder_id === payload.founder_id) || targetFounder;
  const validation = validateEmailDraftLocal(
    payload.subject,
    payload.body,
    candidate,
    rankedTarget
  );

  const stepNorm = CANONICAL_SEQUENCE_STAGES.includes(
    String(payload.sequence_step || "day0").toLowerCase()
  )
    ? String(payload.sequence_step).toLowerCase()
    : "day0";

  const nowStr = new Date().toISOString().slice(0, 16).replace("T", " ") + " IST";
  const message = `Local .eml preview saved for ${savedEmail} (no SMTP configured, so no real email was sent).`;

  const trackRecord = {
    track_id: `trk_${simpleHash(`${Date.now()}_${payload.founder_id}`)}`,
    founder_id: payload.founder_id,
    recipient_mode: "TEST_TO_OWN_EMAIL",
    tested_address: savedEmail,
    intended_founder_email:
      targetFounder.public_email || targetFounder.inferred_email || "",
    delivery_outcome: "Preview Saved",
    status: "Preview Saved",
    sequence_step: stepNorm,
    subject: payload.subject,
    validation_status: validation.passed
      ? "Draft checks passed; manual fact review required"
      : "Needs review — preview only",
    updated_at: nowStr,
    notes: message,
  };

  saveState({
    ...state,
    tracker: [trackRecord, ...(state.tracker || [])],
  });

  return {
    allowed: true,
    status_code: 200,
    smtp_attempted: false,
    smtp_success: false,
    delivery_outcome: "Preview Saved",
    dispatched_to: savedEmail,
    outreach_record: trackRecord,
    message,
    validation,
  };
}

export function getLocalTracker() {
  const state = loadState();
  const foundersMap = Object.fromEntries(
    allFounders().map((f) => [f.founder_id, f])
  );
  const startupsMap = Object.fromEntries(
    allStartups().map((s) => [s.startup_id, s])
  );
  const items = (state.tracker || []).map((row) => {
    const f = foundersMap[row.founder_id] || {};
    const st = startupsMap[f.startup_id] || {};
    return {
      ...row,
      founder_name: f.name || "Unknown",
      founder_role: f.role || "",
      startup_name: st.name || "",
    };
  });
  return { items };
}

export function updateLocalTrackerStatus(trackId, status) {
  if (!CANONICAL_TRACKER_STATUSES.includes(status)) {
    throw new Error(
      `Invalid status '${status}'. Allowed: ${CANONICAL_TRACKER_STATUSES.join(", ")}`
    );
  }
  const state = loadState();
  const existing = (state.tracker || []).find((t) => t.track_id === trackId);
  if (!existing) {
    const err = new Error("Outreach record not found");
    err.status = 404;
    throw err;
  }
  if (status === "Test Sent" && existing.delivery_outcome !== "Test Sent") {
    throw new Error(
      "Test Sent can only be recorded after a successful SMTP self-test."
    );
  }
  const updatedTracker = (state.tracker || []).map((t) =>
    t.track_id === trackId
      ? {
          ...t,
          status,
          updated_at:
            new Date().toISOString().slice(0, 16).replace("T", " ") + " IST",
        }
      : t
  );
  saveState({ ...state, tracker: updatedTracker });
  return { status: "ok", track_id: trackId, new_status: status };
}

export function addLocalStartupFounder(req = {}) {
  const domain = String(req.domain || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .replace(/^www\./, "");
  if (!DOMAIN_RE.test(domain)) {
    throw new Error("Please enter a valid startup domain (e.g. company.in).");
  }

  const publicEmail = String(req.public_email || "").trim();
  if (publicEmail && !EMAIL_RE.test(publicEmail)) {
    throw new Error("Invalid public email format.");
  }

  const startups = allStartups();
  const founders = allFounders();
  const existingStartup = startups.find(
    (s) =>
      s.domain.toLowerCase() === domain ||
      s.name.toLowerCase() === String(req.startup_name || "").trim().toLowerCase()
  );

  const startupId = existingStartup
    ? existingStartup.startup_id
    : `st_user_${simpleHash(domain)}`;

  const dupFounder = founders.find(
    (f) =>
      f.startup_id === startupId &&
      f.name.toLowerCase() === String(req.founder_name || "").trim().toLowerCase()
  );
  if (dupFounder) {
    const err = new Error("This founder already exists for the startup.");
    err.status = 409;
    throw err;
  }

  const fHash = simpleHash(`${String(req.founder_name || "").toLowerCase()}|${startupId}`);
  const founderId = `f_user_${fHash}`;
  const candidates = generateEmailCandidatesLocal(req.founder_name, domain);
  const topGuess = candidates[0]?.email || "";
  const topPattern = candidates[0]?.pattern || "";

  const startup = existingStartup || {
    startup_id: startupId,
    name: String(req.startup_name || "").trim(),
    domain,
    sector: String(req.sector || "AI & DevTools").trim(),
    city: String(req.city || "Bengaluru").trim(),
    stage: String(req.stage || "Early Stage").trim(),
    thesis: String(req.thesis || "").trim(),
    tech_stack: Array.isArray(req.tech_stack) ? req.tech_stack : [],
    source_url: String(req.source_url || "").trim() || `https://${domain}`,
    origin: "user",
  };

  const roleStr = String(req.founder_role || "Co-Founder").trim();
  const founder = {
    founder_id: founderId,
    startup_id: startupId,
    name: String(req.founder_name || "").trim(),
    role: roleStr,
    role_category: roleStr.toLowerCase().includes("cto")
      ? "CTO"
      : roleStr.toLowerCase().includes("coo")
      ? "COO"
      : "CEO",
    pedigree: String(req.founder_pedigree || "").trim(),
    public_email: publicEmail,
    inferred_email: publicEmail ? "" : topGuess,
    email_pattern: topPattern,
    email_status: publicEmail
      ? "user_supplied_unverified"
      : topGuess
      ? "pattern_inferred"
      : "unknown",
    email_source: publicEmail
      ? "User-supplied address; publication not independently verified"
      : `Pattern inferred (${topPattern}) — unverified`,
    email_confidence: publicEmail ? 0.2 : topGuess ? 0.55 : 0.0,
    founder_hook:
      String(req.founder_hook || "").trim() || String(req.thesis || "").trim(),
    why_work_here: String(req.thesis || "").trim(),
    experience: [`${roleStr} at ${startup.name}`],
    origin: "user",
  };

  const state = loadState();
  const nextStartups = existingStartup
    ? state.userStartups
    : [...(state.userStartups || []), startup];
  const nextFounders = [...(state.userFounders || []), founder];
  const nextEvidence = [...(state.userEvidence || [])];

  if (String(req.source_url || "").trim()) {
    nextEvidence.push({
      evidence_id: `ev_user_${fHash}`,
      founder_id: founderId,
      startup_id: startupId,
      source_type: "User Provided Source",
      source_title: `${startup.name} — ${founder.name}`,
      source_url: String(req.source_url).trim(),
      verified_claim: founder.founder_hook,
      verification_method: "User Submitted",
      origin: "user",
    });
  }

  saveState({
    ...state,
    userStartups: nextStartups,
    userFounders: nextFounders,
    userEvidence: nextEvidence,
  });

  return {
    status: "ok",
    startup,
    founder,
    pattern_candidates: candidates,
  };
}

function parseCsvRow(line) {
  const cells = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

export async function importLocalStartupsCsv(file) {
  if (!file) throw new Error("Uploaded CSV file is empty.");
  const filename = String(file.name || "").toLowerCase();
  if (!filename.endsWith(".csv")) {
    throw new Error("Please upload a .csv file.");
  }
  const buffer = await file.arrayBuffer();
  if (buffer.byteLength === 0) throw new Error("Uploaded CSV file is empty.");
  if (buffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new Error("Uploaded CSV file exceeds the 5 MB limit.");
  }
  const text = new TextDecoder("utf-8").decode(buffer).replace(/^\uFEFF/, "");
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) throw new Error("CSV file has no header row.");

  const headers = parseCsvRow(lines[0]).map((h) =>
    h.toLowerCase().replace(/[\s\-]+/g, "_")
  );

  const imported = [];
  const skipped = [];
  const invalid = [];

  for (let i = 1; i < lines.length; i += 1) {
    const rowIdx = i + 1;
    const values = parseCsvRow(lines[i]);
    const norm = {};
    headers.forEach((h, idx) => {
      if (h) norm[h] = values[idx] || "";
    });

    const pick = (...keys) => {
      for (const k of keys) {
        if (norm[k]) return norm[k];
      }
      return "";
    };

    const founderName = pick("founder_name", "founder", "name", "contact_name");
    const startupName = pick("startup_name", "company", "startup", "company_name");
    const rawDomain = pick("domain", "website", "company_website", "url");
    const cleanDom = rawDomain
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .split("/")[0]
      .split("?")[0]
      .replace(/^www\./, "")
      .trim();
    const domain = DOMAIN_RE.test(cleanDom) ? cleanDom : "";

    if (!founderName || !startupName) {
      invalid.push({
        row: rowIdx,
        reason: "Missing required founder_name or startup_name.",
      });
      continue;
    }
    if (!domain) {
      invalid.push({
        row: rowIdx,
        reason: `Missing or invalid domain/website for '${startupName}'. Domains are never fabricated.`,
      });
      continue;
    }

    const publicEmail = pick("public_email", "email", "published_email");
    if (publicEmail && !EMAIL_RE.test(publicEmail)) {
      invalid.push({
        row: rowIdx,
        reason: `Invalid email format '${publicEmail}'.`,
      });
      continue;
    }

    let sourceUrl = pick("source_url", "source", "evidence_url");
    if (sourceUrl && !/^https?:\/\//i.test(sourceUrl)) {
      sourceUrl = sourceUrl.includes(".") ? `https://${sourceUrl}` : "";
    }

    const startups = allStartups();
    const founders = allFounders();
    const existingStartup = startups.find(
      (s) =>
        s.domain.toLowerCase() === domain ||
        s.name.toLowerCase() === startupName.toLowerCase()
    );
    const startupId = existingStartup
      ? existingStartup.startup_id
      : `st_csv_${simpleHash(domain)}`;

    const dupFounder = founders.find(
      (f) =>
        f.startup_id === startupId &&
        f.name.toLowerCase() === founderName.toLowerCase()
    );
    if (dupFounder) {
      skipped.push({
        row: rowIdx,
        founder_name: founderName,
        startup_name: startupName,
        reason: "Duplicate founder for this startup.",
      });
      continue;
    }

    const role = pick("founder_role", "role", "title") || "Co-Founder";
    const sector = pick("sector", "industry", "category") || "AI & Tech";
    const city = pick("city", "location", "hq") || "India";
    const stage = pick("funding_stage", "stage", "round") || "Undisclosed";
    const techRaw = pick("technology_stack", "tech_stack", "stack", "skills");
    const techStack = techRaw
      .split(/[;,|]/)
      .map((t) => t.trim())
      .filter(Boolean);
    const thesis = pick("company_thesis", "thesis", "description", "about");
    const background = pick(
      "founder_background",
      "founder_hook",
      "background",
      "pedigree"
    );

    const state = loadState();
    const nextStartups = [...(state.userStartups || [])];
    if (!existingStartup) {
      nextStartups.push({
        startup_id: startupId,
        name: startupName,
        domain,
        sector,
        city,
        stage,
        thesis,
        tech_stack: techStack,
        source_url: sourceUrl || `https://${domain}`,
        origin: "csv",
      });
    }

    const founderId = `f_csv_${simpleHash(`${founderName}|${startupId}`)}`;
    const nextFounders = [
      ...(state.userFounders || []),
      {
        founder_id: founderId,
        startup_id: startupId,
        name: founderName,
        role,
        role_category: role.toLowerCase().includes("cto")
          ? "CTO"
          : role.toLowerCase().includes("coo")
          ? "COO"
          : "CEO",
        pedigree: background,
        public_email: publicEmail,
        inferred_email: "",
        email_pattern: "",
        email_status: publicEmail ? "user_supplied_unverified" : "unknown",
        email_source: publicEmail
          ? "User-supplied CSV address; publication not independently verified"
          : "No email in CSV",
        email_confidence: publicEmail ? 0.2 : 0.0,
        founder_hook: background || thesis,
        why_work_here: thesis,
        experience: [
          `${role} at ${startupName}`,
          ...(background ? [background] : []),
        ],
        origin: "csv",
      },
    ];

    const nextEvidence = [...(state.userEvidence || [])];
    if (sourceUrl) {
      nextEvidence.push({
        evidence_id: `ev_csv_${simpleHash(`${founderId}|${sourceUrl}`)}`,
        founder_id: founderId,
        startup_id: startupId,
        source_type: "CSV Source Link",
        source_title: `${startupName} — ${founderName}`,
        source_url: sourceUrl,
        verified_claim:
          background || thesis || `${founderName}, ${role} at ${startupName}`,
        verification_method: "User CSV Import — not independently verified",
        publication_date: "",
        date_checked: "",
        origin: "csv",
      });
    }

    saveState({
      ...state,
      userStartups: nextStartups,
      userFounders: nextFounders,
      userEvidence: nextEvidence,
    });

    imported.push({
      founder_id: founderId,
      founder_name: founderName,
      startup_name: startupName,
    });
  }

  return {
    imported_count: imported.length,
    skipped_count: skipped.length,
    invalid_count: invalid.length,
    imported,
    skipped,
    invalid,
  };
}
