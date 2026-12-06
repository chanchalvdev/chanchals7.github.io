"use client";

import { useEffect, useState } from "react";
import { Globe2 } from "lucide-react";
import {
  type VisitStats,
  countryFlag,
  countryName,
  fillDays,
  getVisitStats,
} from "@/lib/visits";
import { cn } from "@/lib/utils";

const RANGES = [7, 30, 90] as const;

function BarList({
  title,
  rows,
}: {
  title: string;
  rows: { key: string; label: string; visits: number }[];
}) {
  const max = Math.max(1, ...rows.map((r) => r.visits));
  return (
    <div className="rounded-xl border border-ink/10 bg-surface p-5 shadow-soft">
      <h3 className="mb-4 font-mono text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink/36">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-ink/44">No data yet.</p>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((r) => (
            <li key={r.key} className="text-sm">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-ink/70">{r.label}</span>
                <span className="font-mono text-xs text-ink/50">{r.visits}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-page">
                <div className="h-full rounded-full bg-cobalt" style={{ width: `${(r.visits / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Visitor stats (admin) ───────────────────────────────────────────────────
export function VisitorStats() {
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);
  const [stats, setStats] = useState<VisitStats | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    setStats(undefined);
    getVisitStats(days).then((s) => {
      if (!cancelled) setStats(s);
    });
    return () => {
      cancelled = true;
    };
  }, [days]);

  const series = stats ? fillDays(stats.byDay, days) : [];
  const peak = Math.max(1, ...series.map((d) => d.visits));

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-ink">Visitors</h2>
        <div className="flex gap-1 rounded-xl border border-ink/10 bg-surface p-1">
          {RANGES.map((r) => (
            <button
              key={r}
              onClick={() => setDays(r)}
              aria-pressed={days === r}
              className={cn(
                "h-8 rounded-lg px-3 text-sm font-semibold transition",
                days === r ? "bg-ink text-page" : "text-ink/50 hover:text-ink",
              )}
            >
              {r} days
            </button>
          ))}
        </div>
      </div>

      {stats === undefined ? (
        <div className="rounded-xl border border-ink/10 bg-surface p-8 text-center text-sm text-ink/44">
          Loading visitors…
        </div>
      ) : stats === null ? (
        <div className="rounded-xl border border-ink/10 bg-surface p-8 text-center text-sm text-ink/50">
          Couldn&apos;t load visitor stats. Run the <span className="font-mono">site_visits</span> migration in Supabase first.
        </div>
      ) : stats.visits === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-ink/10 bg-surface py-14 text-center">
          <Globe2 className="size-6 text-ink/30" aria-hidden="true" />
          <p className="text-sm text-ink/50">No visits recorded in this period yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Page views", value: stats.visits },
              { label: "Unique visitors (per day)", value: stats.visitors },
              { label: "Countries", value: stats.countries },
            ].map((s) => (
              <div key={s.label} className="rounded-xl border border-ink/10 bg-surface p-5 shadow-soft">
                <p className="text-2xl font-bold text-ink">{s.value}</p>
                <p className="text-sm text-ink/44">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-ink/10 bg-surface p-5 shadow-soft">
            <h3 className="mb-4 font-mono text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink/36">
              Views per day
            </h3>
            <div className="flex h-28 items-end gap-px" role="img" aria-label="Page views per day">
              {series.map((d) => (
                <div
                  key={d.day}
                  title={`${d.day}: ${d.visits}`}
                  className="flex-1 rounded-t-sm bg-cobalt/80"
                  style={{ height: `${Math.max(d.visits ? 4 : 1, (d.visits / peak) * 100)}%`, opacity: d.visits ? 1 : 0.2 }}
                />
              ))}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <BarList
              title="Countries"
              rows={stats.byCountry.map((c) => ({
                key: c.country,
                label: `${countryFlag(c.country)}  ${countryName(c.country)}`,
                visits: c.visits,
              }))}
            />
            <BarList
              title="Cities"
              rows={stats.byCity.map((c) => ({
                key: `${c.city}-${c.country}`,
                label: `${c.city}${c.country ? `, ${countryName(c.country)}` : ""}`,
                visits: c.visits,
              }))}
            />
            <BarList
              title="Top pages"
              rows={stats.byPath.map((p) => ({ key: p.path, label: p.path, visits: p.visits }))}
            />
            <BarList
              title="Referrers"
              rows={stats.byReferrer.map((r) => ({ key: r.referrer, label: r.referrer, visits: r.visits }))}
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-ink/10 bg-surface shadow-soft">
            <h3 className="border-b border-ink/8 px-5 py-3.5 font-mono text-[0.65rem] font-bold uppercase tracking-[0.14em] text-ink/36">
              Recent visits
            </h3>
            <ul className="divide-y divide-ink/6">
              {stats.recent.map((v, i) => (
                <li key={`${v.at}-${i}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-3 text-sm">
                  <span className="text-ink/70">
                    {countryFlag(v.country)} {[v.city, countryName(v.country)].filter(Boolean).join(", ")}
                  </span>
                  <span className="font-mono text-xs text-cobalt">{v.path}</span>
                  <span className="text-xs text-ink/40">
                    {v.device}
                    {v.referrer ? ` · from ${v.referrer}` : ""}
                  </span>
                  <span className="ml-auto text-xs text-ink/36">{new Date(v.at).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
