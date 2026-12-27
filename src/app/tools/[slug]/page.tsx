import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { JsonLd } from "@/components/json-ld";
import { Container } from "@/components/layout/container";
import { Base64UrlCodec } from "@/components/tools/base64-url-codec";
import { HashGenerator } from "@/components/tools/hash-generator";
import { HttpStatusReference } from "@/components/tools/http-status-reference";
import { JsonFormatter } from "@/components/tools/json-formatter";
import { JwtDecoder } from "@/components/tools/jwt-decoder";
import { TimestampConverter } from "@/components/tools/timestamp-converter";
import { getToolBySlug, tools, type ToolSlug } from "@/data/tools";
import { absoluteUrl, createMetadata } from "@/lib/seo";

type ToolPageProps = {
  params: Promise<{ slug: string }>;
};

const toolComponents: Record<ToolSlug, ComponentType> = {
  "json-formatter": JsonFormatter,
  "jwt-decoder": JwtDecoder,
  "timestamp-converter": TimestampConverter,
  "hash-generator": HashGenerator,
  "base64-url-codec": Base64UrlCodec,
  "http-status-reference": HttpStatusReference,
};

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    return createMetadata({ title: "Tool Not Found", path: `/tools/${slug}` });
  }

  return createMetadata({
    title: tool.name,
    socialTitle: `${tool.name} — Huynh Anh Hung`,
    description: tool.description,
    path: `/tools/${tool.slug}`,
  });
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const ToolComponent = toolComponents[tool.slug];
  const currentIndex = tools.findIndex((item) => item.slug === tool.slug);
  const otherTools = tools.filter((item) => item.slug !== tool.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    description: tool.description,
    url: absoluteUrl(`/tools/${tool.slug}`),
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Any",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    isPartOf: {
      "@type": "WebSite",
      name: "Huynh Anh Hung Portfolio",
      url: absoluteUrl("/"),
    },
  };

  return (
    <main>
      <JsonLd data={jsonLd} />
      <Container className="py-12 sm:py-16">
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span aria-hidden="true">←</span>
          All tools
        </Link>

        <header className="mt-8 flex flex-col gap-5 border-b border-border pb-8">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-accent" aria-hidden="true" />
              Tool {String(currentIndex + 1).padStart(2, "0")} / {tool.category}
            </span>
            <span className="border border-border px-2 py-0.5 text-[10px] text-foreground">
              Runs in your browser
            </span>
          </div>
          <h1 className="text-4xl font-semibold tracking-[-0.05em] text-foreground sm:text-6xl">
            {tool.name}
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted-foreground">{tool.description}</p>
        </header>

        <div className="mt-10">
          <ToolComponent />
        </div>

        <section aria-labelledby="more-tools-title" className="mt-16 border-t border-border pt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="more-tools-title" className="text-xl font-semibold tracking-tight text-foreground">
              More tools
            </h2>
            <Link
              href="/tools"
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              View all →
            </Link>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {otherTools.map((item) => (
              <Link
                key={item.slug}
                href={`/tools/${item.slug}`}
                className="group border border-border bg-card/40 p-4 transition-colors hover:border-foreground/30 hover:bg-card/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {item.category}
                </p>
                <p className="mt-1.5 font-medium text-foreground transition-colors group-hover:text-accent-foreground">
                  {item.name}
                </p>
              </Link>
            ))}
          </div>
        </section>
      </Container>
    </main>
  );
}
