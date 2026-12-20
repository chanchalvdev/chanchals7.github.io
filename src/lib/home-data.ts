import { experience, githubActivity, nowDoing, profile, projects } from "@/content/portfolio";
import { getPublishedBlogs } from "@/lib/blog-storage";
import { fetchGitHubContributions, fetchPublicContributions } from "@/lib/github";
import { contributionLevels } from "@/lib/latent/contributions";
import { fetchShipEvents } from "@/lib/shipping";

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
  try {
    return await fetchPublicContributions(githubActivity.username);
  } catch (err) {
    console.warn("GitHub contributions unavailable:", err);
    return null;
  }
}

async function loadLatestShip() {
  try {
    return (await fetchShipEvents(githubActivity.username))[0] ?? null;
  } catch (err) {
    console.warn("Shipping feed unavailable at build:", err);
    return null;
  }
}

/** Everything the home page renders, flattened to plain serialisable data. */
export async function loadHomeData() {
  const [contributions, latestShip, posts] = await Promise.all([
    loadContributions(),
    loadLatestShip(),
    getPublishedBlogs(),
  ]);

  return {
    profile: {
      name: profile.name,
      location: profile.location,
      email: profile.email,
      github: profile.github,
      linkedin: profile.linkedin,
      twitter: profile.twitter ?? null,
      blog: profile.blog,
      youtube: profile.youtube ?? null,
    },
    now: nowDoing,
    projects: [...projects]
      .sort((a, b) => Number(b.featured) - Number(a.featured) || b.sortScore - a.sortScore)
      .map((p) => ({
        slug: p.slug,
        name: p.title.split(" — ")[0],
        subtitle: p.title.split(" — ")[1] ?? p.category,
        category: p.category,
        year: p.year,
        live: p.board?.status === "BOARDING",
        description: p.description,
        stack: p.stack,
        metrics: p.metrics,
        href: p.caseStudyReady ? `/projects/${p.slug}/` : null,
        source: p.confidential ? null : (p.links.github ?? null),
      })),
    experience: experience.map((job) => ({
      company: job.company,
      role: job.role,
      period: job.period,
      start: job.period.match(/\d{4}/)?.[0] ?? "",
      location: job.location,
      summary: job.summary,
    })),
    posts: posts.slice(0, 4).map((post) => ({
      title: post.title,
      href: `/blog/post/${post.slug}/`,
      date: post.publishedAt ?? post.createdAt,
      readTime: post.readTime ?? null,
    })),
    contributions: contributions
      ? { total: contributions.total, levels: contributionLevels(contributions) }
      : null,
    latestShip,
  };
}

export type HomeData = Awaited<ReturnType<typeof loadHomeData>>;
