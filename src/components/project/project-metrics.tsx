import type { ProjectMetric } from "@/data/projects";
import { cn } from "@/lib/utils";

type ProjectMetricsProps = {
  metrics: ProjectMetric[];
  compact?: boolean;
  className?: string;
};

export function ProjectMetrics({ metrics, compact = false, className }: ProjectMetricsProps) {
  if (metrics.length === 0) {
    return null;
  }

  if (compact) {
    return (
      <dl className={cn("flex flex-wrap gap-x-6 gap-y-2.5", className)}>
        {metrics.map((metric) => (
          <div key={metric.label} className="flex min-w-0 flex-col-reverse gap-0.5">
            <dt className="font-mono text-[10px] uppercase leading-4 tracking-[0.14em] text-muted-foreground">
              {metric.label}
            </dt>
            <dd className="text-lg font-semibold leading-none tracking-tight text-foreground tabular-nums">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <dl className={cn("grid min-w-0 border-y border-border sm:grid-cols-3", className)}>
      {metrics.map((metric, index) => (
        <div
          key={metric.label}
          className={cn(
            "flex min-w-0 flex-col-reverse gap-1 py-5 sm:py-6",
            index > 0 && "border-t border-border sm:border-l sm:border-t-0 sm:pl-6",
            index < metrics.length - 1 && "sm:pr-6",
          )}
        >
          <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            {metric.label}
          </dt>
          <dd className="text-4xl font-semibold tracking-[-0.04em] text-foreground tabular-nums sm:text-5xl">
            {metric.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
