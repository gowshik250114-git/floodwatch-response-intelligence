/**
 * SIMULATED DEMO DATA. Everything in this file is invented to show how the
 * interface looks. It is not real-time or historical disaster information and
 * must always be rendered with a "Simulated" label.
 */
import type { AgentId, GeoCollection, GeoFeature, GeoProps, Severity } from "@/types";

export const DEMO_STATS = [
  { key: "events", label: "Total Disaster Events", value: "14", change: "+2 this month" },
  { key: "images", label: "Images Analysed", value: "2,486", change: "+318 this week" },
  { key: "objects", label: "Objects Detected", value: "18,942", change: "7.6 per image" },
  { key: "area", label: "Flood-Affected Area", value: "312.6 km²", change: "across 4 events" },
  { key: "buildings", label: "Potentially Affected Buildings", value: "4,180", change: "within flood extent" },
  { key: "critical", label: "Critical Locations", value: "9", change: "need verification" },
] as const;

export const DEMO_COVERAGE_SERIES = [
  { day: "Day 1", coverage: 6, rainfall: 42 },
  { day: "Day 2", coverage: 14, rainfall: 96 },
  { day: "Day 3", coverage: 27, rainfall: 131 },
  { day: "Day 4", coverage: 38, rainfall: 88 },
  { day: "Day 5", coverage: 41, rainfall: 35 },
  { day: "Day 6", coverage: 36, rainfall: 12 },
  { day: "Day 7", coverage: 29, rainfall: 6 },
  { day: "Day 8", coverage: 21, rainfall: 3 },
];

export const DEMO_CLASS_COUNTS = [
  { label: "Building", count: 7420 },
  { label: "Vehicle", count: 5310 },
  { label: "Person", count: 3180 },
  { label: "Boat", count: 1640 },
  { label: "Road segment", count: 1392 },
];

export const DEMO_EVENTS: {
  id: string;
  name: string;
  region: string;
  source: string;
  images: number;
  coverage: number;
  severity: Severity;
  status: string;
  updated: string;
}[] = [
  { id: "EV-014", name: "Adyar Basin Flood Scenario", region: "Chennai, Tamil Nadu", source: "UAV", images: 412, coverage: 41, severity: "Critical", status: "Assessment in progress", updated: "2 h ago" },
  { id: "EV-013", name: "Kosi Embankment Scenario", region: "Supaul, Bihar", source: "Satellite", images: 268, coverage: 33, severity: "High", status: "Awaiting verification", updated: "9 h ago" },
  { id: "EV-012", name: "Brahmaputra Monsoon Scenario", region: "Majuli, Assam", source: "Satellite", images: 541, coverage: 27, severity: "High", status: "Report issued", updated: "1 d ago" },
  { id: "EV-011", name: "Periyar Release Scenario", region: "Aluva, Kerala", source: "UAV", images: 196, coverage: 12, severity: "Moderate", status: "Report issued", updated: "3 d ago" },
  { id: "EV-010", name: "Musi Urban Flood Scenario", region: "Hyderabad, Telangana", source: "Manual Upload", images: 88, coverage: 5, severity: "Low", status: "Closed", updated: "6 d ago" },
];

export const DEMO_TIMELINE = [
  { time: "10:42", title: "Damage assessment drafted", detail: "EV-014 · 6 locations classified, 2 critical" },
  { time: "10:18", title: "Flood segmentation completed", detail: "EV-014 · 41% of the tile set covered" },
  { time: "09:51", title: "Object detection completed", detail: "EV-014 · 3,204 objects in 412 images" },
  { time: "09:30", title: "UAV imagery received", detail: "EV-014 · 412 frames from 3 flights" },
  { time: "08:05", title: "Report approved by reviewer", detail: "EV-012 · signed off for release" },
];

export const DEMO_PRIORITIES: { name: string; severity: Severity; reason: string; people: number }[] = [
  { name: "Riverside residential block", severity: "Critical", reason: "78% flood coverage, access road submerged", people: 14 },
  { name: "Canal Road underpass", severity: "Critical", reason: "Stranded vehicles, only route to hospital", people: 6 },
  { name: "East market quarter", severity: "High", reason: "52% flood coverage, dense buildings", people: 9 },
  { name: "School shelter approach", severity: "Moderate", reason: "Partial road flooding near shelter", people: 3 },
];

export const DEMO_SUMMARY = [
  "Flood coverage peaked on day 5 and is receding in the simulated scenario.",
  "Two locations are rated critical because the only access road lies inside the flood extent.",
  "All ratings in this panel are illustrative and would need human verification before any action.",
];

