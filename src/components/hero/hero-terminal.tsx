import Link from "next/link";

const projectDirs = [
  { name: "zalo-lich-am", slug: "zalo-lich-am" },
  { name: "learne", slug: "learne" },
  { name: "connection-app", slug: "connection-app" },
  { name: "defi-banking", slug: "defi-banking" },
  { name: "d4c-clothing-shop", slug: "d4c-clothing-shop" },
];

const liveProjects = [
  { label: "Bot Lịch Âm", href: "https://licham.connection-app.online" },
  { label: "LearnE", href: "https://learne.connection-app.online" },
  { label: "ConnectionApp", href: "https://connection-app-murex.vercel.app" },
  { label: "DeFi Banking", href: "https://defi-banking-ac.vercel.app" },
];

export function HeroTerminal() {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -top-10 h-44 rounded-full bg-accent/10 blur-3xl"
      />
      <div className="relative overflow-hidden border border-border bg-card/70">
        <div className="flex items-center justify-between gap-3 border-b border-border bg-secondary/40 px-4 py-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-accent/90" />
            <span className="size-2.5 rounded-full border border-border bg-background" />
            <span className="size-2.5 rounded-full border border-border bg-background" />
          </div>
          <span className="font-mono text-xs uppercase tracking-[0.1em] text-muted-foreground">
            darqpl@portfolio — zsh
          </span>
          <span className="hidden items-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] text-accent-foreground sm:inline-flex">
            <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
            online
          </span>
        </div>

        <div className="space-y-4 p-4 font-mono text-xs leading-5 sm:p-5 sm:text-[13px] sm:leading-6">
          <div className="terminal-line" style={{ animationDelay: "150ms" }}>
            <p className="text-foreground">
              <span className="text-accent-foreground">$</span>{" "}
              <span className="text-muted-foreground">~</span> whoami
            </p>
            <p className="mt-1 text-muted-foreground">Huynh Anh Hung — Backend Developer</p>
          </div>

          <div className="terminal-line" style={{ animationDelay: "600ms" }}>
            <p className="text-foreground">
              <span className="text-accent-foreground">$</span>{" "}
              <span className="text-muted-foreground">~</span> cat focus.txt
            </p>
            <p className="mt-1 text-muted-foreground">
              Java · Spring Boot · Distributed Systems · Solidity
            </p>
          </div>

          <div className="terminal-line" style={{ animationDelay: "1050ms" }}>
            <p className="text-foreground">
              <span className="text-accent-foreground">$</span>{" "}
              <span className="text-muted-foreground">~</span> ls projects/
            </p>
            <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1 text-muted-foreground">
              {projectDirs.map((dir) => (
                <Link
                  key={dir.slug}
                  href={`/projects/${dir.slug}`}
                  className="w-fit transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {dir.name}
                  <span className="text-accent-foreground">/</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="terminal-line" style={{ animationDelay: "1500ms" }}>
            <p className="text-foreground">
              <span className="text-accent-foreground">$</span>{" "}
              <span className="text-muted-foreground">~</span> curl -s{" "}
              <Link
                href="/status"
                className="underline decoration-border underline-offset-4 transition-colors hover:text-accent-foreground hover:decoration-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                anhhung.cv/status
              </Link>
            </p>
            <pre className="mt-1 whitespace-pre-wrap text-muted-foreground">
              {`{
  "status": "open to work",
  "location": "Ho Chi Minh City",
  "focus": ["backend", "web3"]
}`}
            </pre>
          </div>

          <div className="terminal-line flex items-center gap-2" style={{ animationDelay: "2000ms" }}>
            <span className="text-accent-foreground">$</span>
            <span className="text-muted-foreground">~</span>
            <span className="terminal-cursor" aria-hidden="true" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border px-4 py-3 font-mono text-xs uppercase tracking-[0.1em] text-muted-foreground sm:px-5">
          <span>Live</span>
          {liveProjects.map((project) => (
            <a
              key={project.href}
              href={project.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-foreground/80 transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {project.label}
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
