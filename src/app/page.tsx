import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { DepartureBoard, type BoardRow } from "@/components/home/departure-board";
import { HomeHero } from "@/components/home/home-hero";
import { WhatIDo } from "@/components/home/what-i-do";
import { WritingActivity } from "@/components/home/writing-activity";
import { JsonLd } from "@/components/seo/json-ld";
import { experience, githubActivity, projects } from "@/content/portfolio";
import { getPublishedBlogs } from "@/lib/blog-storage";
import { fetchGitHubContributions, fetchPublicContributions } from "@/lib/github";
import { fetchShipEvents, type ShipEvent } from "@/lib/shipping";
import { faqSchema, graph, profilePageSchema } from "@/lib/structured-data";

const LIVE = new Set(["BOARDING", "ON STAND"]);

// Departures: the systems I built, best first.
const departures: BoardRow[] = [...projects]
  .filter((project) => project.board)
  .sort((a, b) => Number(b.featured) - Number(a.featured) || b.sortScore - a.sortScore)
  .map((project) => ({
    key: project.slug,
    year: project.year,
    code: project.board!.code,
    destination: project.board!.destination,
    status: project.board!.status,
    warm: LIVE.has(project.board!.status),
    title: project.title.split(" — ")[0],
    text: project.description,
    meta: [
      { label: "Stack", value: project.stack.join(" · ") },
      { label: "Category", value: project.category },
    ],
    caseStudy: project.caseStudyReady ? `/projects/${project.slug}/` : undefined,
    source: project.confidential ? undefined : project.links.github,
  }));

// Arrivals: the teams I embedded with, newest first.
const arrivals: BoardRow[] = experience.map((job) => ({
  key: job.company,
  year: job.period.match(/\d{4}/)?.[0] ?? "",
  code: job.board.code,
  destination: job.board.destination,
  status: job.board.status,
  warm: LIVE.has(job.board.status),
  title: `${job.company} · ${job.role}`,
  text: job.summary,
  meta: [
    { label: "When", value: job.period },
    { label: "Where", value: job.location },
  ],
}));

// Build-time snapshots. Either can fail (no token locally, rate limits) —
// the page must still build, so each degrades to "nothing to show".
async function loadContributions() {
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    try {
      return await fetchGitHubContributions({ username: githubActivity.username, token });
    } catch (err) {
      console.warn("GitHub GraphQL contributions unavailable, trying the public page:", err);
    }
  }
  // No token (local builds) or a token without the right scope: the public
  // contributions page carries the same calendar.
  try {
    return await fetchPublicContributions(githubActivity.username);
  } catch (err) {
    console.warn("GitHub contributions unavailable:", err);
    return null;
  }
}

async function loadShipping(): Promise<ShipEvent[]> {
  try {
    return await fetchShipEvents(githubActivity.username);
  } catch (err) {
    console.warn("Shipping feed unavailable at build:", err);
    return [];
  }
}

// No metadata export on purpose: the root layout's title, canonical ("/") and
// RSS alternate are already correct for this route. Redeclaring `alternates`
// here would replace the layout's wholesale — it merges per top-level key,
// not deeply — and silently drop the feed link.
export default async function Home() {
  const [contributions, shipping, posts] = await Promise.all([
    loadContributions(),
    loadShipping(),
    getPublishedBlogs(),
  ]);

  return (
    <>
      <JsonLd data={graph(profilePageSchema(), faqSchema())} />
      <Navbar />
      <main>
        <HomeHero posts={posts} />
        <WhatIDo />
        <DepartureBoard departures={departures} arrivals={arrivals} />
        <WritingActivity contributions={contributions} latestShip={shipping[0]} />
      </main>
      <Footer />
    </>
  );
}
