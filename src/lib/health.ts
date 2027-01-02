import {
  projects,
  type Project,
  type ProjectHealthCheck,
} from "@/data/projects";
import {
  getStatusCacheDriver,
  readStatusSnapshot,
  writeStatusSnapshot,
  type CachedStatusSnapshot,
  type StatusCacheDriver,
} from "@/lib/status-cache";

export type ServiceState = "operational" | "degraded" | "down" | "unmonitored";

export type HealthCheck = {
  name: string;
  group: string;
  ok: boolean;
  critical: boolean;
  responseTimeMs: number | null;
  statusCode: number | null;
  checkedAt: string | null;
  recentPassed: number;
  recentTotal: number;
  uptimePercent: number | null;
  detail?: string;
};

export type ProjectHealthStatus = {
  slug: string;
  name: string;
  category: string;
  year: string;
  projectStatus: Project["status"];
  statusNote?: string;
  state: ServiceState;
  source: "gatus" | "checks" | "none";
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

export type StatusCacheState = "hit" | "stale" | "miss" | "refresh";

export type StatusResult = {
  data: StatusResponse;
  cache: StatusCacheState;
  ageMs: number;
  driver: StatusCacheDriver;
};

const FRESH_MS = 60_000;
const MAX_STALE_MS = 10 * 60_000;
const FORCE_MIN_AGE_MS = 3_000;
const PROBE_TIMEOUT_MS = 8_000;
const GATUS_TIMEOUT_MS = 6_000;
const USER_AGENT = "Mozilla/5.0 (compatible; hungportfolio-status/1.0; +https://anhhung.cv/status)";

type RawProbe = {
  ok: boolean;
  status: number | null;
  latencyMs: number | null;
  body: unknown;
  detail?: string;
};

type ParsedGatusResult = {
  success: boolean;
  timestampMs: number;
  timestampIso: string;
  durationMs: number | null;
  statusCode: number | null;
  failedConditions: string[];
};

async function cancelBody(response: Response) {
  try {
    await response.body?.cancel();
  } catch {
    // The body is already closed or unreadable; nothing left to clean up.
  }
}

function describeFetchError(error: unknown, timeoutMs: number) {
  if (error instanceof Error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      return `Timed out after ${Math.round(timeoutMs / 1000)}s`;
    }

    const cause = (error as Error & { cause?: unknown }).cause;
    const code =
      cause && typeof cause === "object" && "code" in cause && typeof cause.code === "string"
        ? cause.code
        : null;

    if (code) {
      if (code === "ENOTFOUND") return "DNS lookup failed";
      if (code === "ECONNREFUSED") return "Connection refused";
      if (code === "ECONNRESET") return "Connection reset";
      if (code === "ETIMEDOUT" || code === "UND_ERR_CONNECT_TIMEOUT") return "Connection timed out";
      if (
        code === "CERT_HAS_EXPIRED" ||
        code === "DEPTH_ZERO_SELF_SIGNED_CERT" ||
        code === "ERR_TLS_CERT_ALTNAME_INVALID"
      ) {
        return "TLS certificate error";
      }
      return `Network error (${code})`;
    }
  }
  return "Network error";
}

async function fetchJson(url: string, timeoutMs: number): Promise<RawProbe> {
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
      return { ok: false, status: response.status, latencyMs, body: null, detail: `HTTP ${response.status}` };
    }

    const body: unknown = await response.json();
    return { ok: true, status: response.status, latencyMs, body };
  } catch (error) {
    return {
      ok: false,
      status: null,
      latencyMs: null,
      body: null,
      detail: describeFetchError(error, timeoutMs),
    };
  }
}

function parseDurationMs(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
  return Math.round((value / 1_000_000) * 10) / 10;
}

function parseGatusResult(item: unknown): ParsedGatusResult | null {
  if (!item || typeof item !== "object") return null;
  const record = item as Record<string, unknown>;
  if (typeof record.success !== "boolean" || typeof record.timestamp !== "string") return null;

  const timestampMs = Date.parse(record.timestamp);
  if (Number.isNaN(timestampMs)) return null;

  const failedConditions: string[] = [];
  if (Array.isArray(record.conditionResults)) {
    for (const condition of record.conditionResults) {
      if (!condition || typeof condition !== "object") continue;
      const entry = condition as Record<string, unknown>;
      if (entry.success === false && typeof entry.condition === "string") {
        failedConditions.push(entry.condition);
      }
    }
  }

  return {
    success: record.success,
    timestampMs,
    timestampIso: new Date(timestampMs).toISOString(),
    durationMs: parseDurationMs(record.duration),
    statusCode:
      typeof record.status === "number" && record.status > 0 ? record.status : null,
    failedConditions,
  };
}

