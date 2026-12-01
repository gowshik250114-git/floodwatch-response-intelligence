import type { BoundingBox, Detection, DetectionResult } from "@/types";
import { ApiError, apiRequest, isRec, pick, toImageSrc, toNum, type Rec } from "./api";

const LIST_KEYS = ["detections", "objects", "predictions", "results", "boxes"];
const LABEL_KEYS = ["class_name", "class", "label", "name", "category", "object"];
const SCORE_KEYS = ["confidence", "score", "conf", "probability"];
const BOX_KEYS = ["bbox", "box", "xyxy", "bounding_box", "bbox_xyxy", "coordinates"];
const IMAGE_KEYS = [
  "annotated_image",
  "annotated_image_base64",
  "annotated_image_url",
  "annotated",
  "output_image",
  "result_image",
  "image_base64",
  "image_url",
  "image",
];
const COUNT_KEYS = ["total_objects", "total_count", "object_count", "num_detections", "count", "total"];

function parseBox(value: unknown): BoundingBox | null {
  if (Array.isArray(value)) {
    const flat: unknown[] = Array.isArray(value[0]) ? (value[0] as unknown[]) : value;
    const n = flat.slice(0, 4).map(toNum);
    const [x1, y1, x2, y2] = n;
    if (x1 == null || y1 == null || x2 == null || y2 == null) return null;
    return { x1, y1, x2, y2 };
  }
  if (!isRec(value)) return null;
  const x1 = toNum(pick(value, ["x1", "xmin", "left"]));
  const y1 = toNum(pick(value, ["y1", "ymin", "top"]));
  const x2 = toNum(pick(value, ["x2", "xmax", "right"]));
  const y2 = toNum(pick(value, ["y2", "ymax", "bottom"]));
  if (x1 != null && y1 != null && x2 != null && y2 != null) return { x1, y1, x2, y2 };
  const x = toNum(value["x"]);
  const y = toNum(value["y"]);
  const w = toNum(pick(value, ["width", "w"]));
  const h = toNum(pick(value, ["height", "h"]));
  if (x != null && y != null && w != null && h != null) return { x1: x, y1: y, x2: x + w, y2: y + h };
  return null;
}

function parseDetection(value: unknown, index: number): Detection | null {
  if (!isRec(value)) return null;
  const rawLabel = pick(value, LABEL_KEYS);
  const label =
    typeof rawLabel === "string" && rawLabel.trim()
      ? rawLabel.trim()
      : typeof rawLabel === "number"
        ? `class ${rawLabel}`
        : null;
  if (label === null) return null;
  const score = toNum(pick(value, SCORE_KEYS));
  const confidence = score === null ? null : Math.min(1, Math.max(0, score > 1 ? score / 100 : score));
  const box = parseBox(pick(value, BOX_KEYS)) ?? parseBox(value);
  return { id: `d${index + 1}`, label, confidence, box };
}

/**
 * Validates and normalises the body of POST /analyze. Accepts the common YOLO
 * response shapes and rejects anything with neither detections nor an image.
 */
export function normalizeAnalyzeResponse(json: unknown, baseUrl: string): DetectionResult {
  let root: Rec | null = null;
  let list: unknown[] | null = null;

  if (Array.isArray(json)) list = json;
  else if (isRec(json)) {
    root = json;
    const direct = pick(json, LIST_KEYS);
    if (Array.isArray(direct)) list = direct;
    else {
      const nested = pick(json, ["data", "result"]);
      if (isRec(nested)) {
        const inner = pick(nested, LIST_KEYS);
        if (Array.isArray(inner)) {
          list = inner;
          root = { ...json, ...nested };
        }
      }
    }
  }

  const annotatedImage = root ? toImageSrc(pick(root, IMAGE_KEYS), baseUrl) : null;
  if (list === null && annotatedImage === null) {
    throw new ApiError(
      "invalid",
      "The backend answered, but the response had no detections list and no annotated image.",
    );
  }

  const detections = (list ?? [])
    .map(parseDetection)
    .filter((d): d is Detection => d !== null)
    .map((d, i) => ({ ...d, id: `d${i + 1}` }));
  if (list && list.length > 0 && detections.length === 0) {
    throw new ApiError(
      "invalid",
      "The backend sent detections, but none had a recognisable object class.",
    );
  }

  const reported = root ? toNum(pick(root, COUNT_KEYS)) : null;
  return {
    detections,
    hasDetectionList: list !== null,
    totalCount: reported ?? detections.length,
    annotatedImage,
    imageWidth: root ? toNum(pick(root, ["image_width", "width"])) : null,
    imageHeight: root ? toNum(pick(root, ["image_height", "height"])) : null,
    receivedAt: new Date().toISOString(),
  };
}

export interface ServiceContext {
  baseUrl: string;
  enabled: boolean;
}

/** POST /analyze with multipart field "file". */
export async function analyzeImage(
  ctx: ServiceContext,
  file: File,
  onUploadProgress?: (percent: number) => void,
): Promise<DetectionResult> {
  const body = new FormData();
  body.append("file", file, file.name);
  const response = await apiRequest({ ...ctx, endpoint: "analyze", body, onUploadProgress });
  if (response.contentType.startsWith("image/")) {
    return {
      detections: [],
      hasDetectionList: false,
      totalCount: 0,
      annotatedImage: URL.createObjectURL(response.blob),
      imageWidth: null,
      imageHeight: null,
      receivedAt: new Date().toISOString(),
    };
  }
  if (response.json === null) {
    throw new ApiError("invalid", "The backend answered /analyze with something that is not JSON.");
  }
  return normalizeAnalyzeResponse(response.json, ctx.baseUrl);
}

/** POST /upload-video. The response shape is not defined yet, so it is returned as-is. */
export async function uploadVideo(
  ctx: ServiceContext,
  file: File,
  onUploadProgress?: (percent: number) => void,
): Promise<unknown> {
  const body = new FormData();
  body.append("file", file, file.name);
  const response = await apiRequest({ ...ctx, endpoint: "uploadVideo", body, onUploadProgress });
  if (response.json === null) {
    throw new ApiError("invalid", "The backend answered /upload-video with something that is not JSON.");
  }
  return response.json;
}

export interface ClassStat {
  label: string;
  count: number;
  avgConfidence: number | null;
}

export function classStats(detections: Detection[]): ClassStat[] {
  const map = new Map<string, { count: number; sum: number; scored: number }>();
  for (const d of detections) {
    const entry = map.get(d.label) ?? { count: 0, sum: 0, scored: 0 };
    entry.count += 1;
    if (d.confidence !== null) {
      entry.sum += d.confidence;
      entry.scored += 1;
    }
    map.set(d.label, entry);
  }
  return [...map.entries()]
    .map(([label, e]) => ({ label, count: e.count, avgConfidence: e.scored ? e.sum / e.scored : null }))
    .sort((a, b) => b.count - a.count);
}
