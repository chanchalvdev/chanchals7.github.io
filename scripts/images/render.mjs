#!/usr/bin/env node
/*
 * Renders the site's generated images in the Latent style with headless
 * Chromium: case-study covers, architecture diagrams, the social card and
 * the app icons. Deterministic (seeded particles), so re-running only
 * changes images whose content changed.
 *
 *   npm run images            # everything
 *   npm run images -- covers  # one group: covers | diagrams | social | icons
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { covers, diagrams, TONES } from "./data.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const only = process.argv[2];

const FONTS =
  "https://fonts.googleapis.com/css2?family=Albert+Sans:wght@400;500;600&family=Spline+Sans+Mono:wght@400;500&family=Unbounded:wght@300;400;500;600;800&display=block";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Shared page chrome: tokens, fonts, and a seeded particle painter that
   each template calls with its own shape. */
const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root { --bg:#04050a; --ink:#e9ecf7; --soft:#c4cae0; --faint:#8890ad; --line:rgba(160,175,230,0.16);
          --build:${TONES.build}; --deploy:${TONES.deploy}; --break:${TONES.break}; }
  html, body { background: var(--bg); color: var(--ink); font-family: "Albert Sans", sans-serif; -webkit-font-smoothing: antialiased; }
  .frame { position: relative; overflow: hidden; background: radial-gradient(ellipse 90% 70% at 60% 40%, #0b1020 0%, var(--bg) 70%); }
  canvas.field { position: absolute; inset: 0; width: 100%; height: 100%; }
  .layer { position: relative; z-index: 1; }
  .mono { font-family: "Spline Sans Mono", monospace; letter-spacing: 0.12em; text-transform: uppercase; }
  .display { font-family: "Unbounded", sans-serif; letter-spacing: -0.045em; }
  .mark { font-family: "Unbounded", sans-serif; font-weight: 600; letter-spacing: -0.01em; }
  .mark b { color: var(--break); font-weight: 600; }
`;

const PAINTER = `
  function seeded(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646); }
  function paint(canvas, draw, seed) {
    const W = canvas.clientWidth, H = canvas.clientHeight, dpr = 2;
    canvas.width = W * dpr; canvas.height = H * dpr;
    const g = canvas.getContext("2d"); g.scale(dpr, dpr);
    g.globalCompositeOperation = "lighter";
    const rand = seeded(seed);
    const gauss = () => (rand() + rand() + rand() - 1.5) / 1.5;
    const dot = (x, y, color, size) => { g.fillStyle = color; const s = size ?? (rand() < 0.08 ? 2.2 : rand() < 0.5 ? 1.4 : 1); g.fillRect(x, y, s, s); };
    // background dust
    for (let i = 0; i < W * H / 900; i++) dot(rand() * W, rand() * H, "rgba(90,104,150,0.55)");
    draw({ W, H, rand, gauss, dot, g });
  }
`;

async function page(browser, width, height) {
  const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  return p;
}

// A fresh page per image: setContent reuses the window, so a second
// template's top-level declarations would collide with the first's.
async function shoot(browser, [width, height], html, out, { fullHeight = false } = {}) {
  const p = await page(browser, width, height);
  await p.setContent(html, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => window.render && window.render());
  const el = await p.$(".frame");
  if (fullHeight) {
    const h = await p.evaluate(() => document.querySelector(".frame").scrollHeight);
    await p.setViewportSize({ width: p.viewportSize().width, height: h });
    await p.evaluate(() => window.render && window.render());
  }
  await el.screenshot({ path: path.join(root, out) });
  console.log("wrote", out);
  await p.close();
}

/* ── covers ─────────────────────────────────────────────────────────── */

function coverHtml(c) {
  const tone = TONES[c.tone];
  return `<!doctype html><html><head><link rel="stylesheet" href="${FONTS}"><style>${BASE_CSS}
    .frame { width: 1800px; height: 945px; }
    .top { position: absolute; top: 64px; left: 96px; right: 96px; display: flex; justify-content: space-between; align-items: baseline; }
    .top .mark { font-size: 26px; }
    .top .mono { font-size: 17px; color: var(--faint); }
    .body { position: absolute; left: 96px; bottom: 96px; width: 1000px; }
    .label { font-size: 18px; color: var(--faint); display: flex; gap: 14px; align-items: center; }
    .label i { width: 9px; height: 9px; border-radius: 50%; background: ${tone}; box-shadow: 0 0 16px 4px ${tone}; }
    h1 { margin-top: 26px; font-size: 136px; font-weight: 600; line-height: 0.92; }
    h2 { margin-top: 18px; font-size: 46px; font-weight: 300; line-height: 1.1; color: var(--faint); letter-spacing: -0.035em; }
    .stack { margin-top: 40px; font-size: 18px; color: var(--soft); letter-spacing: 0.04em; text-transform: none; }
    .metrics { position: absolute; right: 96px; bottom: 96px; display: grid; gap: 22px; text-align: right; }
    .metrics b { display: block; font-family: "Unbounded"; font-weight: 500; font-size: 40px; letter-spacing: -0.04em; color: ${tone}; }
    .metrics span { font-size: 14px; color: var(--faint); }
  </style></head><body>
  <div class="frame">
    <canvas class="field"></canvas>
    <div class="layer top"><span class="mark">chanchal<b>.</b>verma</span><span class="mono">Case study ${esc(c.index)}</span></div>
    <div class="layer body">
      <p class="mono label"><i></i>${esc(c.category)} · ${esc(c.year)}</p>
      <h1 class="display">${esc(c.name)}</h1>
      <h2 class="display">${esc(c.subtitle)}</h2>
      <p class="mono stack">${c.stack.map(esc).join("  ·  ")}</p>
    </div>
    <div class="layer metrics">${c.metrics.map(([v, l]) => `<div><b>${esc(v)}</b><span class="mono">${esc(l)}</span></div>`).join("")}</div>
  </div>
  <script>${PAINTER}
  const TONE = ${JSON.stringify(tone)}, SHAPE = ${JSON.stringify(c.shape)};
  window.render = () => paint(document.querySelector("canvas"), ({ W, H, rand, gauss, dot }) => {
    const cx = W * 0.7, cy = H * 0.42, m = Math.min(W, H);
    const blob = (x, y, r, n, col) => { for (let i = 0; i < n; i++) { const a = rand() * 6.283, d = r * Math.sqrt(rand()); dot(x + Math.cos(a) * d * 1.1, y + Math.sin(a) * d, col()); } };
    const tone = () => (rand() < 0.18 ? "#ffffff" : TONE);
    const ink = () => "rgba(206,216,255,0.75)";
    if (SHAPE === "merge") {
      // scattered alerts drifting into one bright case
      for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + 0.4, d = m * (0.28 + rand() * 0.12); blob(cx + Math.cos(a) * d * 1.3, cy + Math.sin(a) * d, m * 0.03, 160, ink); }
      for (let i = 0; i < 2600; i++) { const a = rand() * 6.283, t = Math.pow(rand(), 1.6), d = m * 0.38 * t; dot(cx + Math.cos(a) * d * 1.3 + gauss() * 4, cy + Math.sin(a) * d + gauss() * 4, t < 0.35 ? tone() : "rgba(206,216,255,0.5)"); }
      blob(cx, cy, m * 0.12, 3200, tone);
    } else if (SHAPE === "agents") {
      // three agents joined by streams
      const pts = [[cx - m * 0.36, cy + m * 0.12], [cx, cy - m * 0.18], [cx + m * 0.36, cy + m * 0.12]];
      pts.forEach(([x, y], k) => blob(x, y, m * (k === 1 ? 0.12 : 0.09), 2200, k === 2 ? tone : k === 1 ? () => (rand() < 0.5 ? "${TONES.deploy}" : "#ffffff") : ink));
      for (let s = 0; s < 2; s++) { const [a, b] = [pts[s], pts[s + 1]]; for (let i = 0; i < 900; i++) { const t = rand(); dot(a[0] + (b[0] - a[0]) * t + gauss() * 6, a[1] + (b[1] - a[1]) * t + gauss() * 6 - Math.sin(t * 3.14) * 30, "rgba(206,216,255,0.6)"); } }
    } else if (SHAPE === "nested") {
      // concentric rings: archives inside archives
      for (let r = 0; r < 6; r++) { const R = m * (0.045 + r * 0.054); for (let i = 0; i < 700 + r * 260; i++) { const a = rand() * 6.283, d = R + gauss() * 4; dot(cx + Math.cos(a) * d * 1.15, cy - m * 0.04 + Math.sin(a) * d, r === 0 ? "#ffffff" : r % 2 ? TONE : "rgba(206,216,255,0.7)"); } }
    } else {
      // a retrieval core with agents in orbit
      blob(cx, cy, m * 0.1, 3000, tone);
      for (let i = 0; i < 2600; i++) { const a = rand() * 6.283, d = m * 0.3 + gauss() * 8; dot(cx + Math.cos(a) * d * 1.5, cy + Math.sin(a) * d * 0.55, "rgba(206,216,255,0.6)"); }
      for (let k = 0; k < 4; k++) { const a = k / 4 * 6.283 + 0.6; blob(cx + Math.cos(a) * m * 0.3 * 1.5, cy + Math.sin(a) * m * 0.3 * 0.55, m * 0.028, 320, () => (k % 2 ? "${TONES.deploy}" : "#ffffff")); }
    }
  }, ${c.index.charCodeAt(1) * 7919});
  </script></body></html>`;
}

/* ── architecture diagrams ──────────────────────────────────────────── */

function diagramHtml(d) {
  const layer = (l, i) => {
    const tone = TONES[l.tone];
    const head = `<header><p class="mono lname" style="color:${tone}"><i style="background:${tone};box-shadow:0 0 12px 3px ${tone}"></i>${esc(l.label)}</p>${
      l.note ? `<p class="mono note">${esc(l.note)}</p>` : ""
    }</header>`;
    const body = l.pills
      ? `<div class="pills">${l.pills.map((p) => (p === "→" ? `<span class="arrow">→</span>` : `<span class="pill" style="border-color:${tone}55">${esc(p)}</span>`)).join("")}</div>`
      : `<div class="nodes" style="grid-template-columns:repeat(${l.nodes.length},minmax(0,1fr))">${l.nodes
          .map(
            (n) => `<div class="node" style="border-color:${tone}40">
              ${n.kicker ? `<p class="kicker" style="color:${tone}">${esc(n.kicker)}</p>` : ""}
              <h3>${esc(n.title)}</h3>
              ${(n.lines ?? []).map((t) => `<p class="ln">${esc(t)}</p>`).join("")}
            </div>`,
          )
          .join("")}</div>`;
    const stream = i > 0 ? `<div class="stream" data-tone="${tone}"></div>` : "";
    return `${stream}<section class="${l.dashed ? "dashed" : ""}">${head}${body}</section>`;
  };

  return `<!doctype html><html><head><link rel="stylesheet" href="${FONTS}"><style>${BASE_CSS}
    .frame { width: 1800px; padding: 84px 96px 72px; }
    .title { display: flex; justify-content: space-between; align-items: flex-end; gap: 40px; }
    .title .mark { font-size: 20px; color: var(--soft); }
    h1 { margin-top: 18px; font-size: 64px; font-weight: 600; line-height: 1; }
    h1 em { font-style: normal; font-weight: 300; color: var(--faint); }
    .sub { margin-top: 16px; font-size: 15px; color: var(--soft); letter-spacing: 0.06em; text-transform: none; }
    .tags { display: flex; gap: 10px; flex-wrap: wrap; justify-content: flex-end; }
    .tags span { border: 1px solid var(--line); border-radius: 999px; padding: 8px 16px; font-size: 14px; color: var(--soft); letter-spacing: 0.04em; text-transform: none; }
    .stack { margin-top: 56px; }
    section { border: 1px solid var(--line); border-radius: 22px; padding: 26px 28px 28px; background: rgba(10,13,25,0.72); }
    section.dashed { border-style: dashed; background: rgba(10,13,25,0.4); }
    header { display: flex; justify-content: space-between; gap: 24px; align-items: baseline; margin-bottom: 20px; }
    .lname { display: flex; align-items: center; gap: 12px; font-size: 15px; }
    .lname i { width: 7px; height: 7px; border-radius: 50%; }
    .note { font-size: 13px; color: var(--faint); letter-spacing: 0.06em; text-transform: none; text-align: right; }
    .nodes { display: grid; gap: 16px; }
    .node { border: 1px solid; border-radius: 16px; padding: 20px 22px; background: rgba(4,5,10,0.55); min-width: 0; }
    .kicker { font-family: "Spline Sans Mono"; font-size: 13px; margin-bottom: 8px; overflow-wrap: anywhere; }
    h3 { font-family: "Unbounded"; font-weight: 500; font-size: 22px; letter-spacing: -0.03em; line-height: 1.15; }
    .ln { margin-top: 8px; font-size: 16px; line-height: 1.4; color: var(--soft); overflow-wrap: anywhere; }
    .node h3 + .ln { margin-top: 12px; }
    .pills { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
    .pill { border: 1px solid; border-radius: 999px; padding: 12px 22px; font-size: 17px; font-weight: 500; background: rgba(4,5,10,0.55); }
    .arrow { color: var(--faint); font-size: 20px; }
    .stream { height: 54px; position: relative; }
    .foot { margin-top: 36px; font-size: 14px; color: var(--faint); letter-spacing: 0.06em; text-transform: none; }
  </style></head><body>
  <div class="frame">
    <canvas class="field"></canvas>
    <div class="layer">
      <div class="title">
        <div>
          <p class="mark">chanchal<b>.</b>verma</p>
          <h1 class="display">${esc(d.title)} <em>${esc(d.accent)}</em></h1>
          <p class="mono sub">${esc(d.sub)}</p>
        </div>
        <div class="tags">${d.tags.map((t) => `<span class="mono">${esc(t)}</span>`).join("")}</div>
      </div>
      <div class="stack">${d.layers.map(layer).join("")}</div>
      <p class="mono foot">${esc(d.foot)}</p>
    </div>
  </div>
  <script>${PAINTER}
  window.render = () => paint(document.querySelector("canvas"), ({ rand, gauss, dot }) => {
    // particle streams between layers, in the colour of the layer below
    const frame = document.querySelector(".frame").getBoundingClientRect();
    document.querySelectorAll(".stream").forEach((s) => {
      const r = s.getBoundingClientRect(), x = r.left - frame.left + r.width / 2, y0 = r.top - frame.top, h = r.height;
      for (let i = 0; i < 260; i++) dot(x + gauss() * 7, y0 + rand() * h, rand() < 0.3 ? "#ffffff" : s.dataset.tone);
    });
  }, ${d.title.length * 4099});
  </script></body></html>`;
}

/* ── social card ────────────────────────────────────────────────────── */

function socialHtml() {
  return `<!doctype html><html><head><link rel="stylesheet" href="${FONTS}"><style>${BASE_CSS}
    .frame { width: 1200px; height: 630px; }
    .top { position: absolute; top: 44px; left: 64px; right: 64px; display: flex; justify-content: space-between; align-items: baseline; }
    .top .mark { font-size: 20px; }
    .top .mono { font-size: 13px; color: var(--faint); }
    .foot { position: absolute; left: 64px; right: 64px; bottom: 48px; display: flex; justify-content: space-between; align-items: flex-end; }
    .roles { font-family: "Unbounded"; font-size: 22px; letter-spacing: -0.01em; }
    .claims { margin-top: 12px; font-size: 14px; letter-spacing: 0.12em; }
    .claims b:nth-child(1) { color: var(--build); } .claims b:nth-child(2) { color: var(--deploy); } .claims b:nth-child(3) { color: var(--break); }
    .claims b { font-weight: 500; }
    .url { font-size: 14px; color: var(--soft); }
    .probe { position: absolute; visibility: hidden; font-family: "Unbounded"; font-weight: 800; }
  </style></head><body>
  <div class="frame">
    <canvas class="field"></canvas>
    <span class="probe">.</span>
    <div class="layer top"><span class="mark">chanchal<b>.</b>verma</span><span class="mono">24.45°N 54.38°E · Abu Dhabi</span></div>
    <div class="layer foot">
      <div>
        <p class="roles">AI Engineer · Forward Deployed Engineer · AI Security</p>
        <p class="mono claims"><b>Build</b> · <b>Deploy</b> · <b>Break</b></p>
      </div>
      <p class="mono url">chanchalverma.dev</p>
    </div>
  </div>
  <script>${PAINTER}
  window.render = () => paint(document.querySelector("canvas"), ({ W, H, rand, gauss, dot }) => {
    // the hero: the name, spelled in particles from the display font
    const o = document.createElement("canvas"); o.width = W; o.height = H;
    const g = o.getContext("2d"); g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "800 150px Unbounded";
    const s = Math.min(1, (W * 0.88) / g.measureText("CHANCHAL").width) * 150;
    g.font = "800 " + s + "px Unbounded";
    g.fillText("CHANCHAL", W / 2, H * 0.36); g.fillText("VERMA", W / 2, H * 0.36 + s * 0.92);
    const img = g.getImageData(0, 0, W, H).data, pts = [];
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (img[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
    for (let i = 0; i < 9000; i++) { const p = pts[Math.floor(rand() * pts.length)]; dot(p[0] + gauss() * 1.2, p[1] + gauss() * 1.2, i % 23 === 0 ? "${TONES.build}" : i % 29 === 0 ? "${TONES.break}" : "rgba(206,216,255,0.85)"); }
  }, 424242);
  </script></body></html>`;
}

/* ── icons ──────────────────────────────────────────────────────────── */

async function icons(browser) {
  const svg = await readFile(path.join(root, "src/app/icon.svg"), "utf8");
  const targets = [
    ["src/app/icon1.png", 192, false],
    ["src/app/apple-icon.png", 180, true],
    ["public/icon-192.png", 192, false],
    ["public/icon-512.png", 512, false],
    ["public/icon-maskable-512.png", 512, true],
  ];
  for (const [out, size, inset] of targets) {
    const p = await page(browser, size, size);
    // Maskable / apple: full-bleed background with the mark inset into the safe zone.
    const html = inset
      ? `<body style="margin:0;background:#04050a"><div class="frame" style="width:${size}px;height:${size}px;display:grid;place-items:center"><div style="width:${size * 0.72}px;height:${size * 0.72}px">${svg.replace(/<rect width="512" height="512" rx="112"[^>]*\/>/, "")}</div></div><style>svg{width:100%;height:100%}</style></body>`
      : `<body style="margin:0;background:transparent"><div class="frame" style="width:${size}px;height:${size}px">${svg}</div><style>svg{width:100%;height:100%;display:block}</style></body>`;
    await p.setContent(html);
    await (await p.$(".frame")).screenshot({ path: path.join(root, out), omitBackground: !inset });
    console.log("wrote", out);
    await p.close();
  }
}

/* ── run ────────────────────────────────────────────────────────────── */

const browser = await chromium.launch();
try {
  if (!only || only === "covers") {
    for (const c of covers) await shoot(browser, [1800, 945], coverHtml(c), c.file);
  }
  if (!only || only === "diagrams") {
    for (const d of diagrams) await shoot(browser, [1800, 1200], diagramHtml(d), d.file, { fullHeight: true });
  }
  if (!only || only === "social") {
    await shoot(browser, [1200, 630], socialHtml(), "src/app/opengraph-image.png");
    await writeFile(path.join(root, "src/app/twitter-image.png"), await readFile(path.join(root, "src/app/opengraph-image.png")));
    console.log("wrote src/app/twitter-image.png");
  }
  if (!only || only === "icons") await icons(browser);
} finally {
  await browser.close();
}
