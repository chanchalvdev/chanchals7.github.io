"use client";

import { useState, useEffect, useMemo, useRef, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Check, Link2 } from "lucide-react";
import { BrandIcon } from "@/components/ui/brand-icon";
import { PageShell } from "@/components/layout/page-shell";
import { SheetLoader } from "@/components/ui/sheet-loader";
import { BlogComments } from "@/components/blog/blog-comments";
import { type StoredBlogPost, getBlogBySlug, getPublishedBlogs, formatDate } from "@/lib/blog-storage";
import { processBlogHtml } from "@/lib/blog-html";

function Toc({ html }: { html: string }) {
  const headings = Array.from(
    html.matchAll(/<h([2-4])[^>]*id="([^"]*)"[^>]*>(.*?)<\/h[2-4]>/gi),
  ).map((m) => ({
    level: parseInt(m[1]),
    id: m[2],
    text: m[3].replace(/<[^>]+>/g, ""),
  }));

  if (headings.length < 2) return null;

  return (
    <nav aria-label="Table of contents" className="tile max-h-[calc(100svh-16rem)] overflow-y-auto p-6">
      <p className="lbl text-ink-faint">Contents</p>
      <ul className="mt-4 grid gap-2">
        {headings.map((h) => (
          <li key={h.id} style={{ paddingLeft: `${(h.level - 2) * 0.875}rem` }}>
            <a
              href={`#${h.id}`}
              className="text-sm leading-snug text-ink-soft transition hover:text-build"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

const shareBtn =
  "grid size-10 place-items-center rounded-full border border-border text-ink-soft transition hover:border-transparent hover:bg-ink hover:text-page";

function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState("");

  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  function copyLink() {
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  return (
    <div className="flex items-center gap-2">
      <span className="lbl mr-1 text-ink-faint">Share</span>
      <a href={twitterUrl} target="_blank" rel="noreferrer" aria-label="Share on X (opens in a new tab)" className={shareBtn}>
        <BrandIcon brand="x" className="size-3.5" />
      </a>
      <a href={linkedinUrl} target="_blank" rel="noreferrer" aria-label="Share on LinkedIn (opens in a new tab)" className={shareBtn}>
        <BrandIcon brand="linkedin" className="size-4" />
      </a>
      <button type="button" onClick={copyLink} aria-label={copied ? "Link copied" : "Copy link"} className={shareBtn}>
        {copied ? <Check className="size-4" /> : <Link2 className="size-4" />}
      </button>
    </div>
  );
}

function BlogPostView({
  slug,
  initialPost,
}: {
  slug?: string;
  initialPost?: StoredBlogPost;
}) {
  const [post, setPost] = useState<StoredBlogPost | null | undefined>(initialPost);
  const [relatedPosts, setRelatedPosts] = useState<StoredBlogPost[]>([]);
  const articleRef = useRef<HTMLDivElement>(null);

  const processedHtml = useMemo(
    () => (post ? processBlogHtml(post.content) : ""),
    [post],
  );

  useEffect(() => {
    if (!slug) return;
    (async () => {
      let found = initialPost ?? null;
      if (!found) {
        found = await getBlogBySlug(slug);
        setPost(found ?? null);
        if (found) document.title = `${found.title} | Chanchal Verma`;
      }
      if (found) {
        const all = await getPublishedBlogs();
        const current = found;
        setRelatedPosts(
          all
            .filter(
              (p) =>
                p.id !== current.id &&
                ((current.category && p.category === current.category) ||
                  p.tags.some((t) => current.tags.includes(t))),
            )
            .slice(0, 2),
        );
      }
    })();
  }, [slug, initialPost]);

  if (post === undefined) {
    return (
      <PageShell>
        <div className="wrap pt-10">
          <SheetLoader label="Opening post" skeleton className="max-w-2xl" />
        </div>
      </PageShell>
    );
  }

  if (post === null) {
    return (
      <PageShell>
        <div className="wrap flex min-h-[55vh] flex-col items-center justify-center text-center">
          <p className="bp-divider lbl text-ink-faint">404 · Not found</p>
          <h1 className="text-display mt-5 text-[clamp(2.5rem,6vw,4.5rem)] text-ink">
            Post not <span className="serif-accent">found.</span>
          </h1>
          <p className="mt-4 text-ink-soft">This post may have been removed or the URL is incorrect.</p>
          <Link href="/blog/" className="btn-primary mt-8">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to writing
          </Link>
        </div>
      </PageShell>
    );
  }

  const date = post.publishedAt ? formatDate(post.publishedAt) : formatDate(post.createdAt);

  return (
    <PageShell>
      <article>
        <header className="wrap pt-6 sm:pt-10">
          <Link
            href="/blog/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-ink-faint transition hover:text-ink"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to writing
          </Link>
          <p className="lbl mt-10 flex flex-wrap items-center gap-x-2 gap-y-2 text-ink-faint">
            {post.category ? <span className="text-deploy">{post.category}</span> : null}
            {post.category ? <span aria-hidden="true">·</span> : null}
            <span className="whitespace-nowrap">{date}</span>
            <span className="whitespace-nowrap">· {post.readTime}</span>
            <span className="whitespace-nowrap">· {post.wordCount.toLocaleString()} words</span>
          </p>
          <h1 className="text-display mt-5 max-w-5xl text-[clamp(2.25rem,5.2vw,4.75rem)] text-ink">{post.title}</h1>
          {post.excerpt ? (
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink-soft sm:text-xl">{post.excerpt}</p>
          ) : null}
          <div className="hairline mt-10 flex flex-wrap items-center justify-between gap-4 pt-6">
            {post.tags.length > 0 ? (
              <ul className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <li key={tag} className="chip">
                    #{tag}
                  </li>
                ))}
              </ul>
            ) : (
              <span />
            )}
            <ShareButtons title={post.title} />
          </div>
        </header>

        {post.coverImage && (
          <div className="wrap mt-10">
            <div className="tile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.coverImage} alt="" className="aspect-[1200/630] max-h-[30rem] w-full object-cover" />
            </div>
          </div>
        )}

        <div className="wrap mt-12 grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <div ref={articleRef} className="prose-blog" dangerouslySetInnerHTML={{ __html: processedHtml }} />
            <div className="hairline mt-14 flex flex-wrap items-center justify-between gap-4 pt-7">
              <ShareButtons title={post.title} />
              <Link href="/blog/" className="btn-ghost text-sm">
                More posts
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-12">
              <BlogComments slug={post.slug} />
            </div>

            {relatedPosts.length > 0 && (
              <section aria-labelledby="related-heading" className="mt-12">
                <h2 id="related-heading" className="lbl text-ink-faint">
                  Nearby in the space
                </h2>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {relatedPosts.map((rel) => (
                    <li key={rel.id}>
                      <Link href={`/blog/post/${rel.slug}/`} className="tile tile-hover group flex h-full flex-col p-6">
                        <p className="lbl text-ink-faint">{rel.category ?? "Related"}</p>
                        <h3 className="mt-3 text-xl font-medium leading-tight tracking-[-0.03em] text-ink transition group-hover:text-build">
                          {rel.title}
                        </h3>
                        {rel.excerpt ? (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-soft">{rel.excerpt}</p>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="grid h-fit gap-4 lg:sticky lg:top-28 lg:col-span-4">
            <div className="hidden lg:block">
              <Toc html={processedHtml} />
            </div>
            <div className="tile p-6">
              <p className="lbl text-ink-faint">Written by</p>
              <p className="mt-3 font-display text-xl font-medium tracking-[-0.03em] text-ink">Chanchal Verma</p>
              <p className="mt-1 text-sm text-ink-soft">AI Engineer · Forward Deployed Engineer · AI Security</p>
              <p className="lbl mt-4 text-ink-faint">24.45°N 54.38°E · Abu Dhabi</p>
            </div>
          </aside>
        </div>
      </article>
    </PageShell>
  );
}

function QueryParamPost() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("id") ?? undefined;
  return <BlogPostView slug={slug} />;
}

export function BlogPostClient({ initialPost }: { initialPost?: StoredBlogPost }) {
  if (initialPost) {
    return <BlogPostView slug={initialPost.slug} initialPost={initialPost} />;
  }
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center px-5">
        <SheetLoader label="Fetching post" skeleton />
      </div>
    }>
      <QueryParamPost />
    </Suspense>
  );
}
