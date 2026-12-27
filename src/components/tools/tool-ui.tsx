import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "min-h-10 w-full min-w-0 border border-border bg-background px-3 font-mono text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export const textareaClass =
  "w-full resize-y border border-border bg-background p-3 font-mono text-xs leading-6 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-[13px]";

export function ToolPanel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border border-border bg-card/50 p-5 sm:p-6", className)}>{children}</div>
  );
}

export function ToolLabel({
  children,
  htmlFor,
  className,
}: {
  children: ReactNode;
  htmlFor?: string;
  className?: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground",
        className,
      )}
    >
      {children}
    </label>
  );
}

type ToolButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary";
};

export function ToolButton({ className, variant = "default", ...props }: ToolButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex min-h-9 items-center justify-center gap-2 border px-3 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary"
          ? "border-foreground bg-foreground text-background hover:bg-accent"
          : "border-border text-foreground hover:border-foreground",
        className,
      )}
    />
  );
}

export function ToolError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="border border-destructive/50 bg-destructive/10 px-3 py-2 font-mono text-xs leading-5 text-destructive"
    >
      {children}
    </p>
  );
}
