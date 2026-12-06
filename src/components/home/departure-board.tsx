"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type BoardRow = {
  key: string;
  year: string;
  code: string;
  destination: string;
  status: string;
  /** Live row: status shows in amber. */
  warm?: boolean;
  title: string;
  text: string;
  meta: { label: string; value: string }[];
  caseStudy?: string;
  source?: string;
};

type BoardSet = {
  id: "departures" | "arrivals";
  title: string;
  arabic: string;
  tab: string;
  columns: [string, string, string, string];
  note: string;
  rows: BoardRow[];
};

const COLS = ["year", "code", "destination", "status"] as const;
type Col = (typeof COLS)[number];
const WIDTH: Record<Col, number> = {
  year: 4,
  code: 5,
  destination: 13,
  status: 9,
};
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const NBSP = " ";

function pad(text: string | undefined, length: number) {
  return (text ?? "").toUpperCase().padEnd(length, " ").slice(0, length);
}

const colWidth = (n: number) => `calc(${n} * (var(--tw) + 2px) - 2px)`;

/**
 * Split-flap board: Arrivals (shown first) are the teams I embedded with,
 * Departures the systems I built. The flap glyphs are driven imperatively (refs) so a set
 * change animates without re-rendering every tile; React owns the rest.
 */
export function DepartureBoard({
  departures,
  arrivals,
}: {
  departures: BoardRow[];
  arrivals: BoardRow[];
}) {
  const sets: BoardSet[] = useMemo(
    () => [
      {
        id: "arrivals",
        title: "Arrivals",
        arabic: "الوصول",
        tab: "Arrivals · roles",
        columns: ["Year", "From", "Origin", "Status"],
        note: "Arrivals are the teams I embedded with. Select one for details.",
        rows: arrivals,
      },
      {
        id: "departures",
        title: "Departures",
        arabic: "المغادرة",
        tab: "Departures · systems",
        columns: ["Year", "Flight", "Destination", "Status"],
        note: "Departures are the systems I built. Select one for details.",
        rows: departures,
      },
    ],
    [departures, arrivals],
  );

  const rowCount = Math.max(departures.length, arrivals.length);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const set = sets[active];

  // tiles.current[row][col] -> the flap elements of that cell
  const tiles = useRef<HTMLSpanElement[][][]>([]);
  const tokens = useRef(new WeakMap<HTMLSpanElement, object>());

  // The first set's glyphs are rendered into the HTML so the board reads
  // without JavaScript; after that only the refs change them.
  const initial = useMemo(
    () =>
      Array.from({ length: rowCount }, (_, i) =>
        COLS.map((col) => pad(arrivals[i]?.[col], WIDTH[col])),
      ),
    [arrivals, rowCount],
  );

  const flipTo = useCallback((rows: BoardRow[], scrambleAll: boolean) => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    tiles.current.forEach((cells, r) => {
      const row = rows[r];
      cells.forEach((cell, c) => {
        const col = COLS[c];
        const text = pad(row?.[col], WIDTH[col]);
        const base = r * 120 + [0, 70, 140, 260][c];
        cell.forEach((el, i) => {
          const target = text[i] === " " ? NBSP : text[i];
          const token = {};
          tokens.current.set(el, token);
          if (reduced) {
            el.textContent = target;
            return;
          }
          if (el.textContent === target && !(scrambleAll && target !== NBSP))
            return;
          let n = 3 + Math.floor(Math.random() * 5);
          const step = () => {
            if (tokens.current.get(el) !== token) return;
            el.classList.remove("is-flipping");
            void el.offsetWidth;
            el.classList.add("is-flipping");
            if (n-- > 0) {
              el.textContent =
                GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
              setTimeout(step, 58);
            } else {
              el.textContent = target;
            }
          };
          setTimeout(step, base + i * 24);
        });
      });
    });
  }, []);

  // Board settles once on load.
  useEffect(() => {
    flipTo(arrivals, true);
  }, [arrivals, flipTo]);

  function choose(index: number) {
    if (index === active) return;
    setActive(index);
    setOpen(null);
    flipTo(sets[index].rows, false);
  }

  return (
    <section
      id="projects"
      className="wrap board scroll-mt-20"
      aria-labelledby="board-title"
    >
      <div className="hairline flex flex-wrap items-center justify-between gap-4 py-5">
        <div className="flex items-baseline gap-3.5">
          <h2
            id="board-title"
            className="text-[1.375rem] font-medium tracking-[-0.01em] text-ink"
          >
            {set.title}
          </h2>
          <span lang="ar" dir="rtl" className="text-[1.2rem] text-ink-faint">
            {set.arabic}
          </span>
        </div>
        <div
          className="flex gap-0.5 rounded-full bg-[var(--surface-soft)] p-[3px]"
          role="group"
          aria-label="Board"
        >
          {sets.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={i === active}
              onClick={() => choose(i)}
              className={cn(
                "min-h-[38px] rounded-full px-4 text-sm font-medium transition-colors",
                i === active
                  ? "bg-ink text-page"
                  : "text-ink-faint hover:text-ink",
              )}
            >
              {s.tab}
            </button>
          ))}
        </div>
      </div>

      <div
        className="flex gap-[calc(var(--fs)*1.1)] pb-2.5 text-xs text-ink-faint max-[560px]:gap-2.5"
        aria-hidden="true"
      >
        {COLS.map((col, c) => (
          <span
            key={col}
            className={cn(
              "flex-none",
              (col === "code" || col === "status") && "max-[560px]:hidden",
            )}
            style={{
              width: colWidth(WIDTH[col]),
              ...(col === "status"
                ? {
                    marginLeft: "auto",
                    marginRight: "calc(28px + var(--fs) * 1.1)",
                  }
                : {}),
            }}
          >
            {set.columns[c]}
          </span>
        ))}
      </div>

      <ul className="hairline">
        {Array.from({ length: rowCount }, (_, r) => {
          const row = set.rows[r];
          const isOpen = open === r && Boolean(row);
          return (
            <li
              key={r}
              className={cn(
                "board-row border-b border-border",
                row?.warm && "is-warm",
                isOpen && "is-open",
              )}
            >
              <button
                type="button"
                disabled={!row}
                aria-expanded={isOpen}
                aria-controls={`board-detail-${r}`}
                onClick={() => setOpen(isOpen ? null : r)}
                className="block w-full cursor-pointer py-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt disabled:cursor-default"
              >
                <span className="flex items-center gap-[calc(var(--fs)*1.1)] max-[560px]:gap-2.5">
                  {COLS.map((col, c) => (
                    <span
                      key={col}
                      aria-hidden="true"
                      className={cn(
                        "flap-cell",
                        col === "status" && "flap-status ml-auto",
                        col === "code" && "flap-code",
                      )}
                    >
                      {Array.from(initial[r][c]).map((ch, i) => (
                        <span
                          key={i}
                          className="flap"
                          ref={(el) => {
                            if (!el) return;
                            tiles.current[r] ??= [];
                            tiles.current[r][c] ??= [];
                            tiles.current[r][c][i] = el;
                          }}
                        >
                          {ch === " " ? NBSP : ch}
                        </span>
                      ))}
                    </span>
                  ))}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "board-sign w-7 flex-none text-center text-[22px] font-light leading-none text-ink-faint max-[560px]:ml-auto max-[560px]:w-4",
                      !row && "invisible",
                    )}
                  >
                    +
                  </span>
                </span>
                {row ? (
                  <span
                    aria-hidden="true"
                    className="board-blurb mt-2 block text-[0.95rem] leading-snug text-ink-soft"
                  >
                    {row.text}
                  </span>
                ) : null}
                <span className="sr-only">
                  {row
                    ? `${row.year}, ${row.title}, ${row.status.toLowerCase()}`
                    : ""}
                </span>
              </button>
              <div id={`board-detail-${r}`} className="board-detail">
                <div className="overflow-hidden" inert={!isOpen}>
                  {row ? (
                    <div className="grid gap-x-12 gap-y-4 pb-8 pt-1.5 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:pl-[calc(var(--tw)*4+6px+var(--fs)*1.1)]">
                      <div>
                        <h3 className="mb-2 text-xl font-medium text-ink">
                          {row.title}
                        </h3>
                        <p className="max-w-[60ch] leading-relaxed text-ink-faint">
                          {row.text}
                        </p>
                        {row.caseStudy || row.source ? (
                          <div className="mt-3.5 flex flex-wrap gap-5 text-[0.95rem] font-medium">
                            {row.caseStudy ? (
                              <Link
                                href={row.caseStudy}
                                className="border-b border-[color-mix(in_srgb,var(--amber-accent)_40%,transparent)] text-[var(--amber-accent)] hover:border-[var(--amber-accent)]"
                              >
                                Read the case study →
                              </Link>
                            ) : null}
                            {row.source ? (
                              <a
                                href={row.source}
                                target="_blank"
                                rel="noreferrer"
                                className="text-ink-soft hover:text-ink"
                              >
                                Source on GitHub ↗
                                <span className="sr-only">
                                  {" "}
                                  (opens in a new tab)
                                </span>
                              </a>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                      <dl className="grid content-start gap-3 text-sm">
                        {row.meta.map((m) => (
                          <div key={m.label}>
                            <dt className="mb-0.5 text-ink-faint">{m.label}</dt>
                            <dd className="text-ink">{m.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-[0.8rem] text-ink-faint">{set.note}</p>
    </section>
  );
}
