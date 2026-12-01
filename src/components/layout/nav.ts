import {
  Boxes,
  ClipboardList,
  FileText,
  LayoutDashboard,
  Map,
  Radar,
  Settings,
  ShieldAlert,
  UploadCloud,
  Waves,
  Workflow,
} from "lucide-react";

export const NAV_GROUPS = [
  {
    label: "Monitor",
    items: [
      { title: "Overview", url: "/", icon: LayoutDashboard, hint: "Monitoring dashboard" },
      { title: "Disaster Analysis", url: "/analysis", icon: Radar, hint: "Events and analysis pipeline" },
    ],
  },
  {
    label: "Analyse",
    items: [
      { title: "Image & Video Upload", url: "/upload", icon: UploadCloud, hint: "Upload imagery and start analysis" },
      { title: "Object Detection", url: "/detection", icon: Boxes, hint: "Bounding boxes and detection records" },
      { title: "Flood Segmentation", url: "/segmentation", icon: Waves, hint: "Floodwater masks and coverage" },
      { title: "Geospatial Map", url: "/map", icon: Map, hint: "GIS dashboard and GeoJSON" },
    ],
  },
  {
    label: "Respond",
    items: [
      { title: "Damage Assessment", url: "/damage", icon: ShieldAlert, hint: "Severity and supporting evidence" },
      { title: "AI Response Planning", url: "/response", icon: Workflow, hint: "Multi-agent workflow" },
      { title: "Reports", url: "/reports", icon: FileText, hint: "PDF, CSV, JSON and GeoJSON export" },
    ],
  },
  {
    label: "System",
    items: [{ title: "Settings", url: "/settings", icon: Settings, hint: "Profile, backend and models" }],
  },
] as const;

export const NAV_ITEMS = NAV_GROUPS.flatMap((g) => [...g.items]);
export const PipelineIcon = ClipboardList;
