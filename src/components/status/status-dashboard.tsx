"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type {
  HealthCheck,
  ProjectHealthStatus,
  ServiceState,
  StatusResponse,
} from "@/lib/health";
import { cn } from "@/lib/utils";

const REFRESH_INTERVAL_MS = 60_000;
const STALE_FOLLOW_UP_MS = 2_000;
const MAX_STALE_FOLLOW_UPS = 3;

const stateLabels: Record<ServiceState, string> = {
  operational: "Operational",
  degraded: "Degraded",
  down: "Down",
  unmonitored: "Not monitored",
};

const stateDotClass: Record<ServiceState, string> = {
  operational: "bg-[var(--status-dot)]",
  degraded: "bg-[var(--health-degraded-dot)]",
  down: "bg-[var(--health-down-dot)]",
  unmonitored: "bg-muted-foreground/70",
};

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Ho_Chi_Minh",
});

function formatTime(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return `${timeFormatter.format(date)} ICT`;
}

function formatLatency(value: number | null) {
  if (value === null) return "—";
  return `${value >= 10 ? Math.round(value) : value.toFixed(1)} ms`;
}

function formatHost(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

function checkGridClass(count: number) {
  if (count <= 1) return "sm:grid-cols-1";
  if (count === 2) return "sm:grid-cols-2";
  if (count === 3) return "sm:grid-cols-3";
  return "sm:grid-cols-2 lg:grid-cols-4";
}

function failureText(project: ProjectHealthStatus) {
  return project.message ? `${project.name} — ${project.message}` : project.name;
}

function summaryFor(data: StatusResponse) {
  const monitored = data.projects.filter((project) => project.state !== "unmonitored");
  const down = monitored.filter((project) => project.state === "down");
  const degraded = monitored.filter((project) => project.state === "degraded");
  const healthy = monitored.length - down.length - degraded.length;

  if (data.overall === "down") {
    const troubled = [...down, ...degraded];
    return {
      title: `${down.length} of ${monitored.length} ${
        down.length === 1 ? "service is" : "services are"
      } down`,
      detail: troubled.map(failureText).join(" · "),
    };
  }

  if (data.overall === "degraded") {
    return {
      title: `${degraded.length} of ${monitored.length} ${
        degraded.length === 1 ? "service is" : "services are"
      } degraded`,
      detail: degraded.map(failureText).join(" · "),
    };
  }

  return {
    title: "All systems operational",
    detail: `${healthy}/${monitored.length} monitored services responding normally.`,
  };
}

function StateBadge({ state }: { state: ServiceState }) {
  return (
    <span
      className={cn(
        "health-badge inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-2.5 py-1 font-mono text-xs uppercase tracking-[0.1em]",
        `health-badge--${state}`,
      )}
    >
      <span className="health-badge__dot size-1.5 rounded-full" aria-hidden="true" />
      {stateLabels[state]}
    </span>
  );
}

function ExternalAnchor({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 text-foreground transition-colors hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

function CheckCell({ check }: { check: HealthCheck }) {
  return (
    <div className="bg-background p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          {check.group}
        </p>
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            check.ok ? stateDotClass.operational : stateDotClass.down,
          )}
          aria-hidden="true"
        />
      </div>
      <p className="mt-2 text-sm font-medium leading-5 text-foreground">{check.name}</p>
      {!check.ok && check.detail ? (
        <p className="mt-1.5 break-words text-xs leading-5 text-[var(--health-down-text)]">
          {check.detail}
        </p>
      ) : null}
      <dl className="mt-3 space-y-1.5 text-xs">
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">Status</dt>
          <dd
            className={cn(
              "font-mono uppercase tracking-[0.08em]",
              check.ok ? "text-[var(--status-text)]" : "text-[var(--health-down-text)]",
            )}
          >
            {check.ok ? "Up" : "Down"}
          </dd>
        </div>
        {check.uptimePercent !== null && check.recentTotal > 1 ? (
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-muted-foreground">Recent uptime</dt>
            <dd className="tabular-nums text-foreground">
              {check.uptimePercent}%{" "}
              <span className="text-muted-foreground">
                ({check.recentPassed}/{check.recentTotal})
              </span>
            </dd>
          </div>
        ) : null}
        {check.responseTimeMs !== null ? (
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-muted-foreground">Response</dt>
            <dd className="tabular-nums text-foreground">{formatLatency(check.responseTimeMs)}</dd>
          </div>
        ) : null}
        <div className="flex items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">Checked</dt>
          <dd className="tabular-nums text-foreground">{formatTime(check.checkedAt)}</dd>
        </div>
      </dl>
    </div>
  );
}

function CheckRow({ check }: { check: HealthCheck }) {
  const meta = [
    check.statusCode !== null ? `HTTP ${check.statusCode}` : null,
    check.responseTimeMs !== null ? formatLatency(check.responseTimeMs) : null,
  ]
    .filter((part): part is string => part !== null)
    .join(" · ");

  return (
    <li className="flex items-start justify-between gap-3 py-3">
      <div className="flex min-w-0 items-start gap-2.5">
        <span
          className={cn(
            "mt-1.5 size-1.5 shrink-0 rounded-full",
            check.ok ? stateDotClass.operational : stateDotClass.down,
          )}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-sm font-medium leading-5 text-foreground">{check.name}</p>
          <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
            {check.group}
          </p>
          {!check.ok && check.detail ? (
            <p className="mt-1 break-words text-xs leading-5 text-[var(--health-down-text)]">
              {check.detail}
            </p>
          ) : null}
        </div>
      </div>
      <div className="shrink-0 text-right font-mono text-xs">
        <p
          className={cn(
            "uppercase tracking-[0.08em]",
            check.ok ? "text-[var(--status-text)]" : "text-[var(--health-down-text)]",
          )}
        >
          {check.ok ? "Up" : "Down"}
        </p>
        <p className="mt-0.5 whitespace-nowrap text-muted-foreground tabular-nums">
          {meta || "—"}
        </p>
      </div>
    </li>
  );
}

function GatusCard({ project, index }: { project: ProjectHealthStatus; index: number }) {
  return (
    <article className="overflow-hidden border border-border bg-card/40">
      <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
            <span>
              <span className="text-accent-foreground">
                {String(index + 1).padStart(2, "0")}
              </span>{" "}
              / {project.category}
            </span>
            <span aria-hidden="true" className="text-border">
              /
            </span>
            <span>{project.year}</span>
            <span aria-hidden="true" className="text-border">
              /
            </span>
            <span>Gatus checks</span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            <Link
              href={`/projects/${project.slug}`}
              className="underline-offset-4 decoration-accent decoration-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {project.name}
            </Link>
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Live checks from the bot&apos;s own status page — webhook health, landing page,
            PostgreSQL, and TLS certificate.
          </p>
        </div>
        <StateBadge state={project.state} />
      </div>

      {project.checks.length > 0 ? (
        <div
          className={cn(
            "grid gap-px border-t border-border bg-border",
            checkGridClass(project.checks.length),
          )}
        >
          {project.checks.map((check) => (
            <CheckCell key={check.name} check={check} />
          ))}
        </div>
      ) : null}

      {project.message ? (
        <p className="border-t border-border bg-card/60 px-5 py-3 text-sm leading-6 text-muted-foreground sm:px-6">
          {project.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border px-5 py-4 font-mono text-xs uppercase tracking-[0.1em] sm:px-6">
        {project.url ? <ExternalAnchor href={project.url}>Landing page</ExternalAnchor> : null}
        {project.statusPageUrl ? (
          <ExternalAnchor href={project.statusPageUrl}>Status page</ExternalAnchor>
        ) : null}
        {project.repositoryUrl ? (
          <ExternalAnchor href={project.repositoryUrl}>GitHub</ExternalAnchor>
        ) : null}
        <Link
          href={`/projects/${project.slug}`}
          className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Case study <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  );
}

function ServiceCard({ project }: { project: ProjectHealthStatus }) {
  const note =
    project.statusNote ??
    (project.state === "operational" && project.message ? project.message : null);

  return (
    <article className="flex h-full flex-col gap-5 border border-border bg-card/40 p-5">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <span className="min-h-8 font-mono text-xs uppercase leading-4 tracking-[0.1em] text-muted-foreground">
            {project.category}
          </span>
          <StateBadge state={project.state} />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold tracking-tight text-foreground">
            <Link
              href={`/projects/${project.slug}`}
              className="underline-offset-4 decoration-accent decoration-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {project.name}
            </Link>
          </h3>
          {note ? <p className="text-sm leading-6 text-muted-foreground">{note}</p> : null}
        </div>
      </div>

      <ul className="divide-y divide-border/70 border-y border-border/70">
        {project.checks.map((check) => (
          <CheckRow key={check.name} check={check} />
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 font-mono text-xs uppercase tracking-[0.1em]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {project.url ? (
            <ExternalAnchor href={project.url}>{formatHost(project.url)}</ExternalAnchor>
          ) : null}
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Case study <span aria-hidden="true">→</span>
          </Link>
        </div>
        <span className="text-muted-foreground">Checked {formatTime(project.checkedAt)}</span>
      </div>
    </article>
  );
}

function PulseDot({ state }: { state: ServiceState }) {
  return (
    <span className="relative mt-1 flex size-2.5 shrink-0" aria-hidden="true">
      <span
        className={cn(
          "absolute inline-flex size-full rounded-full opacity-60 motion-safe:animate-ping",
          stateDotClass[state],
        )}
      />
      <span className={cn("relative inline-flex size-2.5 rounded-full", stateDotClass[state])} />
    </span>
  );
}

export function StatusDashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-live="polite">
      <div className="flex items-center gap-3 border border-border bg-card/40 p-5 sm:p-6">
        <span className="relative flex size-2.5" aria-hidden="true">
          <span className="absolute inline-flex size-full rounded-full bg-muted-foreground/50 motion-safe:animate-ping" />
          <span className="relative inline-flex size-2.5 rounded-full bg-muted-foreground/70" />
        </span>
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-muted-foreground">
          Running health checks…
        </p>
      </div>
      <div
        className="h-64 animate-pulse border border-border bg-card/40 motion-reduce:animate-none"
        aria-hidden="true"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-56 animate-pulse border border-border bg-card/40 motion-reduce:animate-none"
          />
        ))}
      </div>
      <span className="sr-only">Loading project health status</span>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string | null; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="border border-[var(--health-down-border)] bg-[var(--health-down-background)] p-5 sm:p-6"
    >
      <p className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--health-down-text)]">
        Status unavailable
      </p>
      <p className="mt-2 text-base leading-7 text-foreground">
        The health checks could not be loaded right now.
      </p>
      {message ? <p className="mt-1 font-mono text-xs text-muted-foreground">{message}</p> : null}
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex min-h-10 items-center justify-center border border-foreground bg-foreground px-4 font-mono text-xs uppercase tracking-[0.1em] text-background transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        Try again
      </button>
    </div>
  );
}

