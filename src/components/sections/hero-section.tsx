import Image from "next/image";
import { HeroTerminal } from "@/components/hero/hero-terminal";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social";

const primaryActions = socialLinks.filter((link) =>
  ["github", "linkedin", "resume"].includes(link.kind),
);

export function HeroSection() {
  return (
    <section
      id="intro"
      className="relative scroll-mt-16 py-14 sm:py-18 lg:py-20"
      aria-labelledby="hero-title"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(340px,400px)] lg:items-center xl:grid-cols-[minmax(0,1fr)_430px]">
        <div className="space-y-7">
          <div className="hero-rise flex items-center gap-4" style={{ animationDelay: "40ms" }}>
            <div className="relative shrink-0">
              <Image
                src="/images/avatar.webp"
                alt="Huynh Anh Hung"
                width={64}
                height={64}
                priority
                className="size-14 rounded-full border border-border object-cover sm:size-16"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-background bg-accent"
              />
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="inline-flex items-center gap-2 border px-3 py-1 font-mono text-xs uppercase tracking-[0.12em] status-badge">
                <span className="size-1.5 rounded-full status-badge__dot" aria-hidden="true" />
                {profile.status}
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
                HCM · Java · Backend · Web3
              </span>
            </div>
          </div>

          <div className="hero-rise space-y-5" style={{ animationDelay: "110ms" }}>
            <p className="font-mono text-sm uppercase tracking-[0.18em] text-muted-foreground">
              01 / Intro
            </p>
            <h1
              id="hero-title"
              className="max-w-4xl text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.04em] text-foreground sm:text-6xl lg:text-7xl xl:text-[5.25rem]"
            >
              {profile.asciiName} — Backend Developer
            </h1>
            <p className="max-w-2xl text-pretty text-lg leading-8 text-muted-foreground sm:text-xl">
              {profile.summary}
            </p>
          </div>

          <div
            className="hero-rise flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            style={{ animationDelay: "190ms" }}
          >
            <a
              href="#work"
              className="inline-flex min-h-11 items-center justify-center border border-foreground bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              View Projects
            </a>
            {primaryActions.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noreferrer" : undefined}
                className="inline-flex min-h-11 items-center justify-center border border-border px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div className="hero-rise" style={{ animationDelay: "160ms" }}>
          <HeroTerminal />
        </div>
      </div>
    </section>
  );
}
