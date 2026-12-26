import Link from "next/link";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import { ProjectActions } from "./project-actions";
import { ProjectCover } from "./project-cover";
import { ProjectMetrics } from "./project-metrics";

type ProjectCardProps = {
  project: Project;
  index: number;
  className?: string;
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";

export function FeaturedProjectCard({ project, index }: { project: Project; index: number }) {
  const caseStudyHref = `/projects/${project.slug}`;

  return (
    <article className="group grid grid-cols-[minmax(0,1fr)] overflow-hidden border border-border bg-card/40 transition-colors hover:border-foreground/25 lg:grid-cols-[1.08fr_1fr]">
      <div className="flex min-w-0 flex-col border-b border-border lg:border-b-0 lg:border-r">
        <Link href={caseStudyHref} tabIndex={-1} aria-hidden="true" className="relative block">
          <ProjectCover
            project={project}
            index={index}
            priority
            sizes="(min-width: 1024px) 620px, 100vw"
            className="aspect-[16/10]"
          />
        </Link>

        <div className="flex flex-1 flex-col justify-between gap-4 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            <span>
              <span className="text-accent-foreground">{String(index + 1).padStart(2, "0")}</span> /
              Featured · {project.category}
            </span>
            <span>{project.period}</span>
          </div>
          <h3 className="text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl lg:text-[2.65rem] lg:leading-[1.05]">
            <Link
              href={caseStudyHref}
              className="underline-offset-[6px] decoration-accent decoration-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {project.name}
            </Link>
          </h3>
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-between gap-8 p-6 sm:p-8">
        <p className="max-w-xl text-base leading-7 text-muted-foreground">
          {project.shortDescription}
        </p>

        <div className="space-y-6">
          <ProjectMetrics metrics={project.metrics} compact />
          <p className="font-mono text-[11px] uppercase leading-6 tracking-[0.16em] text-muted-foreground">
            {project.technologies.join(" · ")}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href={caseStudyHref}
              className="inline-flex min-h-10 items-center justify-center gap-2 border border-foreground bg-foreground px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-background transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Read case study
              <span aria-hidden="true">→</span>
            </Link>
            <ProjectActions project={project} variant="compact" />
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectCard({ project, index, className }: ProjectCardProps) {
  const caseStudyHref = `/projects/${project.slug}`;

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden border border-border bg-card/40 transition-colors hover:border-foreground/25",
        className,
      )}
    >
      <Link href={caseStudyHref} tabIndex={-1} aria-hidden="true" className="relative block">
        <ProjectCover
          project={project}
          index={index}
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="aspect-[16/10] border-b border-border"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-5 p-5 sm:p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <span>
              <span className="text-accent-foreground">{String(index + 1).padStart(2, "0")}</span> /{" "}
              {project.category}
            </span>
            <span>{project.year}</span>
          </div>
          <h3 className="text-2xl font-semibold tracking-tight text-foreground">
            <Link
              href={caseStudyHref}
              className="underline-offset-4 decoration-accent decoration-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {project.name}
            </Link>
          </h3>
          <p className="text-sm leading-6 text-muted-foreground">{project.shortDescription}</p>
        </div>

        <ProjectMetrics metrics={project.metrics} compact />

        <div className="mt-auto space-y-4 border-t border-border/70 pt-4">
          <p className="font-mono text-[10px] uppercase leading-5 tracking-[0.16em] text-muted-foreground">
            {project.technologies.slice(0, 5).join(" · ")}
            {project.technologies.length > 5
              ? ` · +${project.technologies.length - 5}`
              : ""}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <Link
              href={caseStudyHref}
              className={cn(
                "inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-foreground transition-colors hover:text-accent",
                focusRing,
              )}
            >
              Case study
              <span aria-hidden="true">→</span>
            </Link>
            <ProjectActions project={project} variant="compact" />
          </div>
        </div>
      </div>
    </article>
  );
}
