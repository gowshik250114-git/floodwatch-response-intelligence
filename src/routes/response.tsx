import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Loader2, Play, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { OriginBadge } from "@/components/common/OriginBadge";
import { PageBody, PageHeader } from "@/components/common/PageHeader";
import { Panel } from "@/components/common/Panel";
import { SeverityBadge } from "@/components/common/SeverityBadge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useSession } from "@/context/SessionContext";
import { cn } from "@/lib/utils";
import { AGENTS, runDemoAgents, runLiveAgents } from "@/services/agentService";
import type { AgentStatus } from "@/types";

export const Route = createFileRoute("/response")({
  head: () => ({
    meta: [
      { title: "AI Response Planning – DisasterAI" },
      { name: "description", content: "Four specialised agents turn imagery, location and damage findings into explainable response priorities, with human verification." },
      { property: "og:title", content: "AI Response Planning – DisasterAI" },
      { property: "og:description", content: "Four specialised agents turn imagery, location and damage findings into explainable response priorities, with human verification." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResponsePage,
});

const STATUS: Record<AgentStatus, string> = { idle: "Idle", running: "Running", done: "Complete", blocked: "Waiting for backend", error: "Error" };
const DOT: Record<AgentStatus, string> = { idle: "bg-muted-foreground/40", running: "bg-gold animate-pulse", done: "bg-success", blocked: "bg-muted-foreground", error: "bg-destructive" };

function ResponsePage() {
  const { agentRun, setAgentRun, service, meta, items, floodResults, settings } = useSession();
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(false);
  const start = async (mode: "live" | "demo") => {
    setBusy(true);
    setChecked(false);
    try {
      if (mode === "demo") await runDemoAgents(setAgentRun);
      else await runLiveAgents({ ctx: service("runAgents"), meta, items, floodResults }, setAgentRun);
    } finally {
      setBusy(false);
    }
  };
  const verify = (status: "approved" | "rejected") =>
    agentRun && setAgentRun({ ...agentRun, verification: { status, reviewer: settings.profile.name || "Reviewer", at: new Date().toISOString() } });
  const final = agentRun?.final ?? null;

  return (
    <PageBody>
      <PageHeader eyebrow="AI response planning" title="Multi-agent response planning" description="Agents use real backend results. Agents 2 to 4 run on the backend and stay on hold until POST /run-agents is connected.">
        <Button onClick={() => void start("live")} disabled={busy}>{busy ? <Loader2 className="animate-spin" /> : <Play />} Run with my results</Button>
        <Button variant="outline" onClick={() => void start("demo")} disabled={busy}>Run demo walkthrough</Button>
      </PageHeader>

      <ol className="mb-5 flex flex-wrap items-center gap-2 rounded-lg border bg-card p-3 text-sm shadow-card">
        {[...AGENTS.map((a) => a.name.replace(" Agent", "")), "Final Report"].map((name, i) => {
          const st = agentRun?.stages[i]?.status ?? (i === 4 && final ? "done" : "idle");
          return (
            <li key={name} className="flex items-center gap-2">
              <span className="flex items-center gap-2 rounded-md border px-2.5 py-1.5 font-medium"><span className={cn("size-2 rounded-full", DOT[st])} />{name}</span>
              {i < 4 && <ArrowRight className="size-4 text-muted-foreground" />}
            </li>
          );
        })}
      </ol>

      <div className="grid gap-5 lg:grid-cols-2">
        {AGENTS.map((agent, i) => {
          const stage = agentRun?.stages[i];
          const st = stage?.status ?? "idle";
          return (
            <Panel key={agent.id} title={`Agent ${agent.number} · ${agent.name}`} description={agent.duties.join(" · ")} {...(stage?.origin ? { origin: stage.origin } : {})}
              action={<span className="flex items-center gap-1.5 text-xs font-medium"><span className={cn("size-2 rounded-full", DOT[st])} />{STATUS[st]}</span>}>
              {!stage || st === "idle" ? (
                <p className="text-sm text-muted-foreground">Not run yet.</p>
              ) : (
                <div className="space-y-3 text-sm">
                  {stage.inputs.length > 0 && <div><p className="text-xs font-semibold text-muted-foreground uppercase">Input</p><ul className="mt-1 list-disc pl-5">{stage.inputs.map((x) => <li key={x}>{x}</li>)}</ul></div>}
                  {stage.outputs.length > 0 && <div><p className="text-xs font-semibold text-muted-foreground uppercase">Output</p><ul className="mt-1 list-disc pl-5">{stage.outputs.map((x) => <li key={x}>{x}</li>)}</ul></div>}
                  {stage.logs.length > 0 && <pre className="max-h-32 overflow-auto rounded-md bg-muted p-2 font-mono text-[11px] whitespace-pre-wrap">{stage.logs.map((l) => `[${l.time}] ${l.message}`).join("\n")}</pre>}
                </div>
              )}
            </Panel>
          );
        })}
      </div>

      <Panel title="Final recommendation" className="mt-5" {...(final ? { origin: final.origin } : {})}>
        {!final ? (
          <p className="text-sm text-muted-foreground">No recommendation. A response plan is only produced from real findings by the backend agents, or as a clearly marked demo walkthrough.</p>
        ) : (
          <div>
            <p className="text-sm">{final.summary}</p>
            <ul className="mt-3 divide-y">
              {final.recommendations.map((r) => (
                <li key={r.title} className="flex items-start gap-3 py-2.5"><SeverityBadge severity={r.level} /><div><p className="text-sm font-medium">{r.title}</p><p className="text-xs text-muted-foreground">{r.rationale}</p></div></li>
              ))}
            </ul>
            <div className="mt-4 rounded-md border border-gold/60 bg-gold-soft p-3">
              <p className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="size-4" /> Human verification required</p>
              {agentRun?.verification ? (
                <p className="mt-1 text-sm">{agentRun.verification.status === "approved" ? "Approved" : "Rejected"} by {agentRun.verification.reviewer}{final.origin === "simulated" ? " (demo only, no operational effect)" : ""}.</p>
              ) : (
                <>
                  <div className="mt-2 flex items-center gap-2"><Checkbox id="reviewed" checked={checked} onCheckedChange={(v) => setChecked(v === true)} /><Label htmlFor="reviewed" className="text-sm font-normal">I have reviewed the evidence behind every critical item.</Label></div>
                  <div className="mt-3 flex gap-2"><Button size="sm" disabled={!checked} onClick={() => verify("approved")}>Approve</Button><Button size="sm" variant="outline" onClick={() => verify("rejected")}>Reject</Button>{final.origin === "simulated" && <OriginBadge origin="simulated" />}</div>
                </>
              )}
            </div>
          </div>
        )}
      </Panel>
    </PageBody>
  );
}
