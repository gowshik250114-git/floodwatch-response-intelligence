import { CircleCheck, FlaskConical, Sigma } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DataOrigin } from "@/types";

const STYLES: Record<DataOrigin, { label: string; className: string; Icon: typeof CircleCheck }> = {
  simulated: { label: "Simulated demo data", className: "bg-gold-soft text-foreground border-gold/60", Icon: FlaskConical },
  backend: { label: "Live backend result", className: "bg-success-soft text-foreground border-success/40", Icon: CircleCheck },
  derived: { label: "Tally of backend results", className: "bg-info-soft text-foreground border-info/30", Icon: Sigma },
};

/** Says where the data next to it came from. Required beside all demo content. */
export function OriginBadge({ origin, label, className }: { origin: DataOrigin; label?: string; className?: string }) {
  const s = STYLES[origin];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        s.className,
        className,
      )}
    >
      <s.Icon className="size-3" />
      {label ?? s.label}
    </span>
  );
}
