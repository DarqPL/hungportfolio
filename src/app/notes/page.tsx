import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { notes } from "@/data/notes";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...createMetadata({
    title: "Notes",
    socialTitle: "Notes — Huynh Anh Hung",
    description:
      "Technical notes by Huynh Anh Hung on Java, Spring Boot, backend architecture, databases, and Web3.",
    path: "/notes",
  }),
  ...(notes.length === 0 ? { robots: { index: false, follow: true } } : {}),
};

export default function NotesPage() {
  return (
    <main>
      <Container className="py-14 sm:py-18">
        <div className="max-w-3xl space-y-5">
          <p className="font-mono text-sm uppercase tracking-[0.18em] text-muted-foreground">Notes</p>
          <h1 className="text-5xl font-semibold tracking-[-0.035em] text-foreground sm:text-7xl">
            Technical Notes
          </h1>
          <p className="text-lg leading-8 text-muted-foreground">
            Short write-ups on backend engineering, AI systems, and Web3 — architecture
            decisions, bugs, and lessons from real projects.
          </p>
        </div>

        {notes.length === 0 ? (
          <div className="mt-12 border border-dashed border-border bg-card/40 p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              Notes are on the way.
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
              I&apos;m writing up lessons from Bot Lịch Âm &amp; Nhắc Giỗ, LearnE, ConnectionApp, DeFi
              Banking, and D4C Clothing Shop. New posts will appear here as they are ready.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/projects"
                className="inline-flex min-h-10 items-center border border-border px-4 font-mono text-xs uppercase tracking-[0.1em] text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Browse projects
                <span aria-hidden="true" className="ml-2">
                  →
                </span>
              </Link>
            </div>
          </div>
        ) : null}
      </Container>
    </main>
  );
}
