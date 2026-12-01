const BUILDINGS: [number, number, number, number][] = [
  [70, 70, 46, 30], [130, 64, 38, 34], [182, 74, 50, 26], [76, 120, 34, 34], [124, 118, 52, 28],
  [520, 60, 44, 30], [578, 54, 36, 36], [628, 66, 52, 28], [530, 108, 40, 30], [590, 104, 56, 30],
  [250, 250, 40, 28], [300, 262, 34, 30], [470, 232, 44, 28], [524, 222, 36, 32], [610, 196, 46, 28],
  [90, 410, 48, 30], [150, 404, 38, 34], [560, 400, 50, 30], [622, 408, 40, 32], [690, 396, 44, 30],
];
const FLOOD = "M-20 240 C 120 190, 240 250, 380 215 S 600 140, 820 185 L 820 330 C 660 290, 560 350, 420 350 S 200 400, -20 370 Z";

/**
 * Hand-drawn illustrative scene used only for clearly labelled demo states.
 * It is a drawing, not imagery and not a model prediction.
 */
export function DemoFloodScene({ mode }: { mode: "before" | "after" | "mask" | "overlay" }) {
  const mask = mode === "mask";
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className="block size-full" role="img" aria-label="Illustrative demo scene">
      <rect width="800" height="500" fill={mask ? "var(--sidebar)" : "var(--scene-land)"} />
      {!mask && (
        <>
          {[[20, 20, 240, 150], [470, 20, 300, 130], [20, 380, 260, 100], [500, 370, 280, 110], [300, 60, 130, 90]].map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} fill="var(--scene-field)" opacity={0.35 + (i % 3) * 0.15} rx="4" />
          ))}
          <path d="M-20 300 C 150 240, 260 340, 400 280 S 640 200, 820 250" fill="none" stroke="var(--scene-river)" strokeWidth="38" />
          <path d="M260 -10 L 268 510 M -10 180 L 810 168 M 460 -10 L 452 510" fill="none" stroke="var(--scene-road)" strokeWidth="9" />
        </>
      )}
      {(mode === "after" || mode === "overlay") && (
        <path d={FLOOD} fill={mode === "overlay" ? "var(--flood)" : "var(--scene-river)"} opacity={mode === "overlay" ? 0.55 : 0.88} />
      )}
      {mode === "overlay" && <path d={FLOOD} fill="none" stroke="var(--gold)" strokeWidth="3" strokeDasharray="10 6" />}
      {mask && <path d={FLOOD} fill="var(--flood)" />}
      {!mask &&
        BUILDINGS.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill="var(--scene-roof)" rx="2" />)}
      <text x="792" y="490" textAnchor="end" fontSize="13" fontFamily="var(--font-mono)" fill={mask ? "var(--sidebar-foreground)" : "var(--foreground)"} opacity="0.75">
        ILLUSTRATIVE DRAWING · NOT A MODEL OUTPUT
      </text>
    </svg>
  );
}
