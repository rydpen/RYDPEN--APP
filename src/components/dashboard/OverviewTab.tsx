import { useMemo } from "react";
import { TrendingUp, Award, Users, BookOpen, Clock, Zap } from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { XAxis, YAxis, CartesianGrid, BarChart, Bar } from "recharts";
import type { GradingRow } from "./types";
import IPhoneStackedChart from "./iPhoneStackedChart";
import ClassPerformancePie from "./ClassPerformancePie";
import ClassHealthMap from "./ClassHealthMap";

const chartConfig: ChartConfig = {
  score: { label: "Avg Score", color: "hsl(210, 60%, 55%)" },
  count: { label: "Submissions", color: "hsl(180, 50%, 50%)" },
};

interface Props {
  results: GradingRow[];
}

export default function OverviewTab({ results }: Props) {
  const stats = useMemo(() => {
    const scored = results.filter((r) => r.overall_score !== null);
    const avg = scored.length
      ? Math.round(scored.reduce((s, r) => s + (r.overall_score ?? 0), 0) / scored.length)
      : 0;
    const highest = scored.length ? Math.max(...scored.map((r) => r.overall_score ?? 0)) : 0;
    const uniqueStudents = new Set(results.map((r) => r.assignments?.student_name).filter(Boolean)).size;
    const uniqueSubjects = new Set(results.map((r) => r.assignments?.subject).filter(Boolean)).size;

    // Time saved estimate: ~8 min per paper manually, ~0.5 min with AI
    const timeSavedMin = results.length * 7.5;
    const timeSavedHrs = Math.round(timeSavedMin / 60 * 10) / 10;

    // This week vs last week
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 86400000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 86400000);
    const thisWeek = scored.filter((r) => new Date(r.created_at) >= weekAgo);
    const lastWeek = scored.filter((r) => {
      const d = new Date(r.created_at);
      return d >= twoWeeksAgo && d < weekAgo;
    });
    const thisWeekAvg = thisWeek.length
      ? Math.round(thisWeek.reduce((s, r) => s + (r.overall_score ?? 0), 0) / thisWeek.length)
      : 0;
    const lastWeekAvg = lastWeek.length
      ? Math.round(lastWeek.reduce((s, r) => s + (r.overall_score ?? 0), 0) / lastWeek.length)
      : 0;
    const weekDelta = thisWeekAvg - lastWeekAvg;

    return { avg, highest, total: results.length, uniqueStudents, uniqueSubjects, timeSavedHrs, weekDelta, thisWeekAvg };
  }, [results]);

  const trendData = useMemo(() => {
    if (!results.length) return [];
    const weeks: Record<string, { total: number; count: number }> = {};
    results.forEach((r) => {
      const d = new Date(r.created_at);
      const weekStart = new Date(d);
      weekStart.setDate(d.getDate() - d.getDay());
      const key = weekStart.toISOString().slice(0, 10);
      if (!weeks[key]) weeks[key] = { total: 0, count: 0 };
      weeks[key].count++;
      weeks[key].total += r.overall_score ?? 0;
    });
    return Object.entries(weeks)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([week, v]) => ({
        week: new Date(week).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: Math.round(v.total / v.count),
        count: v.count,
      }));
  }, [results]);

  const subjectData = useMemo(() => {
    const map: Record<string, { total: number; count: number }> = {};
    results.forEach((r) => {
      const subj = r.assignments?.subject || "Other";
      if (!map[subj]) map[subj] = { total: 0, count: 0 };
      map[subj].count++;
      map[subj].total += r.overall_score ?? 0;
    });
    return Object.entries(map)
      .map(([subject, v]) => ({ subject, score: Math.round(v.total / v.count), count: v.count }))
      .sort((a, b) => b.score - a.score);
  }, [results]);

  const gradeDistribution = useMemo(() => {
    const map: Record<string, number> = {};
    results.forEach((r) => {
      const g = r.grade || "N/A";
      map[g] = (map[g] || 0) + 1;
    });
    return Object.entries(map)
      .map(([grade, count]) => ({ grade, count }))
      .sort((a, b) => b.count - a.count);
  }, [results]);

  const kpis = [
    { icon: TrendingUp, label: "Average Score", value: `${stats.avg}`, suffix: "/100", color: "text-blue-500", bg: "bg-blue-500/10" },
    { icon: Award, label: "Highest Score", value: `${stats.highest}`, suffix: "/100", color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { icon: Users, label: "Students", value: `${stats.uniqueStudents}`, suffix: "", color: "text-violet-500", bg: "bg-violet-500/10" },
    { icon: BookOpen, label: "Papers Graded", value: `${stats.total}`, suffix: "", color: "text-amber-500", bg: "bg-amber-500/10" },
    { icon: Clock, label: "Hours Saved", value: `${stats.timeSavedHrs}`, suffix: "hrs", color: "text-rose-500", bg: "bg-rose-500/10" },
    {
      icon: Zap,
      label: "Week Trend",
      value: stats.weekDelta > 0 ? `+${stats.weekDelta}` : `${stats.weekDelta}`,
      suffix: "pts",
      color: stats.weekDelta >= 0 ? "text-emerald-500" : "text-rose-500",
      bg: stats.weekDelta >= 0 ? "bg-emerald-500/10" : "bg-rose-500/10",
    },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border border-border bg-card p-4">
            <div className={`w-8 h-8 rounded-lg ${k.bg} flex items-center justify-center mb-3`}>
              <k.icon size={16} className={k.color} />
            </div>
            <p className="text-2xl font-bold text-foreground leading-none">
              {k.value}
              {k.suffix && <span className="text-xs font-normal text-muted-foreground ml-0.5">{k.suffix}</span>}
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">{k.label}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Score trend */}
        <div className="lg:col-span-2 rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <TrendingUp size={14} /> Score Trend
          </h3>
          {trendData.length > 0 ? (
            <ChartContainer config={chartConfig} className="h-[240px] w-full">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="week" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="score" stroke="var(--color-score)" strokeWidth={2} dot={{ r: 3, fill: "var(--color-score)" }} />
              </LineChart>
            </ChartContainer>
          ) : (
            <p className="text-muted-foreground text-sm py-16 text-center">No data yet</p>
          )}
        </div>

        {/* Grade distribution */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <Award size={14} /> Grade Distribution
          </h3>
          <div className="space-y-3">
            {gradeDistribution.map((g) => {
              const pct = Math.round((g.count / stats.total) * 100);
              return (
                <div key={g.grade}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-foreground">{g.grade}</span>
                    <span className="text-muted-foreground">{g.count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-primary/60 transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {gradeDistribution.length === 0 && (
              <p className="text-muted-foreground text-sm py-8 text-center">No grades yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Subject performance */}
      {subjectData.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <BookOpen size={14} /> Performance by Subject
          </h3>
          <ChartContainer config={chartConfig} className="h-[220px] w-full">
            <BarChart data={subjectData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="subject" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
              <YAxis domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="score" fill="var(--color-score)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ChartContainer>
        </div>
      )}
    </div>
  );
}
