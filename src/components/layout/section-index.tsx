"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const sections = [
  { id: "intro", number: "01", label: "Intro" },
  { id: "work", number: "02", label: "Work" },
  { id: "about", number: "03", label: "About" },
  { id: "experience", number: "04", label: "Experience" },
  { id: "education", number: "05", label: "Education" },
  { id: "stack", number: "06", label: "Stack" },
  { id: "contact", number: "07", label: "Contact" },
] as const;

export function SectionIndex() {
  const [activeId, setActiveId] = useState<string>("intro");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const marker = window.scrollY + window.innerHeight * 0.35;
      let current: string = sections[0].id;

      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (!element) continue;
        const top = element.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) current = section.id;
      }

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (nearBottom) current = sections[sections.length - 1].id;

      setActiveId(current);

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(maxScroll > 0 ? Math.min(100, Math.round((window.scrollY / maxScroll) * 100)) : 0);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const initial = window.requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.cancelAnimationFrame(initial);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <nav
      aria-label="Page index"
      className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 min-[1280px]:block"
    >
      <div className="w-12 border border-border/80 bg-background/85 p-2 backdrop-blur-md min-[1440px]:w-[156px] min-[1440px]:p-3">
        <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.1em] text-muted-foreground">
          <span className="hidden min-[1440px]:inline">Index</span>
          <span className="mx-auto min-[1440px]:mx-0">{progress}%</span>
        </div>
        <div className="mt-2 h-px w-full overflow-hidden bg-border">
          <div
            className="h-px bg-accent transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <ol className="mt-3 space-y-0.5">
          {sections.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  title={item.label}
                  aria-label={`${item.number} ${item.label}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => setActiveId(item.id)}
                  className={cn(
                    "flex items-center justify-center gap-2 border-l-2 py-1.5 font-mono text-xs uppercase tracking-[0.06em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-[1440px]:justify-start min-[1440px]:pl-2.5 min-[1440px]:pr-1",
                    isActive
                      ? "border-accent text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                  )}
                >
                  <span className={cn(isActive && "text-accent-foreground")}>{item.number}</span>
                  <span className="hidden min-[1440px]:inline">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ol>

        <div className="mt-3 space-y-0.5 border-t border-border/70 pt-2.5">
          <Link
            href="/status"
            title="Status"
            aria-label="Status"
            className="flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-[1440px]:justify-between min-[1440px]:px-1"
          >
            <span className="hidden min-[1440px]:inline">Status</span>
            <span aria-hidden="true" className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent" />
              <span>↗</span>
            </span>
          </Link>
          <Link
            href="/tools"
            title="Tools"
            aria-label="Tools"
            className="flex items-center justify-center gap-2 font-mono text-xs uppercase tracking-[0.06em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-[1440px]:justify-between min-[1440px]:px-1"
          >
            <span className="hidden min-[1440px]:inline">Tools</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
