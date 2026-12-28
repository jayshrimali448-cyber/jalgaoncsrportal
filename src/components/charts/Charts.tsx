import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Panel } from "@/components/common/misc";

export const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--muted-foreground)",
];

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card)",
  fontSize: 12,
  boxShadow: "var(--shadow-soft)",
};
const tick = { fontSize: 11, fill: "var(--muted-foreground)" };

function NoData() {
  return <p className="flex h-56 items-center justify-center text-sm text-muted-foreground">No data for this view yet.</p>;
}

export interface Datum {
  name: string;
  value: number;
}

export function PieCard({ title, data }: { title: string; data: Datum[] }) {
  const shown = data.filter((d) => d.value > 0);
  return (
    <Panel title={title}>
      {shown.length === 0 ? (
        <NoData />
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={shown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} strokeWidth={0}>
                {shown.map((d, i) => (
                  <Cell key={d.name} fill={CHART_COLORS[i % CHART_COLORS.length] ?? "var(--chart-1)"} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}

export function BarCard({
  title,
  data,
  series,
  formatter,
}: {
  title: string;
  data: Record<string, string | number>[];
  series: { key: string; label: string }[];
  formatter?: (v: number) => string;
}) {
  return (
    <Panel title={title}>
      {data.length === 0 ? (
        <NoData />
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={tick} tickLine={false} axisLine={false} interval={0} tickFormatter={(v: string) => (v.length > 12 ? `${v.slice(0, 11)}…` : v)} />
              <YAxis tick={tick} tickLine={false} axisLine={false} allowDecimals={false} tickFormatter={(v: number) => (formatter ? formatter(v) : String(v))} width={56} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--secondary)" }} formatter={(v) => (formatter && typeof v === "number" ? formatter(v) : v)} />
              {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />}
              {series.map((s, i) => (
                <Bar key={s.key} dataKey={s.key} name={s.label} fill={CHART_COLORS[i % CHART_COLORS.length] ?? "var(--chart-1)"} radius={[6, 6, 0, 0]} maxBarSize={36} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}

export function countBy<T>(items: T[], key: (t: T) => string, order?: readonly string[]): Datum[] {
  const map = new Map<string, number>();
  for (const k of order ?? []) map.set(k, 0);
  for (const it of items) map.set(key(it), (map.get(key(it)) ?? 0) + 1);
  return [...map.entries()].map(([name, value]) => ({ name, value }));
}
