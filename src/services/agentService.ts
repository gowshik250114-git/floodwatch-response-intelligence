import type {
  AgentId,
  AgentRun,
  AgentStage,
  EventMeta,
  FloodResult,
  Recommendation,
  Severity,
  UploadItem,
} from "@/types";
import { SEVERITIES } from "@/types";
import { DEMO_AGENT_SCRIPT } from "@/data/demoData";
import { ApiError, apiRequest, errorMessage, isRec, pick } from "./api";
import { classStats, type ServiceContext } from "./detectionService";

export const AGENTS: { id: AgentId; number: number; name: string; duties: string[] }[] = [
  {
    id: "image",
    number: 1,
    name: "Image Analysis Agent",
    duties: ["Analyses uploaded imagery", "Identifies detected objects", "Summarises flood indicators"],
  },
  {
    id: "geo",
    number: 2,
    name: "Geospatial Analysis Agent",
    duties: [
      "Analyses geographical coordinates",
      "Identifies nearby infrastructure",
      "Evaluates road accessibility",
      "Finds relevant shelters and hospitals",
    ],
  },
  {
    id: "damage",
    number: 3,
    name: "Damage Assessment Agent",
    duties: [
      "Combines image and geographical findings",
      "Estimates infrastructure impact",
      "Assigns explainable priority levels",
    ],
  },
  {
    id: "response",
    number: 4,
    name: "Response Planning Agent",
    duties: [
      "Combines findings from the other agents",
      "Suggests response priorities",
      "Recommends resource allocation",
      "Generates explanations",
    ],
  },
];

const AGENT_IDS: AgentId[] = ["image", "geo", "damage", "response"];
const clock = () => new Date().toLocaleTimeString("en-GB");

function emptyStage(id: AgentId): AgentStage {
  return { id, status: "idle", origin: null, inputs: [], outputs: [], logs: [] };
}

export function newRun(mode: "live" | "demo"): AgentRun {
  return {
    mode,
    startedAt: new Date().toISOString(),
    finishedAt: null,
    stages: AGENT_IDS.map(emptyStage),
    final: null,
    verification: null,
  };
}

function withStage(run: AgentRun, id: AgentId, patch: Partial<AgentStage>): AgentRun {
  return { ...run, stages: run.stages.map((s) => (s.id === id ? { ...s, ...patch } : s)) };
}

function toLines(value: unknown): string[] {
  if (typeof value === "string") return value.trim() ? [value.trim()] : [];
  if (typeof value === "number" || typeof value === "boolean") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(toLines);
  if (isRec(value))
    return Object.entries(value).map(
      ([k, v]) => `${k}: ${typeof v === "object" && v !== null ? JSON.stringify(v) : String(v)}`,
    );
  return [];
}

function toSeverity(value: unknown): Severity {
  const s = String(value ?? "").toLowerCase();
  return SEVERITIES.find((x) => x.toLowerCase() === s) ?? (s === "medium" ? "Moderate" : "Moderate");
}

function matchAgent(value: unknown): AgentId | null {
  const s = String(value ?? "").toLowerCase();
  if (s.includes("image")) return "image";
  if (s.includes("geo")) return "geo";
  if (s.includes("damage")) return "damage";
  if (s.includes("response") || s.includes("plan")) return "response";
  return null;
}

