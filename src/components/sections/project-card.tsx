import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight, Lock } from "lucide-react";
import type { Project } from "@/content/portfolio";
import { PALETTE, projectTone } from "@/lib/latent/scenes";

/**
 * One project on the archive page: a translucent panel with the project's
 * cluster colour (security red, AI blue, platform amber) as its signal.
 */
export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const isRestricted = Boolean(project.confidential);
  const [name, subtitle] = project.title.split(" — ");
  const tone = { "--c": PALETTE[projectTone(project.category)] } as CSSProperties;

  return (
    <article className="tile tile-hover group flex h-full flex-col p-6 sm:p-7" style={tone}>
      <div className="flex items-center justify-between gap-3">
        <p className="lbl flex items-center gap-2.5 text-ink-faint">
          <span
            className="size-1.5 rounded-full bg-[var(--c)] shadow-[0_0_10px_2px_var(--c)]"
            aria-hidden="true"
          />
          {String(index + 1).padStart(2, "0")} · {project.category} · {project.year}
        </p>
        {isRestricted ? (
          <span className="lbl inline-flex items-center gap-1 text-ink-faint">
            <Lock className="size-3" aria-hidden="true" />
            NDA
          </span>
        ) : null}
      </div>

      <h3 className="mt-5 text-2xl font-semibold leading-tight tracking-[-0.035em] text-ink sm:text-[1.75rem]">{name}</h3>
      {subtitle ? <p className="mt-1 text-sm text-[var(--c)]">{subtitle}</p> : null}
      <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{project.description}</p>

      <dl className="mt-6 grid grid-cols-3 gap-3">
        {project.metrics.slice(0, 3).map((metric) => (
          <div key={metric.label} className="flex flex-col-reverse gap-1 border-t border-border pt-2.5">
            <dt className="font-mono text-[0.62rem] uppercase leading-snug tracking-[0.05em] text-ink-faint">
              {metric.label}
            </dt>
            <dd className="font-display text-lg font-medium tracking-[-0.02em] text-ink">{metric.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-5 font-mono text-[0.7rem] leading-relaxed text-ink-faint">{project.stack.slice(0, 7).join(" · ")}</p>

      <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3 pt-7">
        {project.caseStudyReady ? (
          <Link href={`/projects/${project.slug}/`} className="btn-primary min-h-10 px-4 text-sm">
            Read case study
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
        {!isRestricted && project.links.github ? (
          <a href={project.links.github} target="_blank" rel="noreferrer" className="btn-ghost text-sm">
            Source ↗
          </a>
        ) : null}
        {isRestricted ? <span className="font-mono text-xs text-ink-faint">Client work · details on request</span> : null}
      </div>
    </article>
  );
}
