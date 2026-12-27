"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";
import { textareaClass, ToolButton, ToolError, ToolLabel, ToolPanel } from "./tool-ui";

const DEFAULT_BASE64_INPUT = "Huynh Anh Hung — backend & web3";
const DEFAULT_URL_INPUT = "https://anhhung.cv/projects?stack=java spring&tag=backend";

function encodeBase64(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function decodeBase64(value: string) {
  const normalized = value.replace(/\s+/g, "");
  const binary = atob(normalized);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

type CodecPanelProps = {
  id: string;
  title: string;
  encodeLabel: string;
  decodeLabel: string;
  input: string;
  output: string;
  error: string;
  onInputChange: (value: string) => void;
  onEncode: () => void;
  onDecode: () => void;
};

function CodecPanel({
  id,
  title,
  encodeLabel,
  decodeLabel,
  input,
  output,
  error,
  onInputChange,
  onEncode,
  onDecode,
}: CodecPanelProps) {
  return (
    <ToolPanel>
      <div className="mb-3 flex items-center justify-between gap-3">
        <ToolLabel htmlFor={id}>{title}</ToolLabel>
        <CopyButton value={output} />
      </div>
      <textarea
        id={id}
        value={input}
        onChange={(event) => onInputChange(event.target.value)}
        spellCheck={false}
        className={cn(textareaClass, "h-32")}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <ToolButton type="button" variant="primary" onClick={onEncode}>
          {encodeLabel}
        </ToolButton>
        <ToolButton type="button" onClick={onDecode}>
          {decodeLabel}
        </ToolButton>
      </div>
      {error ? (
        <div className="mt-3">
          <ToolError>{error}</ToolError>
        </div>
      ) : null}
      <div className="mt-3 border-t border-border pt-3">
        <ToolLabel>Output</ToolLabel>
        <p className="mt-2 break-all font-mono text-xs leading-6 text-foreground">
          {output || <span className="text-muted-foreground">—</span>}
        </p>
      </div>
    </ToolPanel>
  );
}

export function Base64UrlCodec() {
  const [base64Input, setBase64Input] = useState(DEFAULT_BASE64_INPUT);
  const [base64Output, setBase64Output] = useState(() => {
    try {
      return encodeBase64(DEFAULT_BASE64_INPUT);
    } catch {
      return "";
    }
  });
  const [base64Error, setBase64Error] = useState("");

  const [urlInput, setUrlInput] = useState(DEFAULT_URL_INPUT);
  const [urlOutput, setUrlOutput] = useState(() => encodeURIComponent(DEFAULT_URL_INPUT));
  const [urlError, setUrlError] = useState("");

  function handleBase64Encode() {
    try {
      setBase64Output(encodeBase64(base64Input));
      setBase64Error("");
    } catch {
      setBase64Error("Could not encode this text as Base64.");
      setBase64Output("");
    }
  }

  function handleBase64Decode() {
    try {
      setBase64Output(decodeBase64(base64Input));
      setBase64Error("");
    } catch {
      setBase64Error("Input is not valid Base64.");
      setBase64Output("");
    }
  }

  function handleUrlEncode() {
    try {
      setUrlOutput(encodeURIComponent(urlInput));
      setUrlError("");
    } catch {
      setUrlError("Could not URL-encode this text.");
      setUrlOutput("");
    }
  }

  function handleUrlDecode() {
    try {
      setUrlOutput(decodeURIComponent(urlInput));
      setUrlError("");
    } catch {
      setUrlError("Input contains an invalid percent-encoding sequence.");
      setUrlOutput("");
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <CodecPanel
        id="base64-input"
        title="Base64 · UTF-8"
        encodeLabel="Encode Base64"
        decodeLabel="Decode Base64"
        input={base64Input}
        output={base64Output}
        error={base64Error}
        onInputChange={setBase64Input}
        onEncode={handleBase64Encode}
        onDecode={handleBase64Decode}
      />
      <CodecPanel
        id="url-input"
        title="URL encoding"
        encodeLabel="Encode URL"
        decodeLabel="Decode URL"
        input={urlInput}
        output={urlOutput}
        error={urlError}
        onInputChange={setUrlInput}
        onEncode={handleUrlEncode}
        onDecode={handleUrlDecode}
      />
    </div>
  );
}
