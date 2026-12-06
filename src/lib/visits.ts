import { supabase } from "./supabase";

/**
 * Anonymous visit tracking. The site reports each page view to the
 * track-visit Edge Function; the admin reads aggregated stats through the
 * site_visit_stats() database function with their Supabase session.
 */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// Off until the function and migration are deployed and the build opts in
// (NEXT_PUBLIC_VISIT_TRACKING_ENABLED=true).
const enabled = process.env.NEXT_PUBLIC_VISIT_TRACKING_ENABLED === "true";

/** Null when tracking is disabled or Supabase isn't configured. */
export const VISITS_ENDPOINT =
  enabled && supabaseUrl ? `${supabaseUrl}/functions/v1/track-visit` : null;

/** Set in this browser when the admin signs in, so their own visits aren't counted. */
export const SKIP_TRACKING_KEY = "portfolio_skip_tracking";

export function markOwnerBrowser(): void {
  try {
    localStorage.setItem(SKIP_TRACKING_KEY, "1");
  } catch {
    // storage can be blocked; the admin route is never tracked either way
  }
}

function isOwnerBrowser(): boolean {
  try {
    return localStorage.getItem(SKIP_TRACKING_KEY) === "1";
  } catch {
    return false;
  }
}

function isLocalHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

/** Fire-and-forget: reports one page view, never throws, never blocks the page. */
export function trackVisit(path: string): void {
  if (!VISITS_ENDPOINT || typeof window === "undefined") return;
  if (isLocalHost(window.location.hostname) || isOwnerBrowser()) return;
  if (path === "/admin" || path.startsWith("/admin/")) return;
  if (navigator.doNotTrack === "1") return;

  try {
    void fetch(VISITS_ENDPOINT, {
      method: "POST",
      keepalive: true,
      headers: {
        "Content-Type": "application/json",
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      body: JSON.stringify({ path, referrer: document.referrer }),
    }).catch(() => {});
  } catch {
    // tracking is best-effort
  }
}

// ── Admin ────────────────────────────────────────────────────────────────────

export interface VisitStats {
  visits: number;
  visitors: number;
  countries: number;
  byDay: { day: string; visits: number }[];
  byCountry: { country: string; visits: number }[];
  byCity: { city: string; country: string | null; visits: number }[];
  byPath: { path: string; visits: number }[];
  byReferrer: { referrer: string; visits: number }[];
  byDevice: { device: string; visits: number }[];
  recent: {
    at: string;
    path: string;
    country: string | null;
    city: string | null;
    referrer: string | null;
    device: string;
  }[];
}

export async function getVisitStats(days: number): Promise<VisitStats | null> {
  const { data, error } = await supabase.rpc("site_visit_stats", { p_days: days });
  if (error || !data) return null;
  return data as VisitStats;
}

/** Fills days with no visits so the chart's x-axis is continuous. */
export function fillDays(
  byDay: VisitStats["byDay"],
  days: number,
  today: Date = new Date(),
): { day: string; visits: number }[] {
  const counts = new Map(byDay.map((d) => [d.day, d.visits]));
  const out: { day: string; visits: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - i));
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, visits: counts.get(key) ?? 0 });
  }
  return out;
}

const regionNames =
  typeof Intl !== "undefined" && "DisplayNames" in Intl
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

export function countryName(code: string | null): string {
  if (!code) return "Unknown";
  try {
    return regionNames?.of(code) ?? code;
  } catch {
    return code;
  }
}

/** Flag emoji from a two-letter country code. */
export function countryFlag(code: string | null): string {
  if (!code || !/^[A-Z]{2}$/.test(code)) return "🌐";
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}
