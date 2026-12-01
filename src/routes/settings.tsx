import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageBody, PageHeader } from "@/components/common/PageHeader";
import { Panel } from "@/components/common/Panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useSession } from "@/context/SessionContext";
import { ENDPOINTS, ENDPOINT_KEYS, pingBackend } from "@/services/api";
import { DATA_SOURCES, type DataSource, type Settings } from "@/types";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings – DisasterAI" },
      { name: "description", content: "Profile, analysis backend, detection confidence, model preferences, data source and theme." },
      { property: "og:title", content: "Settings – DisasterAI" },
      { property: "og:description", content: "Profile, analysis backend, detection confidence, model preferences, data source and theme." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

const MODELS = ["Backend default", "YOLOv8n", "YOLOv8s", "YOLOv8m", "YOLO11n", "YOLO11s"];
const PROFILE: [keyof Settings["profile"], string][] = [["name", "Name"], ["role", "Role"], ["organisation", "Organisation"], ["email", "Email"]];

function SettingsPage() {
  const { settings, updateSettings, resetSettings } = useSession();
  const [ping, setPing] = useState<string | null>(null);
  return (
    <PageBody>
      <PageHeader eyebrow="Settings" title="Settings" description="Your profile, the analysis backend and how results are displayed. Saved on this device.">
        <Button variant="outline" onClick={resetSettings}>Reset to defaults</Button>
      </PageHeader>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="User profile">
          <div className="grid gap-4 sm:grid-cols-2">
            {PROFILE.map(([key, label]) => (
              <div key={key} className="grid gap-1.5">
                <Label htmlFor={`p-${key}`}>{label}</Label>
                <Input id={`p-${key}`} maxLength={120} value={settings.profile[key]} onChange={(e) => updateSettings({ profile: { ...settings.profile, [key]: e.target.value } })} />
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Analysis backend" description="Turn a service on once your FastAPI backend provides it">
          <div className="flex flex-wrap items-end gap-2">
            <div className="grid min-w-52 flex-1 gap-1.5">
              <Label htmlFor="api-url">Backend base URL</Label>
              <Input id="api-url" value={settings.apiBaseUrl} onChange={(e) => updateSettings({ apiBaseUrl: e.target.value })} />
            </div>
            <Button variant="outline" onClick={() => void pingBackend(settings.apiBaseUrl).then((r) => setPing(r.message))}>Test connection</Button>
          </div>
          {ping && <p className="mt-2 text-sm text-muted-foreground" role="status">{ping}</p>}
          <ul className="mt-4 divide-y">
            {ENDPOINT_KEYS.map((key) => (
              <li key={key} className="flex items-center gap-3 py-2">
                <Label htmlFor={`e-${key}`} className="flex-1 font-normal">{ENDPOINTS[key].label} <span className="font-mono text-xs text-muted-foreground">{ENDPOINTS[key].method} {ENDPOINTS[key].path}</span></Label>
                <Switch id={`e-${key}`} checked={settings.endpoints[key] === true} onCheckedChange={(on) => updateSettings({ endpoints: { ...settings.endpoints, [key]: on } })} />
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Detection and models" description="Model choices are saved preferences; the backend uses its own model until /analyze accepts one">
          <Label>Minimum confidence shown: <span className="font-mono">{Math.round(settings.confidenceThreshold * 100)}%</span></Label>
          <Slider className="mt-3 mb-5" value={[Math.round(settings.confidenceThreshold * 100)]} min={0} max={100} onValueChange={(v) => updateSettings({ confidenceThreshold: (v[0] ?? 0) / 100 })} aria-label="Minimum confidence" />
          <div className="grid gap-1.5">
            <Label htmlFor="model">Detection model</Label>
            <Select value={settings.detectionModel} onValueChange={(v) => updateSettings({ detectionModel: v })}>
              <SelectTrigger id="model"><SelectValue /></SelectTrigger>
              <SelectContent>{MODELS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </Panel>
        <Panel title="Data source and theme">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="src">Default data source</Label>
              <Select value={settings.defaultSource} onValueChange={(v) => updateSettings({ defaultSource: v as DataSource })}>
                <SelectTrigger id="src"><SelectValue /></SelectTrigger>
                <SelectContent>{DATA_SOURCES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="theme">Theme</Label>
              <Select value={settings.theme} onValueChange={(v) => updateSettings({ theme: v as Settings["theme"] })}>
                <SelectTrigger id="theme"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="light">Light</SelectItem><SelectItem value="dark">Dark</SelectItem><SelectItem value="system">Match device</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
        </Panel>
      </div>
    </PageBody>
  );
}
