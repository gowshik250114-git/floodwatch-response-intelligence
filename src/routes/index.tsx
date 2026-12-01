import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Boxes, Building2, CalendarClock, ImageIcon, Info, MapPin, UploadCloud, Waves } from "lucide-react";
import { DemoFloodScene } from "@/components/analysis/DemoFloodScene";
import { ClassBarChart, FloodCoverageChart } from "@/components/charts/Charts";
import { OriginBadge } from "@/components/common/OriginBadge";
import { PageBody, PageHeader } from "@/components/common/PageHeader";
import { Panel } from "@/components/common/Panel";
import { SeverityBadge } from "@/components/common/SeverityBadge";
import { StatCard } from "@/components/common/StatCard";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSession } from "@/context/SessionContext";
import {
  DEMO_CLASS_COUNTS,
  DEMO_COVERAGE_SERIES,
  DEMO_EVENTS,
  DEMO_PRIORITIES,
  DEMO_STATS,
  DEMO_SUMMARY,
  DEMO_TIMELINE,
} from "@/data/demoData";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview – DisasterAI" },
      { name: "description", content: "Flood monitoring dashboard: events, detection statistics, flood coverage and priority locations." },
      { property: "og:title", content: "Overview – DisasterAI" },
      { property: "og:description", content: "Flood monitoring dashboard: events, detection statistics, flood coverage and priority locations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

const STAT_ICONS = { events: CalendarClock, images: ImageIcon, objects: Boxes, area: Waves, buildings: Building2, critical: AlertTriangle };

function Overview() {
  const { items, settings } = useSession();
  const analysed = items.filter((i) => i.result !== null);
  const objects = analysed.reduce((n, i) => n + (i.result?.detections.length ?? 0), 0);

  return (
    <PageBody>
      <PageHeader
        eyebrow="Overview · Flood scenario"
        title="Flood monitoring dashboard"
        description="A single view of events, imagery analysis, flood coverage and the locations that need attention first."
      >
        <Button asChild>
          <Link to="/upload">
            <UploadCloud /> New analysis
          </Link>
        </Button>
      </PageHeader>

      <div className="mb-5 flex items-start gap-3 rounded-lg border border-gold/60 bg-gold-soft px-4 py-3 text-sm">
        <Info className="mt-0.5 size-4 shrink-0" />
        <p>
          <strong className="font-semibold">Simulated demo data.</strong> Panels marked “Simulated” show invented figures to
          demonstrate the platform. They are not real-time disaster information. Your own results appear under “This session”.
        </p>
      </div>

      <Panel
        title="This session"
        description="Real figures from the files you uploaded and analysed"
        action={<OriginBadge origin="derived" label="Your real results" />}
        className="mb-5"
      >
        <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ["Files uploaded", String(items.length)],
            ["Images analysed", String(analysed.length)],
            ["Objects detected", String(objects)],
            ["Analysis backend", settings.apiBaseUrl],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0">
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="mt-1 truncate font-mono text-lg font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        {items.length === 0 && (
          <p className="mt-4 text-sm text-muted-foreground">
            No files yet.{" "}
            <Link to="/upload" className="font-medium text-info underline-offset-4 hover:underline">
              Upload an image
            </Link>{" "}
            to run a real analysis.
          </p>
        )}
      </Panel>

      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Platform statistics</h2>
        <OriginBadge origin="simulated" />
      </div>
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {DEMO_STATS.map((s) => (
          <StatCard key={s.key} icon={STAT_ICONS[s.key]} label={s.label} value={s.value} hint={s.change} accent={s.key === "critical"} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Flood coverage" description="Share of monitored area under water, with daily rainfall" origin="simulated" className="xl:col-span-2">
          <FloodCoverageChart data={DEMO_COVERAGE_SERIES} />
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-flood" /> Flood coverage (%)</span>
            <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-gold" /> Rainfall (mm)</span>
          </div>
        </Panel>

        <Panel title="Flood monitoring overview" description="Scenario EV-014" origin="simulated">
          <div className="aspect-[16/10] overflow-hidden rounded-md border">
            <DemoFloodScene mode="overlay" />
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[["41%", "Coverage"], ["128 km²", "Flood extent"], ["Day 5", "Peak"]].map(([v, k]) => (
              <div key={k} className="rounded-md bg-muted px-2 py-2">
                <dd className="font-mono text-sm font-semibold">{v}</dd>
                <dt className="text-[11px] text-muted-foreground">{k}</dt>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel title="Recent disaster events" origin="simulated" className="xl:col-span-2" bodyClassName="p-0 sm:p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead className="text-right">Images</TableHead>
                  <TableHead className="text-right">Coverage</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEMO_EVENTS.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>
                      <p className="font-medium">{e.name}</p>
                      <p className="text-xs text-muted-foreground">{e.id} · {e.region}</p>
                    </TableCell>
                    <TableCell>{e.source}</TableCell>
                    <TableCell className="text-right font-mono">{e.images}</TableCell>
                    <TableCell className="text-right font-mono">{e.coverage}%</TableCell>
                    <TableCell><SeverityBadge severity={e.severity} /></TableCell>
                    <TableCell className="text-muted-foreground">{e.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Panel>

        <Panel title="Analysis activity" origin="simulated">
          <ol className="relative space-y-4 border-l pl-5">
            {DEMO_TIMELINE.map((t) => (
              <li key={t.time} className="relative">
                <span className="absolute top-1 -left-[25px] size-2.5 rounded-full border-2 border-card bg-gold ring-1 ring-border" />
                <p className="font-mono text-[11px] text-muted-foreground">{t.time}</p>
                <p className="text-sm font-medium">{t.title}</p>
                <p className="text-xs text-muted-foreground">{t.detail}</p>
              </li>
            ))}
          </ol>
        </Panel>

        <Panel title="Detection statistics" description="Objects by class across all events" origin="simulated">
          <ClassBarChart data={DEMO_CLASS_COUNTS} />
        </Panel>

        <Panel title="Priority locations" origin="simulated">
          <ul className="space-y-3">
            {DEMO_PRIORITIES.map((p) => (
              <li key={p.name} className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.reason} · {p.people} people detected</p>
                </div>
                <SeverityBadge severity={p.severity} />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="AI assessment summary" origin="simulated">
          <ul className="space-y-3 text-sm">
            {DEMO_SUMMARY.map((line) => (
              <li key={line} className="flex gap-2.5">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" size="sm" className="mt-4">
            <Link to="/response">Open response planning</Link>
          </Button>
        </Panel>
      </div>
    </PageBody>
  );
}
