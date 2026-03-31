import { useMemo, useState } from "react";
import { AlertTriangle, TrendingDown, TrendingUp, Search, ChevronDown, ChevronUp, Mail, Loader2, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Progress } from "@/components/ui/progress";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis } from "recharts";
import type { GradingRow } from "./types";

const miniChartConfig: ChartConfig = {
  score: { label: "Score", color: "hsl(210, 60%, 55%)" },
};

interface StudentData {
  name: string;
  submissions: number;
  avgScore: number;
  trend: number; // delta from first half to second half
  lastScore: number;
  atRisk: boolean;
  scores: { idx: string; score: number }[];
}

interface Props {
  results: GradingRow[];
}

const AT_RISK_THRESHOLD = 50;

export default function StudentsTab({ results }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [sendingAlert, setSendingAlert] = useState(false);

  const students = useMemo(() => {
    const map: Record<string, GradingRow[]> = {};
    results.forEach((r) => {
      const name = r.assignments?.student_name || "Unknown";
      if (!map[name]) map[name] = [];
      map[name].push(r);
    });

    return Object.entries(map)
      .map(([name, rows]): StudentData => {
        const sorted = [...rows].sort((a, b) => a.created_at.localeCompare(b.created_at));
        const scores = sorted.map((r, i) => ({
          idx: `${i + 1}`,
          score: r.overall_score ?? 0,
        }));
        const avg = Math.round(scores.reduce((s, c) => s + c.score, 0) / scores.length);
        const mid = Math.floor(scores.length / 2);
        const firstHalf = scores.slice(0, mid || 1);
        const secondHalf = scores.slice(mid);
        const firstAvg = firstHalf.reduce((s, c) => s + c.score, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((s, c) => s + c.score, 0) / secondHalf.length;
        const trend = Math.round(secondAvg - firstAvg);
        const lastScore = scores[scores.length - 1]?.score ?? 0;
        const atRisk = avg < AT_RISK_THRESHOLD || (trend < -10 && scores.length >= 2);

        return { name, submissions: rows.length, avgScore: avg, trend, lastScore, atRisk, scores };
      })
      .sort((a, b) => {
        if (a.atRisk !== b.atRisk) return a.atRisk ? -1 : 1;
        return a.avgScore - b.avgScore;
      });
  }, [results]);

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const atRiskCount = students.filter((s) => s.atRisk).length;

  return (
    <div className="space-y-4">
      {/* Alert banner */}
      {atRiskCount > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3">
          <AlertTriangle size={18} className="text-destructive shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-foreground">
              {atRiskCount} student{atRiskCount > 1 ? "s" : ""} flagged as at-risk
            </p>
            <p className="text-xs text-muted-foreground">
              Scoring below {AT_RISK_THRESHOLD}% average or showing significant decline
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-xs shrink-0 border-destructive/30 text-destructive hover:bg-destructive/10"
            disabled={sendingAlert}
            onClick={async () => {
              if (!user?.email) return;
              setSendingAlert(true);
              try {
                const atRiskStudents = students.filter((s) => s.atRisk).map((s) => ({
                  name: s.name,
                  avgScore: s.avgScore,
                  trend: `${s.trend > 0 ? "+" : ""}${s.trend} pts`,
                }));

                const profileRes = await supabase.from("profiles").select("display_name").eq("user_id", user.id).single();

                await supabase.functions.invoke("send-transactional-email", {
                  body: {
                    templateName: "at-risk-alert",
                    recipientEmail: user.email,
                    idempotencyKey: `at-risk-${user.id}-${new Date().toISOString().slice(0, 10)}`,
                    templateData: {
                      teacherName: profileRes.data?.display_name || user.email.split("@")[0],
                      totalAtRisk: atRiskStudents.length,
                      students: atRiskStudents.slice(0, 10),
                    },
                  },
                });

                toast({ title: "Alert sent!", description: `At-risk report emailed to ${user.email}` });
              } catch (err: any) {
                toast({ title: "Failed to send", description: err.message, variant: "destructive" });
              } finally {
                setSendingAlert(false);
              }
            }}
          >
            {sendingAlert ? <Loader2 size={13} className="animate-spin" /> : <Mail size={13} />}
            Email Report
          </Button>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search students..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-card border-border"
        />
      </div>

      {/* Student list */}
      <div className="space-y-2">
        {filtered.map((s) => (
          <div key={s.name} className="rounded-xl border border-border bg-card overflow-hidden">
            <button
              onClick={() => setExpanded(expanded === s.name ? null : s.name)}
              className="w-full px-4 py-3 flex items-center gap-3 hover:bg-accent/30 transition-colors text-left"
            >
              {/* Status indicator */}
              <div className={`w-2 h-2 rounded-full shrink-0 ${s.atRisk ? "bg-destructive animate-pulse" : "bg-emerald-500"}`} />

              {/* Name & badges */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground truncate">{s.name}</span>
                  {s.atRisk && (
                    <Badge variant="destructive" className="text-[10px] px-1.5 py-0">AT RISK</Badge>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">{s.submissions} submission{s.submissions > 1 ? "s" : ""}</p>
              </div>

              {/* Score */}
              <div className="text-right shrink-0">
                <p className="text-lg font-bold text-foreground">{s.avgScore}</p>
                <div className="flex items-center gap-0.5 justify-end">
                  {s.trend >= 0 ? (
                    <TrendingUp size={11} className="text-emerald-500" />
                  ) : (
                    <TrendingDown size={11} className="text-destructive" />
                  )}
                  <span className={`text-[10px] font-medium ${s.trend >= 0 ? "text-emerald-500" : "text-destructive"}`}>
                    {s.trend > 0 ? "+" : ""}{s.trend}
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-20 shrink-0 hidden sm:block">
                <Progress value={s.avgScore} className="h-1.5" />
              </div>

              {expanded === s.name ? <ChevronUp size={14} className="text-muted-foreground" /> : <ChevronDown size={14} className="text-muted-foreground" />}
            </button>

            {/* Expanded detail */}
            {expanded === s.name && (
              <div className="px-4 pb-4 border-t border-border">
                {s.scores.length > 1 && (
                  <>
                    <p className="text-xs text-muted-foreground mt-3 mb-2">Score progression</p>
                    <ChartContainer config={miniChartConfig} className="h-[120px] w-full">
                      <LineChart data={s.scores}>
                        <XAxis dataKey="idx" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 9 }} />
                        <YAxis domain={[0, 100]} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 9 }} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line type="monotone" dataKey="score" stroke="var(--color-score)" strokeWidth={2} dot={{ r: 3, fill: "var(--color-score)" }} />
                      </LineChart>
                    </ChartContainer>
                  </>
                )}
                <Link to={`/dashboard/student/${encodeURIComponent(s.name)}`}>
                  <Button variant="outline" size="sm" className="mt-3 gap-1.5 text-xs w-full">
                    <ExternalLink size={12} /> View Full Profile
                  </Button>
                </Link>
              </div>
            )}
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="rounded-xl border border-border bg-card p-8 text-center">
            <p className="text-muted-foreground text-sm">
              {students.length === 0 ? "No student data yet. Grade assignments with student names to see progress here." : "No students match your search."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
