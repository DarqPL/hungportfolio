import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { JsonLd } from "@/components/json-ld";
import { ProjectActions } from "@/components/project/project-actions";
import { ProjectCover } from "@/components/project/project-cover";
import { ProjectMetrics } from "@/components/project/project-metrics";
import { profile } from "@/data/profile";
import { getProjectBySlug, projects, type ProjectStatus } from "@/data/projects";
import { absoluteUrl, createMetadata } from "@/lib/seo";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

const statusLabels: Record<ProjectStatus, string> = {
  planned: "Planned",
  "in-progress": "In progress",
  shipped: "Shipped",
  archived: "Archived",
};

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return createMetadata({ title: "Project Not Found", path: `/projects/${slug}` });
  }

  return createMetadata({
    title: project.name,
    socialTitle: `${project.name} — ${project.category} · ${profile.asciiName}`,
    description: project.shortDescription,
    path: `/projects/${project.slug}`,
    image: project.ogImage
      ? {
          url: project.ogImage,
          width: project.coverImage?.width ?? 1600,
          height: project.coverImage?.height ?? 1000,
          alt: project.coverImage?.alt ?? project.name,
        }
      : undefined,
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const currentIndex = projects.findIndex((item) => item.slug === project.slug);
  const nextProject = projects.length > 1 ? projects[(currentIndex + 1) % projects.length] : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.longDescription,
    url: absoluteUrl(`/projects/${project.slug}`),
    dateCreated: project.year,
    programmingLanguage: project.technologies,
    ...(project.repositoryUrl ? { codeRepository: project.repositoryUrl } : {}),
    ...(project.liveDemoUrl ? { sameAs: [project.liveDemoUrl] } : {}),
  };

  return (
    <main>
      <JsonLd data={jsonLd} />
      <Container className="py-12 sm:py-16">
        <Link
          href="/#work"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span aria-hidden="true">←</span>
          Back to selected work
        </Link>

        <header className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px] lg:items-end">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
                {String(currentIndex + 1).padStart(2, "0")} / {project.category}
              </span>
              <span aria-hidden="true" className="text-border">
                /
              </span>
              <span>{project.period}</span>
            </div>
            <h1 className="text-5xl font-semibold tracking-[-0.04em] text-foreground sm:text-7xl">
              {project.name}
            </h1>
            <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
              {project.longDescription}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:justify-end">
            <ProjectActions project={project} />
          </div>
        </header>

        <div className="group mt-10 overflow-hidden border border-border">
          <ProjectCover
            project={project}
            index={currentIndex}
            priority
            sizes="(min-width: 1280px) 1152px, 100vw"
            className="aspect-[16/10]"
          />
        </div>

        <ProjectMetrics metrics={project.metrics} className="mt-10" />

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
          <div className="space-y-12">
            {project.contribution ? (
              <section
                aria-labelledby="contribution-title"
                className="border-l-2 border-accent bg-card/50 px-5 py-5 sm:px-6 sm:py-6"
              >
                <h2
                  id="contribution-title"
                  className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground"
                >
                  My contribution
                </h2>
                <p className="mt-3 text-base leading-7 text-foreground">{project.contribution}</p>
              </section>
            ) : null}

            {project.features.length > 0 ? (
              <section aria-labelledby="features-title">
                <div className="flex items-baseline justify-between gap-4 border-b border-border pb-4">
                  <h2
                    id="features-title"
                    className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                  >
                    What it does
                  </h2>
                  <span className="shrink-0 font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    {String(project.features.length).padStart(2, "0")} highlights
                  </span>
                </div>
                <ul className="divide-y divide-border/70">
                  {project.features.map((feature, index) => (
                    <li
                      key={feature}
                      className="grid grid-cols-[28px_1fr] gap-3 py-4 text-[15px] leading-7 text-muted-foreground sm:text-base"
                    >
                      <span className="pt-0.5 font-mono text-xs text-accent-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {project.architectureNotes.length > 0 ? (
              <section aria-labelledby="architecture-title">
                <div className="border-b border-border pb-4">
                  <h2
                    id="architecture-title"
                    className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                  >
                    Architecture &amp; engineering
                  </h2>
                </div>
                <ul className="mt-5 space-y-4">
                  {project.architectureNotes.map((note) => (
                    <li
                      key={note}
                      className="border-l border-border pl-4 text-[15px] leading-7 text-muted-foreground"
                    >
                      {note}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <aside className="border border-border bg-card p-5 lg:sticky lg:top-24">
            <dl className="space-y-5 text-sm">
              <div>
                <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                  Role
                </dt>
                <dd className="mt-1 text-foreground">{project.role}</dd>
              </div>
              {project.team ? (
                <div>
                  <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    Team
                  </dt>
                  <dd className="mt-1 text-foreground">{project.team}</dd>
                </div>
              ) : null}
              <div>
                <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                  Period
                </dt>
                <dd className="mt-1 text-foreground">{project.period}</dd>
              </div>
              <div>
                <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                  Status
                </dt>
                <dd className="mt-1 text-foreground">{statusLabels[project.status]}</dd>
                {project.statusNote ? (
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{project.statusNote}</p>
                ) : null}
              </div>
              <div>
                <dt className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                  Stack
                </dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {project.technologies.map((technology) => (
                    <span
                      key={technology}
                      className="border border-border px-2 py-1 font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground"
                    >
                      {technology}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            <div className="mt-6 border-t border-border pt-5">
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                Links
              </p>
              <div className="mt-3">
                <ProjectActions project={project} />
              </div>
            </div>
          </aside>
        </div>

        {nextProject ? (
          <nav
            aria-label="Next project"
            className="mt-16 flex flex-col gap-6 border-t border-border pt-8 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Next project · {nextProject.category}
              </p>
              <Link
                href={`/projects/${nextProject.slug}`}
                className="mt-2 inline-flex items-center gap-3 text-3xl font-semibold tracking-tight text-foreground underline-offset-[6px] decoration-accent decoration-2 transition-colors hover:text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-4xl"
              >
                {nextProject.name}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
            <Link
              href="/projects"
              className="inline-flex min-h-10 shrink-0 items-center gap-2 self-start border border-border px-4 font-mono text-xs uppercase tracking-[0.1em] text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:self-auto"
            >
              All projects
            </Link>
          </nav>
        ) : null}
      </Container>
    </main>
  );
}
