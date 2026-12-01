import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { CloudDownload, Download, FileUp, Loader2, MousePointerClick, RotateCcw } from "lucide-react";
import { lazy, Suspense, useRef, useState } from "react";
import { toast } from "sonner";
import { OriginBadge } from "@/components/common/OriginBadge";
import { PageBody, PageHeader } from "@/components/common/PageHeader";
import { Panel } from "@/components/common/Panel";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSession } from "@/context/SessionContext";
import { DEMO_GEOJSON, DEMO_MAP_CENTER } from "@/data/demoData";
import { cn } from "@/lib/utils";
import { errorMessage } from "@/services/api";
import { fetchMapData, parseGeoJson } from "@/services/geospatialService";
import type { GeoCategory, GeoCollection, GeoFeature } from "@/types";
import { downloadFile } from "@/utils/exporters";
import { formatDateTime } from "@/utils/format";

// Leaflet touches `window` at import, so it only loads in the browser.
const GeoMap = lazy(() => import("@/components/maps/GeoMap"));

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "Geospatial Map – DisasterAI" },
      { name: "description", content: "Interactive GIS dashboard with flood extents, detected objects, roads, hospitals and shelters, plus GeoJSON import and export." },
      { property: "og:title", content: "Geospatial Map – DisasterAI" },
      { property: "og:description", content: "Interactive GIS dashboard with flood extents, detected objects, roads, hospitals and shelters, plus GeoJSON import and export." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MapPage,
});

const LAYERS: { key: GeoCategory; label: string; pin: string }[] = [
  { key: "flood", label: "Flood-affected regions", pin: "bg-flood/60 border-2 border-flood rounded-sm" },
  { key: "road", label: "Road network", pin: "bg-sidebar h-1.5 rounded-full" },
  { key: "person", label: "People", pin: "dai-pin-person rounded-full" },
  { key: "vehicle", label: "Vehicles", pin: "dai-pin-vehicle rounded" },
  { key: "building", label: "Buildings", pin: "dai-pin-building" },
  { key: "hospital", label: "Hospitals", pin: "dai-pin-hospital rounded" },
  { key: "shelter", label: "Emergency shelters", pin: "dai-pin-shelter rounded-t-full" },
  { key: "imagery", label: "Image locations", pin: "dai-pin-imagery rotate-45 rounded-sm" },
  { key: "other", label: "Other", pin: "dai-pin-other rounded-full" },
];
const ALL_ON = Object.fromEntries(LAYERS.map((l) => [l.key, true])) as Record<GeoCategory, boolean>;

type Origin = "simulated" | "file" | "backend";

