import { Maximize, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type { Detection } from "@/types";
import { FitImage } from "./FitImage";

interface View {
  zoom: number;
  x: number;
  y: number;
}
const IDENTITY: View = { zoom: 1, x: 0, y: 0 };
const MIN = 1;
const MAX = 8;
const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n));

/** Zooms while keeping the point (px, py) of the pane under the cursor. */
function zoomAt(view: View, px: number, py: number, next: number): View {
  if (next <= MIN) return IDENTITY;
  const k = next / view.zoom;
  return { zoom: next, x: px - (px - view.x) * k, y: py - (py - view.y) * k };
}

function Pane({
  setView,
  label,
  children,
  paneRef,
}: {
  setView: Dispatch<SetStateAction<View>>;
  label: string;
  children: ReactNode;
  paneRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const local = useRef<HTMLDivElement>(null);
  const ref = paneRef ?? local;
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      setView((v) => zoomAt(v, px, py, clamp(v.zoom * Math.exp(-dy * 0.0015))));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [ref, setView]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className="relative aspect-[4/3] touch-none overflow-hidden rounded-md border bg-muted select-none active:cursor-grabbing"
      style={{ cursor: "grab" }}
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        drag.current = { x: e.clientX, y: e.clientY };
        setView((v) => (v.zoom <= MIN ? v : { ...v, x: v.x + dx, y: v.y + dy }));
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
    >
      {children}
      <span className="pointer-events-none absolute top-2 left-2 rounded bg-sidebar/85 px-2 py-0.5 font-mono text-[10px] tracking-wider text-sidebar-accent-foreground uppercase">
        {label}
      </span>
    </div>
  );
}

function Layer({ view, children }: { view: View; children: ReactNode }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`, transformOrigin: "0 0" }}
    >
      {children}
    </div>
  );
}

export type CompareMode = "side" | "slider" | "annotated";

interface Props {
  originalSrc: string;
  /** Annotated image supplied by the backend, if any. */
  backendAnnotatedSrc: string | null;
  /** Detections drawn as boxes when the backend image is not used. */
  detections: Detection[];
  useBackendImage: boolean;
  mode: CompareMode;
  highlightId: string | null;
}

/** Original vs annotated image with shared zoom and pan across both panes. */
export function ImageCompareViewer({ originalSrc, backendAnnotatedSrc, detections, useBackendImage, mode, highlightId }: Props) {
  const [view, setView] = useState<View>(IDENTITY);
  const [split, setSplit] = useState(50);
  const firstPane = useRef<HTMLDivElement>(null);

  useEffect(() => setView(IDENTITY), [originalSrc, mode]);

  const step = (factor: number) => {
    const rect = firstPane.current?.getBoundingClientRect();
    const px = rect ? rect.width / 2 : 0;
    const py = rect ? rect.height / 2 : 0;
    setView((v) => zoomAt(v, px, py, clamp(v.zoom * factor)));
  };

  const original = <FitImage src={originalSrc} alt="Original uploaded image" />;
  const annotated =
    useBackendImage && backendAnnotatedSrc ? (
      <FitImage src={backendAnnotatedSrc} alt="Annotated image returned by the backend" />
    ) : (
      <FitImage src={originalSrc} alt="Original image with detection boxes" detections={detections} highlightId={highlightId} />
    );
  const annotatedLabel = useBackendImage && backendAnnotatedSrc ? "AI-annotated (backend image)" : "AI-annotated (boxes from coordinates)";

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button variant="outline" size="icon" onClick={() => step(1 / 1.4)} disabled={view.zoom <= MIN} aria-label="Zoom out">
          <ZoomOut />
        </Button>
        <span className="w-14 text-center font-mono text-xs" aria-live="polite">{Math.round(view.zoom * 100)}%</span>
        <Button variant="outline" size="icon" onClick={() => step(1.4)} disabled={view.zoom >= MAX} aria-label="Zoom in">
          <ZoomIn />
        </Button>
        <Button variant="outline" size="sm" onClick={() => setView(IDENTITY)} disabled={view.zoom === 1}>
          <Maximize /> Reset view
        </Button>
        <span className="text-xs text-muted-foreground">Scroll to zoom, drag to move. Both images move together.</span>
      </div>

      {mode === "side" && (
        <div className="grid gap-3 md:grid-cols-2">
          <Pane setView={setView} label="Original" paneRef={firstPane}>
            <Layer view={view}>{original}</Layer>
          </Pane>
          <Pane setView={setView} label={annotatedLabel}>
            <Layer view={view}>{annotated}</Layer>
          </Pane>
        </div>
      )}

      {mode === "annotated" && (
        <div className="mx-auto max-w-4xl">
          <Pane setView={setView} label={annotatedLabel} paneRef={firstPane}>
            <Layer view={view}>{annotated}</Layer>
          </Pane>
        </div>
      )}

      {mode === "slider" && (
        <div className="mx-auto max-w-4xl">
          <Pane setView={setView} label="Original ◂ ▸ Annotated" paneRef={firstPane}>
            <Layer view={view}>{original}</Layer>
            <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
              <Layer view={view}>{annotated}</Layer>
            </div>
            <div className={cn("pointer-events-none absolute inset-y-0 w-0.5 bg-gold")} style={{ left: `${split}%` }} />
          </Pane>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Original</span>
            <Slider value={[split]} min={0} max={100} step={1} onValueChange={(v) => setSplit(v[0] ?? 50)} aria-label="Comparison position" />
            <span className="text-xs text-muted-foreground">Annotated</span>
          </div>
        </div>
      )}
    </div>
  );
}
