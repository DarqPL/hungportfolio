import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";
import { tools } from "@/data/tools";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Tools",
  socialTitle: "Backend Toolkit — Huynh Anh Hung",
  description:
    "Free browser-based tools for backend developers: JSON formatter, JWT decoder, timestamp converter, hash generator, Base64/URL codec, and HTTP status reference.",
  path: "/tools",
});

export default function ToolsPage() {
  return (
    <main>
      <Container className="py-14 sm:py-18">
        <div className="max-w-3xl space-y-5">
          <p className="font-mono text-sm uppercase tracking-[0.3em] text-muted-foreground">Tools</p>
          <h1 className="text-5xl font-semibold tracking-[-0.05em] text-foreground sm:text-7xl">
            Backend Toolkit
          </h1>
          <p className="text-lg leading-8 text-muted-foreground">
            Small, fast utilities I use while building backend systems and smart contracts.
            Everything runs locally in your browser — nothing you paste leaves your device.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {tools.map((tool, index) => (
            <Reveal key={tool.slug} delay={index * 60} className="h-full">
              <Link
                href={`/tools/${tool.slug}`}
                className="group flex h-full flex-col justify-between gap-6 border border-border bg-card/40 p-5 transition-colors hover:border-foreground/30 hover:bg-card/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    <span>
                      <span className="text-accent-foreground">
                        {String(index + 1).padStart(2, "0")}
                      </span>{" "}
                      / {tool.category}
                    </span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    >
                      ↗
                    </span>
                  </div>
                  <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                    {tool.name}
                  </h2>
                  <p className="text-sm leading-6 text-muted-foreground">{tool.tagline}</p>
                </div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-foreground/80 transition-colors group-hover:text-accent-foreground">
                  Open tool →
                </p>
              </Link>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          All tools run client-side · no data is uploaded or stored
        </p>
      </Container>
    </main>
  );
}
