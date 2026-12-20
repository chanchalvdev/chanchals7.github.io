import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { ArrowUpRight, Code2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/seo/json-ld";
import { projects } from "@/content/portfolio";
import { PALETTE, projectTone } from "@/lib/latent/scenes";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbSchema, graph, projectSchema } from "@/lib/structured-data";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return { title: "Project not found" };
  }

  const url = absoluteUrl(`/projects/${project.slug}/`);

  return {
    title: project.title,
    description: project.description,
    keywords: project.stack,
    alternates: { canonical: `/projects/${project.slug}/` },
    openGraph: {
      title: `${project.title} | Chanchal Verma`,
      description: project.description,
      url,
      type: "article",
      ...(project.coverImage ? { images: [{ url: project.coverImage }] } : {}),
    },
  };
}

const narrative = [
  { key: "challenge", label: "The problem" },
  { key: "solution", label: "What I built" },
  { key: "impact", label: "Why it matters" },
] as const;

export default async function ProjectCaseStudy({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) notFound();

  const [name, subtitle] = project.title.split(" — ");
  const tone = { "--c": PALETTE[projectTone(project.category)] } as CSSProperties;

  return (
    <>
      <JsonLd
        data={graph(
          projectSchema(project),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects/" },
            { name: project.title, path: `/projects/${project.slug}/` },
          ]),
        )}
      />
      <PageShell>
        <article style={tone}>
          <PageHeader
            back={{ href: "/#projects", label: "Back to projects" }}
            label={`${project.category} case study · ${project.year}`}
            title={name}
            accent={subtitle}
            lede={project.description}
          />

          {project.coverImage ? (
            <div className="wrap mt-12">
              <figure className="tile">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.coverImage}
                  alt={`${name}: title card`}
                  width={1800}
                  height={945}
                  className="block h-auto w-full"
                />
              </figure>
            </div>
          ) : null}

          <dl className="wrap mt-4 grid gap-4 sm:grid-cols-3">
            {project.metrics.map((metric) => (
              <div key={metric.label} className="tile flex flex-col-reverse gap-2 p-6">
                <dt className="lbl text-ink-faint">{metric.label}</dt>
                <dd className="font-display text-4xl font-medium tracking-[-0.04em] text-[var(--c)]">{metric.value}</dd>
              </div>
            ))}
          </dl>

          <div className="wrap mt-16 grid gap-12 lg:grid-cols-12">
            <div className="grid content-start gap-12 lg:col-span-8">
              {narrative.map(({ key, label }, i) => (
                <section key={key} aria-labelledby={`cs-${key}`}>
                  <h2 id={`cs-${key}`} className="lbl flex items-center gap-3 text-ink-faint">
                    <span className="text-[var(--c)]">0{i + 1}</span>
                    {label}
                  </h2>
                  <p className="mt-4 text-[1.15rem] leading-relaxed text-ink">{project[key]}</p>
                </section>
              ))}

              <section aria-labelledby="cs-results" className="hairline pt-10">
                <h2 id="cs-results" className="lbl flex items-center gap-3 text-ink-faint">
                  <span className="text-[var(--c)]">04</span>
                  Results
                </h2>
                <ul className="mt-5 grid gap-4">
                  {project.results.map((result) => (
                    <li key={result} className="flex gap-4 text-[1.05rem] leading-relaxed text-ink-soft">
                      <span
                        className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[var(--c)] shadow-[0_0_10px_2px_var(--c)]"
                        aria-hidden="true"
                      />
                      <span>{result}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <aside className="grid h-fit gap-4 lg:sticky lg:top-28 lg:col-span-4">
              <div className="tile p-6">
                <h2 className="lbl text-ink-faint">Stack</h2>
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {project.stack.map((item) => (
                    <li key={item} className="chip">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="tile p-6">
                <h2 className="lbl text-ink-faint">Links</h2>
                <div className="mt-4 grid gap-3">
                  {project.links.github && !project.confidential ? (
                    <a href={project.links.github} target="_blank" rel="noreferrer" className="btn-primary">
                      <Code2 className="size-4" aria-hidden="true" />
                      View on GitHub
                    </a>
                  ) : null}
                  {project.links.demo ? (
                    <a href={project.links.demo} className="btn-ghost w-fit">
                      Request a demo
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
                <p className="mt-4 text-sm leading-6 text-ink-faint">
                  Some production details are summarised to respect employer and client confidentiality.
                </p>
              </div>
            </aside>
          </div>

          {project.detailImage ? (
            <section aria-labelledby="cs-arch" className="wrap mt-16">
              <h2 id="cs-arch" className="lbl text-ink-faint">
                Architecture
              </h2>
              <figure className="tile mt-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.detailImage}
                  alt={`${name}: system architecture`}
                  loading="lazy"
                  className="block h-auto w-full"
                />
              </figure>
            </section>
          ) : null}
        </article>
      </PageShell>
    </>
  );
}
