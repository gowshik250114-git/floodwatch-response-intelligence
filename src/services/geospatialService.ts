import type { GeoCategory, GeoCollection, GeoFeature, GeoGeometry } from "@/types";
import { ApiError, apiRequest, isRec, toNum } from "./api";
import type { ServiceContext } from "./detectionService";

const CATEGORIES: GeoCategory[] = [
  "person",
  "vehicle",
  "building",
  "hospital",
  "shelter",
  "imagery",
  "flood",
  "road",
  "other",
];

function isPosition(v: unknown): v is [number, number] {
  return Array.isArray(v) && typeof v[0] === "number" && typeof v[1] === "number";
}

function parseGeometry(v: unknown): GeoGeometry | null {
  if (!isRec(v)) return null;
  const c = v["coordinates"];
  if (v["type"] === "Point" && isPosition(c)) return { type: "Point", coordinates: [c[0], c[1]] };
  if (v["type"] === "LineString" && Array.isArray(c) && c.every(isPosition))
    return { type: "LineString", coordinates: c.map((p) => [p[0], p[1]]) };
  if (
    v["type"] === "Polygon" &&
    Array.isArray(c) &&
    c.every((ring) => Array.isArray(ring) && ring.every(isPosition))
  )
    return {
      type: "Polygon",
      coordinates: (c as [number, number][][]).map((ring) => ring.map((p) => [p[0], p[1]])),
    };
  return null;
}

function guessCategory(p: Record<string, unknown>, geometry: GeoGeometry): GeoCategory {
  const raw = String(p["category"] ?? p["class"] ?? p["object_class"] ?? p["type"] ?? "").toLowerCase();
  const exact = CATEGORIES.find((c) => c === raw);
  if (exact) return exact;
  if (/person|people|pedestrian/.test(raw)) return "person";
  if (/car|truck|bus|vehicle|boat/.test(raw)) return "vehicle";
  if (/hospital|clinic/.test(raw)) return "hospital";
  if (/shelter/.test(raw)) return "shelter";
  if (/building|house/.test(raw)) return "building";
  if (/flood|water/.test(raw)) return "flood";
  if (geometry.type === "Polygon") return "flood";
  if (geometry.type === "LineString") return "road";
  return "other";
}

/**
 * Validates a GeoJSON FeatureCollection (from GET /map-data or a file the user
 * loaded). Features with unsupported geometry are dropped, never guessed.
 */
export function parseGeoJson(json: unknown): GeoCollection {
  if (!isRec(json) || json["type"] !== "FeatureCollection" || !Array.isArray(json["features"])) {
    throw new ApiError("invalid", "This is not a GeoJSON FeatureCollection.");
  }
  const features: GeoFeature[] = [];
  json["features"].forEach((f, i) => {
    if (!isRec(f)) return;
    const geometry = parseGeometry(f["geometry"]);
    if (!geometry) return;
    const p = isRec(f["properties"]) ? f["properties"] : {};
    const category = guessCategory(p, geometry);
    const conf = toNum(p["confidence"]);
    features.push({
      type: "Feature",
      geometry,
      properties: {
        id: String(p["id"] ?? `f${i + 1}`),
        category,
        name: String(p["name"] ?? p["title"] ?? category),
        objectClass: String(p["objectClass"] ?? p["object_class"] ?? p["class"] ?? category),
        confidence: conf === null ? null : conf > 1 ? conf / 100 : conf,
        timestamp: typeof p["timestamp"] === "string" ? p["timestamp"] : null,
        source: typeof p["source"] === "string" ? p["source"] : null,
        simulated: p["simulated"] === true,
      },
    });
  });
  if (features.length === 0) {
    throw new ApiError("invalid", "The GeoJSON has no points, lines or polygons that can be shown.");
  }
  return { type: "FeatureCollection", features };
}

/** GET /map-data: georeferenced detections and flood extent as GeoJSON. */
export async function fetchMapData(ctx: ServiceContext): Promise<GeoCollection> {
  const response = await apiRequest({ ...ctx, endpoint: "mapData" });
  return parseGeoJson(response.json);
}

/** POST /georeference. Prepared for the backend; returns the validated GeoJSON it sends. */
export async function georeference(ctx: ServiceContext, payload: Record<string, unknown>) {
  const response = await apiRequest({ ...ctx, endpoint: "georeference", body: payload });
  return parseGeoJson(response.json);
}

/** POST /assess-damage. Prepared for the backend; the response must be a JSON object. */
export async function assessDamage(ctx: ServiceContext, payload: Record<string, unknown>) {
  const response = await apiRequest({ ...ctx, endpoint: "assessDamage", body: payload });
  if (!isRec(response.json)) throw new ApiError("invalid", "The damage assessment response was not a JSON object.");
  return response.json;
}

/** GET /reports. Prepared for the backend; the response must be a JSON list. */
export async function fetchStoredReports(ctx: ServiceContext): Promise<unknown[]> {
  const response = await apiRequest({ ...ctx, endpoint: "reports" });
  const json = response.json;
  const list = Array.isArray(json) ? json : isRec(json) && Array.isArray(json["reports"]) ? json["reports"] : null;
  if (!list) throw new ApiError("invalid", "The reports response was not a list.");
  return list;
}

export function featureLatLng(feature: GeoFeature): { lat: number; lng: number } | null {
  if (feature.geometry.type !== "Point") return null;
  const [lng, lat] = feature.geometry.coordinates;
  return { lat, lng };
}
