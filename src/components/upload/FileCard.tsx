import { CircleAlert, CircleCheck, Film, ImageIcon, Loader2, Play, RefreshCw, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { UploadItem } from "@/types";
import { formatBytes } from "@/utils/format";
import { ACCEPT } from "./Dropzone";

interface Props {
  item: UploadItem;
  selected: boolean;
  onSelect: () => void;
  onRemove: () => void;
  onReplace: (file: File) => void;
  onAnalyse: () => void;
}

export function FileCard({ item, selected, onSelect, onRemove, onReplace, onAnalyse }: Props) {
  const replaceInput = useRef<HTMLInputElement>(null);
  const [dim, setDim] = useState<string | null>(null);
  const busy = item.status === "uploading" || item.status === "analysing";
  const Kind = item.kind === "video" ? Film : ImageIcon;

  return (
    <article
      className={cn("overflow-hidden rounded-lg border bg-card shadow-card transition-colors", selected && "border-gold ring-1 ring-gold")}
      data-testid="file-card"
    >
      <div className="grid gap-4 p-3 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div className="flex aspect-video items-center justify-center overflow-hidden rounded-md bg-muted">
          {item.kind === "image" ? (
            <img
              src={item.previewUrl}
              alt={`Preview of ${item.file.name}`}
              className="size-full object-contain"
              onLoad={(e) => setDim(`${e.currentTarget.naturalWidth} × ${e.currentTarget.naturalHeight} px`)}
            />
          ) : (
            <video
              src={item.previewUrl}
              controls
              preload="metadata"
              className="size-full"
              onLoadedMetadata={(e) =>
                setDim(`${e.currentTarget.videoWidth} × ${e.currentTarget.videoHeight} px · ${Math.round(e.currentTarget.duration)} s`)
              }
            />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-start gap-2">
            <Kind className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold" title={item.file.name}>{item.file.name}</p>
              <p className="font-mono text-xs text-muted-foreground">
                {item.file.type || item.kind} · {formatBytes(item.file.size)}
                {dim ? ` · ${dim}` : ""}
              </p>
            </div>
          </div>

          <div className="mt-3 min-h-10 text-xs">
            {item.status === "ready" && <p className="text-muted-foreground">Ready to analyse.</p>}
            {busy && (
              <div>
                <p className="mb-1.5 flex items-center gap-1.5 font-medium">
                  <Loader2 className="size-3.5 animate-spin" />
                  {item.status === "uploading" ? `Uploading to backend… ${item.progress}%` : "Backend is analysing the file…"}
                </p>
                <Progress value={item.progress} className="h-1.5" />
              </div>
            )}
            {item.status === "done" && (
              <p className="flex items-center gap-1.5 font-medium text-success">
                <CircleCheck className="size-3.5" />
                {item.result
                  ? item.result.hasDetectionList
                    ? `${item.result.detections.length} object(s) detected`
                    : "Annotated image received (no detection list)"
                  : "Backend response received"}
              </p>
            )}
            {(item.status === "error" || item.status === "unsupported") && (
              <p role="alert" className={cn("flex items-start gap-1.5", item.status === "error" ? "text-destructive" : "text-muted-foreground")}>
                <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
                <span className="break-words">{item.error}</span>
              </p>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={onAnalyse} disabled={busy}>
              <Play /> {item.status === "done" || item.status === "error" ? "Analyse again" : "Analyse"}
            </Button>
            {item.result && (
              <Button size="sm" variant="outline" onClick={onSelect}>
                {selected ? "Showing results" : "Show results"}
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => replaceInput.current?.click()} disabled={busy}>
              <RefreshCw /> Replace
            </Button>
            <Button size="sm" variant="ghost" onClick={onRemove} disabled={busy} className="text-destructive hover:text-destructive">
              <Trash2 /> Remove
            </Button>
            <input
              ref={replaceInput}
              type="file"
              accept={ACCEPT}
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onReplace(f);
                e.target.value = "";
              }}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
