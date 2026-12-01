import { createFileRoute } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { CompareSlider } from "@/components/analysis/CompareSlider";
import { DemoFloodScene } from "@/components/analysis/DemoFloodScene";
import { PageBody, PageHeader } from "@/components/common/PageHeader";
import { Panel } from "@/components/common/Panel";
import { SeverityBadge } from "@/components/common/SeverityBadge";
import { useSession } from "@/context/SessionContext";
import { DEMO_ASSESSMENTS } from "@/data/demoData";
import { classStats } from "@/services/detectionService";

export const Route = createFileRoute("/damage")({
  head: () => ({
    meta: [
      { title: "Damage Assessment – DisasterAI" },
      { name: "description", content: "Potentially affected buildings, roads and infrastructure with severity levels and the evidence behind each rating." },
      { property: "og:title", content: "Damage Assessment – DisasterAI" },
      { property: "og:description", content: "Potentially affected buildings, roads and infrastructure with severity levels and the evidence behind each rating." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DamagePage,
});

function DamagePage() {
  const { items } = useSession();
  const stats = classStats(items.flatMap((i) => i.result?.detections ?? []));
  const sum = (f: (a: (typeof DEMO_ASSESSMENTS)[number]) => number) => DEMO_ASSESSMENTS.reduce((n, a) => n + f(a), 0);
  return (
    <PageBody>
      <PageHeader eyebrow="Damage assessment" title="Damage assessment" description="Potential exposure of buildings, roads and infrastructure to flooding, with the evidence behind every rating." />
      <div className="mb-5 flex items-start gap-3 rounded-lg border border-gold/60 bg-gold-soft px-4 py-3 text-sm">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>Ratings describe potential exposure to floodwater. Object detection alone never indicates structural damage, and a real rating needs flood extent and location data from the backend (POST /assess-damage, not connected yet).</p>
      </div>
      <Panel title="From this session" description="Objects the backend found in your imagery. Not a damage rating." origin="derived" className="mb-5">
        {stats.length === 0 ? (
          <p className="text-sm text-muted-foreground">No analysed imagery yet.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {stats.map((s) => (
              <li key={s.label} className="rounded-md border px-2.5 py-1.5 text-sm"><span className="font-medium">{s.label}</span> <span className="font-mono text-xs text-muted-foreground">× {s.count}</span></li>
            ))}
          </ul>
        )}
      </Panel>
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Potentially affected buildings", String(sum((a) => a.buildings))],
          ["Flood-affected roads", `${sum((a) => a.roadsKm).toFixed(1)} km`],
          ["Estimated flood coverage", `${Math.round(sum((a) => a.floodCoverage) / DEMO_ASSESSMENTS.length)}%`],
          ["Critical locations", String(DEMO_ASSESSMENTS.filter((a) => a.severity === "Critical").length)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border bg-card p-4 shadow-card">
            <p className="text-xs text-muted-foreground">{k} (simulated)</p>
            <p className="mt-1 font-mono text-2xl font-semibold">{v}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Location-wise assessment" origin="simulated" className="xl:col-span-2">
          <ul className="divide-y">
            {DEMO_ASSESSMENTS.map((a) => (
              <li key={a.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{a.location}</p>
                  <SeverityBadge severity={a.severity} />
                </div>
                <p className="mt-1 font-mono text-xs text-muted-foreground">Coverage {a.floodCoverage}% · {a.buildings} buildings potentially affected · {a.roadsKm} km roads · {a.infrastructure}</p>
                <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs">
                  {a.evidence.map((e) => <li key={e}>{e}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Before and after" origin="simulated">
          <CompareSlider before={<DemoFloodScene mode="before" />} after={<DemoFloodScene mode="after" />} />
        </Panel>
      </div>
    </PageBody>
  );
}