/** Validates the body of POST /run-agents and maps it onto the four stages. */
export function applyAgentResponse(run: AgentRun, json: unknown): AgentRun {
  if (!isRec(json)) throw new ApiError("invalid", "The agent workflow response was not a JSON object.");
  const list = pick(json, ["agents", "stages", "steps"]);
  if (!Array.isArray(list)) {
    throw new ApiError("invalid", "The agent workflow response had no list of agents.");
  }
  let next = run;
  const seen = new Set<AgentId>();
  for (const entry of list) {
    if (!isRec(entry)) continue;
    const id = matchAgent(pick(entry, ["id", "agent", "name"]));
    if (!id) continue;
    const outputs = toLines(pick(entry, ["outputs", "output", "summary", "findings", "result"]));
    if (outputs.length === 0) continue;
    seen.add(id);
    next = withStage(next, id, {
      status: "done",
      origin: "backend",
      inputs: toLines(pick(entry, ["inputs", "input"])),
      outputs,
      logs: toLines(entry["logs"]).map((message) => ({ time: clock(), message })),
    });
  }
  if (seen.size === 0) {
    throw new ApiError("invalid", "The agent workflow response had no usable agent output.");
  }
  for (const id of AGENT_IDS) {
    if (id !== "image" && !seen.has(id)) {
      next = withStage(next, id, {
        status: "error",
        outputs: ["The backend response did not include this agent."],
      });
    }
  }
  const final = pick(json, ["final_recommendation", "final_report", "recommendation", "final"]);
  if (typeof final === "string" && final.trim()) {
    next = { ...next, final: { origin: "backend", summary: final.trim(), recommendations: [] } };
  } else if (isRec(final)) {
    const items = pick(final, ["recommendations", "priorities", "actions"]);
    const recommendations: Recommendation[] = Array.isArray(items)
      ? items.filter(isRec).map((r) => ({
          level: toSeverity(pick(r, ["level", "priority", "severity"])),
          title: String(pick(r, ["title", "action", "name"]) ?? "Recommendation"),
          rationale: String(pick(r, ["rationale", "reason", "explanation"]) ?? "No explanation supplied."),
        }))
      : [];
    next = {
      ...next,
      final: {
        origin: "backend",
        summary: String(pick(final, ["summary", "text"]) ?? "See recommendations below."),
        recommendations,
      },
    };
  }
  return next;
}

export interface LiveAgentInput {
  ctx: ServiceContext;
  meta: EventMeta;
  items: UploadItem[];
  floodResults: Record<string, FloodResult>;
}

/**
 * Live run. Agent 1 summarises real /analyze results in the browser; agents 2–4
 * run only through POST /run-agents and stay blocked until it is connected.
 */
