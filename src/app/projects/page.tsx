import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { ProjectShowcase } from "@/components/project/project-showcase";
import { projects } from "@/data/projects";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Projects",
  socialTitle: "Projects — Huynh Anh Hung",
  description:
    "Projects by Huynh Anh Hung: Bot Lịch Âm & Nhắc Giỗ, LearnE, ConnectionApp, DeFi Banking, and D4C Clothing Shop — production bots, backend systems, AI, realtime communication, Web3, and microservices.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <main>
      <Container className="py-14 sm:py-18">
        <div className="max-w-3xl space-y-5">
          <p className="font-mono text-sm uppercase tracking-[0.18em] text-muted-foreground">02 / Work</p>
          <h1 className="text-5xl font-semibold tracking-[-0.035em] text-foreground sm:text-7xl">
            Projects
          </h1>
          <p className="text-lg leading-8 text-muted-foreground">
            Five products built end to end — a production Zalo bot for the Vietnamese lunar
            calendar, an AI English learning platform, a realtime communication suite, an on-chain
            banking protocol, and an event-driven e-commerce system.
          </p>
        </div>

        <div className="mt-12">
          <ProjectShowcase projects={projects} />
        </div>
      </Container>
    </main>
  );
}
