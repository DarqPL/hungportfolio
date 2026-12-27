"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { textareaClass, ToolButton, ToolError, ToolLabel, ToolPanel } from "./tool-ui";

const SAMPLE = `{"name":"LearnE","stack":["Java 21","Spring Boot","PostgreSQL"],"metrics":{"tests":1700,"aiEndpoints":5},"live":true}`;

function prettyJson(raw: string, indent: number) {
  return JSON.stringify(JSON.parse(raw), null, indent);
}

export function JsonFormatter() {
  const [input, setInput] = useState(SAMPLE);
  const [indent, setIndent] = useState(2);
  const [output, setOutput] = useState(() => {
    try {
      return prettyJson(SAMPLE, 2);
    } catch {
      return "";
    }
  });
  const [error, setError] = useState("");

  function transform(mode: "format" | "minify") {
    try {
      const parsed = JSON.parse(input);
      setOutput(mode === "format" ? JSON.stringify(parsed, null, indent) : JSON.stringify(parsed));
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid JSON.");
      setOutput("");
    }
  }

  function handleIndentChange(nextIndent: number) {
    setIndent(nextIndent);
    if (!output) return;
    try {
      setOutput(prettyJson(input, nextIndent));
    } catch {
      // Keep the previous output when the input is invalid.
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <ToolButton type="button" variant="primary" onClick={() => transform("format")}>
          Format
        </ToolButton>
        <ToolButton type="button" onClick={() => transform("minify")}>
          Minify
        </ToolButton>
        <ToolButton
          type="button"
          onClick={() => {
            setInput(SAMPLE);
            setOutput(prettyJson(SAMPLE, indent));
            setError("");
          }}
        >
          Load sample
        </ToolButton>
        <ToolButton
          type="button"
          onClick={() => {
            setInput("");
            setOutput("");
            setError("");
          }}
        >
          Clear
        </ToolButton>
        <label className="ml-auto flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Indent
          <select
            value={indent}
            onChange={(event) => handleIndentChange(Number(event.target.value))}
            className="border border-border bg-background px-2 py-1.5 font-mono text-[11px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
        </label>
      </div>

      {error ? <ToolError>{error}</ToolError> : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <ToolPanel>
          <div className="mb-3 flex items-center justify-between gap-3">
            <ToolLabel htmlFor="json-input">Input</ToolLabel>
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {input.length} chars
            </span>
          </div>
          <textarea
            id="json-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                transform("format");
              }
            }}
            spellCheck={false}
            placeholder='{"hello":"world"}'
            className={cn(textareaClass, "h-72")}
          />
        </ToolPanel>

        <ToolPanel>
          <div className="mb-3 flex items-center justify-between gap-3">
            <ToolLabel htmlFor="json-output">Formatted output</ToolLabel>
            <CopyButton value={output} />
          </div>
          <textarea
            id="json-output"
            value={output}
            readOnly
            spellCheck={false}
            placeholder="Formatted JSON will appear here."
            className={cn(textareaClass, "h-72")}
          />
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {output ? `${output.split("\n").length} lines · ${output.length} chars` : "No output"}
          </p>
        </ToolPanel>
      </div>

      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        Tip: press Ctrl / ⌘ + Enter in the input to format.
      </p>
    </div>
  );
}
