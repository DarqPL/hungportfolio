import { projects, type Project } from "@/data/projects";

export type ServiceState = "operational" | "degraded" | "down" | "unmonitored";

export type HealthCheck = {
  name: string;
  group: string;
  ok: boolean;
  responseTimeMs: number | null;
  checkedAt: string | null;
  recentPassed: number;
  recentTotal: number;
  uptimePercent: number | null;
};

export type ProjectHealthStatus = {
  slug: string;
  name: string;
  category: string;
  year: string;
  projectStatus: Project["status"];
  statusNote?: string;
  state: ServiceState;
  source: "gatus" | "http" | "none";
  url: string | null;
  statusPageUrl?: string;
  repositoryUrl?: string;
  latencyMs: number | null;
  httpStatus: number | null;
  checkedAt: string | null;
  message?: string;
  checks: HealthCheck[];
};

export type StatusResponse = {
  checkedAt: string;
  overall: Exclude<ServiceState, "unmonitored">;
  projects: ProjectHealthStatus[];
};

const PROBE_TIMEOUT_MS = 8_000;
const GATUS_TIMEOUT_MS = 6_000;
const USER_AGENT = "Mozilla/5.0 (compatible; hungportfolio-status/1.0; +https://anhhung.cv/status)";

type ProbeResult = {
  ok: boolean;
  status: number | null;
  latencyMs: number | null;
  body: unknown;
};

type ParsedGatusResult = {
  success: boolean;
  timestampMs: number;
  timestampIso: string;
  durationMs: number | null;
};

async function cancelBody(response: Response) {
  try {
    await response.body?.cancel();
  } catch {
    // The body is already closed or unreadable; nothing left to clean up.
  }
}

async function fetchJson(url: string, timeoutMs: number): Promise<ProbeResult> {
  const startedAt = performance.now();

  try {
    const response = await fetch(url, {
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        accept: "application/json, text/plain;q=0.9, */*;q=0.8",
        "user-agent": USER_AGENT,
      },
    });
    const latencyMs = Math.round(performance.now() - startedAt);

    if (!response.ok) {
      await cancelBody(response);
      return { ok: false, status: response.status, latencyMs, body: null };
    }

    const body: unknown = await response.json();
    return { ok: true, status: response.status, latencyMs, body };
  } catch {
    return { ok: false, status: null, latencyMs: null, body: null };
  }
}

async function probeHttp(url: string): Promise<ProbeResult> {
  const startedAt = performance.now();

  try {
    const response = await fetch(url, {
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      headers: {
        accept: "text/html, application/json;q=0.9, */*;q=0.8",
        "user-agent": USER_AGENT,
      },
    });
    const latencyMs = Math.round(performance.now() - startedAt);
    await cancelBody(response);
    return { ok: response.ok, status: response.status, latencyMs, body: null };
  } catch {
    return { ok: false, status: null, latencyMs: null, body: null };
  }
}

function parseDurationMs(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
  return Math.round((value / 1_000_000) * 10) / 10;
}

function parseResults(raw: unknown): ParsedGatusResult[] {
  if (!Array.isArray(raw)) return [];

  const results: ParsedGatusResult[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    if (typeof record.success !== "boolean" || typeof record.timestamp !== "string") continue;

    const timestampMs = Date.parse(record.timestamp);
    if (Number.isNaN(timestampMs)) continue;

    results.push({
      success: record.success,
      timestampMs,
      timestampIso: new Date(timestampMs).toISOString(),
      durationMs: parseDurationMs(record.duration),
    });
  }
  return results;
}

function checkPriority(check: HealthCheck) {
  if (/health|webhook|api/i.test(check.name)) return 0;
  if (check.group.toLowerCase() === "production") return 1;
  return 2;
}

function checksFromGatus(payload: unknown): HealthCheck[] {
  if (!Array.isArray(payload)) return [];

  const checks: HealthCheck[] = [];
  for (const item of payload) {
    if (!item || typeof item !== "object") continue;
    const endpoint = item as Record<string, unknown>;
    if (typeof endpoint.name !== "string") continue;

    const results = parseResults(endpoint.results);
    if (results.length === 0) continue;

    let latest = results[0];
    for (const result of results) {
      if (result.timestampMs >= latest.timestampMs) latest = result;
    }

    const passed = results.filter((result) => result.success).length;
    checks.push({
      name: endpoint.name,
      group: typeof endpoint.group === "string" ? endpoint.group : "Checks",
      ok: latest.success,
      responseTimeMs: latest.durationMs,
      checkedAt: latest.timestampIso,
      recentPassed: passed,
      recentTotal: results.length,
      uptimePercent: Math.round((passed / results.length) * 1000) / 10,
    });
  }

  return checks.sort((a, b) => checkPriority(a) - checkPriority(b));
}

function isHealthUp(body: unknown) {
  if (!body || typeof body !== "object") return false;
  const status = (body as Record<string, unknown>).status;
  return typeof status === "string" && status.toUpperCase() === "UP";
}

