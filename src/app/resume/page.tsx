import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { profile } from "@/data/profile";
import { createMetadata } from "@/lib/seo";

const resumePages = [
  {
    src: "/images/resume/page-1.webp",
    alt: "Page 1 of Huynh Anh Hung's resume",
  },
  {
    src: "/images/resume/page-2.webp",
    alt: "Page 2 of Huynh Anh Hung's resume",
  },
];

export const metadata: Metadata = createMetadata({
  title: "Resume",
  socialTitle: "Resume — Huynh Anh Hung",
  description:
    "Resume of Huynh Anh Hung — final-year Software Engineering student and Backend / Web3 developer based in Ho Chi Minh City.",
  path: "/resume",
});

export default function ResumePage() {
  return (
    <main>
      <Container className="py-12 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span aria-hidden="true">←</span>
          Back home
        </Link>

        <div className="mt-8 flex flex-col gap-6 border-b border-border pb-8 md:flex-row md:items-end md:justify-between">
          <div className="space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground">
              Resume
            </p>
            <h1 className="text-4xl font-semibold tracking-[-0.04em] text-foreground sm:text-5xl">
              {profile.asciiName}
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted-foreground">
              Backend &amp; Web3 developer — Software Engineering student at Industrial
              University of Ho Chi Minh City. View it below or download the PDF.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="/Huynh-Anh-Hung-CV-EN.pdf"
              download="Huynh-Anh-Hung-CV-EN.pdf"
              className="inline-flex min-h-10 items-center justify-center border border-foreground bg-foreground px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-background transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Download PDF
            </a>
            <a
              href="/Huynh-Anh-Hung-CV-EN.pdf"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-10 items-center justify-center border border-border px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Open PDF
            </a>
          </div>
        </div>

        <div className="mx-auto mt-10 w-full max-w-4xl space-y-6">
          {resumePages.map((page, index) => (
            <div
              key={page.src}
              className="overflow-hidden border border-border bg-white shadow-[0_28px_70px_-36px_rgba(0,0,0,0.75)]"
            >
              <Image
                src={page.src}
                alt={page.alt}
                width={1190}
                height={1684}
                sizes="(min-width: 1024px) 896px, 100vw"
                priority={index === 0}
                className="h-auto w-full"
              />
            </div>
          ))}
        </div>
      </Container>
    </main>
  );
}
