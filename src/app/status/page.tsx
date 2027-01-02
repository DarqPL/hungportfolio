import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { StatusDashboard } from "@/components/status/status-dashboard";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Status",
  socialTitle: "System Status — Huynh Anh Hung",
  description:
    "Live health checks for projects by Huynh Anh Hung: Bot Lịch Âm & Nhắc Giỗ, LearnE, ConnectionApp, DeFi Banking, and D4C Clothing Shop.",
  path: "/status",
});

export default function StatusPage() {
  return (
    <main>
      <Container className="py-14 sm:py-18">
        <div className="max-w-3xl space-y-5">
          <p className="font-mono text-sm uppercase tracking-[0.18em] text-muted-foreground">
            Status
          </p>
          <h1 className="text-5xl font-semibold tracking-[-0.035em] text-foreground sm:text-7xl">
            Health Dashboard
          </h1>
          <p className="text-lg leading-8 text-muted-foreground">
            Live checks against the public URLs of my deployed projects. Bot Lịch Âm &amp; Nhắc Giỗ
            reports its own Gatus checks — API health, landing page, PostgreSQL, and TLS certificate —
            while the rest are probed directly. Red means down, not necessarily abandoned.
          </p>
        </div>

        <div className="mt-12">
          <StatusDashboard />
        </div>
      </Container>
    </main>
  );
}
