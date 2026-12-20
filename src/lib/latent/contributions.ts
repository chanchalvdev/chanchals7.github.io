import type { ContributionCalendar } from "@/lib/github";

/** How many weeks of the GitHub calendar the activity scene draws. */
export const ACTIVITY_WEEKS = 26;

/** GitHub level 0–4 per day: GitHub's own shade when present, else scaled to the window's busiest day. */
export function contributionLevels(calendar: ContributionCalendar, weeks = ACTIVITY_WEEKS) {
  const days = calendar.weeks.slice(-weeks).flatMap((w) => w.contributionDays);
  const max = Math.max(1, ...days.map((d) => d.contributionCount));
  return days.map((d) => d.level ?? (d.contributionCount === 0 ? 0 : Math.min(4, Math.ceil((d.contributionCount / max) * 4))));
}
