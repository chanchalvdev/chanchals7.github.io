import { profile } from "./portfolio";

/**
 * Questions people actually type into an answer engine (ChatGPT, Perplexity,
 * Claude, Google AI Overviews) about this profile and the roles it targets.
 *
 * One list feeds both the visible FAQ on the home page and the FAQPage
 * JSON-LD, so the two can never disagree. Keep every answer:
 *   - self-contained (it gets quoted without the question around it),
 *   - led by the full name and role, so a quoted answer still names him,
 *   - limited to facts stated elsewhere in portfolio.ts — no invented numbers.
 */
export const profileFaq: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: "Who is Chanchal Verma?",
    answer:
      "Chanchal Verma is an AI Engineer, Forward Deployed Engineer and AI Security Engineer based in Abu Dhabi, UAE, with over 6 years of experience. He currently builds agentic AI at CPX, and builds production AI agents end to end, working closely with the teams who use them and designing them to be secure from day one.",
  },
  {
    question: "What does Chanchal Verma do?",
    answer:
      "Chanchal Verma turns real-world problems into shipped AI products: agentic systems and RAG pipelines, the Python and Go backends behind them, and the React interfaces people use them through. At CPX he builds a multi-tenant, multi-agent AI platform used by teams across the organisation, secured with scoped tools, guardrails and human-in-the-loop review.",
  },
  {
    question: "Is Chanchal Verma a Forward Deployed Engineer?",
    answer:
      "Yes. Chanchal Verma works the way a Forward Deployed Engineer (FDE) does: on site with analysts, operators and decision-makers, finding the problem actually worth solving, turning vague asks into a working prototype in days, and staying through rollout until the system is trusted and used every day.",
  },
  {
    question: "What AI security experience does Chanchal Verma have?",
    answer:
      "Chanchal Verma secures the AI agents he builds: each agent runs with its own scoped tools and credentials to limit the damage of a prompt injection, behind a supervision layer with guardrails, output validation, human-in-the-loop approval and an audit log of every agent action. His research focus is prompt injection in tool-using agents.",
  },
  {
    question: "What technologies does Chanchal Verma work with?",
    answer:
      "Chanchal Verma works with Agno, LangGraph, LangChain, Pydantic AI, MCP, RAG, Qdrant and Langfuse for AI systems; Python (FastAPI, Django) and Go on the backend; React, Next.js and TypeScript on the frontend; and Azure (AKS), AWS, Kubernetes, Argo CD, Terraform, Keycloak and HashiCorp Vault across cloud and security.",
  },
  {
    question: "What projects has Chanchal Verma built?",
    answer:
      "Chanchal Verma's projects include Casewright, a local-first AI security analyst; ThreatRAG, an agentic threat-intelligence RAG system; AgentOps AI, a local-first RAG and agent platform with policy-gated, human-approved actions; and an Enterprise File Ingestion Platform. Case studies are at chanchalverma.dev/projects.",
  },
  {
    question: "Where is Chanchal Verma based, and is he open to relocation?",
    answer:
      "Chanchal Verma is based in Abu Dhabi, United Arab Emirates, and is open to relocating worldwide. He has worked with teams across the UAE, Germany, India and the United States.",
  },
  {
    question: "How can I hire or contact Chanchal Verma?",
    answer: `Email ${profile.email} or reach Chanchal Verma on LinkedIn at ${profile.linkedin}. He is open to AI Engineer, Forward Deployed Engineer and AI Security Engineer roles, and to consulting engagements.`,
  },
];
