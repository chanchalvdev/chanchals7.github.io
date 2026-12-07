// Supabase Edge Function: track-visit
//
// Records an anonymous page view so the admin can see where visitors come
// from. Called once per page load by the site's VisitTracker component.
//
// What's stored: country, city/region (when the edge reports them), page path,
// referrer hostname, device class, and a daily-rotating visitor hash. The IP
// address itself is never stored, and no cookie or identifier is set.
//
// Defences, outermost first:
//   1. Origin allowlist — only the portfolio may call it.
//   2. Bots and link-preview fetchers are ignored.
//   3. Only plain same-site paths are accepted; /admin is never recorded.
//   4. The database drops reloads (same visitor + page within 30 min) and
//      caps total rows per hour so a flood can't fill the table.
//
// Deploy:
//   supabase functions deploy track-visit
//   (or Dashboard → Edge Functions → track-visit → paste index.ts and
//   classify.ts → Deploy)
// Database: run supabase/migrations/20261204_site_visits.sql once.
// Secrets (optional):
//   SITE_URL          — defaults to "https://chanchalverma.dev"
//   VISITS_SALT       — salt for the visitor hash
//   VISITS_HOURLY_MAX — defaults to 500 recorded visits/hour overall
//   IPINFO_TOKEN      — ipinfo.io token for the location lookup (free plan:
//                       50k lookups/month). Without it, ipwho.is is used.
//
// Location: Supabase doesn't forward Cloudflare's geo headers to functions,
// so the visitor's IP is looked up once (ipinfo.io or ipwho.is) to get the
// country, region and city. The IP is sent to that service for the lookup
// only; it is never stored here.

import { createClient } from "npm:@supabase/supabase-js@2";
import {
  type Geo,
  NO_GEO,
  cleanCountry,
  cleanPath,
  cleanPlace,
  deviceFromUserAgent,
  isBot,
  isPublicIp,
  parseGeo,
  referrerHost,
} from "./classify.ts";

const SITE_URL = Deno.env.get("SITE_URL") ?? "https://chanchalverma.dev";
const SITE_HOST = new URL(SITE_URL).hostname;

// localhost is allowed so the function can be tested, but the site's tracker
// never calls it from there.
const ALLOWED_ORIGINS = new Set([
  SITE_URL,
  SITE_URL.replace("https://", "https://www."),
  "http://localhost:3000",
  "http://localhost:3100",
]);

const HOURLY_MAX = Number(Deno.env.get("VISITS_HOURLY_MAX") ?? 500);

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);

const IPINFO_TOKEN = Deno.env.get("IPINFO_TOKEN") ?? "";

// One lookup per IP per hour per function instance; reloads and page-to-page
// navigation don't repeat it.
const geoCache = new Map<string, { geo: Geo; until: number }>();

async function lookupGeo(ip: string): Promise<Geo> {
  if (!isPublicIp(ip)) return NO_GEO;
  const hit = geoCache.get(ip);
  if (hit && hit.until > Date.now()) return hit.geo;

  const url = IPINFO_TOKEN
    ? `https://ipinfo.io/${encodeURIComponent(ip)}/json?token=${IPINFO_TOKEN}`
    : `https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country_code,region,city`;
  let geo = NO_GEO;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
    if (res.ok) geo = parseGeo(await res.json());
    else console.warn("Geo lookup failed:", res.status);
  } catch (err) {
    console.warn("Geo lookup failed:", (err as Error).message);
  }

  if (geoCache.size > 1000) geoCache.clear();
  geoCache.set(ip, { geo, until: Date.now() + 60 * 60 * 1000 });
  return geo;
}

// Same visitor, same UTC day → same hash. Tomorrow it changes, so the table
// can count unique visitors per day but can't track anyone over time.
async function visitorHash(ip: string, userAgent: string): Promise<string> {
  const salt = Deno.env.get("VISITS_SALT") ?? "site-visits:chanchalverma.dev";
  const day = new Date().toISOString().slice(0, 10);
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${salt}:${day}:${ip}:${userAgent}`),
  );
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") ?? "";
  const originAllowed = ALLOWED_ORIGINS.has(origin);
  const corsHeaders = {
    "Access-Control-Allow-Origin": originAllowed ? origin : SITE_URL,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };

  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  // Tracking is best-effort: always answer 204 so the page never sees an error.
  const done = (status = 204) => new Response(null, { status, headers: corsHeaders });

  if (req.method !== "POST") return done(405);
  if (!originAllowed) return done(403);

  const userAgent = req.headers.get("user-agent") ?? "";
  if (isBot(userAgent)) return done();

  const input = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const path = cleanPath(input?.path);
  if (!path) return done();

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

  // Prefer edge geo headers if they're ever present; otherwise look the IP up.
  const headerCountry = cleanCountry(req.headers.get("cf-ipcountry"));
  const geo: Geo = headerCountry
    ? {
      country: headerCountry,
      region: cleanPlace(req.headers.get("cf-region")),
      city: cleanPlace(req.headers.get("cf-ipcity")),
    }
    : await lookupGeo(ip);

  const { error } = await supabase.rpc("site_visit_record", {
    p_path: path,
    p_country: geo.country,
    p_region: geo.region,
    p_city: geo.city,
    p_referrer_host: referrerHost(input?.referrer, SITE_HOST),
    p_device: deviceFromUserAgent(userAgent),
    p_visitor_hash: await visitorHash(ip, userAgent),
    p_hourly_max: HOURLY_MAX,
  });

  if (error) console.error("Visit insert failed:", error.message);
  return done();
});
