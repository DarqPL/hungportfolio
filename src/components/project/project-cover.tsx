import Image from "next/image";
import type { Project, ProjectStatus } from "@/data/projects";
import { cn } from "@/lib/utils";

type ProjectCoverProps = {
  project: Project;
  index: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

const statusLabels: Record<ProjectStatus, string> = {
  planned: "Planned",
  "in-progress": "In progress",
  shipped: "Shipped",
  archived: "Archived",
};

export function ProjectCover({
  project,
  index,
  className,
  sizes = "(min-width: 1024px) 640px, 100vw",
  priority = false,
}: ProjectCoverProps) {
  if (project.coverImage) {
    return (
      <div className={cn("relative w-full overflow-hidden bg-card", className)}>
        <Image
          src={project.coverImage.src}
          alt={project.coverImage.alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  return (
    <div className={cn("relative w-full overflow-hidden bg-card", className)}>
      <div aria-hidden="true" className="project-cover-grid absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-accent/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-background/75 via-background/20 to-transparent"
      />
      <div className="relative flex h-full flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            {project.category}
          </span>
          <span>{project.year}</span>
        </div>
        <span
          aria-hidden="true"
          className="self-end font-mono text-6xl font-semibold leading-none tracking-[-0.08em] text-foreground/15 sm:text-8xl"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="flex min-w-0 items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          <span className="min-w-0 truncate">{project.technologies.slice(0, 3).join(" · ")}</span>
          <span className="shrink-0 border border-border bg-background/70 px-2 py-1 text-foreground">
            {statusLabels[project.status]}
          </span>
        </div>
      </div>
    </div>
  );
}
