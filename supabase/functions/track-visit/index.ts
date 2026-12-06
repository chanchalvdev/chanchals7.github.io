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

import { createClient } from "npm:@supabase/supabase-js@2";
import {
  cleanCountry,
  cleanPath,
  cleanPlace,
  deviceFromUserAgent,
  isBot,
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

  // Geo comes from Cloudflare's headers in front of Supabase's edge. City and
  // region are only present when the edge provides them.
  const { error } = await supabase.rpc("site_visit_record", {
    p_path: path,
    p_country: cleanCountry(req.headers.get("cf-ipcountry")),
    p_region: cleanPlace(req.headers.get("cf-region")),
    p_city: cleanPlace(req.headers.get("cf-ipcity")),
    p_referrer_host: referrerHost(input?.referrer, SITE_HOST),
    p_device: deviceFromUserAgent(userAgent),
    p_visitor_hash: await visitorHash(ip, userAgent),
    p_hourly_max: HOURLY_MAX,
  });

  if (error) console.error("Visit insert failed:", error.message);
  return done();
});
