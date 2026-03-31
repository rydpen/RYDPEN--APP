import { useMemo } from "react";
import { Download, Clock, Gauge, TrendingUp, FileText, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GradingRow } from "./types";

interface Props {
  results: GradingRow[];
}

export default function ReportsTab({ results }: Props) {
  const roi = useMemo(() => {
    const manualMinPerPaper = 8;
    const aiMinPerPaper = 0.5;
    const totalManualMin = results.length * manualMinPerPaper;
    const totalAiMin = results.length * aiMinPerPaper;
    const savedMin = totalManualMin - totalAiMin;
    const savedHrs = Math.round(savedMin / 60 * 10) / 10;
    const efficiency = results.length > 0 ? Math.round((1 - aiMinPerPaper / manualMinPerPaper) * 100) : 0;

    // Consistency: std deviation of scores (lower = more consistent)
    const scored = results.filter((r) => r.overall_score !== null);
    const avg = scored.length ? scored.reduce((s, r) => s + (r.overall_score ?? 0), 0) / scored.length : 0;
    const variance = scored.length
      ? scored.reduce((s, r) => s + Math.pow((r.overall_score ?? 0) - avg, 2), 0) / scored.length
      : 0;
    const stdDev = Math.round(Math.sqrt(variance) * 10) / 10;

    // Monthly breakdown
    const months: Record<string, number> = {};
    results.forEach((r) => {
      const m = new Date(r.created_at).toLocaleDateString("en-US", { year: "numeric", month: "short" });
      months[m] = (months[m] || 0) + 1;
    });
    const monthlyData = Object.entries(months).map(([month, count]) => ({ month, count }));

    return { savedHrs, totalManualMin, efficiency, stdDev, avg: Math.round(avg), monthlyData, total: results.length };
  }, [results]);

  const exportCSV = () => {
    const rows = [
      ["Student", "Subject", "Grade Level", "Score", "Grade", "Date"],
      ...results.map((r) => [
        r.assignments?.student_name || "",
        r.assignments?.subject || "",
        r.assignments?.grade_level || "",
        String(r.overall_score ?? ""),
        r.grade || "",
        new Date(r.created_at).toLocaleDateString(),
      ]),
    ];
    const csv = rows.map((row) => row.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rydpen_grading_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportSummaryPDF = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>ROI Report — Rydpen</title>
    <style>
      body{font-family:Arial,sans-serif;max-width:700px;margin:40px auto;padding:20px;color:#222}
      h1{font-size:24px;margin-bottom:4px}
      .kpi{display:inline-block;text-align:center;margin:20px 30px 20px 0;padding:20px;border:1px solid #e5e7eb;border-radius:12px;min-width:140px}
      .kpi .val{font-size:32px;font-weight:bold;color:#1d4ed8}
      .kpi .lab{font-size:12px;color:#666;margin-top:4px}
      table{width:100%;border-collapse:collapse;margin-top:24px}
      th,td{text-align:left;padding:8px 12px;border-bottom:1px solid #e5e7eb;font-size:13px}
      th{font-weight:600;color:#666;font-size:11px;text-transform:uppercase}
      .footer{margin-top:40px;font-size:11px;color:#999;text-align:center}
    </style></head><body>
    <h1>Grading ROI Report</h1>
    <p style="color:#666;font-size:13px">Generated ${new Date().toLocaleDateString()}</p>
    <div style="margin:24px 0">
      <div class="kpi"><div class="val">${roi.savedHrs}h</div><div class="lab">Time Saved</div></div>
      <div class="kpi"><div class="val">${roi.efficiency}%</div><div class="lab">Efficiency Gain</div></div>
      <div class="kpi"><div class="val">${roi.total}</div><div class="lab">Papers Graded</div></div>
      <div class="kpi"><div class="val">${roi.avg}/100</div><div class="lab">Avg Score</div></div>
    </div>
    <h2 style="font-size:16px;margin-top:32px">Monthly Breakdown</h2>
    <table>
      <tr><th>Month</th><th>Papers Graded</th><th>Est. Time Saved</th></tr>
      ${roi.monthlyData.map((m) => `<tr><td>${m.month}</td><td>${m.count}</td><td>${Math.round(m.count * 7.5 / 60 * 10) / 10} hrs</td></tr>`).join("")}
    </table>
    <div class="footer">Powered by Rydpen AI</div>
    </body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 500);
  };

  const roiCards = [
    { icon: Clock, label: "Total Time Saved", value: `${roi.savedHrs}`, suffix: "hours", color: "text-blue-500", bg: "bg-blue-500/10", desc: `vs. ${Math.round(roi.totalManualMin / 60)}hrs manual grading` },
    { icon: Gauge, label: "Efficiency Gain", value: `${roi.efficiency}`, suffix: "%", color: "text-emerald-500", bg: "bg-emerald-500/10", desc: "Faster than manual grading" },
    { icon: TrendingUp, label: "Scoring Consistency", value: `±${roi.stdDev}`, suffix: "pts", color: "text-violet-500", bg: "bg-violet-500/10", desc: "Standard deviation across all scores" },
    { icon: BarChart3, label: "Avg Class Score", value: `${roi.avg}`, suffix: "/100", color: "text-amber-500", bg: "bg-amber-500/10", desc: `Across ${roi.total} graded papers` },
  ];

  return (
    <div className="space-y-6">
      {/* ROI KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {roiCards.map((k) => (
          <div key={k.label} className="rounded-xl border border-border bg-card p-5">
            <div className={`w-8 h-8 rounded-lg ${k.bg} flex items-center justify-center mb-3`}>
              <k.icon size={16} className={k.color} />
            </div>
            <p className="text-2xl font-bold text-foreground leading-none">
              {k.value}
              <span className="text-xs font-normal text-muted-foreground ml-1">{k.suffix}</span>
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">{k.label}</p>
            <p className="text-[10px] text-muted-foreground/70 mt-0.5">{k.desc}</p>
          </div>
        ))}
      </div>

      {/* Monthly breakdown table */}
      {roi.monthlyData.length > 0 && (
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-3 border-b border-border">
            <h3 className="text-sm font-semibold text-foreground">Monthly Activity</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left px-5 py-2 text-[11px] font-semibold text-muted-foreground uppercase">Month</th>
                  <th className="text-left px-5 py-2 text-[11px] font-semibold text-muted-foreground uppercase">Papers</th>
                  <th className="text-left px-5 py-2 text-[11px] font-semibold text-muted-foreground uppercase">Time Saved</th>
                </tr>
              </thead>
              <tbody>
                {roi.monthlyData.map((m) => (
                  <tr key={m.month} className="border-b border-border last:border-0">
                    <td className="px-5 py-2.5 font-medium text-foreground">{m.month}</td>
                    <td className="px-5 py-2.5 text-muted-foreground">{m.count}</td>
                    <td className="px-5 py-2.5 text-muted-foreground">{Math.round(m.count * 7.5 / 60 * 10) / 10} hrs</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Export actions */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-1">Export Reports</h3>
        <p className="text-xs text-muted-foreground mb-4">Download grading data for sharing with administration</p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={exportCSV} variant="outline" className="gap-2">
            <Download size={14} /> Export All Data (CSV)
          </Button>
          <Button onClick={exportSummaryPDF} variant="outline" className="gap-2">
            <FileText size={14} /> ROI Summary (PDF)
          </Button>
        </div>
      </div>

      {results.length === 0 && (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-muted-foreground text-sm">Grade assignments to generate ROI reports.</p>
        </div>
      )}
    </div>
  );
}
