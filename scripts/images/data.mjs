// Content for the generated images. Kept next to the renderer, not in the
// app bundle; update it when a project's architecture changes, then run
// `npm run images`.

export const TONES = { build: "#7ea6ff", deploy: "#ffcf6b", break: "#ff5d73", ink: "#e9ecf7" };

/** One title card per case study, 1800×945 (the OG 1.91:1 ratio). */
export const covers = [
  {
    file: "public/siem-title.png",
    index: "01",
    name: "Casewright",
    subtitle: "Local-first AI security analyst",
    category: "Security",
    year: "2026",
    tone: "break",
    shape: "merge", // related alerts collapsing into one case
    stack: ["Go", "React", "Sigma", "Gemini", "Ollama", "Qdrant", "PostgreSQL"],
    metrics: [
      ["P1–P5", "severity triage"],
      ["MITRE", "ATT&CK mapping"],
      ["1 cmd", "Docker demo"],
    ],
  },
  {
    file: "public/threatrag-title.png",
    index: "02",
    name: "ThreatRAG",
    subtitle: "Agentic threat intelligence RAG",
    category: "Security",
    year: "2026",
    tone: "break",
    shape: "agents", // researcher → critic → reporter
    stack: ["Python", "FastAPI", "LangChain", "LangGraph", "Qdrant", "Ollama"],
    metrics: [
      ["<2s", "cited answer"],
      ["39/39", "tests passing"],
      ["3", "agent pipeline"],
    ],
  },
  {
    file: "public/parser-title.png",
    index: "03",
    name: "File Ingestion",
    subtitle: "Recursive archive parsing & IOC extraction",
    category: "Security",
    year: "2026",
    tone: "break",
    shape: "nested", // archives inside archives
    stack: ["Go", "Python", "React", "PostgreSQL", "Redis", "MinIO", "OpenSearch"],
    metrics: [
      ["10 GB", "single-file ingest"],
      ["10", "IOC classes/record"],
      ["32", "worker tests"],
    ],
  },
  {
    file: "public/agentops-title.png",
    index: "04",
    name: "AgentOps AI",
    subtitle: "Local-first RAG & agent platform",
    category: "AI",
    year: "2026",
    tone: "build",
    shape: "orbit", // agent harness around a retrieval core
    stack: ["Python", "FastAPI", "PostgreSQL", "pgvector", "Ollama", "Docker"],
    metrics: [
      ["107", "tests passing"],
      ["Hybrid", "vector + keyword"],
      ["$0", "local model cost"],
    ],
  },
];

/*
 * Architecture diagrams, 1800px wide, height from content. A diagram is a
 * stack of layers; each layer has nodes (title, optional kicker, lines) or
 * pills (a single row of short labels). Layers are joined by particle streams.
 */
