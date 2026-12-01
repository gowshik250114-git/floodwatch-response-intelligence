import { useState, type ReactNode } from "react";
import { Slider } from "@/components/ui/slider";

/** Before/after comparison: drag the slider to reveal the "after" layer over the "before" layer. */
export function CompareSlider({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
}: {
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  const [split, setSplit] = useState(50);
  const tag = "pointer-events-none absolute top-2 rounded bg-sidebar/85 px-2 py-0.5 font-mono text-[10px] tracking-wider text-sidebar-accent-foreground uppercase";
  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-md border bg-muted">
        <div className="absolute inset-0 flex items-center justify-center">{before}</div>
        <div className="absolute inset-0 flex items-center justify-center" style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
          {after}
        </div>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-gold" style={{ left: `${split}%` }} />
        <span className={`${tag} left-2`}>{beforeLabel}</span>
        <span className={`${tag} right-2`}>{afterLabel}</span>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <span className="text-xs text-muted-foreground">{beforeLabel}</span>
        <Slider value={[split]} min={0} max={100} step={1} onValueChange={(v) => setSplit(v[0] ?? 50)} aria-label="Before and after position" />
        <span className="text-xs text-muted-foreground">{afterLabel}</span>
      </div>
    </div>
  );
}
