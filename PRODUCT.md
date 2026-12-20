# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: hiring managers at frontier and AI-native labs recruiting AI Engineers and Forward Deployed Engineers. They are evaluating whether Chanchal can be dropped into a customer's environment and come out with a working, trusted AI system.

## Product Purpose
Personal portfolio of Chanchal Verma (chanchalverma.dev): AI Engineer, Forward Deployed Engineer and AI Security Engineer based in Abu Dhabi. Success = a lab hiring manager books a call or reaches out after reading the work.

## Positioning
Three equal claims a visitor must leave with in ~10 seconds (decided 2026-12-19, replacing the FDE-first framing):
1. **He builds AI products from scratch**: agents, RAG platforms, the backends and interfaces around them.
2. **He deploys them like an FDE**: on site with the people doing the work, prototype in days, stay through rollout until the system is trusted.
3. **He researches how agents break**: AI and agentic security (prompt injection, tool/credential scoping, guardrails, audit trails), and builds in cybersecurity (SOC, CTI, IR tooling).
The home page also carries a "what I'm doing now" invitation in his voice ("would love to have you here") that presents current work across all three.

## Operating Context
Visitors arrive from LinkedIn, GitHub, X, job applications and referrals; often on desktop during a hiring pass, sometimes on mobile.

## Capabilities and Constraints
- Next.js 15 static export; content lives in `src/content/portfolio.ts`; origin in `src/lib/site.ts`.
- Must keep working through any redesign: Supabase-backed blog + `/admin` editor, `/projects/[slug]` case studies, the live GitHub contribution graph (Edge Function), the Ask-me chat widget.
- Booking via Cal.com (`BOOKING_URL`).

## Evidence on Hand
Real: 6+ years; roles at CPX (multi-agent CTI/IR platform), HCL for HP Inc., StackGuardian (founding engineer), Thor Solutions, Masai School (~200 developers mentored), Smashing Infolabs; projects Casewright, ThreatRAG, Enterprise File Ingestion, AgentOps AI, Production API Delivery, Developer Evaluation Platform. No testimonials, client logos or quantified customer outcomes beyond what portfolio.ts states — do not fabricate any.

## Product Principles
1. Lead with how he works in the field, not a list of tools.
2. Real artifacts over claims: every assertion should point at a project, write-up or repo.
3. Calm, uncluttered reading: fewer things, each given room.
4. Security is part of the craft, shown through how systems are built, not a badge wall.
