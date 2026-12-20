import type { Project } from "@/content/portfolio";
import { ProjectCard } from "@/components/sections/project-card";
import { Reveal } from "@/components/ui/reveal";

/** Every project, best first, as a two-column grid of cards. */
export function ProjectList({ projects }: { projects: Project[] }) {
  const ordered = [...projects].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || b.sortScore - a.sortScore,
  );

  return (
    <section id="projects" aria-label="All projects" className="wrap mt-14">
      <ol className="grid items-stretch gap-4 md:grid-cols-2">
        {ordered.map((project, i) => (
          <Reveal as="li" key={project.slug} delay={(i % 2) * 80}>
            <ProjectCard project={project} index={i} />
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
