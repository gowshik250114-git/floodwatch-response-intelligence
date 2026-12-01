import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEFAULT_API_BASE_URL, ENDPOINTS, ENDPOINT_KEYS, errorMessage, type EndpointKey } from "@/services/api";
import { analyzeImage, uploadVideo, type ServiceContext } from "@/services/detectionService";
import type {
  AgentRun,
  AppNotification,
  EventMeta,
  FloodResult,
  ReviewStatus,
  SessionStatus,
  Settings,
  UploadItem,
} from "@/types";

const STORAGE_KEY = "disasterai.settings.v1";

export const DEFAULT_SETTINGS: Settings = {
  apiBaseUrl: DEFAULT_API_BASE_URL,
  endpoints: Object.fromEntries(ENDPOINT_KEYS.map((k) => [k, ENDPOINTS[k].initiallyAvailable])),
  confidenceThreshold: 0.25,
  detectionModel: "Backend default",
  segmentationModel: "Backend default",
  defaultSource: "UAV",
  theme: "light",
  profile: { name: "Gowshik Sudhakar", role: "Disaster Response Analyst", organisation: "", email: "" },
};

const ACCEPTED = /\.(jpe?g|png|mp4)$/i;

interface SessionValue {
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  resetSettings: () => void;
  service: (endpoint: EndpointKey) => ServiceContext;
  meta: EventMeta;
  setMeta: (patch: Partial<EventMeta>) => void;
  items: UploadItem[];
  addFiles: (files: File[]) => string[];
  removeItem: (id: string) => void;
  replaceItem: (id: string, file: File) => boolean;
  analyseItem: (id: string) => Promise<void>;
  analyseAll: () => Promise<void>;
  status: SessionStatus;
  selectedId: string | null;
  setSelectedId: (id: string) => void;
  reviews: Record<string, ReviewStatus>;
  setReview: (key: string, status: ReviewStatus) => void;
  floodResults: Record<string, FloodResult>;
  setFloodResult: (itemId: string, result: FloodResult) => void;
  agentRun: AgentRun | null;
  setAgentRun: (run: AgentRun | null) => void;
  notifications: AppNotification[];
  markNotificationsRead: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

function fileKind(file: File): "image" | "video" | null {
  if (!ACCEPTED.test(file.name)) return null;
  return /\.mp4$/i.test(file.name) ? "video" : "image";
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [meta, setMetaState] = useState<EventMeta>({
    name: "",
    location: "",
    captureDate: "",
    source: DEFAULT_SETTINGS.defaultSource,
  });
  const [items, setItems] = useState<UploadItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Record<string, ReviewStatus>>({});
  const [floodResults, setFloodResults] = useState<Record<string, FloodResult>>({});
  const [agentRun, setAgentRun] = useState<AgentRun | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const itemsRef = useRef(items);
  const settingsRef = useRef(settings);
  itemsRef.current = items;
  settingsRef.current = settings;

  // Saved preferences are read after hydration so server and client render the same first frame.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<Settings>;
      setSettings((prev) => ({
        ...prev,
        ...saved,
        endpoints: { ...prev.endpoints, ...(saved.endpoints ?? {}) },
        profile: { ...prev.profile, ...(saved.profile ?? {}) },
      }));
      if (saved.defaultSource) setMetaState((m) => ({ ...m, source: saved.defaultSource ?? m.source }));
    } catch {
      /* ignore unreadable saved settings */
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      root.classList.toggle("dark", settings.theme === "dark" || (settings.theme === "system" && media.matches));
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [settings.theme]);