function checkPriority(check: { name: string; group: string }) {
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

    const rawResults = Array.isArray(endpoint.results) ? endpoint.results : [];
    const results = rawResults
      .map(parseGatusResult)
      .filter((result): result is ParsedGatusResult => result !== null);
    if (results.length === 0) continue;

    let latest = results[0];
    for (const result of results) {
      if (result.timestampMs >= latest.timestampMs) latest = result;
    }

    const passed = results.filter((result) => result.success).length;
    const group = typeof endpoint.group === "string" ? endpoint.group : "Checks";
    const critical = checkPriority({ name: endpoint.name, group }) === 0;
    const detail = latest.success
      ? undefined
      : latest.failedConditions.length > 0
        ? latest.failedConditions.join(", ")
        : latest.statusCode !== null
          ? `HTTP ${latest.statusCode}`
          : "Check failed";

    checks.push({
      name: endpoint.name,
      group,
      ok: latest.success,
      critical,
      responseTimeMs: latest.durationMs,
      statusCode: latest.statusCode,
      checkedAt: latest.timestampIso,
      recentPassed: passed,
      recentTotal: results.length,
      uptimePercent: Math.round((passed / results.length) * 1000) / 10,
      ...(detail ? { detail } : {}),
    });
  }

  return checks.sort((a, b) => checkPriority(a) - checkPriority(b));
}

function evaluateExpectation(
  body: unknown,
  expectation: ProjectHealthCheck["expectJson"],
): { ok: boolean; detail?: string } {
  if (!expectation) return { ok: true };
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, detail: "Response was not a JSON object" };
  }

  const value = (body as Record<string, unknown>)[expectation.field];

  if (expectation.type === "boolean") {
    return typeof value === "boolean"
      ? { ok: true }
      : { ok: false, detail: `Expected boolean "${expectation.field}"` };
  }

  if (expectation.equals !== undefined) {
    return value === expectation.equals
      ? { ok: true }
      : { ok: false, detail: `Expected ${expectation.field}=${String(expectation.equals)}` };
  }

  return value !== undefined && value !== null
    ? { ok: true }
    : { ok: false, detail: `Missing "${expectation.field}" in response` };
}

async function runDirectCheck(check: ProjectHealthCheck): Promise<HealthCheck> {
  const critical = check.critical ?? true;
  const startedAt = performance.now();
  const base = {
    name: check.name,
    group: check.group,
    critical,
    responseTimeMs: null as number | null,
    statusCode: null as number | null,
    checkedAt: new Date().toISOString(),
    recentPassed: 0,
    recentTotal: 1,
    uptimePercent: 0,
  };

  try {
    const response = await fetch(check.url, {
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      headers: {
        accept: "application/json, text/html;q=0.9, */*;q=0.8",
        "user-agent": USER_AGENT,
      },
    });
    const responseTimeMs = Math.round(performance.now() - startedAt);
    const checkedAt = new Date().toISOString();

    if (!response.ok) {
      await cancelBody(response);
      return {
        ...base,
        ok: false,
        responseTimeMs,
        statusCode: response.status,
        checkedAt,
        detail: `HTTP ${response.status}`,
      };
    }

    let body: unknown = null;
    if (check.expectJson) {
      try {
        body = await response.json();
      } catch {
        return {
          ...base,
          ok: false,
          responseTimeMs,
          statusCode: response.status,
          checkedAt,
          detail: "Response was not valid JSON",
        };
      }
    } else {
      await cancelBody(response);
    }

    const evaluation = evaluateExpectation(body, check.expectJson);
    if (!evaluation.ok) {
      return {
        ...base,
        ok: false,
        responseTimeMs,
        statusCode: response.status,
        checkedAt,
        detail: evaluation.detail,
      };
    }

    return {
      ...base,
      ok: true,
      responseTimeMs,
      statusCode: response.status,
      checkedAt,
      recentPassed: 1,
      uptimePercent: 100,
    };
  } catch (error) {
    return {
      ...base,
      ok: false,
      checkedAt: new Date().toISOString(),
      detail: describeFetchError(error, PROBE_TIMEOUT_MS),
    };
  }
}

function stateFromChecks(checks: HealthCheck[]): ServiceState {
  if (checks.length === 0) return "unmonitored";
  if (checks.some((check) => !check.ok && check.critical)) return "down";
  if (checks.some((check) => !check.ok)) return "degraded";
  return "operational";
}

function latestCheckedAt(checks: HealthCheck[]): string | null {
  let latest = 0;
  for (const check of checks) {
    if (!check.checkedAt) continue;
    const time = Date.parse(check.checkedAt);
    if (!Number.isNaN(time)) latest = Math.max(latest, time);
  }
  return latest > 0 ? new Date(latest).toISOString() : null;
}

function describeFailures(failing: HealthCheck[]) {
  return failing
    .map((check) => `${check.name}: ${check.detail ?? "failed"}`)
    .join(" · ");
}

function checksForProject(project: Project): ProjectHealthCheck[] {
  if (project.health?.checks) return project.health.checks;
  if (project.liveDemoUrl) {
    return [{ name: "Web frontend", group: "Frontend", url: project.liveDemoUrl }];
  }
  return [];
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
    url: project.health?.url ?? project.liveDemoUrl ?? project.health?.checks?.[0]?.url ?? null,
    ...(project.health?.statusPageUrl ? { statusPageUrl: project.health.statusPageUrl } : {}),
    ...(project.repositoryUrl ? { repositoryUrl: project.repositoryUrl } : {}),
    latencyMs: null,
    httpStatus: null,
    checkedAt: null,
    checks: [],
  };
}

