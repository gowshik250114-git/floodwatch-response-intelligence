import { useEffect, useRef, useState } from "react";
import type { BoundingBox, Detection } from "@/types";
import { classColor } from "@/utils/format";

/** Boxes may arrive in pixels or as 0–1 fractions; fractions are scaled to the image size. */
function toPixels(box: BoundingBox, w: number, h: number): BoundingBox {
  const normalised = Math.max(box.x1, box.y1, box.x2, box.y2) <= 1.5;
  return normalised ? { x1: box.x1 * w, y1: box.y1 * h, x2: box.x2 * w, y2: box.y2 * h } : box;
}

interface FitImageProps {
  src: string;
  alt: string;
  /** When given, bounding boxes are drawn from these coordinates over the image. */
  detections?: Detection[] | undefined;
  highlightId?: string | null | undefined;
  onSize?: ((size: { w: number; h: number }) => void) | undefined;
}

/** Image that fits a 4:3 frame without cropping, with an optional box overlay in image coordinates. */
export function FitImage({ src, alt, detections, highlightId, onSize }: FitImageProps) {
  const [dim, setDim] = useState<{ w: number; h: number } | null>(null);
  const ref = useRef<HTMLImageElement>(null);
  const measure = () => {
    const el = ref.current;
    if (el && el.naturalWidth > 0) {
      const size = { w: el.naturalWidth, h: el.naturalHeight };
      setDim(size);
      onSize?.(size);
    }
  };
  useEffect(() => {
    setDim(null);
    if (ref.current?.complete) measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const wide = !dim || dim.w / dim.h >= 4 / 3;
  const stroke = dim ? Math.max(2, dim.w / 380) : 2;
  const font = dim ? Math.max(11, dim.w / 55) : 12;

  return (
    <div
      className="relative"
      style={{ aspectRatio: dim ? `${dim.w} / ${dim.h}` : "4 / 3", ...(wide ? { width: "100%" } : { height: "100%" }) }}
    >
      <img ref={ref} src={src} alt={alt} draggable={false} onLoad={measure} className="block size-full select-none" />
      {detections && dim && (
        <svg viewBox={`0 0 ${dim.w} ${dim.h}`} className="pointer-events-none absolute inset-0 size-full" data-testid="box-overlay">
          {detections.map((d) => {
            if (!d.box) return null;
            const b = toPixels(d.box, dim.w, dim.h);
            const color = classColor(d.label);
            const active = highlightId === d.id;
            const text = `${d.label}${d.confidence !== null ? ` ${Math.round(d.confidence * 100)}%` : ""}`;
            const labelW = text.length * font * 0.6 + font * 0.6;
            const labelY = b.y1 - font * 1.35 < 0 ? b.y1 : b.y1 - font * 1.35;
            return (
              <g key={d.id} opacity={highlightId && !active ? 0.35 : 1}>
                <rect x={b.x1} y={b.y1} width={Math.max(0, b.x2 - b.x1)} height={Math.max(0, b.y2 - b.y1)} fill={active ? color : "none"} fillOpacity={0.15} stroke={color} strokeWidth={active ? stroke * 1.8 : stroke} />
                <rect x={b.x1 - stroke / 2} y={labelY} width={labelW} height={font * 1.35} fill={color} />
                <text x={b.x1 + font * 0.3} y={labelY + font} fontSize={font} fontFamily="var(--font-mono)" fontWeight={600} fill="var(--sidebar-accent-foreground)">
                  {text}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

export function ImageFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`flex aspect-[4/3] items-center justify-center overflow-hidden rounded-md border bg-muted ${className ?? ""}`}>
      {children}
    </div>
  );
}
