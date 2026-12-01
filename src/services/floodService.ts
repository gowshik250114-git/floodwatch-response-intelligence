import type { FloodResult } from "@/types";
import { ApiError, apiRequest, isRec, pick, toImageSrc, toNum } from "./api";
import type { ServiceContext } from "./detectionService";

/** Validates the body of POST /segment-flood: it must carry a mask or a coverage figure. */
export function normalizeFloodResponse(json: unknown, baseUrl: string): FloodResult {
  if (!isRec(json)) throw new ApiError("invalid", "The segmentation response was not a JSON object.");
  const maskImage = toImageSrc(
    pick(json, ["mask", "mask_image", "segmentation_mask", "overlay", "overlay_image", "mask_url"]),
    baseUrl,
  );
  let coverage = toNum(
    pick(json, ["flood_coverage", "coverage_percent", "flood_percentage", "coverage", "flood_ratio"]),
  );
  if (coverage !== null && coverage <= 1) coverage *= 100;
  if (maskImage === null && coverage === null) {
    throw new ApiError(
      "invalid",
      "The segmentation response had neither a flood mask nor a coverage figure.",
    );
  }
  return {
    maskImage,
    coveragePercent: coverage === null ? null : Math.min(100, Math.max(0, coverage)),
    floodedAreaKm2: toNum(pick(json, ["flooded_area_km2", "area_km2", "flood_area_km2"])),
    receivedAt: new Date().toISOString(),
  };
}

/** POST /segment-flood with multipart field "file" (dedicated segmentation model). */
export async function segmentFlood(ctx: ServiceContext, file: File): Promise<FloodResult> {
  const body = new FormData();
  body.append("file", file, file.name);
  const response = await apiRequest({ ...ctx, endpoint: "segmentFlood", body });
  if (response.json === null) throw new ApiError("invalid", "The segmentation response was not JSON.");
  return normalizeFloodResponse(response.json, ctx.baseUrl);
}
