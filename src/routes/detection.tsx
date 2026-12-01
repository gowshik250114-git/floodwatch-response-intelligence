import { createFileRoute, Link } from "@tanstack/react-router";
import { Boxes, ScanSearch, UploadCloud } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DetectionTable, REVIEW_LABELS } from "@/components/analysis/DetectionTable";
import { ImageCompareViewer, type CompareMode } from "@/components/analysis/ImageCompareViewer";
import { ClassBarChart } from "@/components/charts/Charts";
import { EmptyState } from "@/components/common/EmptyState";
import { PageBody, PageHeader } from "@/components/common/PageHeader";
import { Panel } from "@/components/common/Panel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSession } from "@/context/SessionContext";
import { classStats } from "@/services/detectionService";
import type { ReviewStatus } from "@/types";

export const Route = createFileRoute("/detection")({
  head: () => ({
    meta: [
      { title: "Object Detection – DisasterAI" },
      { name: "description", content: "Compare original and AI-annotated imagery, inspect bounding boxes and review every detection record." },
      { property: "og:title", content: "Object Detection – DisasterAI" },
      { property: "og:description", content: "Compare original and AI-annotated imagery, inspect bounding boxes and review every detection record." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DetectionPage,
});

function DetectionPage() {
  const { items, selectedId, setSelectedId, reviews, setReview, settings } = useSession();
  const analysed = items.filter((i) => i.kind === "image" && i.result !== null);
  const item = analysed.find((i) => i.id === selectedId) ?? analysed[0] ?? null;
  const result = item?.result ?? null;

  const [mode, setMode] = useState<CompareMode>("side");
  const [classFilter, setClassFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | "all">("all");
  const [minConf, setMinConf] = useState(settings.confidenceThreshold);
  const [useBackendImage, setUseBackendImage] = useState(true);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => setMinConf(settings.confidenceThreshold), [settings.confidenceThreshold]);
  useEffect(() => setClassFilter("all"), [item?.id]);

  const all = useMemo(() => result?.detections ?? [], [result]);
  const stats = useMemo(() => classStats(all), [all]);
  const reviewOf = (id: string): ReviewStatus => (item ? (reviews[`${item.id}:${id}`] ?? "pending") : "pending");
  const filtered = all.filter(
    (d) =>
      (classFilter === "all" || d.label === classFilter) &&
      (d.confidence === null || d.confidence >= minConf) &&
      (statusFilter === "all" || reviewOf(d.id) === statusFilter),
  );
  const scored = all.filter((d) => d.confidence !== null);
  const avg = scored.length ? scored.reduce((n, d) => n + (d.confidence ?? 0), 0) / scored.length : null;
  const hasBoxes = all.some((d) => d.box !== null);
  const backendImage = result?.annotatedImage ?? null;

  if (!item || !result) {
    return (
      <PageBody>
        <PageHeader eyebrow="Object detection" title="Computer vision analysis" description="YOLO object detection results from your analysis backend." />
        <EmptyState
          icon={Boxes}
          title="No analysed image yet"
          description="This page only shows real results from the backend. Upload an image and run the analysis to see its detections here."
          action={
            <Button asChild>
              <Link to="/upload">
                <UploadCloud /> Go to upload
              </Link>
            </Button>
          }
        />
      </PageBody>
    );
  }

  return (
    <PageBody>
      <PageHeader eyebrow="Object detection" title="Computer vision analysis" description="YOLO object detection results returned by the backend for the selected image.">
        <Select value={item.id} onValueChange={setSelectedId}>
          <SelectTrigger className="w-64" aria-label="Analysed image">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {analysed.map((i) => (
              <SelectItem key={i.id} value={i.id}>{i.file.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PageHeader>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Objects detected", String(all.length)],
          ["Shown after filters", String(filtered.length)],
          ["Object classes", String(stats.length)],
          ["Average confidence", avg === null ? "n/a" : `${(avg * 100).toFixed(1)}%`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border bg-card p-4 shadow-card">
            <p className="text-xs text-muted-foreground">{k}</p>
            <p className="mt-1 font-mono text-2xl font-semibold">{v}</p>
          </div>
        ))}
      </div>

      <Panel
        title="Image viewer"
        description={item.file.name}
        origin="backend"
        className="mb-5"
        action={
          <Tabs value={mode} onValueChange={(v) => setMode(v as CompareMode)}>
            <TabsList>
              <TabsTrigger value="side">Side by side</TabsTrigger>
              <TabsTrigger value="slider">Slider</TabsTrigger>
              <TabsTrigger value="annotated">Annotated</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      >
        {backendImage && hasBoxes && (
          <div className="mb-3 flex items-center gap-2">
            <Switch id="backend-image" checked={useBackendImage} onCheckedChange={setUseBackendImage} />
            <Label htmlFor="backend-image" className="text-sm font-normal">
              Use the annotated image from the backend (off: draw boxes from coordinates, following the filters)
            </Label>
          </div>
        )}
        {!backendImage && !hasBoxes && (
          <p className="mb-3 text-sm text-muted-foreground">
            The backend sent neither an annotated image nor box coordinates, so the annotated view has no boxes to draw.
          </p>
        )}
        <ImageCompareViewer
          originalSrc={item.previewUrl}
          backendAnnotatedSrc={backendImage}
          detections={filtered}
          useBackendImage={useBackendImage || !hasBoxes}
          mode={mode}
          highlightId={hover}
        />
      </Panel>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Detection statistics" description="Objects per class in this image" origin="derived">
          {stats.length === 0 ? (
            <EmptyState icon={ScanSearch} title="No objects detected" description="The backend reported no objects in this image." className="py-8" />
          ) : (
            <ClassBarChart data={stats.map((s) => ({ label: s.label, count: s.count }))} height={Math.max(140, stats.length * 38)} />
          )}
        </Panel>

        <Panel title="Detection records" description="Every detection with its coordinates and review status" origin="backend" className="xl:col-span-2" bodyClassName="p-0 sm:p-0">
          <div className="grid gap-4 border-b p-4 sm:grid-cols-3">
            <div className="grid gap-1.5">
              <Label htmlFor="f-class">Object class</Label>
              <Select value={classFilter} onValueChange={setClassFilter}>
                <SelectTrigger id="f-class"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All classes</SelectItem>
                  {stats.map((s) => (
                    <SelectItem key={s.label} value={s.label}>{s.label} ({s.count})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Minimum confidence: <span className="font-mono">{Math.round(minConf * 100)}%</span></Label>
              <Slider className="mt-2.5" value={[Math.round(minConf * 100)]} min={0} max={100} step={1} onValueChange={(v) => setMinConf((v[0] ?? 0) / 100)} aria-label="Minimum confidence" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="f-status">Detection status</Label>
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ReviewStatus | "all")}>
                <SelectTrigger id="f-status"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {(Object.keys(REVIEW_LABELS) as ReviewStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>{REVIEW_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DetectionTable
            detections={filtered}
            reviewOf={reviewOf}
            onReview={(id, s) => setReview(`${item.id}:${id}`, s)}
            onHover={setHover}
            emptyText={all.length === 0 ? "The backend reported no objects in this image." : "No detections match these filters."}
          />
        </Panel>
      </div>
    </PageBody>
  );
}