  const persist = (next: Settings) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  };
  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      persist(next);
      return next;
    });
  }, []);
  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    persist(DEFAULT_SETTINGS);
  }, []);

  const service = useCallback(
    (endpoint: EndpointKey): ServiceContext => ({
      baseUrl: settingsRef.current.apiBaseUrl,
      enabled: settingsRef.current.endpoints[endpoint] === true,
    }),
    [],
  );

  const notify = useCallback((kind: AppNotification["kind"], title: string, detail: string) => {
    setNotifications((prev) =>
      [{ id: crypto.randomUUID(), kind, title, detail, time: new Date().toISOString(), read: false }, ...prev].slice(0, 30),
    );
  }, []);

  const patchItem = useCallback((id: string, patch: Partial<UploadItem>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }, []);

  const makeItem = (file: File, kind: "image" | "video", id: string = crypto.randomUUID()): UploadItem => ({
    id,
    file,
    kind,
    previewUrl: URL.createObjectURL(file),
    status: "ready",
    progress: 0,
    result: null,
    rawResponse: null,
    error: null,
  });

  const addFiles = useCallback((files: File[]) => {
    const rejected: string[] = [];
    const added: UploadItem[] = [];
    for (const file of files) {
      const kind = fileKind(file);
      if (kind) added.push(makeItem(file, kind));
      else rejected.push(file.name);
    }
    if (added.length) setItems((prev) => [...prev, ...added]);
    return rejected;
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
    setSelectedId((s) => (s === id ? null : s));
  }, []);

  const replaceItem = useCallback((id: string, file: File) => {
    const kind = fileKind(file);
    if (!kind) return false;
    setItems((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i;
        URL.revokeObjectURL(i.previewUrl);
        return makeItem(file, kind, id);
      }),
    );
    setFloodResults((prev) => {
      const { [id]: _removed, ...rest } = prev;
      return rest;
    });
    return true;
  }, []);

  const analyseItem = useCallback(
    async (id: string) => {
      const item = itemsRef.current.find((i) => i.id === id);
      if (!item || item.status === "uploading" || item.status === "analysing") return;
      const onProgress = (p: number) => patchItem(id, { progress: p, status: p >= 100 ? "analysing" : "uploading" });
      patchItem(id, { status: "uploading", progress: 0, error: null });
      try {
        if (item.kind === "image") {
          const result = await analyzeImage(service("analyze"), item.file, onProgress);
          patchItem(id, { status: "done", progress: 100, result });
          setSelectedId((s) => s ?? id);
          notify(
            "success",
            "Image analysis complete",
            `${item.file.name}: ${result.detections.length} object(s) detected.`,
          );
        } else {
          const ctx = service("uploadVideo");
          if (!ctx.enabled) {
            patchItem(id, {
              status: "unsupported",
              progress: 0,
              error: "Video analysis needs POST /upload-video, which is not connected yet. The video preview still works.",
            });
            return;
          }
          const raw = await uploadVideo(ctx, item.file, onProgress);
          patchItem(id, { status: "done", progress: 100, rawResponse: raw });
          notify("success", "Video analysis complete", item.file.name);
        }
      } catch (error) {
        patchItem(id, { status: "error", progress: 0, error: errorMessage(error) });
        notify("error", "Analysis failed", `${item.file.name}: ${errorMessage(error)}`);
      }
    },
    [notify, patchItem, service],
  );

  const analyseAll = useCallback(async () => {
    const ids = itemsRef.current.filter((i) => i.status !== "done").map((i) => i.id);
    for (const id of ids) await analyseItem(id);
  }, [analyseItem]);

  const status: SessionStatus = useMemo(() => {
    if (items.length === 0) return "idle";
    if (items.some((i) => i.status === "uploading" || i.status === "analysing")) return "analysing";
    if (items.some((i) => i.status === "error")) return "error";
    if (items.some((i) => i.status === "done")) return "complete";
    return "ready";
  }, [items]);

  const value: SessionValue = {
    settings,
    updateSettings,
    resetSettings,
    service,
    meta,
    setMeta: (patch) => setMetaState((m) => ({ ...m, ...patch })),
    items,
    addFiles,
    removeItem,
    replaceItem,
    analyseItem,
    analyseAll,
    status,
    selectedId,
    setSelectedId,
    reviews,
    setReview: (key, s) => setReviews((prev) => ({ ...prev, [key]: s })),
    floodResults,
    setFloodResult: (itemId, result) => setFloodResults((prev) => ({ ...prev, [itemId]: result })),
    agentRun,
    setAgentRun,
    notifications,
    markNotificationsRead: () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))),
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
