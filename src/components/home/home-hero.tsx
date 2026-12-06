import { heroMetrics, heroRoles } from "@/content/portfolio";
import type { StoredBlogPost } from "@/lib/blog-storage";
import { FlapWord } from "@/components/home/flap-word";
import { HeroReading } from "@/components/home/hero-reading";
import { SignFlaps } from "@/components/home/sign-flaps";
import { LocalClock } from "@/components/ui/local-clock";

/**
 * The hero is an overhead departure sign: name and role on split-flap tiles,
 * the statement of work printed on the sign beneath them. The latest writing
 * sits beside it on wide screens and below it on narrow ones.
 */
export function HomeHero({ posts }: { posts: StoredBlogPost[] }) {
  const [years] = heroMetrics;

  return (
    <section
      id="main"
      className="wrap pb-16 pt-10 sm:pt-14"
      aria-label="Introduction"
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)]">
        <div className="hero-sign">
          <div className="hero-sign-bar">
            <span>
              Departures <span className="opacity-60">·</span>{" "}
              <span lang="ar">المغادرة</span>
            </span>
            <span aria-label="Local time in Abu Dhabi">
              AUH <LocalClock /> GST
            </span>
          </div>

          <div className="hero-sign-flaps">
            <SignFlaps text="Chanchal Verma" delay={150} />
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <SignFlaps
                text={heroRoles}
                delay={650}
                className="hero-sign-role"
              />
              <span className="hero-sign-status">
                <span className="hero-sign-dot" aria-hidden="true" />
                Now boarding · open to roles
              </span>
            </div>
          </div>

          <div className="hero-sign-body">
            <h1 className="max-w-[24ch] text-[clamp(1.6rem,3.4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.02em] text-balance">
              <span className="sr-only">
                Chanchal Verma, {heroRoles.join(", ")}:{" "}
              </span>
              I build <FlapWord delay={1100}>AI agents</FlapWord>, the{" "}
              <FlapWord delay={1250}>backends</FlapWord> they run on, and the{" "}
              <FlapWord delay={1400}>interfaces</FlapWord> people use them
              through.
            </h1>
            <p className="mt-4 max-w-[46ch] text-[1.05rem] leading-relaxed opacity-80">
              On site with the customers who use them, from the first prototype
              to rollout.
            </p>
          </div>
        </div>
        <HeroReading posts={posts} />
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
        <p className="max-w-[56ch] text-[1.05rem] leading-relaxed text-ink-faint">
          AI Engineer.{" "}
          <b className="font-medium text-ink">{years.value} years</b> in
          production with teams across the globe. Right now: a multi-agent
          platform used daily by teams across the organisation.
        </p>
        <a
          href="#projects"
          className="inline-flex min-h-11 items-center rounded-full border border-[var(--border-control)] px-5 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-page"
        >
          See the board ↓
        </a>
      </div>
    </section>
  );
}