function baseStatus(project: Project): ProjectHealthStatus {
  return {
    slug: project.slug,
    name: project.name,
    category: project.category,
    year: project.year,
    projectStatus: project.status,
    ...(project.statusNote ? { statusNote: project.statusNote } : {}),
    state: "unmonitored",
    source: "none",
    url: project.health?.url ?? project.liveDemoUrl ?? null,
    ...(project.health?.statusPageUrl ? { statusPageUrl: project.health.statusPageUrl } : {}),
    ...(project.repositoryUrl ? { repositoryUrl: project.repositoryUrl } : {}),
    latencyMs: null,
    httpStatus: null,
    checkedAt: null,
    checks: [],
  };
}

async function checkGatus(project: Project, gatusApiUrl: string): Promise<ProjectHealthStatus> {
  const base = baseStatus(project);
  const gatus = await fetchJson(gatusApiUrl, GATUS_TIMEOUT_MS);
  const checks = gatus.ok ? checksFromGatus(gatus.body) : [];

  if (checks.length > 0) {
    const core = checks.find((check) => checkPriority(check) === 0) ?? null;
    const failing = checks.filter((check) => !check.ok);
    const state: ServiceState =
      failing.length === 0 ? "operational" : core && !core.ok ? "down" : "degraded";

    let latestTimestamp = 0;
    for (const check of checks) {
      if (!check.checkedAt) continue;
      const time = Date.parse(check.checkedAt);
      if (!Number.isNaN(time)) latestTimestamp = Math.max(latestTimestamp, time);
    }

    return {
      ...base,
      state,
      source: "gatus",
      latencyMs: core?.responseTimeMs ?? checks[0].responseTimeMs,
      httpStatus: 200,
      checkedAt: latestTimestamp > 0 ? new Date(latestTimestamp).toISOString() : new Date().toISOString(),
      ...(failing.length > 0
        ? {
            message: `${failing.map((check) => check.name).join(", ")} ${
              failing.length === 1 ? "is" : "are"
            } failing.`,
          }
        : {}),
      checks,
    };
  }

  // Gatus is unavailable or has no history: probe the direct health endpoint instead.
  const healthUrl = project.health?.healthUrl;
  const fallback = healthUrl ? await fetchJson(healthUrl, PROBE_TIMEOUT_MS) : null;
  const up = Boolean(fallback?.ok && isHealthUp(fallback.body));
  const checkedAt = new Date().toISOString();

  return {
    ...base,
    state: up ? "operational" : "down",
    source: "http",
    latencyMs: fallback?.latencyMs ?? null,
    httpStatus: fallback?.status ?? null,
    checkedAt,
    message: up
      ? "Status history is unavailable; the direct health check passed."
      : "The status API and the direct health check both failed.",
    checks: healthUrl
      ? [
          {
            name: "Health endpoint",
            group: "Fallback",
            ok: up,
            responseTimeMs: fallback?.latencyMs ?? null,
            checkedAt,
            recentPassed: up ? 1 : 0,
            recentTotal: 1,
            uptimePercent: up ? 100 : 0,
          },
        ]
      : [],
  };
}

async function checkHttp(project: Project, url: string): Promise<ProjectHealthStatus> {
  const base = baseStatus(project);
  const probe = await probeHttp(url);
  const checkedAt = new Date().toISOString();

  return {
    ...base,
    url,
    state: probe.ok ? "operational" : "down",
    source: "http",
    latencyMs: probe.latencyMs,
    httpStatus: probe.status,
    checkedAt,
    ...(!probe.ok
      ? {
          message:
            probe.status !== null
              ? `Responded with HTTP ${probe.status}.`
              : "No response before the timeout.",
        }
      : {}),
    checks: [
      {
        name: "Public URL",
        group: "HTTP probe",
        ok: probe.ok,
        responseTimeMs: probe.latencyMs,
        checkedAt,
        recentPassed: probe.ok ? 1 : 0,
        recentTotal: 1,
        uptimePercent: probe.ok ? 100 : 0,
      },
    ],
  };
}

function unmonitoredStatus(project: Project): ProjectHealthStatus {
  return {
    ...baseStatus(project),
    url: null,
    message: "No public deployment to probe.",
  };
}

export async function getStatus(): Promise<StatusResponse> {
  const statuses = await Promise.all(
    projects.map(async (project): Promise<ProjectHealthStatus> => {
      if (project.health?.gatusApiUrl) {
        return checkGatus(project, project.health.gatusApiUrl);
      }

      const url = project.health?.url ?? project.liveDemoUrl;
      if (url) {
        return checkHttp(project, url);
      }

      return unmonitoredStatus(project);
    }),
  );

  const monitored = statuses.filter((project) => project.state !== "unmonitored");
  const overall: StatusResponse["overall"] = monitored.some((project) => project.state === "down")
    ? "down"
    : monitored.some((project) => project.state === "degraded")
      ? "degraded"
      : "operational";

  return {
    checkedAt: new Date().toISOString(),
    overall,
    projects: statuses,
  };
}
