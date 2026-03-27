import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { BarChart3, TrendingUp, Users, Award, BookOpen } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  ResponsiveContainer,
} from "recharts";

interface GradingRow {
  id: string;
  overall_score: number | null;
  grade: string | null;
  created_at: string;
  assignments: {
    title: string;
    subject: string | null;
    student_name: string | null;
    grade_level: string | null;
  } | null;
}

const chartConfig: ChartConfig = {
  score: { label: "Avg Score", color: "hsl(210, 60%, 55%)" },
  count: { label: "Submissions", color: "hsl(180, 50%, 50%)" },
};

const Analytics = () => {
  const { user } = useAuth();
  const [results, setResults] = useState<GradingRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await supabase
        .from("grading_results")
        .select("id, overall_score, grade, created_at, assignments(title, subject, student_name, grade_level)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true });
      setResults((data as any) || []);
      setLoading(false);
    };
    load();
  }, [user]);

  // --- derived stats ---
  const stats = useMemo(() => {
    const scored = results.filter((r) => r.overall_score !== null);
    const avg = scored.length
      ? Math.round(scored.reduce((s, r) => s + (r.overall_score ?? 0), 0) / scored.length)
      : 0;
    const highest = scored.length ? Math.max(...scored.map((r) => r.overall_score ?? 0)) : 0;
    const uniqueStudents = new Set(results.map((r) => r.assignments?.student_name).filter(Boolean)).size;
    const uniqueSubjects = new Set(results.map((r) => r.assignments?.subject).filter(Boolean)).size;
    return { avg, highest, total: results.length, uniqueStudents, uniqueSubjects };
  }, [results]);

  // --- trend over time (group by week) ---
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

  // --- subject performance ---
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

  // --- grade distribution ---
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

  if (loading) {
    return (
      <div className="min-h-screen pt-28 pb-24 flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container mx-auto px-6 max-w-5xl">
        <ScrollReveal>
          <div className="text-center mb-10">
            <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">Analytics</p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground">
              Grading Insights
            </h1>
          </div>
        </ScrollReveal>

        {results.length === 0 ? (
          <ScrollReveal>
            <div className="glass-card rounded-2xl p-12 text-center">
              <BarChart3 size={48} className="mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground">No grading data yet. Grade some assignments to see analytics here.</p>
            </div>
          </ScrollReveal>
        ) : (
          <>
            {/* Stat cards */}
            <ScrollReveal>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                {[
                  { icon: TrendingUp, label: "Avg Score", value: `${stats.avg}/100`, color: "text-blue-400" },
                  { icon: Award, label: "Highest", value: `${stats.highest}/100`, color: "text-emerald-400" },
                  { icon: Users, label: "Students", value: stats.uniqueStudents, color: "text-purple-400" },
                  { icon: BookOpen, label: "Graded", value: stats.total, color: "text-amber-400" },
                ].map((s) => (
                  <div key={s.label} className="glass-card rounded-2xl p-5 text-center">
                    <s.icon size={20} className={`mx-auto mb-2 ${s.color}`} />
                    <p className="text-2xl font-bold text-foreground">{s.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            {/* Score trend line chart */}
            <ScrollReveal>
              <div className="glass-card rounded-2xl p-6 mb-8">
                <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                  <TrendingUp size={16} /> Score Trend Over Time
                </h3>
                <ChartContainer config={chartConfig} className="h-[280px] w-full">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="week" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="var(--color-score)"
                      strokeWidth={2}
                      dot={{ r: 4, fill: "var(--color-score)" }}
                    />
                  </LineChart>
                </ChartContainer>
              </div>
            </ScrollReveal>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Subject performance bar chart */}
              <ScrollReveal>
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                    <BookOpen size={16} /> Performance by Subject
                  </h3>
                  {subjectData.length > 0 ? (
                    <ChartContainer config={chartConfig} className="h-[250px] w-full">
                      <BarChart data={subjectData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="subject" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                        <YAxis domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="score" fill="var(--color-score)" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ChartContainer>
                  ) : (
                    <p className="text-muted-foreground text-sm text-center py-8">No subject data available</p>
                  )}
                </div>
              </ScrollReveal>

              {/* Grade distribution */}
              <ScrollReveal>
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Award size={16} /> Grade Distribution
                  </h3>
                  <div className="space-y-3">
                    {gradeDistribution.map((g) => {
                      const pct = Math.round((g.count / stats.total) * 100);
                      return (
                        <div key={g.grade}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-foreground">{g.grade}</span>
                            <span className="text-muted-foreground">{g.count} ({pct}%)</span>
                          </div>
                          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-blue-500/70 transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Analytics;
