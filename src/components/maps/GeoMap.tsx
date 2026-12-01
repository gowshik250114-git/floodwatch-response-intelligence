import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, Polygon, Polyline, TileLayer, useMap } from "react-leaflet";
import type { GeoCategory, GeoCollection, GeoFeature } from "@/types";

const LETTER: Record<GeoCategory, string> = {
  person: "P",
  vehicle: "V",
  building: "B",
  hospital: "H",
  shelter: "S",
  imagery: "I",
  flood: "F",
  road: "R",
  other: "•",
};

function pinIcon(category: GeoCategory, active: boolean) {
  const style = ["person", "vehicle", "building", "hospital", "shelter", "imagery"].includes(category) ? category : "other";
  return L.divIcon({
    className: "",
    html: `<div class="dai-pin dai-pin-${style}${active ? " dai-pin-active" : ""}"><span>${LETTER[category]}</span></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

const flip = (c: [number, number]): [number, number] => [c[1], c[0]];

function FitTo({ collection }: { collection: GeoCollection }) {
  const map = useMap();
  useEffect(() => {
    const pts: [number, number][] = [];
    for (const f of collection.features) {
      const g = f.geometry;
      if (g.type === "Point") pts.push(flip(g.coordinates));
      else if (g.type === "LineString") pts.push(...g.coordinates.map(flip));
      else pts.push(...g.coordinates.flat().map(flip));
    }
    if (pts.length) map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 16 });
  }, [collection, map]);
  return null;
}

interface Props {
  collection: GeoCollection;
  center: [number, number];
  visible: Record<GeoCategory, boolean>;
  selectedId: string | null;
  onSelect: (feature: GeoFeature) => void;
}

export default function GeoMap({ collection, center, visible, selectedId, onSelect }: Props) {
  const features = useMemo(() => collection.features.filter((f) => visible[f.properties.category]), [collection, visible]);
  return (
    <MapContainer center={center} zoom={14} scrollWheelZoom className="size-full">
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <FitTo collection={collection} />
      {features.map((f) => {
        const p = f.properties;
        const active = p.id === selectedId;
        const handlers = { click: () => onSelect(f) };
        if (f.geometry.type === "Polygon") {
          return (
            <Polygon
              key={p.id}
              positions={f.geometry.coordinates.map((ring) => ring.map(flip))}
              pathOptions={{ color: active ? "var(--gold)" : "var(--flood)", fillColor: "var(--flood)", fillOpacity: active ? 0.45 : 0.3, weight: active ? 4 : 2 }}
              eventHandlers={handlers}
            />
          );
        }
        if (f.geometry.type === "LineString") {
          const risk = /flood/i.test(p.objectClass);
          return (
            <Polyline
              key={p.id}
              positions={f.geometry.coordinates.map(flip)}
              pathOptions={{ color: active ? "var(--gold)" : risk ? "var(--sev-high)" : "var(--sidebar)", weight: active ? 7 : 5, opacity: 0.9, ...(risk ? { dashArray: "10 8" } : {}) }}
              eventHandlers={handlers}
            />
          );
        }
        return (
          <Marker
            key={`${p.id}-${active}`}
            position={flip(f.geometry.coordinates)}
            icon={pinIcon(p.category, active)}
            title={p.name}
            alt={p.name}
            eventHandlers={handlers}
          />
        );
      })}
    </MapContainer>
  );
}