// --- Simulated map layer, placed along the Adyar river in Chennai ---
const t = "2026-11-28T06:30:00Z";
function point(
  id: string,
  category: GeoProps["category"],
  name: string,
  lat: number,
  lng: number,
  objectClass: string,
  confidence: number | null,
  source: string,
): GeoFeature {
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates: [lng, lat] },
    properties: { id, category, name, objectClass, confidence, timestamp: t, source, simulated: true },
  };
}

export const DEMO_MAP_CENTER: [number, number] = [13.0125, 80.243];

export const DEMO_GEOJSON: GeoCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: [[
          [80.2262, 13.0152], [80.2318, 13.0171], [80.2386, 13.0162], [80.2441, 13.0149],
          [80.2502, 13.0158], [80.2561, 13.0142], [80.2575, 13.0108], [80.2518, 13.0096],
          [80.2447, 13.0089], [80.2379, 13.0101], [80.2311, 13.0112], [80.2259, 13.0121],
          [80.2262, 13.0152],
        ]],
      },
      properties: { id: "FL-01", category: "flood", name: "Flood extent A (river corridor)", objectClass: "Flood-affected region", confidence: null, timestamp: t, source: "Simulated segmentation", simulated: true, note: "Simulated coverage 41%" },
    },
    {
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: [[
          [80.2398, 13.0089], [80.2452, 13.0085], [80.2468, 13.0052], [80.2431, 13.0038],
          [80.2389, 13.0049], [80.2398, 13.0089],
        ]],
      },
      properties: { id: "FL-02", category: "flood", name: "Flood extent B (low-lying quarter)", objectClass: "Flood-affected region", confidence: null, timestamp: t, source: "Simulated segmentation", simulated: true, note: "Simulated coverage 23%" },
    },
    {
      type: "Feature",
      geometry: { type: "LineString", coordinates: [[80.2255, 13.0188], [80.2342, 13.0186], [80.2451, 13.0181], [80.2588, 13.0176]] },
      properties: { id: "RD-01", category: "road", name: "Northern arterial road", objectClass: "Road (passable)", confidence: null, timestamp: t, source: "Simulated road layer", simulated: true, note: "Outside flood extent" },
    },
    {
      type: "Feature",
      geometry: { type: "LineString", coordinates: [[80.2421, 13.0195], [80.2424, 13.0141], [80.2428, 13.0092], [80.2433, 13.0031]] },
      properties: { id: "RD-02", category: "road", name: "Canal Road", objectClass: "Road (crosses flood extent)", confidence: null, timestamp: t, source: "Simulated road layer", simulated: true, note: "Crosses flood extent A and B" },
    },
    {
      type: "Feature",
      geometry: { type: "LineString", coordinates: [[80.2262, 13.0062], [80.2351, 13.0058], [80.2449, 13.0024], [80.2579, 13.0031]] },
      properties: { id: "RD-03", category: "road", name: "Southern link road", objectClass: "Road (partly flooded)", confidence: null, timestamp: t, source: "Simulated road layer", simulated: true, note: "Partly inside flood extent B" },
    },
    point("HS-01", "hospital", "General hospital (simulated)", 13.0196, 80.2472, "Hospital", null, "Simulated facility layer"),
    point("HS-02", "hospital", "Community clinic (simulated)", 13.0041, 80.2318, "Hospital", null, "Simulated facility layer"),
    point("SH-01", "shelter", "School shelter (simulated)", 13.0201, 80.2331, "Emergency shelter", null, "Simulated facility layer"),
    point("SH-02", "shelter", "Community hall shelter (simulated)", 13.0029, 80.2538, "Emergency shelter", null, "Simulated facility layer"),
    point("SH-03", "shelter", "Stadium shelter (simulated)", 13.0212, 80.2551, "Emergency shelter", null, "Simulated facility layer"),
    point("BL-01", "building", "Residential block", 13.0131, 80.2352, "Building", 0.91, "UAV"),
    point("BL-02", "building", "Apartment tower", 13.0124, 80.2463, "Building", 0.88, "UAV"),
    point("BL-03", "building", "Market hall", 13.0067, 80.2429, "Building", 0.84, "UAV"),
    point("BL-04", "building", "Warehouse", 13.0141, 80.2531, "Building", 0.79, "Satellite"),
    point("PR-01", "person", "Person on rooftop", 13.0133, 80.2356, "Person", 0.86, "UAV"),
    point("PR-02", "person", "Group near underpass", 13.0098, 80.2431, "Person", 0.74, "UAV"),
    point("PR-03", "person", "Person on roadside", 13.0061, 80.2442, "Person", 0.69, "UAV"),
    point("VH-01", "vehicle", "Stranded car", 13.0102, 80.2427, "Vehicle", 0.92, "UAV"),
    point("VH-02", "vehicle", "Bus", 13.0183, 80.2391, "Vehicle", 0.9, "UAV"),
    point("VH-03", "vehicle", "Truck", 13.0057, 80.2371, "Vehicle", 0.81, "Satellite"),
    point("IM-01", "imagery", "UAV flight 1 footprint centre", 13.0128, 80.2341, "Image location", null, "UAV"),
    point("IM-02", "imagery", "UAV flight 2 footprint centre", 13.0109, 80.2449, "Image location", null, "UAV"),
    point("IM-03", "imagery", "Satellite tile centre", 13.0134, 80.2541, "Image location", null, "Satellite"),
  ],
};

