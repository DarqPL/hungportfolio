"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { textareaClass, ToolError, ToolLabel, ToolPanel } from "./tool-ui";

const ALGORITHMS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
type Algorithm = (typeof ALGORITHMS)[number];
const DEFAULT_TEXT = "anhhung.cv";

async function hashText(algorithm: Algorithm, text: string) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest(algorithm, data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function HashGenerator() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [hashes, setHashes] = useState<Partial<Record<Algorithm, string>>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (typeof crypto === "undefined" || !crypto.subtle) {
        setError("Web Crypto is not available in this browser context.");
        return;
      }
      try {
        const entries = await Promise.all(
          ALGORITHMS.map(async (algorithm) => [algorithm, await hashText(algorithm, text)] as const),
        );
        if (cancelled) return;
        const next: Partial<Record<Algorithm, string>> = {};
        for (const [algorithm, hash] of entries) {
          next[algorithm] = hash;
        }
        setHashes(next);
        setError("");
      } catch {
        if (!cancelled) setError("Could not compute hashes for this input.");
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [text]);

  return (
    <div className="space-y-4">
      <ToolPanel>
        <div className="mb-3 flex items-center justify-between gap-3">
          <ToolLabel htmlFor="hash-input">Text</ToolLabel>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {text.length} chars
          </span>
        </div>
        <textarea
          id="hash-input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          spellCheck={false}
          placeholder="Type anything to hash…"
          className={cn(textareaClass, "h-28")}
        />
      </ToolPanel>

      {error ? <ToolError>{error}</ToolError> : null}

      <ToolPanel>
        <div className="divide-y divide-border/70">
          {ALGORITHMS.map((algorithm) => (
            <div key={algorithm} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  {algorithm}
                </span>
                <CopyButton value={hashes[algorithm] ?? ""} />
              </div>
              <p className="mt-2 break-all font-mono text-xs leading-6 text-foreground">
                {hashes[algorithm] ?? "…"}
              </p>
            </div>
          ))}
        </div>
      </ToolPanel>

      <p className="font-mono text-[10px] uppercase leading-5 tracking-[0.14em] text-muted-foreground">
        Computed locally with the Web Crypto API · SHA-1 is for checksums only
      </p>
    </div>
  );
}
