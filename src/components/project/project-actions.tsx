import type { Project } from "@/data/projects";

type ProjectActionsProps = {
  project: Project;
  variant?: "default" | "compact";
};

export function ProjectActions({ project, variant = "default" }: ProjectActionsProps) {
  const repositories =
    project.repositoryLinks && project.repositoryLinks.length > 0
      ? project.repositoryLinks
      : project.repositoryUrl
        ? [{ label: "Source code", href: project.repositoryUrl }]
        : [];

  const links = [
    ...(project.liveDemoUrl
      ? [
          {
            label: project.liveDemoLabel ?? "Live demo",
            href: project.liveDemoUrl,
            primary: true,
          },
        ]
      : []),
    ...(project.extraLinks ?? []).map((link) => ({
      label: link.label,
      href: link.href,
      primary: false,
    })),
    ...repositories.map((repo) => ({ label: repo.label, href: repo.href, primary: false })),
  ];

  if (links.length === 0) {
    return null;
  }

  if (variant === "compact") {
    return (
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.1em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {link.label}
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noreferrer"
          className={
            link.primary
              ? "inline-flex min-h-10 items-center justify-center border border-foreground bg-foreground px-4 font-mono text-xs uppercase tracking-[0.1em] text-background transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              : "inline-flex min-h-10 items-center justify-center border border-border px-4 font-mono text-xs uppercase tracking-[0.1em] text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          }
        >
          {link.label}
        </a>
      ))}
    </div>
  );
}
