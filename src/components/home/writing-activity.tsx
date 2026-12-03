import Link from "next/link";
import { profile } from "@/content/portfolio";
import type { StoredBlogPost } from "@/lib/blog-storage";
import type { GitHubContributionWeek } from "@/lib/github";
import type { ShipEvent } from "@/lib/shipping";
import { GitHubTile } from "@/components/sections/github-tile";

const MAX_POSTS = 4;

const postDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Latest writing beside the live GitHub calendar. */
export function WritingActivity({
  posts,
  contributions,
  latestShip,
}: {
  /** Published posts, newest first — a build-time snapshot; publishing triggers a redeploy. */
  posts: StoredBlogPost[];
  contributions: { weeks: GitHubContributionWeek[]; total: number } | null;
  latestShip?: ShipEvent;
}) {
  return (
    <section className="wrap grid gap-x-14 gap-y-12 pt-28 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]" aria-label="Writing and activity">
      <div id="writing">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 className="text-[1.375rem] font-medium tracking-[-0.01em] text-ink">Writing</h2>
          <Link href="/blog/" className="text-sm text-ink-faint transition hover:text-ink">
            All writing →
          </Link>
        </div>
        {posts.length ? (
          <ul className="hairline">
            {posts.slice(0, MAX_POSTS).map((post) => {
              const date = post.publishedAt ?? post.createdAt;
              return (
                <li key={post.id} className="border-b border-border">
                  <Link href={`/blog/post/${post.slug}/`} className="group grid gap-1 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6">
                    <span className="font-medium leading-snug text-ink group-hover:text-[var(--amber-accent)]">
                      {post.title}
                    </span>
                    <span className="font-mono text-xs text-ink-faint sm:pt-1">
                      {date ? postDate(date) : null}
                      {date && post.readTime ? " · " : null}
                      {post.readTime}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="hairline pt-4 leading-relaxed text-ink-faint">
            Notes on building and securing AI agents. New posts land on the{" "}
            <Link href="/blog/" className="text-ink underline underline-offset-4">
              blog
            </Link>{" "}
            first.
          </p>
        )}
      </div>
      <div>
        <h2 className="mb-5 text-[1.375rem] font-medium tracking-[-0.01em] text-ink">Activity</h2>
        <GitHubTile
          weeks={contributions?.weeks ?? null}
          total={contributions?.total ?? null}
          latest={latestShip}
          href={profile.github}
        />
      </div>
    </section>
  );
}