function statusFromChecks(
  project: Project,
  checks: HealthCheck[],
  source: ProjectHealthStatus["source"],
): ProjectHealthStatus {
  const base = baseStatus(project);
  const failing = checks.filter((check) => !check.ok);
  const primary = checks.find((check) => check.critical) ?? checks[0];

  return {
    ...base,
    state: stateFromChecks(checks),
    source,
    latencyMs: primary?.responseTimeMs ?? null,
    httpStatus: primary?.statusCode ?? null,
    checkedAt: latestCheckedAt(checks),
    ...(failing.length > 0 ? { message: describeFailures(failing) } : {}),
    checks,
  };
}

async function checkGatus(project: Project, gatusApiUrl: string): Promise<ProjectHealthStatus> {
  const gatus = await fetchJson(gatusApiUrl, GATUS_TIMEOUT_MS);
  const checks = gatus.ok ? checksFromGatus(gatus.body) : [];

  if (checks.length > 0) {
    return statusFromChecks(project, checks, "gatus");
  }

  // Gatus is unavailable or has no history: probe the configured fallback checks.
  const fallbackDefinitions = project.health?.checks ?? [];
  const fallbackChecks = await Promise.all(fallbackDefinitions.map(runDirectCheck));
  if (fallbackChecks.length === 0) {
    return {
      ...baseStatus(project),
      state: "down",
      source: "checks",
      checkedAt: new Date().toISOString(),
      message: `Status API unavailable: ${gatus.detail ?? "no history returned"}`,
    };
  }

  const fallback = statusFromChecks(project, fallbackChecks, "checks");
  return {
    ...fallback,
    ...(fallback.state === "operational"
      ? { message: "Status history is unavailable; the direct health check passed." }
      : {}),
  };
}

function unmonitoredStatus(project: Project): ProjectHealthStatus {
  return {
    ...baseStatus(project),
    url: null,
    message: "No public deployment to probe.",
  };
}

async function getLiveStatus(): Promise<StatusResponse> {
  const statuses = await Promise.all(
    projects.map(async (project): Promise<ProjectHealthStatus> => {
      if (project.health?.gatusApiUrl) {
        return checkGatus(project, project.health.gatusApiUrl);
      }

      const definitions = checksForProject(project);
      if (definitions.length === 0) {
        return unmonitoredStatus(project);
      }

      const checks = await Promise.all(definitions.map(runDirectCheck));
      return statusFromChecks(project, checks, "checks");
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

let inFlightRefresh: Promise<CachedStatusSnapshot> | null = null;

async function refreshSnapshot(): Promise<CachedStatusSnapshot> {
  if (inFlightRefresh) return inFlightRefresh;

  inFlightRefresh = (async () => {
    const data = await getLiveStatus();
    const snapshot: CachedStatusSnapshot = { data, storedAt: Date.now() };
    await writeStatusSnapshot(snapshot);
    return snapshot;
  })().finally(() => {
    inFlightRefresh = null;
  });

  return inFlightRefresh;
}

type GetStatusOptions = {
  /** Bypass the fresh cache window and probe every target now. */
  force?: boolean;
  /**
   * Schedules a background refresh after the current response has been sent
   * (pass Next's `after`). Without it, a stale snapshot is refreshed inline.
   */
  onStale?: (refresh: () => Promise<void>) => void;
};

export async function getStatus(options: GetStatusOptions = {}): Promise<StatusResult> {
  const { force = false, onStale } = options;
  const driver = getStatusCacheDriver();
  const cached = await readStatusSnapshot();
  const ageMs = cached ? Math.max(0, Date.now() - cached.storedAt) : Infinity;

  if (cached && !force && ageMs <= FRESH_MS) {
    return { data: cached.data, cache: "hit", ageMs, driver };
  }

  if (cached && force && ageMs < FORCE_MIN_AGE_MS) {
    return { data: cached.data, cache: "hit", ageMs, driver };
  }

  if (cached && !force && ageMs <= MAX_STALE_MS) {
    if (onStale) {
      try {
        onStale(async () => {
          await refreshSnapshot();
        });
        return { data: cached.data, cache: "stale", ageMs, driver };
      } catch {
        // Fall through to a synchronous refresh.
      }
    }

    try {
      const fresh = await refreshSnapshot();
      return {
        data: fresh.data,
        cache: "refresh",
        ageMs: Math.max(0, Date.now() - fresh.storedAt),
        driver,
      };
    } catch {
      return { data: cached.data, cache: "stale", ageMs, driver };
    }
  }

  const fresh = await refreshSnapshot();
  return {
    data: fresh.data,
    cache: force ? "refresh" : "miss",
    ageMs: Math.max(0, Date.now() - fresh.storedAt),
    driver,
  };
}
