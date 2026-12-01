import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PageBody, PageHeader } from "@/components/common/PageHeader";
import { Panel } from "@/components/common/Panel";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useSession } from "@/context/SessionContext";
import { buildReport, detectionsCsv, downloadFile, exportPdf, reportFileName } from "@/utils/exporters";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports – DisasterAI" },
      { name: "description", content: "Generate a disaster assessment report and export it as PDF, CSV, JSON or GeoJSON." },
      { property: "og:title", content: "Reports – DisasterAI" },
      { property: "og:description", content: "Generate a disaster assessment report and export it as PDF, CSV, JSON or GeoJSON." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { meta, items, reviews, floodResults, agentRun, settings } = useSession();
  const [includeDemo, setIncludeDemo] = useState(false);
  const report = useMemo(
    () => buildReport({ meta, items, reviews, floodResults, agentRun, settings, includeDemo }),
    [meta, items, reviews, floodResults, agentRun, settings, includeDemo],
  );
  const noGeo = report.geography.collection.features.length === 0;
  const rows: [string, string][] = [
    ["Disaster event summary", [meta.name || "Event not named", meta.location, meta.captureDate, meta.source].filter(Boolean).join(" · ")],
    ["Image analysis", `${report.imagery.length} file(s) uploaded`],
    ["Object detection statistics", report.detection.available ? `${report.detection.totalObjects} object(s) in ${report.detection.classes.length} class(es). ${report.detection.note}` : report.detection.note],
    ["Flood assessment", report.flood.note],
    ["Geographical records", report.geography.note],
    ["Damage assessment", report.damage.note],
    ["AI recommendations", `${report.recommendations.note} ${report.recommendations.verification}.`],
  ];
  return (
    <PageBody>
      <PageHeader eyebrow="Reports" title="Report generation" description="The report contains your real results. Simulated demo sections are left out unless you include them, and are marked as simulated.">
        <Button onClick={() => void exportPdf(report).catch(() => toast.error("The PDF could not be created."))}><Download /> PDF</Button>
        <Button variant="outline" disabled={report.detection.records.length === 0} onClick={() => downloadFile(reportFileName(report, "csv"), detectionsCsv(report), "text/csv")}><Download /> CSV</Button>
        <Button variant="outline" onClick={() => downloadFile(reportFileName(report, "json"), JSON.stringify(report, null, 2), "application/json")}><Download /> JSON</Button>
        <Button variant="outline" disabled={noGeo} onClick={() => downloadFile(reportFileName(report, "geojson"), JSON.stringify(report.geography.collection, null, 2), "application/geo+json")}><Download /> GeoJSON</Button>
      </PageHeader>
      <div className="mb-4 flex items-center gap-2">
        <Checkbox id="demo" checked={includeDemo} onCheckedChange={(v) => setIncludeDemo(v === true)} />
        <Label htmlFor="demo" className="text-sm font-normal">Include simulated demo sections (map layer, damage assessment, demo recommendations), marked as simulated</Label>
      </div>
      <Panel title="Report preview" description={`Prepared by ${report.generatedBy}`}>
        <dl className="divide-y">
          {rows.map(([k, v], i) => (
            <div key={k} className="grid gap-1 py-3 sm:grid-cols-[240px_minmax(0,1fr)]">
              <dt className="text-sm font-semibold">{i + 1}. {k}</dt>
              <dd className="text-sm text-muted-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </Panel>
    </PageBody>
  );
}
