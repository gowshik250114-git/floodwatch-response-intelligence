import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleAlert, Info, Loader2, Waves } from "lucide-react";
import { useState } from "react";
import { CompareSlider } from "@/components/analysis/CompareSlider";
import { DemoFloodScene } from "@/components/analysis/DemoFloodScene";
import { FitImage, ImageFrame } from "@/components/analysis/FitImage";
import { EmptyState } from "@/components/common/EmptyState";
import { PageBody, PageHeader } from "@/components/common/PageHeader";
import { Panel } from "@/components/common/Panel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSession } from "@/context/SessionContext";
import { errorMessage } from "@/services/api";
import { segmentFlood } from "@/services/floodService";

export const Route = createFileRoute("/segmentation")({
  head: () => ({
    meta: [
      { title: "Flood Segmentation – DisasterAI" },
      { name: "description", content: "Floodwater masks, flood coverage estimates and before-and-after comparison from a dedicated segmentation model." },
      { property: "og:title", content: "Flood Segmentation – DisasterAI" },
      { property: "og:description", content: "Floodwater masks, flood coverage estimates and before-and-after comparison from a dedicated segmentation model." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SegmentationPage,
});

function SegmentationPage() {
  const { items, service, settings, floodResults, setFloodResult } = useSession();
  const images = items.filter((i) => i.kind === "image");
  const connected = settings.endpoints["segmentFlood"] === true;
  const [imageId, setImageId] = useState<string | null>(null);
  const [beforeId, setBeforeId] = useState<string>("none");
  const [opacity, setOpacity] = useState(60);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const image = images.find((i) => i.id === imageId) ?? images[0] ?? null;
  const before = images.find((i) => i.id === beforeId && i.id !== image?.id) ?? null;
  const result = image ? (floodResults[image.id] ?? null) : null;

  const run = async () => {
    if (!image) return;
    setRunning(true);
    setError(null);
    try {
      setFloodResult(image.id, await segmentFlood(service("segmentFlood"), image.file));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setRunning(false);
    }
  };

  return (
    <PageBody>
      <PageHeader
        eyebrow="Flood segmentation"
        title="Floodwater detection and segmentation"
        description="Pixel-level floodwater masks from a dedicated segmentation model. This is separate from object detection, which only finds objects."
      />

      {!connected && (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-gold/60 bg-gold-soft px-4 py-3 text-sm">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            <strong className="font-semibold">Segmentation model not connected.</strong> The backend does not provide{" "}
            <code className="font-mono text-xs">POST /segment-flood</code> yet, so no flood prediction is shown for your images.
            Object detection results are never used as a substitute. Once the endpoint exists, turn it on in{" "}
            <Link to="/settings" className="font-medium underline underline-offset-4">Settings</Link>.
          </p>
        </div>
      )}

      <Panel
        title="Your imagery"
        description="Run the segmentation model on an uploaded image"
        className="mb-5"
        {...(result ? { origin: "backend" as const } : {})}
      >
        {images.length === 0 ? (
          <EmptyState
            icon={Waves}
            title="No image uploaded"
            description="Upload a satellite or drone image first. It can be segmented here once the segmentation endpoint is connected."
            action={<Button asChild variant="outline"><Link to="/upload">Go to upload</Link></Button>}
            className="py-8"
          />
        ) : (
          image && (
            <div>
              <div className="mb-4 flex flex-wrap items-end gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="seg-image">Image</Label>
                  <Select value={image.id} onValueChange={setImageId}>
                    <SelectTrigger id="seg-image" className="w-60"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {images.map((i) => <SelectItem key={i.id} value={i.id}>{i.file.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="seg-before">Earlier image for comparison</Label>
                  <Select value={before?.id ?? "none"} onValueChange={setBeforeId}>
                    <SelectTrigger id="seg-before" className="w-60"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {images.filter((i) => i.id !== image.id).map((i) => <SelectItem key={i.id} value={i.id}>{i.file.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={() => void run()} disabled={!connected || running}>
                  {running ? <Loader2 className="animate-spin" /> : <Waves />}
                  {running ? "Segmenting…" : "Run flood segmentation"}
                </Button>
              </div>
              {error && (
                <p role="alert" className="mb-4 flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                  <CircleAlert className="mt-0.5 size-4 shrink-0" /> {error}
                </p>
              )}
              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Original image</p>
                  <ImageFrame><FitImage src={image.previewUrl} alt="Original image" /></ImageFrame>
                </div>
                <div>
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Flood segmentation mask</p>
                  {result?.maskImage ? (
                    <>
                      <div className="relative">
                        <ImageFrame><FitImage src={image.previewUrl} alt="Original image under the flood mask" /></ImageFrame>
                        <div className="absolute inset-0 flex items-center justify-center mix-blend-screen" style={{ opacity: opacity / 100 }}>
                          <FitImage src={result.maskImage} alt="Flood mask returned by the backend" />
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <span className="text-xs text-muted-foreground">Mask opacity</span>
                        <Slider value={[opacity]} min={0} max={100} onValueChange={(v) => setOpacity(v[0] ?? 60)} aria-label="Mask opacity" />
                      </div>
                    </>
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center rounded-md border border-dashed px-6 text-center text-sm text-muted-foreground">
                      {result ? "The backend returned a coverage figure but no mask image." : connected ? "No segmentation run yet for this image." : "No mask. The segmentation model is not connected."}
                    </div>
                  )}
                </div>
              </div>
              {result && (
                <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-md bg-muted p-3">
                    <dt className="text-xs text-muted-foreground">Flood coverage</dt>
                    <dd className="font-mono text-xl font-semibold">{result.coveragePercent === null ? "Not provided" : `${result.coveragePercent.toFixed(1)}%`}</dd>
                  </div>
                  <div className="rounded-md bg-muted p-3">
                    <dt className="text-xs text-muted-foreground">Flooded area</dt>
                    <dd className="font-mono text-xl font-semibold">{result.floodedAreaKm2 === null ? "Not provided" : `${result.floodedAreaKm2} km²`}</dd>
                  </div>
                </dl>
              )}
              {before && (
                <div className="mt-5">
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Before and after (your two images, no AI applied)</p>
                  <CompareSlider
                    before={<FitImage src={before.previewUrl} alt="Earlier image" />}
                    after={<FitImage src={image.previewUrl} alt="Later image" />}
                    beforeLabel={before.file.name}
                    afterLabel={image.file.name}
                  />
                </div>
              )}
            </div>
          )
        )}
      </Panel>

      <Panel
        title="Interface preview"
        description="How segmentation results will be presented. The scene is a drawing, not imagery, and the figures are invented."
        origin="simulated"
      >
        <div className="grid gap-5 xl:grid-cols-3">
          <Tabs defaultValue="overlay" className="xl:col-span-2">
            <TabsList>
              <TabsTrigger value="original">Original</TabsTrigger>
              <TabsTrigger value="mask">Mask</TabsTrigger>
              <TabsTrigger value="overlay">Highlighted flood</TabsTrigger>
              <TabsTrigger value="compare">Before / after</TabsTrigger>
            </TabsList>
            {(["original", "mask", "overlay"] as const).map((tab) => (
              <TabsContent key={tab} value={tab}>
                <div className="aspect-[16/10] overflow-hidden rounded-md border">
                  <DemoFloodScene mode={tab === "original" ? "after" : tab} />
                </div>
              </TabsContent>
            ))}
            <TabsContent value="compare">
              <CompareSlider before={<DemoFloodScene mode="before" />} after={<DemoFloodScene mode="after" />} />
            </TabsContent>
          </Tabs>
          <div>
            <h3 className="text-sm font-semibold">Segmentation statistics (simulated)</h3>
            <dl className="mt-3 divide-y text-sm">
              {[
                ["Flood coverage", "41.0%"],
                ["Flooded area", "2.1 km²"],
                ["Permanent water excluded", "0.4 km²"],
                ["Change since earlier image", "+33 pts"],
                ["Mask resolution", "0.5 m / pixel"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-mono font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3">
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[41%] rounded-full bg-flood" />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">Flooded share of the illustrative scene</p>
            </div>
          </div>
        </div>
      </Panel>
    </PageBody>
  );
}
