/**
 * Central access to the Python FastAPI backend. Every request goes through
 * `apiRequest`, runs in the browser (the backend lives on the user's machine)
 * and returns a raw response that the feature services validate.
 */
export const DEFAULT_API_BASE_URL = "http://localhost:8000";

export type EndpointKey =
  | "analyze"
  | "uploadVideo"
  | "segmentFlood"
  | "georeference"
  | "assessDamage"
  | "runAgents"
  | "mapData"
  | "reports";

export interface EndpointInfo {
  method: "GET" | "POST";
  path: string;
  label: string;
  description: string;
  /** Whether the backend already provides it when the app is first opened. */
  initiallyAvailable: boolean;
}

export const ENDPOINTS: Record<EndpointKey, EndpointInfo> = {
  analyze: {
    method: "POST",
    path: "/analyze",
    label: "Image object detection",
    description: "YOLO object detection on one uploaded image.",
    initiallyAvailable: true,
  },
  uploadVideo: {
    method: "POST",
    path: "/upload-video",
    label: "Video analysis",
    description: "Frame-by-frame analysis of an MP4 video.",
    initiallyAvailable: false,
  },
  segmentFlood: {
    method: "POST",
    path: "/segment-flood",
    label: "Flood segmentation",
    description: "Dedicated floodwater segmentation model.",
    initiallyAvailable: false,
  },
  georeference: {
    method: "POST",
    path: "/georeference",
    label: "Georeferencing",
    description: "Converts image detections to latitude and longitude.",
    initiallyAvailable: false,
  },
  assessDamage: {
    method: "POST",
    path: "/assess-damage",
    label: "Damage assessment",
    description: "Combines flood extent and infrastructure data.",
    initiallyAvailable: false,
  },
  runAgents: {
    method: "POST",
    path: "/run-agents",
    label: "Multi-agent workflow",
    description: "Runs the four response-planning agents.",
    initiallyAvailable: false,
  },
  mapData: {
    method: "GET",
    path: "/map-data",
    label: "Map data",
    description: "GeoJSON of georeferenced detections and flood extent.",
    initiallyAvailable: false,
  },
  reports: {
    method: "GET",
    path: "/reports",
    label: "Stored reports",
    description: "Reports saved by the backend.",
    initiallyAvailable: false,
  },
};

export const ENDPOINT_KEYS = Object.keys(ENDPOINTS) as EndpointKey[];

export type ApiErrorKind = "network" | "http" | "invalid" | "disabled" | "timeout";

export class ApiError extends Error {
  kind: ApiErrorKind;
  status: number | null;
  constructor(kind: ApiErrorKind, message: string, status: number | null = null) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
  }
}

export interface ApiResponse {
  status: number;
  contentType: string;
  /** Parsed JSON body, or null when the body is not JSON. */
  json: unknown;
  blob: Blob;
}

export interface ApiRequestOptions {
  baseUrl: string;
  endpoint: EndpointKey;
  enabled: boolean;
  body?: FormData | Record<string, unknown> | undefined;
  onUploadProgress?: ((percent: number) => void) | undefined;
  timeoutMs?: number | undefined;
}

export function joinUrl(baseUrl: string, path: string): string {
  return `${baseUrl.trim().replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

function errorDetail(json: unknown, text: string): string {
  if (typeof json === "object" && json !== null && "detail" in json) {
    const detail = (json as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      return detail
        .map((d) =>
          typeof d === "object" && d !== null && "msg" in d ? String((d as { msg: unknown }).msg) : "",
        )
        .filter(Boolean)
        .join("; ");
    }
  }
  return text.slice(0, 160);
}

export function apiRequest(options: ApiRequestOptions): Promise<ApiResponse> {
  const info = ENDPOINTS[options.endpoint];
  if (!options.enabled) {
    return Promise.reject(
      new ApiError(
        "disabled",
        `${info.method} ${info.path} is not connected yet. Turn it on in Settings once your backend provides it.`,
      ),
    );
  }
  const url = joinUrl(options.baseUrl, info.path);

  return new Promise<ApiResponse>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(info.method, url);
    xhr.responseType = "blob";
    xhr.timeout = options.timeoutMs ?? 180_000;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        options.onUploadProgress?.(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onerror = () =>
      reject(
        new ApiError(
          "network",
          `Could not reach the backend at ${url}. Check that the FastAPI server is running and that it allows requests from this site (CORS).`,
        ),
      );
    xhr.ontimeout = () =>
      reject(new ApiError("timeout", `The backend did not answer ${info.path} in time.`));
    xhr.onload = () => {
      const blob = xhr.response as Blob;
      const contentType = xhr.getResponseHeader("content-type") ?? "";
      const finish = (text: string) => {
        let json: unknown = null;
        if (text) {
          try {
            json = JSON.parse(text);
          } catch {
            json = null;
          }
        }
        if (xhr.status < 200 || xhr.status >= 300) {
          const detail = errorDetail(json, text);
          reject(
            new ApiError(
              "http",
              `The backend answered ${info.path} with error ${xhr.status}${detail ? `: ${detail}` : "."}`,
              xhr.status,
            ),
          );
          return;
        }
        resolve({ status: xhr.status, contentType, json, blob });
      };
      if (contentType.startsWith("image/") || contentType.startsWith("video/")) finish("");
      else blob.text().then(finish, () => finish(""));
    };

    const body = options.body;
    if (body instanceof FormData) xhr.send(body);
    else if (body) {
      xhr.setRequestHeader("Content-Type", "application/json");
      xhr.send(JSON.stringify(body));
    } else xhr.send();
  });
}

/** Reachability check used by Settings: any HTTP answer counts as reachable. */
export async function pingBackend(baseUrl: string): Promise<{ ok: boolean; message: string }> {
  try {
    const response = await fetch(joinUrl(baseUrl, "/openapi.json"), { method: "GET" });
    return {
      ok: true,
      message: response.ok
        ? "Backend reachable."
        : `Backend reachable (answered ${response.status} to /openapi.json).`,
    };
  } catch {
    return {
      ok: false,
      message: `No answer from ${baseUrl}. Start the FastAPI server and allow this site in its CORS settings.`,
    };
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong.";
}

// --- small helpers shared by the response validators ---
export type Rec = Record<string, unknown>;
export const isRec = (v: unknown): v is Rec => typeof v === "object" && v !== null && !Array.isArray(v);
export const toNum = (v: unknown): number | null => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return null;
};
export function pick(o: Rec, keys: string[]): unknown {
  for (const k of keys) {
    const v = o[k];
    if (v !== undefined && v !== null) return v;
  }
  return undefined;
}
/** Turns a base64 string, data URL, absolute URL or server path into an <img> src. */
export function toImageSrc(value: unknown, baseUrl: string): string | null {
  if (typeof value !== "string" || value.trim() === "") return null;
  const s = value.trim();
  if (s.startsWith("data:") || /^https?:\/\//i.test(s) || s.startsWith("blob:")) return s;
  if (s.startsWith("/") && s.length < 500 && !s.startsWith("/9j/")) return joinUrl(baseUrl, s);
  if (s.length < 500 && /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(s)) return joinUrl(baseUrl, s);
  if (s.length < 64) return null;
  const mime = s.startsWith("iVBOR") ? "image/png" : "image/jpeg";
  return `data:${mime};base64,${s}`;
}