type FetchOutcome =
  | { requestId: number; ok: true; data: StatusResponse; cacheState: string | null }
  | { requestId: number; ok: false; error: string };

type StatusDashboardProps = {
  /** Server-rendered snapshot so the first paint already has results. */
  initialData?: StatusResponse | null;
};

export function StatusDashboard({ initialData = null }: StatusDashboardProps) {
  const [data, setData] = useState<StatusResponse | null>(initialData);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(!initialData);
  const [refreshing, setRefreshing] = useState(false);
  const requestIdRef = useRef(0);

  const requestStatus = useCallback(async (force: boolean): Promise<FetchOutcome> => {
    const requestId = ++requestIdRef.current;
    try {
      const response = await fetch(force ? "/api/status?refresh=1" : "/api/status", {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(`Request failed with HTTP ${response.status}`);
      }
      const next = (await response.json()) as StatusResponse;
      return {
        requestId,
        ok: true,
        data: next,
        cacheState: response.headers.get("x-status-cache"),
      };
    } catch (cause) {
      return {
        requestId,
        ok: false,
        error: cause instanceof Error ? cause.message : "Request failed",
      };
    }
  }, []);

  const applyOutcome = useCallback((outcome: FetchOutcome) => {
    if (outcome.requestId !== requestIdRef.current) return;
    if (outcome.ok) {
      setData(outcome.data);
      setError(null);
    } else {
      setError(outcome.error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    let staleFollowUps = 0;
    let followUpTimer: number | null = null;

    const check = () => {
      void requestStatus(false).then((outcome) => {
        if (!active) return;
        applyOutcome(outcome);
        if (!outcome.ok) return;

        if (outcome.cacheState === "stale") {
          if (staleFollowUps < MAX_STALE_FOLLOW_UPS && followUpTimer === null) {
            staleFollowUps += 1;
            followUpTimer = window.setTimeout(() => {
              followUpTimer = null;
              if (active) check();
            }, STALE_FOLLOW_UP_MS);
          }
        } else {
          staleFollowUps = 0;
        }
      });
    };

    check();
    const interval = window.setInterval(check, REFRESH_INTERVAL_MS);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      window.clearInterval(interval);
      if (followUpTimer !== null) window.clearTimeout(followUpTimer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [applyOutcome, requestStatus]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const outcome = await requestStatus(true);
      applyOutcome(outcome);
    } finally {
      setRefreshing(false);
    }
  }, [applyOutcome, requestStatus]);

  if (loading && !data) {
    return <StatusDashboardSkeleton />;
  }

  if (!data) {
    return (
      <ErrorState
        message={error}
        onRetry={() => {
          setLoading(true);
          void refresh();
        }}
      />
    );
  }

  const summary = summaryFor(data);
  const gatusProjects = data.projects.filter((project) => project.source === "gatus");
  const otherProjects = data.projects.filter(
    (project) => project.state !== "unmonitored" && project.source !== "gatus",
  );
  const unmonitored = data.projects.filter((project) => project.state === "unmonitored");

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 border border-border bg-card/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3">
          <PulseDot state={data.overall} />
          <div aria-live="polite">
            <p className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {summary.title}
            </p>
            <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
              {summary.detail}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          <p className="font-mono text-xs uppercase tracking-[0.1em] text-muted-foreground">
            Updated {formatTime(data.checkedAt)} · auto 60s
          </p>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={refreshing}
            className="inline-flex min-h-9 items-center justify-center border border-border bg-background px-3 font-mono text-xs uppercase tracking-[0.1em] text-foreground transition-colors hover:border-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-60"
          >
            {refreshing ? "Checking…" : "Refresh"}
          </button>
        </div>
      </div>

      {error ? (
        <p
          role="status"
          className="border border-[var(--health-degraded-border)] bg-[var(--health-degraded-background)] px-4 py-3 text-sm leading-6 text-[var(--health-degraded-text)]"
        >
          Couldn&apos;t refresh ({error}) — showing the last known result.
        </p>
      ) : null}

      {gatusProjects.map((project) => (
        <GatusCard
          key={project.slug}
          project={project}
          index={data.projects.findIndex((item) => item.slug === project.slug)}
        />
      ))}

      {otherProjects.length > 0 ? (
        <div
          className={cn(
            "grid gap-4 sm:grid-cols-2",
            otherProjects.length !== 4 && "lg:grid-cols-3",
          )}
        >
          {otherProjects.map((project) => (
            <ServiceCard key={project.slug} project={project} />
          ))}
        </div>
      ) : null}

      {unmonitored.length > 0 ? (
        <div className="flex flex-col gap-2 border border-dashed border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-6 text-muted-foreground">
            {unmonitored.map((project) => project.name).join(", ")} has no public deployment, so
            there is nothing to probe.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs uppercase tracking-[0.1em]">
            {unmonitored.map((project) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="inline-flex items-center gap-1 text-foreground transition-colors hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {project.name} <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      <p className="border-t border-border pt-5 text-sm leading-6 text-muted-foreground">
        Bot Lịch Âm &amp; Nhắc Giỗ numbers come from its own Gatus status page. The other projects
        are checked end to end — web frontend plus backend API probes — from this site&apos;s
        server. Results refresh automatically every 60 seconds and are cached for speed.
      </p>
    </div>
  );
}