function MapPage() {
  const { items, service, settings } = useSession();
  const [collection, setCollection] = useState<GeoCollection>(DEMO_GEOJSON);
  const [origin, setOrigin] = useState<Origin>("simulated");
  const [visible, setVisible] = useState(ALL_ON);
  const [selected, setSelected] = useState<GeoFeature | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const realObjects = items.reduce((n, i) => n + (i.result?.detections.length ?? 0), 0);
  const mapDataOn = settings.endpoints["mapData"] === true;

  const show = (next: GeoCollection, o: Origin) => {
    setCollection(next);
    setOrigin(o);
    setSelected(null);
  };

  const loadFile = async (file: File) => {
    try {
      show(parseGeoJson(JSON.parse(await file.text())), "file");
      toast.success(`Loaded ${file.name}`);
    } catch (e) {
      toast.error("Could not load this file", { description: e instanceof SyntaxError ? "The file is not valid JSON." : errorMessage(e) });
    }
  };

  const loadBackend = async () => {
    setLoading(true);
    try {
      show(await fetchMapData(service("mapData")), "backend");
      toast.success("Map data loaded from the backend");
    } catch (e) {
      toast.error("Could not load map data", { description: errorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  const counts = (key: GeoCategory) => collection.features.filter((f) => f.properties.category === key).length;
  const sel = selected?.properties ?? null;
  const point = selected?.geometry.type === "Point" ? selected.geometry.coordinates : null;
  const vertices =
    selected && selected.geometry.type !== "Point"
      ? selected.geometry.type === "LineString"
        ? selected.geometry.coordinates
        : selected.geometry.coordinates.flat()
      : [];

  return (
    <PageBody>
      <PageHeader
        eyebrow="Geospatial map"
        title="GIS dashboard"
        description="Flood extents, detected objects and emergency facilities on OpenStreetMap. Click any item for its details."
      >
        <Button variant="outline" size="sm" onClick={() => fileInput.current?.click()}>
          <FileUp /> Load GeoJSON
        </Button>
        <Button variant="outline" size="sm" onClick={() => void loadBackend()} disabled={!mapDataOn || loading} title={mapDataOn ? undefined : "GET /map-data is not connected yet"}>
          {loading ? <Loader2 className="animate-spin" /> : <CloudDownload />} Load from backend
        </Button>
        {origin !== "simulated" && (
          <Button variant="outline" size="sm" onClick={() => show(DEMO_GEOJSON, "simulated")}>
            <RotateCcw /> Show demo layer
          </Button>
        )}
        <Button size="sm" onClick={() => downloadFile(`disasterai-map-${origin}.geojson`, JSON.stringify(collection, null, 2), "application/geo+json")}>
          <Download /> Export GeoJSON
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept=".geojson,.json,application/geo+json,application/json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void loadFile(f);
            e.target.value = "";
          }}
        />
      </PageHeader>

      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border bg-card px-4 py-2.5 text-sm shadow-card">
        {origin === "simulated" ? (
          <OriginBadge origin="simulated" label="Simulated map data" />
        ) : (
          <OriginBadge origin="backend" label={origin === "file" ? "Loaded from your GeoJSON file" : "Loaded from backend"} />
        )}
        <span className="text-muted-foreground">
          {origin === "simulated"
            ? "Every marker, road and flood area shown is invented for demonstration."
            : `${collection.features.length} feature(s) shown as provided.`}{" "}
          {realObjects > 0
            ? `Your ${realObjects} real detection(s) are not on the map: they have no coordinates until georeferencing is connected.`
            : "Real detections appear here only once the backend supplies their coordinates."}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="isolate z-0 h-[62vh] min-h-[440px] overflow-hidden rounded-lg border shadow-card lg:h-[calc(100vh-270px)]">
          <ClientOnly fallback={<div className="size-full animate-pulse bg-muted" />}>
            <Suspense fallback={<div className="size-full animate-pulse bg-muted" />}>
              <GeoMap collection={collection} center={DEMO_MAP_CENTER} visible={visible} selectedId={sel?.id ?? null} onSelect={setSelected} />
            </Suspense>
          </ClientOnly>
        </div>

        <div className="space-y-4">
          <Panel title="Details">
            {!sel ? (
              <div className="flex flex-col items-center py-4 text-center text-sm text-muted-foreground">
                <MousePointerClick className="mb-2 size-5" />
                Click a marker, road or flood area on the map.
              </div>
            ) : (
              <div data-testid="feature-panel">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold">{sel.name}</h3>
                  {sel.simulated && <OriginBadge origin="simulated" label="Simulated" />}
                </div>
                <dl className="mt-3 divide-y text-sm">
                  {[
                    ["Object class", sel.objectClass],
                    ["Latitude", point ? point[1].toFixed(6) : `${vertices.length} vertices`],
                    ["Longitude", point ? point[0].toFixed(6) : vertices[0] ? `from ${vertices[0][0].toFixed(4)}` : "n/a"],
                    ["Confidence", sel.confidence === null ? "Not applicable" : `${(sel.confidence * 100).toFixed(0)}%`],
                    ["Timestamp", formatDateTime(sel.timestamp)],
                    ["Data source", sel.source ?? "Not provided"],
                    ...(sel.note ? [["Note", sel.note]] : []),
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3 py-2">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="text-right font-mono text-xs">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </Panel>

          <Panel title="Layers">
            <ul className="space-y-2.5">
              {LAYERS.filter((l) => counts(l.key) > 0).map((l) => (
                <li key={l.key} className="flex items-center gap-3">
                  <span className={cn("inline-block size-3.5 shrink-0", l.pin)} />
                  <Label htmlFor={`layer-${l.key}`} className="flex-1 text-sm font-normal">
                    {l.label} <span className="font-mono text-xs text-muted-foreground">({counts(l.key)})</span>
                  </Label>
                  <Switch id={`layer-${l.key}`} checked={visible[l.key]} onCheckedChange={(on) => setVisible((v) => ({ ...v, [l.key]: on }))} />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </PageBody>
  );
}
