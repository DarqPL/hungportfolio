"use client";

import { useEffect, useMemo, useState } from "react";
import { CopyButton } from "./copy-button";
import { inputClass, ToolButton, ToolError, ToolLabel, ToolPanel } from "./tool-ui";

const DEFAULT_INPUT = "2026-12-27T00:00:00Z";

function parseTimestamp(raw: string): { date: Date | null; error: string } {
  const value = raw.trim();
  if (!value) return { date: null, error: "Enter a Unix timestamp or a date string." };

  if (/^-?\d+$/.test(value)) {
    const numeric = Number(value);
    const milliseconds = Math.abs(numeric) < 1e11 ? numeric * 1000 : numeric;
    const date = new Date(milliseconds);
    if (Number.isNaN(date.getTime())) {
      return { date: null, error: "Timestamp is outside the supported date range." };
    }
    return { date, error: "" };
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return {
      date: null,
      error: "Could not parse this date. Try a Unix timestamp or an ISO 8601 string.",
    };
  }
  return { date, error: "" };
}

function formatRelative(targetMs: number, nowMs: number) {
  const diff = targetMs - nowMs;
  const abs = Math.abs(diff);
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000000],
    ["month", 2592000000],
    ["day", 86400000],
    ["hour", 3600000],
    ["minute", 60000],
    ["second", 1000],
  ];
  for (const [unit, ms] of units) {
    if (abs >= ms || unit === "second") {
      return formatter.format(Math.round(diff / ms), unit);
    }
  }
  return "now";
}

export function TimestampConverter() {
  const [input, setInput] = useState(DEFAULT_INPUT);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const update = () => setNow(Date.now());
    const timeout = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  const parsed = useMemo(() => parseTimestamp(input), [input]);
  const date = parsed.date;

  const rows = date
    ? [
        { label: "ISO 8601 (UTC)", value: date.toISOString() },
        { label: "Local time", value: date.toLocaleString() },
        { label: "Unix seconds", value: String(Math.floor(date.getTime() / 1000)) },
        { label: "Unix milliseconds", value: String(date.getTime()) },
        ...(now !== null
          ? [{ label: "Relative", value: formatRelative(date.getTime(), now) }]
          : []),
      ]
    : [];

  return (
    <div className="space-y-4">
      <ToolPanel>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1 space-y-2">
            <ToolLabel htmlFor="timestamp-input">Unix timestamp or date string</ToolLabel>
            <input
              id="timestamp-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="1767225600 or 2026-12-27T00:00:00Z"
              spellCheck={false}
              className={inputClass}
            />
          </div>
          <ToolButton
            type="button"
            onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}
          >
            Use now
          </ToolButton>
        </div>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          Seconds (10 digits) and milliseconds (13 digits) are detected automatically.
        </p>
      </ToolPanel>

      <div className="flex flex-wrap items-center justify-between gap-2 border border-border bg-card/40 px-4 py-3 font-mono text-[11px] tracking-[0.04em] text-muted-foreground">
        <span className="uppercase tracking-[0.16em]">Current time</span>
        <span className="text-foreground">
          {now !== null ? new Date(now).toISOString() : "—"}
        </span>
        <span>{now !== null ? `${Math.floor(now / 1000)} s` : ""}</span>
      </div>

      {parsed.error ? <ToolError>{parsed.error}</ToolError> : null}

      {date ? (
        <ToolPanel>
          <div className="divide-y divide-border/70">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid gap-1.5 py-3 first:pt-0 last:pb-0 sm:grid-cols-[170px_1fr_auto] sm:items-center sm:gap-4"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {row.label}
                </span>
                <span className="break-all font-mono text-xs leading-5 text-foreground">
                  {row.value}
                </span>
                <CopyButton value={row.value} />
              </div>
            ))}
          </div>
        </ToolPanel>
      ) : null}
    </div>
  );
}
