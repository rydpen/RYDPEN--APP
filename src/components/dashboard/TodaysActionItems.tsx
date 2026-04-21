import { useMemo } from "react";
import { AlertTriangle, TrendingDown, FileClock, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import type { GradingRow } from "./types";

interface Props {
  results: GradingRow[];
}

export default function TodaysActionItems({ results }: Props) {
  const items = useMemo(() => {
    // Group results by student
    const byStudent: Record<string, { scores: number[]; latest: number; latestDate: Date }> = {};
    results.forEach((r) => {
      const name = r.assignments?.student_name || "Unknown";
      if (!byStudent[name]) byStudent[name] = { scores: [], latest: 0, latestDate: new Date(0) };
      const score = r.overall_score ?? 0;
      byStudent[name].scores.push(score);
      const d = new Date(r.created_at);
      if (d > byStudent[name].latestDate) {
        byStudent[name].latestDate = d;
        byStudent[name].latest = score;
      }
    });

    const atRisk: string[] = [];
    const dropped: string[] = [];
    Object.entries(byStudent).forEach(([name, d]) => {
      const avg = d.scores.reduce((a, b) => a + b, 0) / d.scores.length;
      if (avg < 50) atRisk.push(name);
      if (d.scores.length >= 2 && d.latest < avg - 10) dropped.push(name);
    });

    // Recent activity gap
    const lastDate = results.length
      ? new Date(Math.max(...results.map((r) => new Date(r.created_at).getTime())))
      : null;
    const daysSinceLast = lastDate
      ? Math.floor((Date.now() - lastDate.getTime()) / 86400000)
      : null;

    // Suggested next action (rule-based)
    let suggestion = "Grade your first assignment to see insights here.";
    if (atRisk.length >= 3) suggestion = `Review ${atRisk.length} at-risk students — consider parent outreach`;
    else if (atRisk.length > 0) suggestion = `Check on ${atRisk.slice(0, 2).join(", ")} — performing below 50%`;
    else if (dropped.length > 0) suggestion = `${dropped[0]}'s last score dropped sharply — review their paper`;
    else if (daysSinceLast !== null && daysSinceLast > 3) suggestion = `${daysSinceLast} days since last grading — keep momentum going`;
    else if (results.length > 0) suggestion = "Class is on track — great work this week";

    return { atRisk, dropped, daysSinceLast, suggestion };
  }, [results]);

  const cards = [
    {
      icon: AlertTriangle,
      label: "At-risk students",
      value: items.atRisk.length,
      detail: items.atRisk.slice(0, 2).join(", ") || "None — class healthy",
      tone: items.atRisk.length > 0 ? "danger" : "good",
    },
    {
      icon: TrendingDown,
      label: "Recent score drops",
      value: items.dropped.length,
      detail: items.dropped[0] ? `Latest: ${items.dropped[0]}` : "No drops detected",
      tone: items.dropped.length > 0 ? "warn" : "good",
    },
    {
      icon: FileClock,
      label: "Last activity",
      value: items.daysSinceLast === null ? "—" : items.daysSinceLast === 0 ? "Today" : `${items.daysSinceLast}d`,
      detail: items.daysSinceLast !== null && items.daysSinceLast > 5 ? "Time to grade more" : "Recent",
      tone: items.daysSinceLast !== null && items.daysSinceLast > 5 ? "warn" : "neutral",
    },
  ] as const;

  const toneClass = (t: string) =>
    t === "danger"
      ? "text-destructive bg-destructive/10"
      : t === "warn"
      ? "text-amber-600 bg-amber-500/10"
      : t === "good"
      ? "text-emerald-600 bg-emerald-500/10"
      : "text-muted-foreground bg-muted";

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 mb-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
            <Sparkles size={14} className="text-primary" /> Today's Action Items
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">{items.suggestion}</p>
        </div>
        <Link to="/grade" className="text-[11px] text-primary hover:underline shrink-0 ml-2">
          Take action →
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-background/50 p-3">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center mb-2 ${toneClass(c.tone)}`}>
              <c.icon size={14} />
            </div>
            <p className="text-lg font-bold text-foreground leading-none">{c.value}</p>
            <p className="text-[10px] text-muted-foreground mt-1 truncate">{c.label}</p>
            <p className="text-[10px] text-muted-foreground/70 mt-0.5 truncate" title={c.detail}>
              {c.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}