import { profile } from "@/content/portfolio";
import type { GitHubContributionWeek } from "@/lib/github";
import type { ShipEvent } from "@/lib/shipping";
import { GitHubTile } from "@/components/sections/github-tile";

/**
 * The live GitHub calendar. Latest writing used to sit beside it; it now
 * lives next to the hero (HeroReading).
 */
export function WritingActivity({
  contributions,
  latestShip,
}: {
  contributions: { weeks: GitHubContributionWeek[]; total: number } | null;
  latestShip?: ShipEvent;
}) {
  return (
    <section
      className="wrap grid items-start gap-x-14 gap-y-8 pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"
      aria-labelledby="activity-title"
    >
      <div>
        <h2 id="activity-title" className="text-[1.375rem] font-medium tracking-[-0.01em] text-ink">
          Activity
        </h2>
        <p className="mt-3 max-w-[40ch] leading-relaxed text-ink-faint">
          Flight log: every commit, pull request and release, straight from GitHub.
        </p>
        <a
          href={profile.github}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex text-sm font-medium text-ink-soft transition hover:text-ink"
        >
          Full log on GitHub ↗<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <GitHubTile
        weeks={contributions?.weeks ?? null}
        total={contributions?.total ?? null}
        latest={latestShip}
        href={profile.github}
      />
    </section>
  );
}