export interface DemoAssessment {
  id: string;
  location: string;
  severity: Severity;
  floodCoverage: number;
  buildings: number;
  roadsKm: number;
  infrastructure: string;
  evidence: string[];
}

export const DEMO_ASSESSMENTS: DemoAssessment[] = [
  { id: "DA-01", location: "Riverside residential block", severity: "Critical", floodCoverage: 78, buildings: 212, roadsKm: 3.4, infrastructure: "Only access road inside flood extent", evidence: ["Segmentation: 78% of the block inside flood extent A", "Georeference: Canal Road crosses the flood polygon", "Detection: 14 people, 9 vehicles in the area"] },
  { id: "DA-02", location: "Canal Road underpass", severity: "Critical", floodCoverage: 91, buildings: 18, roadsKm: 1.1, infrastructure: "Route to general hospital blocked", evidence: ["Segmentation: 91% of the underpass tile flooded", "Detection: 6 stationary vehicles on the carriageway", "Road layer: no alternative within 2 km to the south"] },
  { id: "DA-03", location: "East market quarter", severity: "High", floodCoverage: 52, buildings: 340, roadsKm: 2.7, infrastructure: "Substation at edge of flood extent", evidence: ["Segmentation: 52% of the quarter inside flood extent B", "Building layer: 340 footprints intersect the flood polygon"] },
  { id: "DA-04", location: "Southern link road", severity: "High", floodCoverage: 44, buildings: 64, roadsKm: 4.2, infrastructure: "Bus depot partly flooded", evidence: ["Segmentation: 1.8 km of 4.2 km inside flood extent", "Detection: vehicles queued at both ends"] },
  { id: "DA-05", location: "School shelter approach", severity: "Moderate", floodCoverage: 17, buildings: 41, roadsKm: 0.9, infrastructure: "Shelter itself outside flood extent", evidence: ["Segmentation: standing water on the approach road only", "Facility layer: shelter is 220 m from the flood edge"] },
  { id: "DA-06", location: "Northern arterial road", severity: "Low", floodCoverage: 3, buildings: 12, roadsKm: 0.2, infrastructure: "Passable in both directions", evidence: ["Segmentation: isolated ponding below 5%", "Detection: traffic moving normally"] },
];

export const DEMO_AGENT_SCRIPT: { id: AgentId; inputs: string[]; outputs: string[]; logs: string[] }[] = [
  {
    id: "image",
    inputs: ["412 simulated UAV frames", "Simulated detection and segmentation output"],
    outputs: ["3,204 objects: 1,420 buildings, 1,010 vehicles, 774 people", "Simulated flood coverage 41% across the tile set"],
    logs: ["Loading simulated imagery set.", "Tallying simulated detections by class.", "Summarising simulated flood indicators."],
  },
  {
    id: "geo",
    inputs: ["Simulated georeferenced detections", "Simulated road, hospital and shelter layers"],
    outputs: ["Canal Road crosses flood extents A and B", "Northern arterial road is outside the flood extent", "3 shelters and 2 hospitals within 3 km"],
    logs: ["Projecting simulated detections to coordinates.", "Intersecting roads with flood polygons.", "Ranking facilities by distance."],
  },
  {
    id: "damage",
    inputs: ["Findings from agents 1 and 2 (simulated)"],
    outputs: ["2 critical, 2 high, 1 moderate, 1 low location", "Each rating lists the evidence behind it"],
    logs: ["Combining flood coverage with infrastructure exposure.", "Assigning priority levels with evidence."],
  },
  {
    id: "response",
    inputs: ["Prioritised locations (simulated)", "Facility capacity (simulated)"],
    outputs: ["3 response priorities drafted", "Critical items flagged for human verification"],
    logs: ["Drafting response priorities.", "Matching resources to locations.", "Flagging critical decisions for review."],
  },
];
