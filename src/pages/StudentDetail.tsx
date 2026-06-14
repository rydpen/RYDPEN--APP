import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, TrendingUp, TrendingDown, AlertTriangle, BookOpen, Calendar, Target } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Area, AreaChart, BarChart, Bar } from "recharts";
import StudentNotesCard from "@/components/dashboard/StudentNotesCard";

interface AssignmentRow {
  id: string;
  overall_score: number | null;
  grade: string | null;
  created_at: string;
  summary: string | null;
  strengths: string[] | null;
  weaknesses: string[] | null;
  assignments: {
    title: string;
    subject: string | null;
    student_name: string | null;
    grade_level: string | null;
  } | null;
}

const scoreChartConfig: ChartConfig = {
  score: { label: "Score", color: "hsl(221, 39%, 25%)" },
};

const subjectChartConfig: ChartConfig = {
  avg: { label: "Average", color: "hsl(221, 39%, 25%)" },
};

const AT_RISK_THRESHOLD = 50;

export default function StudentDetail() {
  const { name } = useParams<{ name: string }>();
  const { user } = useAuth();
  const [results, setResults] = useState<AssignmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const decodedName = decodeURIComponent(name || "");

  useEffect(() => {
    if (!user || !decodedName) return;
    const load = async () => {
      try {
        const timeout = setTimeout(() => {
          console.warn("StudentDetail data load timeout");
          setResults([]);
          setLoading(false);
        }, 10000);

        const { data, error } = await supabase
          .from("grading_results")
          .select("id, overall_score, grade, created_at, summary, strengths, weaknesses, assignments(title, subject, student_name, grade_level)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true });

        clearTimeout(timeout);
        if (error) throw error;

        const filtered = (data as AssignmentRow[] | null)?.filter(
          (r) => (r.assignments?.student_name || "Unknown") === decodedName
        ) || [];
        setResults(filtered);
      } catch (err) {
        console.error("Failed to load student detail:", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, decodedName]);

  const stats = useMemo(() => {
    if (!results.length) return null;
    const scores = results.map((r) => r.overall_score ?? 0);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const best = Math.max(...scores);
    const worst = Math.min(...scores);
    const mid = Math.floor(scores.length / 2);
    const firstHalf = scores.slice(0, mid || 1);
    const secondHalf = scores.slice(mid);
    const trend = Math.round(
      secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length -
      firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length
    );
    const atRisk = avg < AT_RISK_THRESHOLD || (trend < -10 && scores.length >= 2);

    // Score progression data
    const progression = results.map((r, i) => ({
      label: new Date(r.created_at).toLocaleDateString("en", { month: "short", day: "numeric" }),
      score: r.overall_score ?? 0,
    }));

    // Subject breakdown
    const subjectMap: Record<string, number[]> = {};
    results.forEach((r) => {
      const subj = r.assignments?.subject || "General";
      if (!subjectMap[subj]) subjectMap[subj] = [];
      subjectMap[subj].push(r.overall_score ?? 0);
    });
    const subjects = Object.entries(subjectMap).map(([name, scores]) => ({
      name,
      avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
      count: scores.length,
    }));

    return { avg, best, worst, trend, atRisk, progression, subjects, total: results.length };
  }, [results]);

  if (loading) {
    return (
      <div className="min-h-screen pt-28 pb-24 flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <div className="w-4 h-4 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
          Loading student data...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/dashboard">
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
              <ArrowLeft size={16} />
            </Button>
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-foreground truncate">{decodedName}</h1>
              {stats?.atRisk && (
                <Badge variant="destructive" className="text-[10px] px-1.5 py-0 shrink-0">
                  <AlertTriangle size={10} className="mr-0.5" /> AT RISK
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {stats ? `${stats.total} assignments · Avg ${stats.avg}%` : "No data"}
            </p>
          </div>
        </div>

        {!stats ? (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <p className="text-muted-foreground text-sm">No grading data found for this student.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* KPI tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <KpiTile icon={Target} label="Average" value={`${stats.avg}%`} sub={stats.avg >= 70 ? "On track" : "Needs attention"} />
              <KpiTile icon={TrendingUp} label="Best Score" value={`${stats.best}%`} sub="Highest achieved" />
              <KpiTile icon={TrendingDown} label="Lowest Score" value={`${stats.worst}%`} sub="Room to grow" />
              <KpiTile
                icon={stats.trend >= 0 ? TrendingUp : TrendingDown}
                label="Trend"
                value={`${stats.trend > 0 ? "+" : ""}${stats.trend}`}
                sub={stats.trend >= 0 ? "Improving" : "Declining"}
                alert={stats.trend < -10}
              />
            </div>

            {/* Score progression chart */}
            <div className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-sm font-semibold text-foreground mb-3">Score Progression</h2>
              <ChartContainer config={scoreChartConfig} className="h-[220px] w-full">
                <AreaChart data={stats.progression}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(221, 39%, 25%)" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="hsl(221, 39%, 25%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="label" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="score" stroke="hsl(221, 39%, 25%)" strokeWidth={2} fill="url(#scoreGrad)" dot={{ r: 3, fill: "hsl(221, 39%, 25%)" }} />
                </AreaChart>
              </ChartContainer>
            </div>

            {/* Subject breakdown */}
            {stats.subjects.length > 1 && (
              <div className="rounded-xl border border-border bg-card p-4">
                <h2 className="text-sm font-semibold text-foreground mb-3">Performance by Subject</h2>
                <ChartContainer config={subjectChartConfig} className="h-[180px] w-full">
                  <BarChart data={stats.subjects}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                    <YAxis domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="avg" fill="hsl(221, 39%, 25%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              </div>
            )}

            {/* Assignments table */}
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="px-4 py-3 border-b border-border">
                <h2 className="text-sm font-semibold text-foreground">All Graded Assignments</h2>
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Assignment</TableHead>
                    <TableHead className="text-xs hidden sm:table-cell">Subject</TableHead>
                    <TableHead className="text-xs hidden sm:table-cell">Date</TableHead>
                    <TableHead className="text-xs text-right">Score</TableHead>
                    <TableHead className="text-xs text-right">Grade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[...results].reverse().map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="text-xs font-medium text-foreground max-w-[180px] truncate">
                        {r.assignments?.title || "Untitled"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground hidden sm:table-cell">
                        {r.assignments?.subject || "—"}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground hidden sm:table-cell">
                        {new Date(r.created_at).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={`text-xs font-bold ${(r.overall_score ?? 0) >= 70 ? "text-emerald-600" : (r.overall_score ?? 0) >= 50 ? "text-amber-600" : "text-destructive"}`}>
                          {r.overall_score ?? 0}%
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="text-[10px] px-1.5">{r.grade || "—"}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Strengths & Weaknesses summary */}
            <StrengthsWeaknesses results={results} />

            {/* Quick teacher notes */}
            <StudentNotesCard studentName={decodedName} />
          </div>
        )}
      </div>
    </div>
  );
}

function KpiTile({ icon: Icon, label, value, sub, alert }: { icon: any; label: string; value: string; sub: string; alert?: boolean }) {
  return (
    <div className={`rounded-xl border bg-card p-3 ${alert ? "border-destructive/30" : "border-border"}`}>
      <div className="flex items-center gap-1.5 mb-1">
        <Icon size={12} className={alert ? "text-destructive" : "text-muted-foreground"} />
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-lg font-bold ${alert ? "text-destructive" : "text-foreground"}`}>{value}</p>
      <p className="text-[10px] text-muted-foreground">{sub}</p>
    </div>
  );
}

function StrengthsWeaknesses({ results }: { results: AssignmentRow[] }) {
  const allStrengths: Record<string, number> = {};
  const allWeaknesses: Record<string, number> = {};

  results.forEach((r) => {
    r.strengths?.forEach((s) => { allStrengths[s] = (allStrengths[s] || 0) + 1; });
    r.weaknesses?.forEach((w) => { allWeaknesses[w] = (allWeaknesses[w] || 0) + 1; });
  });

  const topStrengths = Object.entries(allStrengths).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topWeaknesses = Object.entries(allWeaknesses).sort((a, b) => b[1] - a[1]).slice(0, 5);

  if (!topStrengths.length && !topWeaknesses.length) return null;

  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {topStrengths.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold text-foreground mb-2">💪 Recurring Strengths</h3>
          <ul className="space-y-1.5">
            {topStrengths.map(([s, count]) => (
              <li key={s} className="flex items-start gap-2 text-xs text-muted-foreground">
                <span className="text-emerald-500 mt-0.5">●</span>
                <span className="flex-1">{s}</span>
                <Badge variant="secondary" className="text-[9px] px-1">{count}×</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
      {topWeaknesses.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4">
          <h3 className="text-sm font-semibold text-foreground mb-2">⚠️ Areas for Improvement</h3>
          <ul className="space-y-1.5">
            {topWeaknesses.map(([w, count]) => (
              <li key={w} className="flex items-start gap-2 text-xs text-muted-foreground">
                <span className="text-amber-500 mt-0.5">●</span>
                <span className="flex-1">{w}</span>
                <Badge variant="secondary" className="text-[9px] px-1">{count}×</Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
