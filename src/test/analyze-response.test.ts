import { describe, expect, it } from "vitest";
import { ApiError } from "@/services/api";
import { classStats, normalizeAnalyzeResponse } from "@/services/detectionService";
import { normalizeFloodResponse } from "@/services/floodService";
import { applyAgentResponse, newRun } from "@/services/agentService";

const BASE = "http://localhost:8000";

describe("POST /analyze response validation", () => {
  it("reads classes, confidence, boxes, count and annotated image", () => {
    const r = normalizeAnalyzeResponse(
      {
        total_objects: 2,
        annotated_image: "/static/out.jpg",
        detections: [
          { class: "car", confidence: 0.91, bbox: [10, 20, 110, 220] },
          { class_name: "person", confidence: 87, bbox: { x1: 1, y1: 2, x2: 3, y2: 4 } },
        ],
      },
      BASE,
    );
    expect(r.totalCount).toBe(2);
    expect(r.annotatedImage).toBe("http://localhost:8000/static/out.jpg");
    expect(r.detections[0]).toMatchObject({ label: "car", confidence: 0.91, box: { x1: 10, y1: 20, x2: 110, y2: 220 } });
    expect(r.detections[1]).toMatchObject({ label: "person", confidence: 0.87, box: { x1: 1, y1: 2, x2: 3, y2: 4 } });
  });

  it("keeps an empty detections list as a valid empty result", () => {
    const r = normalizeAnalyzeResponse({ detections: [] }, BASE);
    expect(r.detections).toHaveLength(0);
    expect(r.hasDetectionList).toBe(true);
  });

  it("rejects a response with no detections and no image", () => {
    expect(() => normalizeAnalyzeResponse({ message: "ok" }, BASE)).toThrow(ApiError);
  });

  it("never invents a confidence or box the backend did not send", () => {
    const r = normalizeAnalyzeResponse([{ label: "boat" }], BASE);
    expect(r.detections[0]).toMatchObject({ label: "boat", confidence: null, box: null });
  });

  it("tallies objects per class", () => {
    const r = normalizeAnalyzeResponse(
      { detections: [{ class: "car", confidence: 0.8 }, { class: "car", confidence: 0.6 }, { class: "bus", confidence: 0.5 }] },
      BASE,
    );
    expect(classStats(r.detections)[0]).toMatchObject({ label: "car", count: 2 });
    expect(classStats(r.detections)[0]?.avgConfidence).toBeCloseTo(0.7);
  });
});

describe("other endpoint validation", () => {
  it("rejects a segmentation response without mask or coverage", () => {
    expect(() => normalizeFloodResponse({ detections: [] }, BASE)).toThrow(ApiError);
    expect(normalizeFloodResponse({ flood_coverage: 0.42 }, BASE).coveragePercent).toBeCloseTo(42);
  });

  it("rejects an agent response with no usable agent output", () => {
    expect(() => applyAgentResponse(newRun("live"), { agents: [] })).toThrow(ApiError);
    const run = applyAgentResponse(newRun("live"), {
      agents: [{ agent: "geospatial", output: "Road A blocked" }],
      final_recommendation: "Deploy boats",
    });
    expect(run.stages.find((s) => s.id === "geo")).toMatchObject({ status: "done", origin: "backend" });
    expect(run.stages.find((s) => s.id === "damage")?.status).toBe("error");
    expect(run.final?.summary).toBe("Deploy boats");
  });
});
