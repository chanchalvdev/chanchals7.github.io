import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/seo/json-ld";
import { ProjectList } from "@/components/sections/project-list";
import { projects } from "@/content/portfolio";
import { absoluteUrl } from "@/lib/site";
import { PERSON_ID, breadcrumbSchema, graph } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Case studies from Chanchal Verma across agentic AI systems, LLM and RAG products, secure AI platforms, backend systems, and frontend architecture.",
  alternates: { canonical: "/projects/" },
  openGraph: {
    title: "Projects | Chanchal Verma",
    description:
      "Case studies across agentic AI systems, LLM products, secure AI platforms, and frontend architecture.",
    url: absoluteUrl("/projects/"),
    type: "website",
  },
};

export default function ProjectsPage() {
  return (
    <>
      <JsonLd
        data={graph(
          {
            "@type": "CollectionPage",
            "@id": `${absoluteUrl("/projects/")}#collection`,
            url: absoluteUrl("/projects/"),
            name: "Projects — Chanchal Verma",
            description: metadata.description,
            about: { "@id": PERSON_ID },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: projects.length,
              itemListElement: projects.map((project, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: project.title,
                url: absoluteUrl(`/projects/${project.slug}/`),
              })),
            },
          },
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects/" },
          ]),
        )}
      />
      <PageShell>
        <PageHeader
          back={{ href: "/", label: "Back home" }}
          label={`Work archive · ${projects.length} clusters`}
          title="Agents and platforms,"
          accent="shipped."
          lede="Case studies of AI agents, RAG pipelines, and the backends and interfaces around them, built end to end and run in production. Red is security work, blue is AI, amber is the platform underneath."
        />
        <ProjectList projects={projects} />
      </PageShell>
    </>
  );
}
