import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FileSearch, Loader2, ScanSearch, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { DetectionTable } from "@/components/analysis/DetectionTable";
import { FitImage, ImageFrame } from "@/components/analysis/FitImage";
import { EmptyState } from "@/components/common/EmptyState";
import { OriginBadge } from "@/components/common/OriginBadge";
import { PageBody, PageHeader } from "@/components/common/PageHeader";
import { Panel } from "@/components/common/Panel";
import { Button } from "@/components/ui/button";
import { Dropzone } from "@/components/upload/Dropzone";
import { EventForm } from "@/components/upload/EventForm";
import { FileCard } from "@/components/upload/FileCard";
import { useSession } from "@/context/SessionContext";
import { ENDPOINTS, joinUrl } from "@/services/api";
import { classStats } from "@/services/detectionService";
import { classColor } from "@/utils/format";

export const Route = createFileRoute("/upload")({
  head: () => ({
    meta: [
      { title: "Image & Video Upload – DisasterAI" },
      { name: "description", content: "Upload satellite or drone imagery and send it to the analysis backend for object detection." },
      { property: "og:title", content: "Image & Video Upload – DisasterAI" },
      { property: "og:description", content: "Upload satellite or drone imagery and send it to the analysis backend for object detection." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UploadPage,
});

function UploadPage() {
  const { items, addFiles, removeItem, replaceItem, analyseItem, analyseAll, status, selectedId, setSelectedId, settings } = useSession();
  const busy = status === "analysing";
  const pending = items.filter((i) => i.status !== "done").length;
  const selected = items.find((i) => i.id === selectedId && i.result) ?? items.find((i) => i.result) ?? null;
  const videoWithResponse = items.filter((i) => i.kind === "video" && i.rawResponse !== null);

  const handleFiles = (files: File[]) => {
    const rejected = addFiles(files);
    if (rejected.length) toast.error(`Not supported: ${rejected.join(", ")}`, { description: "Use JPG, JPEG, PNG or MP4 files." });
  };

  return (
    <PageBody>
      <PageHeader
        eyebrow="Image & video upload"
        title="Upload imagery for analysis"
        description="Add satellite, drone or manually captured files, describe the event and send them to your analysis backend."
      />

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Dropzone onFiles={handleFiles} />
          {items.length === 0 ? (
            <EmptyState icon={FileSearch} title="No files added yet" description="Files you add appear here with a preview, their details and upload progress." />
          ) : (
            items.map((item) => (
              <FileCard
                key={item.id}
                item={item}
                selected={selected?.id === item.id}
                onSelect={() => setSelectedId(item.id)}
                onRemove={() => removeItem(item.id)}
                onReplace={(file) => {
                  if (!replaceItem(item.id, file)) toast.error(`Not supported: ${file.name}`);
                }}
                onAnalyse={() => void analyseItem(item.id)}
              />
            ))
          )}
        </div>

        <div className="space-y-5">
          <Panel title="Event details" description="Saved with the results and the report">
            <EventForm />
          </Panel>
          <Panel title="AI analysis">
            <p className="text-sm text-muted-foreground">
              Each image is sent to{" "}
              <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">
                POST {joinUrl(settings.apiBaseUrl, ENDPOINTS.analyze.path)}
              </code>{" "}
              as form field <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-foreground">file</code>. Results
              shown are exactly what the backend returns.
            </p>
            <Button className="mt-4 w-full" size="lg" disabled={items.length === 0 || busy || pending === 0} onClick={() => void analyseAll()}>
              {busy ? <Loader2 className="animate-spin" /> : <Sparkles />}
              {busy ? "Analysing…" : pending > 0 ? `Start AI Analysis (${pending} file${pending === 1 ? "" : "s"})` : "Start AI Analysis"}
            </Button>
            {items.length > 0 && pending === 0 && !busy && (
              <p className="mt-2 text-center text-xs text-muted-foreground">All files analysed. Use “Analyse again” on a file to rerun it.</p>
            )}
          </Panel>
        </div>
      </div>

      <div className="mt-5 space-y-5">
        {selected?.result && (
          <Panel
            title={`Analysis results: ${selected.file.name}`}
            description="Returned by the backend for this image"
            origin="backend"
            action={
              <Button asChild size="sm" variant="outline">
                <Link to="/detection">
                  Open in Object Detection <ArrowRight />
                </Link>
              </Button>
            }
          >
            {!selected.result.hasDetectionList ? (
              <div className="grid gap-5 lg:grid-cols-2">
                <ImageFrame>
                  <FitImage src={selected.result.annotatedImage ?? selected.previewUrl} alt="Annotated image returned by the backend" />
                </ImageFrame>
                <p className="text-sm text-muted-foreground">
                  The backend returned only an annotated image. Object classes, confidence scores and box coordinates were not
                  included, so none are shown.
                </p>
              </div>
            ) : selected.result.detections.length === 0 ? (
              <EmptyState icon={ScanSearch} title="No objects detected" description="The backend analysed this image and reported no objects." />
            ) : (
              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <ImageFrame>
                    {selected.result.annotatedImage ? (
                      <FitImage src={selected.result.annotatedImage} alt="Annotated image returned by the backend" />
                    ) : (
                      <FitImage src={selected.previewUrl} alt="Uploaded image with detection boxes" detections={selected.result.detections} />
                    )}
                  </ImageFrame>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {selected.result.annotatedImage
                      ? "Annotated image as returned by the backend."
                      : "The backend sent no annotated image, so boxes are drawn here from its coordinates."}
                  </p>
                </div>
                <div className="min-w-0">
                  <div className="flex items-end justify-between gap-3 border-b pb-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Total object count</p>
                      <p className="font-mono text-3xl font-semibold" data-testid="total-count">{selected.result.totalCount}</p>
                    </div>
                    <OriginBadge origin="backend" label="POST /analyze" />
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {classStats(selected.result.detections).map((c) => (
                      <li key={c.label} className="flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-sm">
                        <span className="size-2.5 rounded-sm" style={{ background: classColor(c.label) }} />
                        <span className="font-medium">{c.label}</span>
                        <span className="font-mono text-xs text-muted-foreground">
                          × {c.count}
                          {c.avgConfidence !== null ? ` · avg ${(c.avgConfidence * 100).toFixed(0)}%` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="lg:col-span-2">
                  <DetectionTable detections={selected.result.detections} emptyText="No detections." />
                </div>
              </div>
            )}
          </Panel>
        )}

        {videoWithResponse.map((v) => (
          <Panel key={v.id} title={`Video response: ${v.file.name}`} description="Shown as received; the video response format is not defined yet" origin="backend">
            <pre className="max-h-80 overflow-auto rounded-md bg-muted p-3 font-mono text-xs">{JSON.stringify(v.rawResponse, null, 2)}</pre>
          </Panel>
        ))}
      </div>
    </PageBody>
  );
}
