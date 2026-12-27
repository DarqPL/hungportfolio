"use client";

import { useState } from "react";

type DownloadResumeButtonProps = {
  href: string;
  fileName: string;
};

export function DownloadResumeButton({ href, fileName }: DownloadResumeButtonProps) {
  const [busy, setBusy] = useState(false);

  async function handleDownload() {
    if (busy) return;
    setBusy(true);

    try {
      const response = await fetch(href);
      if (!response.ok) throw new Error("Failed to fetch resume");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName;
      anchor.rel = "noopener";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    } catch {
      const anchor = document.createElement("a");
      anchor.href = href;
      anchor.download = fileName;
      anchor.rel = "noopener";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={busy}
      className="inline-flex min-h-10 items-center justify-center border border-foreground bg-foreground px-4 font-mono text-xs uppercase tracking-[0.1em] text-background transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-wait disabled:opacity-70"
    >
      {busy ? "Preparing…" : "Download PDF"}
    </button>
  );
}
