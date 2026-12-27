"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { textareaClass, ToolButton, ToolError, ToolLabel, ToolPanel } from "./tool-ui";

const SAMPLE_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkYXJxcGwiLCJuYW1lIjoiSHV5bmggQW5oIEh1bmciLCJyb2xlIjoiYmFja2VuZCIsImlhdCI6MTc2NzIyNTYwMCwiZXhwIjoxODkzNDU2MDAwfQ.demo-signature-not-verified";

function decodeBase64Url(segment: string) {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

type JwtResult = {
  header?: unknown;
  payload?: unknown;
  error?: string;
};

function decodeJwt(token: string): JwtResult {
  const value = token.trim();
  if (!value) return {};
  const parts = value.split(".");
  if (parts.length !== 3) {
    return { error: "A JWT must have three dot-separated parts: header.payload.signature." };
  }
  try {
    return {
      header: JSON.parse(decodeBase64Url(parts[0])),
      payload: JSON.parse(decodeBase64Url(parts[1])),
    };
  } catch {
    return {
      error: "Could not decode this token. Make sure it is a valid Base64URL-encoded JWT.",
    };
  }
}

const dateClaims = ["exp", "iat", "nbf"] as const;

export function JwtDecoder() {
  const [token, setToken] = useState(SAMPLE_TOKEN);
  const [nowSeconds, setNowSeconds] = useState<number | null>(null);
  const result = useMemo(() => decodeJwt(token), [token]);

  useEffect(() => {
    const update = () => setNowSeconds(Math.floor(Date.now() / 1000));
    const timeout = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 30000);
    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, []);

  const payloadObject =
    typeof result.payload === "object" && result.payload !== null
      ? (result.payload as Record<string, unknown>)
      : null;
  const headerText = result.header ? JSON.stringify(result.header, null, 2) : "";
  const payloadText = result.payload ? JSON.stringify(result.payload, null, 2) : "";
  const exp = typeof payloadObject?.exp === "number" ? payloadObject.exp : null;
  const isExpired = exp !== null && nowSeconds !== null ? exp <= nowSeconds : null;
  const hasDateClaims = dateClaims.some((claim) => typeof payloadObject?.[claim] === "number");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <ToolButton
          type="button"
          onClick={() => setToken(SAMPLE_TOKEN)}
        >
          Load example
        </ToolButton>
        <ToolButton type="button" onClick={() => setToken("")}>
          Clear
        </ToolButton>
      </div>

      <ToolPanel>
        <div className="mb-3 flex items-center justify-between gap-3">
          <ToolLabel htmlFor="jwt-input">Encoded token</ToolLabel>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            header.payload.signature
          </span>
        </div>
        <textarea
          id="jwt-input"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          spellCheck={false}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          className={cn(textareaClass, "h-36 break-all")}
        />
      </ToolPanel>

      {result.error ? <ToolError>{result.error}</ToolError> : null}

      {!token.trim() && !result.error ? (
        <div className="border border-dashed border-border bg-card/40 p-6 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
            Paste a JWT above to decode its header and payload.
          </p>
        </div>
      ) : null}

      {result.header || result.payload ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ToolPanel>
            <div className="mb-3 flex items-center justify-between gap-3">
              <ToolLabel>Header</ToolLabel>
              <CopyButton value={headerText} />
            </div>
            <pre className="whitespace-pre-wrap break-all font-mono text-xs leading-6 text-foreground">
              {headerText}
            </pre>
          </ToolPanel>
          <ToolPanel>
            <div className="mb-3 flex items-center justify-between gap-3">
              <ToolLabel>Payload</ToolLabel>
              <CopyButton value={payloadText} />
            </div>
            <pre className="whitespace-pre-wrap break-all font-mono text-xs leading-6 text-foreground">
              {payloadText}
            </pre>
          </ToolPanel>
        </div>
      ) : null}

      {payloadObject && hasDateClaims ? (
        <ToolPanel>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <ToolLabel>Registered time claims</ToolLabel>
            {exp !== null && isExpired !== null ? (
              <span
                className={cn(
                  "border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em]",
                  isExpired
                    ? "border-destructive/50 text-destructive"
                    : "border-accent/40 text-accent-foreground",
                )}
              >
                {isExpired ? "Expired" : "Not expired"}
              </span>
            ) : null}
          </div>
          <dl className="grid gap-4 sm:grid-cols-3">
            {dateClaims.map((claim) => {
              const raw = payloadObject[claim];
              if (typeof raw !== "number") return null;
              return (
                <div key={claim} className="min-w-0">
                  <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    {claim}
                  </dt>
                  <dd className="mt-1 font-mono text-xs leading-5 text-foreground">
                    {new Date(raw * 1000).toUTCString()}
                  </dd>
                  <dd className="mt-1 font-mono text-[10px] text-muted-foreground">
                    {raw}
                  </dd>
                </div>
              );
            })}
          </dl>
        </ToolPanel>
      ) : null}

      <p className="font-mono text-[10px] uppercase leading-5 tracking-[0.14em] text-muted-foreground">
        Decoded locally in your browser · signature is not verified
      </p>
    </div>
  );
}
