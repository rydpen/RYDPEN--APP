import { useMemo } from "react";
import { PieChart as PieIcon } from "lucide-react";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { PieChart, Pie, Cell, Legend } from "recharts";
import type { GradingRow } from "./types";

interface Props {
  results: GradingRow[];
}

const config: ChartConfig = {
  excellent: { label: "Excellent (≥80)", color: "hsl(142, 71%, 45%)" },
  good: { label: "Good (60–79)", color: "hsl(210, 80%, 55%)" },
  average: { label: "Average (40–59)", color: "hsl(38, 92%, 50%)" },
  atRisk: { label: "At-risk (<40)", color: "hsl(0, 72%, 51%)" },
};

export default function ClassPerformancePie({ results }: Props) {
  const data = useMemo(() => {
    // Group by student avg
    const byStudent: Record<string, number[]> = {};
    results.forEach((r) => {
      const name = r.assignments?.student_name || "Unknown";
      if (!byStudent[name]) byStudent[name] = [];
      byStudent[name].push(r.overall_score ?? 0);
    });
    const buckets = { excellent: 0, good: 0, average: 0, atRisk: 0 };
    Object.values(byStudent).forEach((scores) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      if (avg >= 80) buckets.excellent++;
      else if (avg >= 60) buckets.good++;
      else if (avg >= 40) buckets.average++;
      else buckets.atRisk++;
    });
    const total = buckets.excellent + buckets.good + buckets.average + buckets.atRisk;
    return {
      total,
      healthy: buckets.excellent + buckets.good,
      slices: [
        { key: "excellent", name: "Excellent", value: buckets.excellent, fill: config.excellent.color },
        { key: "good", name: "Good", value: buckets.good, fill: config.good.color },
        { key: "average", name: "Average", value: buckets.average, fill: config.average.color },
        { key: "atRisk", name: "At-risk", value: buckets.atRisk, fill: config.atRisk.color },
      ].filter((s) => s.value > 0),
    };
  }, [results]);

  const healthyPct = data.total ? Math.round((data.healthy / data.total) * 100) : 0;

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1.5">
        <PieIcon size={14} /> Class Performance
      </h3>
      {data.total === 0 ? (
        <p className="text-muted-foreground text-sm py-12 text-center">No data yet</p>
      ) : (
        <div className="relative">
          <ChartContainer config={config} className="h-[220px] w-full">
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent />} />
              <Pie
                data={data.slices}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
                strokeWidth={0}
              >
                {data.slices.map((s) => (
                  <Cell key={s.key} fill={s.fill as string} />
                ))}
              </Pie>
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                wrapperStyle={{ fontSize: 10, paddingTop: 8 }}
              />
            </PieChart>
          </ChartContainer>
          <div className="absolute top-[80px] left-1/2 -translate-x-1/2 text-center pointer-events-none">
            <p className="text-2xl font-bold text-foreground leading-none">{healthyPct}%</p>
            <p className="text-[10px] text-muted-foreground mt-1">performing well</p>
          </div>
        </div>
      )}
    </div>
  );
}