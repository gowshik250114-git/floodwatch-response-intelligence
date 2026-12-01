import { cn } from "@/lib/utils";
import type { Severity } from "@/types";

export const SEVERITY_DOT: Record<Severity, string> = {
  Critical: "bg-sev-critical",
  High: "bg-sev-high",
  Moderate: "bg-sev-moderate",
  Low: "bg-sev-low",
};
export const SEVERITY_VAR: Record<Severity, string> = {
  Critical: "var(--sev-critical)",
  High: "var(--sev-high)",
  Moderate: "var(--sev-moderate)",
  Low: "var(--sev-low)",
};

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border bg-card px-2 py-0.5 text-xs font-semibold whitespace-nowrap",
        className,
      )}
    >
      <span className={cn("size-2 rounded-full", SEVERITY_DOT[severity])} />
      {severity}
    </span>
  );
}
