import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { classColor } from "@/utils/format";

const tooltipStyle = {
  background: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
  color: "var(--popover-foreground)",
};
const tick = { fontSize: 11, fill: "var(--muted-foreground)" };

export function FloodCoverageChart({ data }: { data: { day: string; coverage: number; rainfall: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" vertical={false} />
          <XAxis dataKey="day" tick={tick} tickLine={false} axisLine={false} />
          <YAxis yAxisId="left" tick={tick} tickLine={false} axisLine={false} unit="%" />
          <YAxis yAxisId="right" orientation="right" hide />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
          <Bar yAxisId="right" dataKey="rainfall" name="Rainfall (mm)" fill="var(--chart-2)" radius={[3, 3, 0, 0]} barSize={14} />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="coverage"
            name="Flood coverage (%)"
            stroke="var(--flood)"
            strokeWidth={2}
            fill="var(--flood)"
            fillOpacity={0.16}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ClassBarChart({ data, height = 240 }: { data: { label: string; count: number }[]; height?: number }) {
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid stroke="var(--border)" horizontal={false} />
          <XAxis type="number" tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
          <YAxis type="category" dataKey="label" tick={tick} tickLine={false} axisLine={false} width={90} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
          <Bar dataKey="count" name="Objects" radius={[0, 4, 4, 0]} barSize={16}>
            {data.map((d) => (
              <Cell key={d.label} fill={classColor(d.label)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DonutChart({ data, height = 200 }: { data: { name: string; value: number; color: string }[]; height?: number }) {
  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip contentStyle={tooltipStyle} />
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="88%" paddingAngle={2} stroke="var(--card)">
            {data.map((d) => (
              <Cell key={d.name} fill={d.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
