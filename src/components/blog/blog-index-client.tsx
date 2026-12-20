"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { SheetLoader } from "@/components/ui/sheet-loader";
import { type StoredBlogPost, getPublishedBlogs, formatDate } from "@/lib/blog-storage";
import { writingTopics } from "@/content/portfolio";
import { cn } from "@/lib/utils";

function BlogRow({ post, index }: { post: StoredBlogPost; index: number }) {
  const href = `/blog/post/${post.slug}/`;
  return (
    <li className="border-t border-border">
      <article className="group grid gap-x-8 gap-y-3 py-8 md:grid-cols-[9rem_minmax(0,1fr)_auto]">
        <p className="lbl pt-1.5 text-ink-faint">
          <span className="text-build">{String(index + 1).padStart(2, "0")}</span> ·{" "}
          {formatDate(post.publishedAt ?? post.createdAt)}
        </p>
        <div className="min-w-0">
          {post.category ? <p className="lbl text-deploy">{post.category}</p> : null}
          <h2 className="mt-2 text-[clamp(1.4rem,2.4vw,2rem)] font-medium leading-tight tracking-[-0.03em] text-ink">
            <Link href={href} className="transition group-hover:text-build">
              {post.title}
            </Link>
          </h2>
          {post.excerpt || post.seoDescription ? (
            <p className="mt-3 max-w-3xl text-[0.98rem] leading-relaxed text-ink-soft">{post.excerpt || post.seoDescription}</p>
          ) : null}
          {post.tags.length > 0 && (
            <p className="mt-4 font-mono text-[0.7rem] leading-relaxed text-ink-faint">{post.tags.join(" · ")}</p>
          )}
        </div>
        <div className="flex items-start gap-4 md:flex-col md:items-end">
          <span className="font-mono text-xs text-ink-faint">{post.readTime}</span>
          <Link href={href} className="btn-ghost text-sm" aria-label={`Read post: ${post.title}`}>
            Read post
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </article>
    </li>
  );
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "quick", label: "Quick reads" },
  { value: "deep", label: "Deep dives" },
];

// Filters live in the URL so topic links from the homepage and shared links
// land on the same view. Read once on mount; written back with replaceState.
function readFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const sort = params.get("sort") ?? "newest";
  return {
    search: params.get("q") ?? "",
    category: params.get("category") ?? "All",
    tag: params.get("tag") ?? "",
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? sort : "newest",
  };
}

function writeFiltersToUrl(filters: { search: string; category: string; tag: string; sort: string }) {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set("q", filters.search.trim());
  if (filters.category !== "All") params.set("category", filters.category);
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.sort !== "newest") params.set("sort", filters.sort);
  const query = params.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
}

