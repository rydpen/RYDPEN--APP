import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Activity } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { GradingRow } from "./types";

interface Props {
  results: GradingRow[];
}

function band(avg: number) {
  if (avg >= 80) return { label: "Excellent", cls: "bg-emerald-500" };
  if (avg >= 60) return { label: "Good", cls: "bg-blue-500" };
  if (avg >= 40) return { label: "Average", cls: "bg-amber-500" };
  return { label: "At-risk", cls: "bg-destructive" };
}

export default function ClassHealthMap({ results }: Props) {
  const students = useMemo(() => {
    const map: Record<string, { scores: number[]; latest: number }> = {};
    results.forEach((r) => {
      const name = r.assignments?.student_name || "Unknown";
      if (!map[name]) map[name] = { scores: [], latest: 0 };
      map[name].scores.push(r.overall_score ?? 0);
      map[name].latest = r.overall_score ?? 0;
    });
    return Object.entries(map)
      .map(([name, d]) => ({
        name,
        avg: Math.round(d.scores.reduce((a, b) => a + b, 0) / d.scores.length),
        latest: d.latest,
        count: d.scores.length,
      }))
      .sort((a, b) => a.avg - b.avg);
  }, [results]);

  if (!students.length) return null;

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Activity size={14} /> Class Health Map
        </h3>
        <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-emerald-500" /> ≥80</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-500" /> 60–79</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-amber-500" /> 40–59</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-destructive" /> &lt;40</span>
        </div>
      </div>

      <TooltipProvider delayDuration={100}>
        <div className="grid grid-cols-6 sm:grid-cols-10 md:grid-cols-14 lg:grid-cols-18 gap-1.5">
          {students.map((s) => {
            const b = band(s.avg);
            return (
              <Tooltip key={s.name}>
                <TooltipTrigger asChild>
                  <Link
                    to={`/dashboard/student/${encodeURIComponent(s.name)}`}
                    className={`aspect-square rounded-md ${b.cls} hover:ring-2 hover:ring-foreground/40 transition-all cursor-pointer`}
                  />
                </TooltipTrigger>
                <TooltipContent>
                  <div className="text-xs">
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-muted-foreground">Avg {s.avg}% · Last {s.latest}% · {s.count} papers</p>
                    <p className="text-[10px] mt-0.5">{b.label}</p>
                  </div>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </TooltipProvider>

      <p className="text-[10px] text-muted-foreground mt-3">
        {students.length} students · Click any tile to drill down
      </p>
    </div>
  );
}