export async function runLiveAgents(
  input: LiveAgentInput,
  onUpdate: (run: AgentRun) => void,
): Promise<AgentRun> {
  let run = newRun("live");
  const push = (r: AgentRun) => {
    run = r;
    onUpdate(r);
  };
  const analysed = input.items.filter((i) => i.result !== null);

  if (analysed.length === 0) {
    for (const id of AGENT_IDS) {
      push(
        withStage(run, id, {
          status: "blocked",
          outputs: [
            id === "image"
              ? "No analysed imagery in this session. Upload an image and run the analysis first."
              : "Waiting for the Image Analysis Agent.",
          ],
        }),
      );
    }
    push({ ...run, finishedAt: new Date().toISOString() });
    return run;
  }

  const all = analysed.flatMap((i) => i.result?.detections ?? []);
  const stats = classStats(all);
  const floods = analysed
    .map((i) => ({ name: i.file.name, flood: input.floodResults[i.id] }))
    .filter((f) => f.flood?.coveragePercent != null);
  push(
    withStage(run, "image", {
      status: "running",
      inputs: [
        `${analysed.length} analysed image(s) from POST /analyze`,
        `Event: ${input.meta.name || "not named"} · ${input.meta.location || "location not entered"}`,
        `Data source: ${input.meta.source}`,
      ],
      logs: [{ time: clock(), message: "Reading object detection results returned by the backend." }],
    }),
  );
  await new Promise((r) => setTimeout(r, 500));
  push(
    withStage(run, "image", {
      status: "done",
      origin: "derived",
      outputs: [
        `${all.length} object(s) detected across ${analysed.length} image(s).`,
        ...(stats.length
          ? stats.slice(0, 6).map(
              (s) =>
                `${s.label}: ${s.count}${s.avgConfidence !== null ? ` (average confidence ${Math.round(s.avgConfidence * 100)}%)` : ""}`,
            )
          : ["The backend reported no objects in the analysed imagery."]),
        floods.length
          ? `Flood coverage: ${floods.map((f) => `${f.name} ${f.flood?.coveragePercent?.toFixed(1)}%`).join(", ")} (from the segmentation model).`
          : "Flood indicators: not available. Object detection does not measure floodwater; this needs the flood segmentation endpoint.",
      ],
      logs: [
        ...(run.stages[0]?.logs ?? []),
        { time: clock(), message: `Counted ${all.length} detections in ${stats.length} class(es).` },
        { time: clock(), message: "Summary is a tally of backend results, not a new model prediction." },
      ],
    }),
  );

  if (!input.ctx.enabled) {
    const reasons: Record<Exclude<AgentId, "image">, string> = {
      geo: "Needs georeferenced detections. Connect POST /run-agents (and /georeference) in Settings.",
      damage: "Needs flood extent and geographical findings from the backend.",
      response: "No response plan is generated without real findings from agents 2 and 3.",
    };
    for (const id of ["geo", "damage", "response"] as const) {
      push(
        withStage(run, id, {
          status: "blocked",
          outputs: [reasons[id]],
          logs: [{ time: clock(), message: "POST /run-agents is not connected. Stage skipped." }],
        }),
      );
    }
    push({ ...run, finishedAt: new Date().toISOString() });
    return run;
  }

  for (const id of ["geo", "damage", "response"] as const) {
    push(
      withStage(run, id, {
        status: "running",
        logs: [{ time: clock(), message: "Sent to backend: POST /run-agents." }],
      }),
    );
  }
  try {
    const response = await apiRequest({
      ...input.ctx,
      endpoint: "runAgents",
      body: {
        event: input.meta,
        images: analysed.map((i) => ({
          file_name: i.file.name,
          detections: i.result?.detections ?? [],
          flood: input.floodResults[i.id] ?? null,
        })),
      },
    });
    push(applyAgentResponse(run, response.json));
  } catch (error) {
    for (const id of ["geo", "damage", "response"] as const) {
      push(
        withStage(run, id, {
          status: "error",
          outputs: [errorMessage(error)],
          logs: [{ time: clock(), message: "Backend call failed." }],
        }),
      );
    }
  }
  push({ ...run, finishedAt: new Date().toISOString() });
  return run;
}

/** Scripted walkthrough of the interface. Every stage is marked as simulated. */
export async function runDemoAgents(onUpdate: (run: AgentRun) => void): Promise<AgentRun> {
  let run = newRun("demo");
  for (const step of DEMO_AGENT_SCRIPT) {
    run = withStage(run, step.id, {
      status: "running",
      origin: "simulated",
      inputs: step.inputs,
      logs: [{ time: clock(), message: step.logs[0] ?? "Started." }],
    });
    onUpdate(run);
    await new Promise((r) => setTimeout(r, 1100));
    run = withStage(run, step.id, {
      status: "done",
      outputs: step.outputs,
      logs: step.logs.map((message) => ({ time: clock(), message })),
    });
    onUpdate(run);
  }
  run = {
    ...run,
    finishedAt: new Date().toISOString(),
    final: {
      origin: "simulated",
      summary:
        "Simulated example of a final recommendation. It is scripted demo content and was not produced by any model.",
      recommendations: [
        {
          level: "Critical",
          title: "Send boat teams to the riverside residential block",
          rationale: "Simulated: highest flood coverage with people detected on rooftops and the access road submerged.",
        },
        {
          level: "High",
          title: "Reroute ambulances via the northern arterial road",
          rationale: "Simulated: the southern approach to the hospital crosses the flood polygon.",
        },
        {
          level: "Moderate",
          title: "Pre-position supplies at the school shelter",
          rationale: "Simulated: nearest shelter outside the flood extent with remaining capacity.",
        },
      ],
    },
  };
  onUpdate(run);
  return run;
}
