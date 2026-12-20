"use client";

import Link from "next/link";
import type { HomeData } from "@/lib/home-data";
import s from "./home.module.css";

/**
 * Selected work. Hovering, focusing or clicking a project pulls its cluster
 * into the middle of the field and shows its detail card.
 */
export function WorkSection({
  projects,
  active,
  onActive,
}: {
  projects: HomeData["projects"];
  active: number;
  onActive: (index: number) => void;
}) {
  const p = projects[active] ?? projects[0];
  if (!p) return null;

  return (
    <section id="projects" data-scene="work" className={s.work} aria-labelledby="work-title">
      <div>
        <p className={s.label}>{projects.length} clusters · built from zero, then attacked</p>
        <h2 id="work-title" className={s.h2}>
          Selected <em>work.</em>
        </h2>
        <ol className={s.workList}>
          {projects.map((pr, i) => (
            <li key={pr.slug}>
              <button
                type="button"
                className={i === active ? s.workOn : undefined}
                aria-pressed={i === active}
                aria-controls="work-detail"
                onPointerEnter={() => onActive(i)}
                onFocus={() => onActive(i)}
                onClick={() => onActive(i)}
              >
                <span className={s.wIdx}>{String(i + 1).padStart(2, "0")}</span>
                <span className={s.wName}>{pr.name}</span>
                <span className={`${s.wYear} ${pr.live ? s.live : ""}`}>{pr.live ? "Live" : pr.year}</span>
              </button>
            </li>
          ))}
        </ol>
        <Link href="/projects/" className={s.allWork}>
          All projects →
        </Link>
      </div>

      <article id="work-detail" className={s.detail} aria-live="polite">
        <p className={s.label}>
          {p.category} · {p.subtitle}
        </p>
        <h3>{p.name}</h3>
        <p className={s.body}>{p.description}</p>
        {p.metrics.length ? (
          <dl className={s.metrics}>
            {p.metrics.slice(0, 3).map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        <p className={s.stack}>{p.stack.slice(0, 6).join(" · ")}</p>
        <div className={s.row}>
          {p.href ? (
            <Link className={`btn-primary ${s.small}`} href={p.href}>
              Read the case study
            </Link>
          ) : (
            <span className={s.private}>Private client work</span>
          )}
          {p.source ? (
            <a className="btn-ghost" href={p.source} target="_blank" rel="noreferrer">
              Source ↗
            </a>
          ) : null}
        </div>
      </article>
    </section>
  );
}