export const diagrams = [
  {
    file: "public/siem-architecture.png",
    title: "Casewright",
    accent: "system architecture",
    sub: "Go · rules before models · human-approved response",
    tags: ["Go", "React", "Sigma", "Qdrant", "PostgreSQL"],
    layers: [
      {
        label: "Alert sources",
        tone: "ink",
        nodes: [
          { title: "SIEM alerts", lines: ["Wazuh · Elastic", "Security Onion"] },
          { title: "Syslog", lines: ["RFC 5424 · BSD", "auth.log · sshd"] },
          { title: "Uploads", lines: [".log / .txt batches", "pasted log lines"] },
          { title: "REST API", lines: ["POST /api/ingest", "JSON events"] },
        ],
      },
      {
        label: "Go backend · detection",
        note: "known attacks never reach the model",
        tone: "break",
        nodes: [
          { title: "Parser", kicker: "internal/parser", lines: ["syslog · JSON · freeform", "→ normalised event"] },
          { title: "Rules tier", kicker: "Sigma + threshold", lines: ["instant detection", "no LLM call"] },
          { title: "LLM classifier", kicker: "Gemini · Ollama · OpenAI-compatible", lines: ["attack type · MITRE ATT&CK", "IOCs · severity P1–P5"] },
          { title: "Incident grouping", kicker: "by IP · user · host", lines: ["one case per attack", "kill-chain timeline"] },
        ],
      },
      {
        label: "Investigation & response",
        note: "confirmed cases become new rules",
        tone: "deploy",
        nodes: [
          { title: "Investigation agent", kicker: "P1 / P2 cases", lines: ["tool calls: AbuseIPDB · OTX", "MITRE · similar-event recall", "→ cited report"] },
          { title: "Playbooks", kicker: "YAML", lines: ["block IP · disable user", "isolate host · webhook", "dry-run mode"] },
          { title: "Human approval", kicker: "RBAC", lines: ["analyst approves or rejects", "every action audited"] },
        ],
      },
      {
        label: "Data plane",
        tone: "build",
        nodes: [
          { title: "PostgreSQL", lines: ["events · cases · comments", "audit log"] },
          { title: "Qdrant", lines: ["event embeddings", "semantic search"] },
          { title: "Prometheus", lines: ["MTTD · MTTA · MTTR", "false-positive rate"] },
        ],
      },
      {
        label: "React dashboard",
        note: "WCAG AA · light / dark",
        tone: "ink",
        pills: ["Cases", "Kill chain", "Timeline", "Approvals", "Semantic search", "SOC metrics", "Users & roles"],
      },
    ],
    foot: "github.com/chanchalvdev/casewright",
  },
  {
    file: "public/threatrag-architecture.png",
    title: "ThreatRAG",
    accent: "system architecture",
    sub: "Spec-first · async FastAPI · LangChain + LangGraph · OWASP LLM Top 10 hardened",
    tags: ["Python", "FastAPI", "LangGraph", "Qdrant", "Ollama"],
    layers: [
      {
        label: "Clients",
        tone: "ink",
        nodes: [
          { title: "Analyst", lines: ["questions · IOCs", "investigations"] },
          { title: "React 18 frontend", kicker: "SSE / REST", lines: ["Vite · Tailwind", "TanStack Query · Recharts"] },
        ],
      },
      {
        label: "FastAPI backend",
        note: "Pydantic v2 · structlog · sanitiser: injection detection + output redaction",
        tone: "break",
        nodes: [
          { title: "ThreatRAGChain", kicker: "/api/v1/query", lines: ["LCEL RAG", "cited answers, streamed"] },
          { title: "ThreatIntel agent", kicker: "/api/v1/chat", lines: ["ReAct + tools", "live NVD · web search"] },
          { title: "Investigation graph", kicker: "/api/v1/investigate", lines: ["LangGraph", "multi-agent, bounded"] },
          { title: "Ingestion workers", kicker: "/api/v1/ingest", lines: ["STIX · PDF · OWASP", "chunk · embed"] },
        ],
      },
      {
        label: "Investigation loop",
        note: "RAGAs-evaluated for faithfulness and relevancy",
        tone: "deploy",
        pills: ["Researcher", "→", "Critic", "→", "Reporter"],
      },
      {
        label: "Data & model plane",
        tone: "build",
        nodes: [
          { title: "Qdrant", kicker: ":6333", lines: ["vector store", "768-dim cosine"] },
          { title: "Ollama", kicker: ":11434", lines: ["nomic-embed-text", "local embeddings"] },
          { title: "LLM", kicker: "OpenAI-compatible API", lines: ["answers · tool calls", "swappable provider"] },
          { title: "PostgreSQL", kicker: "+ pgvector", lines: ["investigation reports", "similarity over past cases"] },
        ],
      },
    ],
    foot: "github.com/chanchalvdev/threat-RAG",
  },
  {
    file: "public/parser-architecture.png",
    title: "File Ingestion",
    accent: "system architecture",
    sub: "Recursive archive parsing & IOC extraction · the API never touches the data path",
    tags: ["Go", "Python", "React", "OpenSearch"],
    layers: [
      {
        label: "Ingest sources",
        note: "presigned PUT straight to MinIO",
        tone: "ink",
        nodes: [
          { title: "Archives", lines: ["zip · rar · 7z · tar.gz"] },
          { title: "Text & logs", lines: ["txt · log · out · err"] },
          { title: "Structured", lines: ["csv · json · jsonl"] },
          { title: "Documents", lines: ["xml · xlsx · pdf"] },
          { title: "Stealer logs", lines: ["Passwords.txt · Cookies/"] },
          { title: "Encrypted", lines: ["password-protected"] },
        ],
      },
      {
        label: "Go API",
        note: "chi router · request-id · RequireRole(admin)",
        tone: "build",
        nodes: [
          { title: "Uploads", lines: ["initiate · complete", "presign · size check"] },
          { title: "Files", lines: ["list · tree · children", "records · password"] },
          { title: "Jobs", lines: ["status · events", "records · retry"] },
          { title: "Search", lines: ["query · suggestions", "OpenSearch proxy"] },
          { title: "Dashboard", lines: ["aggregations", "tenant settings"] },
        ],
      },
      {
        label: "Python worker · Redis BLPOP → orchestrator",
        note: "recursive · per-tenant limits · partial success",
        tone: "break",
        nodes: [
          { title: "1 · Detect", kicker: "file_detector", lines: ["MIME + extension", "null-byte sampling", "SHA-256"] },
          { title: "2 · Extract", kicker: "extractors/", lines: ["nested, depth ≤ 20", "traversal guard", "zip-bomb ceilings"] },
          { title: "3 · Parse", kicker: "ParserRegistry", lines: ["txt · csv · json", "500-line chunks", "text fallback"] },
          { title: "4 · Enrich", kicker: "infostealer", lines: ["ip · email · url · domain", "hashes · btc · cve", "creds → SHA-256"] },
          { title: "5 · Load", kicker: "loaders/", lines: ["Postgres COPY", "OpenSearch _bulk", "batches of 1,000"] },
        ],
      },
      {
        label: "Data plane",
        note: "tenant-scoped · OpenSearch is a rebuildable projection",
        tone: "deploy",
        nodes: [
          { title: "PostgreSQL 16", lines: ["files · jobs · records", "parser errors · settings"] },
          { title: "Redis 7", lines: ["ingestion_jobs queue", "blocking pop"] },
          { title: "MinIO + nginx", lines: ["raw objects", "10 GB streamed PUT"] },
          { title: "OpenSearch 2.13", lines: ["full-text records", "IOC facets"] },
        ],
      },
      {
        label: "React dashboard",
        tone: "ink",
        pills: ["Upload", "File tree", "Job timeline", "Live progress", "Search", "IOC charts", "Admin"],
      },
    ],
    foot: "queued → running → completed  ·  PASSWORD_REQUIRED → retry",
  },
  {
    file: "public/agentops-architecture.png",
    title: "AgentOps AI",
    accent: "system architecture",
    sub: "What is built today · async FastAPI · Postgres + pgvector · local Ollama models",
    tags: ["Python", "FastAPI", "pgvector", "Ollama"],
    layers: [
      {
        label: "Clients",
        tone: "ink",
        nodes: [
          { title: "CLI", lines: ["agentops ingest | search | ask"] },
          { title: "API clients", lines: ["X-API-Key → tenant"] },
        ],
      },
      {
        label: "FastAPI backend & shared services",
        note: "hashed API keys · request IDs · secrets redacted from logs",
        tone: "build",
        nodes: [
          { title: "Ingestion", kicker: "/api/v1/documents", lines: ["validate · extract · chunk", "embed · atomic READY"] },
          { title: "Hybrid retriever", kicker: "/api/v1/retrieval/search", lines: ["vector + keyword", "fused with RRF (k=60)"] },
          { title: "Grounded answerer", kicker: "/api/v1/rag/answer", lines: ["cited answer or", "insufficient_evidence"] },
          { title: "LLM router", kicker: "/api/v1/llm/chat", lines: ["bounded retries", "usage · cost · latency"] },
        ],
      },
      {
        label: "Answer path",
        tone: "deploy",
        pills: ["Hybrid retrieve", "→", "Select evidence", "→", "Fence as untrusted", "→", "Schema-bound answer", "→", "Validate citations"],
      },
      {
        label: "Data & model plane",
        note: "every read tenant-scoped",
        tone: "build",
        nodes: [
          { title: "PostgreSQL 17", lines: ["pgvector HNSW", "GIN tsvector"] },
          { title: "qwen3:8b", lines: ["Ollama · answers", "JSON-schema output"] },
          { title: "qwen3:1.7b", lines: ["Ollama · small role", "classification · routing"] },
          { title: "nomic-embed-text", lines: ["Ollama · embeddings", "768 dimensions"] },
        ],
      },
      {
        label: "Planned · not built",
        tone: "break",
        dashed: true,
        pills: ["Policy-gated agent harness", "LangGraph + human approval", "Evaluation", "Drift monitoring", "Web UI"],
      },
    ],
    foot: "107 tests · Ruff + strict Mypy · CI on GitHub Actions",
  },
];
