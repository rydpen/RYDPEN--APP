import { useMemo } from "react";
import { BarChart3 } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ReferenceLine, ResponsiveContainer } from "recharts";
import type { GradingRow } from "./types";

interface Props {
  results: GradingRow[];
}

const config: ChartConfig = {
  excellent: { label: "Excellent", color: "hsl(210, 80%, 55%)" },
  good: { label: "Good", color: "hsl(180, 60%, 50%)" },
  average: { label: "Average", color: "hsl(38, 92%, 50%)" },
  atRisk: { label: "At-risk", color: "hsl(0, 0%, 30%)" },
};

const DAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export default function IPhoneStackedChart({ results }: Props) {
  const { data, weekTotal, avgPerDay } = useMemo(() => {
    // Last 7 days, oldest → newest
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days: { key: string; label: string; excellent: number; good: number; average: number; atRisk: number; date: Date }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      days.push({
        key: d.toISOString().slice(0, 10),
        label: DAY_LABELS[d.getDay()],
        excellent: 0,
        good: 0,
        average: 0,
        atRisk: 0,
        date: d,
      });
    }

    results.forEach((r) => {
      const d = new Date(r.created_at);
      d.setHours(0, 0, 0, 0);
      const slot = days.find((day) => day.date.getTime() === d.getTime());
      if (!slot) return;
      const score = r.overall_score ?? 0;
      if (score >= 80) slot.excellent++;
      else if (score >= 60) slot.good++;
      else if (score >= 40) slot.average++;
      else slot.atRisk++;
    });

    const weekTotal = days.reduce((s, d) => s + d.excellent + d.good + d.average + d.atRisk, 0);
    const avgPerDay = weekTotal / 7;

    return { data: days, weekTotal, avgPerDay };
  }, [results]);

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
          <BarChart3 size={11} /> This week
        </p>
        <p className="text-3xl font-bold text-foreground mt-1">
          {weekTotal} <span className="text-sm font-normal text-muted-foreground">papers graded</span>
        </p>
      </div>

      <ChartContainer config={config} className="h-[220px] w-full">
        <BarChart data={data} barCategoryGap="20%">
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          {avgPerDay > 0 && (
            <ReferenceLine
              y={avgPerDay}
              stroke="hsl(var(--muted-foreground))"
              strokeDasharray="4 4"
              label={{ value: "avg", position: "right", fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
            />
          )}
          <Bar dataKey="excellent" stackId="a" fill="var(--color-excellent)" radius={[0, 0, 0, 0]} />
          <Bar dataKey="good" stackId="a" fill="var(--color-good)" />
          <Bar dataKey="average" stackId="a" fill="var(--color-average)" />
          <Bar dataKey="atRisk" stackId="a" fill="var(--color-atRisk)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ChartContainer>

      <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-border">
        {[
          { label: "Excellent", color: "hsl(210, 80%, 55%)", count: data.reduce((s, d) => s + d.excellent, 0) },
          { label: "Good", color: "hsl(180, 60%, 50%)", count: data.reduce((s, d) => s + d.good, 0) },
          { label: "Average", color: "hsl(38, 92%, 50%)", count: data.reduce((s, d) => s + d.average, 0) },
          { label: "At-risk", color: "hsl(0, 0%, 30%)", count: data.reduce((s, d) => s + d.atRisk, 0) },
        ].map((b) => (
          <div key={b.label}>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm" style={{ background: b.color }} />
              <span className="text-[10px] text-muted-foreground">{b.label}</span>
            </div>
            <p className="text-sm font-bold text-foreground mt-0.5">{b.count}</p>
          </div>
        ))}
      </div>
    </div>
  );
}