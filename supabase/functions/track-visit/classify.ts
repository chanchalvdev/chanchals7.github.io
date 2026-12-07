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

export interface Geo {
  country: string | null;
  region: string | null;
  city: string | null;
}

export const NO_GEO: Geo = { country: null, region: null, city: null };

/** Private, loopback and link-local addresses can't be located. */
export function isPublicIp(ip: string): boolean {
  if (!ip || ip === "unknown") return false;
  if (/^(10\.|127\.|0\.|169\.254\.|192\.168\.)/.test(ip)) return false;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return false;
  if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(ip)) return false;
  const v6 = ip.toLowerCase();
  if (v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80")) return false;
  return /^[0-9a-f:.]+$/i.test(ip);
}

/** Reads an ipinfo.io (`country`) or ipwho.is (`country_code`) JSON reply. */
export function parseGeo(data: unknown): Geo {
  if (!data || typeof data !== "object") return NO_GEO;
  const d = data as Record<string, unknown>;
  if (d.success === false || d.bogon === true) return NO_GEO;
  const str = (v: unknown) => (typeof v === "string" ? v : null);
  return {
    country: cleanCountry(str(d.country_code) ?? str(d.country)),
    region: cleanPlace(str(d.region)),
    city: cleanPlace(str(d.city)),
  };
}
