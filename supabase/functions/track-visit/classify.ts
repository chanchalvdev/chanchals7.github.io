// Pure helpers for track-visit. No Deno APIs, so Vitest can import this file.

const BOT_PATTERN =
  /bot|crawl|spider|slurp|scrape|fetch|headless|lighthouse|pagespeed|preview|monitor|uptime|curl|wget|python|java\/|go-http|axios|node-fetch|okhttp|httpclient|facebookexternalhit|embedly|whatsapp|telegram|discord|slack/i;

export function isBot(userAgent: string): boolean {
  return !userAgent || BOT_PATTERN.test(userAgent);
}

export function deviceFromUserAgent(userAgent: string): "desktop" | "mobile" | "tablet" {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(userAgent)) return "tablet";
  if (/mobi|iphone|ipod|android/i.test(userAgent)) return "mobile";
  return "desktop";
}

/** Only same-site, plain paths are recorded; query strings and hashes are dropped. */
export function cleanPath(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const path = raw.split(/[?#]/)[0].trim();
  if (!path.startsWith("/") || path.startsWith("//") || path.length > 300) return null;
  if (/[\u0000-\u001f\u007f\s]/.test(path)) return null;
  if (path === "/admin" || path.startsWith("/admin/")) return null;
  return path;
}

/** Referrer reduced to its hostname; the visitor's own site doesn't count. */
export function referrerHost(raw: unknown, siteHost: string): string | null {
  if (typeof raw !== "string" || !raw) return null;
  try {
    const host = new URL(raw).hostname.replace(/^www\./, "").toLowerCase();
    if (!host || host === siteHost.replace(/^www\./, "")) return null;
    return host.slice(0, 120);
  } catch {
    return null;
  }
}

/** Two-letter country codes only; Cloudflare uses XX/T1 for unknown and Tor. */
export function cleanCountry(raw: string | null): string | null {
  const code = raw?.trim().toUpperCase() ?? "";
  if (!/^[A-Z]{2}$/.test(code) || code === "XX" || code === "T1") return null;
  return code;
}

/** City/region headers may be URL-encoded; keep short printable text. */
export function cleanPlace(raw: string | null): string | null {
  if (!raw) return null;
  let text = raw;
  try {
    text = decodeURIComponent(raw);
  } catch {
    // keep the raw value
  }
  text = text.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 80);
  return text || null;
}