export function BlogIndexClient() {
  const [mounted, setMounted] = useState(false);
  const [allPosts, setAllPosts] = useState<StoredBlogPost[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeTag, setActiveTag] = useState("");
  const [sortMode, setSortMode] = useState("newest");

  useEffect(() => {
    const filters = readFiltersFromUrl();
    setSearch(filters.search);
    setActiveCategory(filters.category);
    setActiveTag(filters.tag);
    setSortMode(filters.sort);
    setMounted(true);
    getPublishedBlogs().then(setAllPosts);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    writeFiltersToUrl({ search, category: activeCategory, tag: activeTag, sort: sortMode });
  }, [mounted, search, activeCategory, activeTag, sortMode]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    allPosts.forEach((p) => {
      if (p.category) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    });
    return counts;
  }, [allPosts]);

  // Known topics first, in their listed order, then any other categories.
  const categories = useMemo(() => {
    const topicLabels = writingTopics.map((t) => t.label).filter((label) => categoryCounts.has(label));
    const others = Array.from(categoryCounts.keys())
      .filter((cat) => !topicLabels.includes(cat))
      .sort();
    return ["All", ...topicLabels, ...others];
  }, [categoryCounts]);

  const hasFilters = search.trim() !== "" || activeCategory !== "All" || activeTag !== "";

  function clearFilters() {
    setSearch("");
    setActiveCategory("All");
    setActiveTag("");
  }

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    allPosts.forEach((p) => p.tags.forEach((t) => tags.add(t)));
    return Array.from(tags).sort();
  }, [allPosts]);

  const filtered = useMemo(() => {
    let result = [...allPosts];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)),
      );
    }

    if (activeCategory !== "All") {
      result = result.filter((p) => p.category === activeCategory);
    }

    if (activeTag) {
      result = result.filter((p) => p.tags.includes(activeTag));
    }

    result.sort((a, b) => {
      const dateA = new Date(a.publishedAt ?? a.createdAt).getTime();
      const dateB = new Date(b.publishedAt ?? b.createdAt).getTime();
      if (sortMode === "quick") return a.wordCount - b.wordCount || dateB - dateA;
      if (sortMode === "deep") return b.wordCount - a.wordCount || dateB - dateA;
      return sortMode === "oldest" ? dateA - dateB : dateB - dateA;
    });

    return result;
  }, [allPosts, search, activeCategory, activeTag, sortMode]);

  return (
    <PageShell>
      <PageHeader
        back={{ href: "/", label: "Back home" }}
        label="Writing · outputs"
        title="Notes on building"
        accent="agents."
        lede="What I learn shipping AI agents, LLM apps and the systems around them, and keeping them safe in production."
      >
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
            <label htmlFor="blog-search" className="sr-only">
              Search posts
            </label>
            <input
              id="blog-search"
              type="search"
              placeholder="Search posts…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-full rounded-full border border-border-control bg-surface pl-11 pr-11 text-sm text-ink placeholder:text-ink-faint focus:border-build focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink"
                aria-label="Clear search"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          <label htmlFor="blog-sort" className="sr-only">
            Sort posts
          </label>
          <select
            id="blog-sort"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value)}
            className="h-12 rounded-full border border-border-control bg-surface-solid px-5 font-mono text-xs uppercase tracking-[0.08em] text-ink focus:border-build focus:outline-none"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        {mounted && categories.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => setActiveCategory(cat)}
                aria-pressed={activeCategory === cat}
                className={cn(
                  "h-9 rounded-full border px-4 font-mono text-[0.7rem] uppercase tracking-[0.08em] transition",
                  activeCategory === cat
                    ? "border-transparent bg-ink text-page"
                    : "border-border text-ink-soft hover:border-border-strong hover:text-ink",
                )}
              >
                {cat}
                {cat !== "All" ? <span className="ml-1.5 opacity-60">{categoryCounts.get(cat)}</span> : null}
              </button>
            ))}
          </div>
        )}

        {mounted && allTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2" role="group" aria-label="Filter by tag">
            {allTags.map((tag) => (
              <button
                type="button"
                key={tag}
                onClick={() => setActiveTag(activeTag === tag ? "" : tag)}
                aria-pressed={activeTag === tag}
                className={cn(
                  "font-mono text-xs transition",
                  activeTag === tag ? "text-build" : "text-ink-faint hover:text-ink",
                )}
              >
                #{tag}
              </button>
            ))}
          </div>
        )}
      </PageHeader>

      <section className="wrap mt-12" aria-label="Posts">
        {!mounted ? (
          <SheetLoader label="Loading posts" skeleton className="max-w-xl py-10" />
        ) : filtered.length === 0 ? (
          <div className="tile flex flex-col items-center gap-3 px-6 py-20 text-center">
            <p className="font-display text-2xl font-medium tracking-[-0.03em] text-ink">
              {allPosts.length === 0 ? "No posts published yet" : "No posts match your filters"}
            </p>
            <p className="text-sm text-ink-faint">
              {allPosts.length === 0
                ? "Engineering notes and product essays are on the way."
                : "Try a different search, topic or tag."}
            </p>
            {hasFilters && allPosts.length > 0 ? (
              <button type="button" onClick={clearFilters} className="btn-primary mt-4">
                Clear filters
              </button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 pb-4">
              <p className="lbl text-ink-faint">
                {filtered.length} {filtered.length === 1 ? "post" : "posts"}
                {hasFilters ? ` of ${allPosts.length}` : ""}
              </p>
              {hasFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.08em] text-ink-soft transition hover:text-ink"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              ) : null}
            </div>
            <ol className="border-b border-border">
              {filtered.map((post, i) => (
                <BlogRow key={post.id} post={post} index={i} />
              ))}
            </ol>
          </>
        )}
      </section>
    </PageShell>
  );
}
