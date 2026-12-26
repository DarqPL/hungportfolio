import type { Project } from "@/data/projects";
import { FeaturedProjectCard, ProjectCard } from "./project-card";

type ProjectShowcaseProps = {
  projects: Project[];
};

export function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  if (projects.length === 0) {
    return null;
  }

  const [lead, ...rest] = projects;

  return (
    <div className="space-y-4">
      <FeaturedProjectCard project={lead} index={0} />
      {rest.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={index + 1}
              className={
                rest.length === 3 && index === 2 ? "sm:col-span-2 lg:col-span-1" : undefined
              }
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
