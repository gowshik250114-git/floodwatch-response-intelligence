import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, CircleDashed, Lock, Search } from "lucide-react";
import { useState } from "react";
import { PageBody, PageHeader } from "@/components/common/PageHeader";
import { Panel } from "@/components/common/Panel";
import { SeverityBadge } from "@/components/common/SeverityBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSession } from "@/context/SessionContext";
import { DEMO_EVENTS } from "@/data/demoData";
import { cn } from "@/lib/utils";
import { ENDPOINTS, ENDPOINT_KEYS } from "@/services/api";
import { SEVERITIES, type Severity } from "@/types";

export const Route = createFileRoute("/analysis")({
  head: () => ({
    meta: [
      { title: "Disaster Analysis – DisasterAI" },
      { name: "description", content: "Follow the analysis pipeline for the current event and see which backend services are connected." },
      { property: "og:title", content: "Disaster Analysis – DisasterAI" },
      { property: "og:description", content: "Follow the analysis pipeline for the current event and see which backend services are connected." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DisasterAnalysis,
});

type StepState = "done" | "pending" | "locked";

function DisasterAnalysis() {
  const { items, meta, settings, floodResults, agentRun } = useSession();
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState<Severity | "All">("All");
  const analysed = items.filter((i) => i.result !== null).length;
  const on = (key: string) => settings.endpoints[key] === true;

  const steps: { title: string; detail: string; state: StepState; to: "/upload" | "/detection" | "/segmentation" | "/map" | "/damage" | "/response" | "/reports" }[] = [
    { title: "Imagery upload", detail: items.length ? `${items.length} file(s) in this session` : "No files uploaded yet", state: items.length ? "done" : "pending", to: "/upload" },
    { title: "Object detection", detail: analysed ? `${analysed} image(s) analysed by the backend` : "Waiting for an analysed image", state: analysed ? "done" : "pending", to: "/detection" },
    { title: "Flood segmentation", detail: Object.keys(floodResults).length ? "Segmentation result received" : on("segmentFlood") ? "Connected, not run yet" : "Endpoint not connected yet", state: Object.keys(floodResults).length ? "done" : on("segmentFlood") ? "pending" : "locked", to: "/segmentation" },
    { title: "Georeferencing", detail: on("georeference") || on("mapData") ? "Connected" : "Endpoint not connected yet", state: on("georeference") || on("mapData") ? "pending" : "locked", to: "/map" },
    { title: "Damage assessment", detail: on("assessDamage") ? "Connected" : "Endpoint not connected yet", state: on("assessDamage") ? "pending" : "locked", to: "/damage" },
    { title: "Agent workflow", detail: agentRun ? `Last run: ${agentRun.mode === "demo" ? "demo walkthrough" : "live"}` : "Not run in this session", state: agentRun?.mode === "live" ? "done" : "pending", to: "/response" },
    { title: "Report", detail: analysed ? "Ready to export" : "Needs at least one analysed image", state: analysed ? "done" : "pending", to: "/reports" },
  ];

  const events = DEMO_EVENTS.filter(
    (e) =>
      (severity === "All" || e.severity === severity) &&
      `${e.name} ${e.region} ${e.id}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <PageBody>
      <PageHeader
        eyebrow="Disaster analysis"
        title="Analysis pipeline"
        description="Where the current event stands, step by step, and which analysis services your backend already provides."
      />

      <Panel
        title={meta.name ? `Current event: ${meta.name}` : "Current event: not named yet"}
        description={[meta.location, meta.captureDate, meta.source].filter(Boolean).join(" · ")}
        className="mb-5"
      >
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-7">
          {steps.map((step, i) => {
            const Icon = step.state === "done" ? Check : step.state === "locked" ? Lock : CircleDashed;
            return (
              <li key={step.title}>
                <Link
                  to={step.to}
                  className="group flex h-full flex-col rounded-md border p-3 transition-colors hover:border-gold/80 hover:bg-accent/40"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-muted-foreground">STEP {i + 1}</span>
                    <span
                      className={cn(
                        "grid size-6 place-items-center rounded-full",
                        step.state === "done" ? "bg-success text-card" : step.state === "locked" ? "bg-muted text-muted-foreground" : "bg-gold-soft text-foreground",
                      )}
                    >
                      <Icon className="size-3.5" />
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold">{step.title}</p>
                  <p className="mt-0.5 flex-1 text-xs text-muted-foreground">{step.detail}</p>
                  <span className="mt-2 flex items-center gap-1 text-xs font-medium text-info">
                    Open <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-5">
        <Panel
          title="Disaster events"
          description="Example event register"
          origin="simulated"
          className="xl:col-span-3"
          bodyClassName="p-0 sm:p-0"
        >
          <div className="flex flex-wrap items-center gap-2 border-b p-3">
            <div className="relative min-w-40 flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events" className="pl-8" aria-label="Search events" />
            </div>
            <div className="flex flex-wrap gap-1">
              {(["All", ...SEVERITIES] as const).map((s) => (
                <Button key={s} size="sm" variant={severity === s ? "default" : "outline"} onClick={() => setSeverity(s)}>
                  {s}
                </Button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead className="text-right">Coverage</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {events.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">No events match this filter.</TableCell>
                  </TableRow>
                )}
                {events.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell>
                      <p className="font-medium">{e.name}</p>
                      <p className="text-xs text-muted-foreground">{e.id} · {e.region} · {e.status}</p>
                    </TableCell>
                    <TableCell>{e.source}</TableCell>
                    <TableCell className="text-right font-mono">{e.coverage}%</TableCell>
                    <TableCell><SeverityBadge severity={e.severity} /></TableCell>
                    <TableCell className="text-muted-foreground">{e.updated}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Panel>

        <Panel
          title="Backend services"
          description={settings.apiBaseUrl}
          className="xl:col-span-2"
          action={
            <Button asChild variant="outline" size="sm">
              <Link to="/settings">Manage</Link>
            </Button>
          }
        >
          <ul className="divide-y">
            {ENDPOINT_KEYS.map((key) => {
              const e = ENDPOINTS[key];
              const connected = on(key);
              return (
                <li key={key} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className={cn("size-2 shrink-0 rounded-full", connected ? "bg-success" : "bg-muted-foreground/40")} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{e.label}</p>
                    <p className="font-mono text-xs text-muted-foreground">{e.method} {e.path}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{connected ? "Connected" : "Not connected yet"}</span>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </PageBody>
  );
}
