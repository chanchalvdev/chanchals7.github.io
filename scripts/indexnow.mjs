// Tells IndexNow-enabled search engines (Bing, which powers ChatGPT search
// and Copilot, plus Yandex, Seznam, Naver) about every page in the sitemap,
// so new and changed pages are picked up in minutes instead of weeks.
//
// Runs in CI after the GitHub Pages deploy, reading the built sitemap from
// ./out. The key is public by design: IndexNow verifies ownership by fetching
// https://<site>/<key>.txt, which lives in public/.
//
//   node scripts/indexnow.mjs            (after `npm run build`)

import { readFileSync } from "node:fs";

const SITE_URL = process.env.SITE_URL ?? "https://chanchalverma.dev";
const KEY = "f5232fcc09aba4101eedc7c52a648aa2";

const host = new URL(SITE_URL).hostname;
const sitemap = readFileSync(new URL("../out/sitemap.xml", import.meta.url), "utf8");
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1].trim())
  .filter((u) => new URL(u).hostname === host);

if (urlList.length === 0) {
  console.log("IndexNow: no URLs in the sitemap, nothing to submit.");
  process.exit(0);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE_URL}/${KEY}.txt`, urlList }),
});

// 200 = accepted, 202 = accepted and the key is still being verified.
console.log(`IndexNow: submitted ${urlList.length} URLs, status ${res.status}`);
if (!res.ok && res.status !== 202) {
  console.warn(await res.text().catch(() => ""));
}
