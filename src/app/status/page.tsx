import type { Metadata } from "next";
import { after } from "next/server";
import { Suspense } from "react";
import { Container } from "@/components/layout/container";
import {
  StatusDashboard,
  StatusDashboardSkeleton,
} from "@/components/status/status-dashboard";
import { getStatus } from "@/lib/health";
import { createMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createMetadata({
  title: "Status",
  socialTitle: "System Status — Huynh Anh Hung",
  description:
    "Live health checks for projects by Huynh Anh Hung: Bot Lịch Âm & Nhắc Giỗ, LearnE, ConnectionApp, DeFi Banking, and D4C Clothing Shop.",
  path: "/status",
});

async function StatusContent() {
  let initialData = null;
  try {
    const result = await getStatus({
      onStale: (refresh) => after(refresh),
    });
    initialData = result.data;
  } catch {
    initialData = null;
  }
  return <StatusDashboard initialData={initialData} />;
}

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
            Live checks against both the frontend and the backend of my deployed projects. Bot
            Lịch Âm &amp; Nhắc Giỗ reports its own Gatus checks, while LearnE and ConnectionApp only
            count as healthy when their web frontend and API both respond. Red means down, not
            necessarily abandoned.
          </p>
        </div>

        <div className="mt-12">
          <Suspense fallback={<StatusDashboardSkeleton />}>
            <StatusContent />
          </Suspense>
        </div>
      </Container>
    </main>
  );
}
