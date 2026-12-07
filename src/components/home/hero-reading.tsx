import Link from "next/link";
import type { StoredBlogPost } from "@/lib/blog-storage";

const MAX_POSTS = 3;

const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "2-digit", timeZone: "UTC" }).toUpperCase();

/**
 * The latest writing beside the hero, styled as the "In-flight reading" rack
 * next to the departure sign. Build-time snapshot; publishing redeploys.
 */
export function HeroReading({ posts }: { posts: StoredBlogPost[] }) {
  const latest = posts.slice(0, MAX_POSTS);

  return (
    <aside id="writing" aria-labelledby="reading-title" className="hero-reading">
      <div className="hero-reading-bar">
        <h2 id="reading-title">In-flight reading</h2>
        <span lang="ar" dir="rtl">
          للقراءة
        </span>
      </div>

      {latest.length ? (
        <ol>
          {latest.map((post, i) => {
            const date = post.publishedAt ?? post.createdAt;
            const summary = post.excerpt || post.seoDescription;
            return (
              <li key={post.id} className="border-b border-border last:border-b-0">
                <Link href={`/blog/post/${post.slug}/`} className="group block px-5 py-4">
                  <span className="flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.08em] text-ink-faint">
                    <span className="text-[var(--amber-accent)]">{String(i + 1).padStart(2, "0")}</span>
                    {date ? <span>{shortDate(date)}</span> : null}
                    {post.readTime ? <span>· {post.readTime}</span> : null}
                  </span>
                  <span className="mt-1.5 line-clamp-3 font-medium leading-snug text-ink transition-colors group-hover:text-[var(--amber-accent)]">
                    {post.title}
                  </span>
                  {summary ? (
                    <span className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-faint">{summary}</span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="flex-1 px-5 py-4 leading-relaxed text-ink-faint">
          Notes on building and securing AI agents land here first.
        </p>
      )}

      <a href="/feed.xml" className="hero-reading-notice">
        <span className="hero-sign-dot" aria-hidden="true" />
        <span>
          Boarding calls by RSS
          <span className="block text-ink-faint">New posts, the day they land.</span>
        </span>
      </a>

      <Link href="/blog/" className="hero-reading-more group">
        All writing
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
          →
        </span>
      </Link>
    </aside>
  );
}
