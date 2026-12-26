import Link from "next/link";
import { Section } from "@/components/layout/section";
import { ProjectShowcase } from "@/components/project/project-showcase";
import { featuredProjects, projects } from "@/data/projects";

export function SelectedWorkSection() {
  return (
    <Section
      id="work"
      eyebrow="02 / Work"
      title="Selected Work"
      description="Four projects across AI-powered learning, realtime communication, Web3 banking, and event-driven commerce."
    >
      <ProjectShowcase projects={featuredProjects} />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          {projects.length} projects · 2026
        </p>
        <Link
          href="/projects"
          className="inline-flex min-h-10 items-center gap-2 border border-border px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          All projects
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </Section>
  );
}
