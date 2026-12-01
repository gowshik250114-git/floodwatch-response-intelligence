import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSession } from "@/context/SessionContext";
import { DATA_SOURCES, type DataSource } from "@/types";

export function EventForm() {
  const { meta, setMeta } = useSession();
  return (
    <div className="grid gap-4">
      <div className="grid gap-1.5">
        <Label htmlFor="event-name">Disaster event name</Label>
        <Input id="event-name" value={meta.name} maxLength={120} onChange={(e) => setMeta({ name: e.target.value })} placeholder="e.g. Adyar basin flood, November" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="event-location">Location</Label>
        <Input id="event-location" value={meta.location} maxLength={160} onChange={(e) => setMeta({ location: e.target.value })} placeholder="District, city or area" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
        <div className="grid gap-1.5">
          <Label htmlFor="event-date">Capture date</Label>
          <Input id="event-date" type="date" value={meta.captureDate} onChange={(e) => setMeta({ captureDate: e.target.value })} />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="event-source">Data source</Label>
          <Select value={meta.source} onValueChange={(v) => setMeta({ source: v as DataSource })}>
            <SelectTrigger id="event-source">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DATA_SOURCES.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
