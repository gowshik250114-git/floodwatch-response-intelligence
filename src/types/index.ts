export type DataSource = "Satellite" | "UAV" | "Manual Upload";
export const DATA_SOURCES: DataSource[] = ["Satellite", "UAV", "Manual Upload"];

/** Where a piece of information came from. Drives the badge shown next to it. */
export type DataOrigin = "backend" | "derived" | "simulated";

export type Severity = "Critical" | "High" | "Moderate" | "Low";
export const SEVERITIES: Severity[] = ["Critical", "High", "Moderate", "Low"];

export interface EventMeta {
  name: string;
  location: string;
  captureDate: string;
  source: DataSource;
}

export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface Detection {
  id: string;
  label: string;
  /** 0–1, or null when the backend did not send a score. */
  confidence: number | null;
  box: BoundingBox | null;
}

export interface DetectionResult {
  detections: Detection[];
  /** False when the backend returned only an image and no detection list. */
  hasDetectionList: boolean;
  totalCount: number;
  annotatedImage: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  receivedAt: string;
}

export interface FloodResult {
  maskImage: string | null;
  coveragePercent: number | null;
  floodedAreaKm2: number | null;
  receivedAt: string;
}

export type ReviewStatus = "pending" | "verified" | "rejected";

export type UploadStatus = "ready" | "uploading" | "analysing" | "done" | "error" | "unsupported";

export interface UploadItem {
  id: string;
  file: File;
  kind: "image" | "video";
  previewUrl: string;
  status: UploadStatus;
  progress: number;
  result: DetectionResult | null;
  /** Raw JSON from endpoints whose response shape is not defined yet (video). */
  rawResponse: unknown;
  error: string | null;
}

export type SessionStatus = "idle" | "ready" | "analysing" | "complete" | "error";

export interface AppNotification {
  id: string;
  kind: "success" | "error" | "info";
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export type GeoCategory =
  | "person"
  | "vehicle"
  | "building"
  | "hospital"
  | "shelter"
  | "imagery"
  | "flood"
  | "road"
  | "other";

export interface GeoProps {
  id: string;
  category: GeoCategory;
  name: string;
  objectClass: string;
  confidence: number | null;
  timestamp: string | null;
  source: string | null;
  simulated: boolean;
  note?: string;
}

export type GeoGeometry =
  | { type: "Point"; coordinates: [number, number] }
  | { type: "LineString"; coordinates: [number, number][] }
  | { type: "Polygon"; coordinates: [number, number][][] };

export interface GeoFeature {
  type: "Feature";
  geometry: GeoGeometry;
  properties: GeoProps;
}

export interface GeoCollection {
  type: "FeatureCollection";
  features: GeoFeature[];
}

export type AgentId = "image" | "geo" | "damage" | "response";
export type AgentStatus = "idle" | "running" | "done" | "blocked" | "error";

export interface AgentStage {
  id: AgentId;
  status: AgentStatus;
  origin: DataOrigin | null;
  inputs: string[];
  outputs: string[];
  logs: { time: string; message: string }[];
}

export interface Recommendation {
  level: Severity;
  title: string;
  rationale: string;
}

export interface AgentRun {
  mode: "live" | "demo";
  startedAt: string;
  finishedAt: string | null;
  stages: AgentStage[];
  final: { origin: DataOrigin; summary: string; recommendations: Recommendation[] } | null;
  verification: { status: "approved" | "rejected"; reviewer: string; at: string } | null;
}

export interface Settings {
  apiBaseUrl: string;
  endpoints: Record<string, boolean>;
  confidenceThreshold: number;
  detectionModel: string;
  segmentationModel: string;
  defaultSource: DataSource;
  theme: "light" | "dark" | "system";
  profile: { name: string; role: string; organisation: string; email: string };
}
