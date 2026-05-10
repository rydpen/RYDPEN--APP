import { useMemo, useState, useRef, useEffect } from "react";
import { Plus, Trash2, Sparkles, Loader2, Save, Zap, ClipboardPaste, FileSpreadsheet, Download, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useActiveClass } from "@/contexts/ActiveClassContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";
import * as XLSX from "xlsx";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";

type Row = { id: string; name: string; score: string; comment: string };

const blankRow = (): Row => ({
  id: crypto.randomUUID(),
  name: "",
  score: "",
  comment: "",
});

const QuickAnalysis = () => {
  const { user } = useAuth();
  const { classes, activeClassId, setActiveClassId } = useActiveClass();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [maxScore, setMaxScore] = useState(100);
  const [passMark, setPassMark] = useState(50);
  const [classId, setClassId] = useState<string | null>(activeClassId);
  const [rows, setRows] = useState<Row[]>(() => Array.from({ length: 6 }, blankRow));

  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aiText, setAiText] = useState("");
  const [stats, setStats] = useState<any>(null);
  const [saved, setSaved] = useState(false);
  const [savedAssessmentId, setSavedAssessmentId] = useState<string | null>(null);

  // Import dialog state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importDialog, setImportDialog] = useState<null | {
    fileName: string;
    sheets: string[];
    selectedSheet: string;
    workbook: XLSX.WorkBook;
    headers: string[];
    rowsPreview: any[][];
    nameCol: number;
    scoreCol: number;
    commentCol: number;
    append: boolean;
  }>(null);

  const nameRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => setClassId(activeClassId), [activeClassId]);

  const validRows = useMemo(
    () =>
      rows.filter((r) => r.name.trim() && r.score.trim() && !isNaN(Number(r.score))),
    [rows]
  );

  const updateRow = (id: string, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const addRow = () => setRows((rs) => [...rs, blankRow()]);
  const removeRow = (id: string) =>
    setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.id !== id) : rs));

  const handlePaste = (e: React.ClipboardEvent, startIdx: number) => {
    const text = e.clipboardData.getData("text");
    if (!text.includes("\t") && !text.includes("\n")) return;
    e.preventDefault();
    const lines = text.split(/\r?\n/).filter((l) => l.trim());
    setRows((rs) => {
      const next = [...rs];
      lines.forEach((line, i) => {
        const cells = line.split("\t");
        const target = startIdx + i;
        const row: Row = next[target] || blankRow();
        row.name = (cells[0] || "").trim().slice(0, 80);
        row.score = (cells[1] || "").trim();
        row.comment = (cells[2] || "").trim().slice(0, 200);
        next[target] = row;
      });
      return next;
    });
    toast({ title: `Pasted ${lines.length} rows` });
  };

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (idx === rows.length - 1) addRow();
      setTimeout(() => {
        const nextRow = rows[idx + 1] || rows[rows.length];
        if (nextRow) nameRefs.current[nextRow.id]?.focus();
      }, 0);
    }
  };

  // ─── Excel/CSV import ────────────────────────────────────────────
  const guessCol = (headers: string[], keys: string[]) => {
    const lower = headers.map((h) => (h || "").toString().trim().toLowerCase());
    for (const k of keys) {
      const i = lower.findIndex((h) => h === k || h.includes(k));
      if (i >= 0) return i;
    }
    return -1;
  };

  const loadSheet = (workbook: XLSX.WorkBook, sheetName: string) => {
    const ws = workbook.Sheets[sheetName];
    const aoa = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1, blankrows: false, defval: "" });
    const headers = (aoa[0] || []).map((h: any) => (h ?? "").toString());
    const rowsPreview = aoa.slice(1, 6);
    const nameCol = guessCol(headers, ["name", "student", "learner", "pupil"]);
    const scoreCol = guessCol(headers, ["score", "marks", "mark", "result", "%"]);
    const commentCol = guessCol(headers, ["comment", "remark", "feedback", "note"]);
    return {
      headers,
      rowsPreview,
      nameCol: nameCol >= 0 ? nameCol : 0,
      scoreCol: scoreCol >= 0 ? scoreCol : Math.min(1, headers.length - 1),
      commentCol,
    };
  };

  const onPickFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max 10 MB", variant: "destructive" });
      return;
    }
    try {
      const buf = await file.arrayBuffer();
      const workbook = XLSX.read(buf, { type: "array" });
      const sheets = workbook.SheetNames;
      if (sheets.length === 0) throw new Error("No sheets found");
      const first = sheets[0];
      const meta = loadSheet(workbook, first);
      setImportDialog({
        fileName: file.name,
        sheets,
        selectedSheet: first,
        workbook,
        ...meta,
        append: false,
      });
    } catch (err: any) {
      toast({ title: "Could not read file", description: err.message, variant: "destructive" });
    }
  };

  const changeImportSheet = (sheetName: string) => {
    if (!importDialog) return;
    const meta = loadSheet(importDialog.workbook, sheetName);
    setImportDialog({ ...importDialog, selectedSheet: sheetName, ...meta });
  };

  const confirmImport = () => {
    if (!importDialog) return;
    const ws = importDialog.workbook.Sheets[importDialog.selectedSheet];
    const aoa = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1, blankrows: false, defval: "" });
    const dataRows = aoa.slice(1);
    const { nameCol, scoreCol, commentCol } = importDialog;
    const cap = 300;
    let imported: Row[] = dataRows
      .map((r) => {
        const name = (r[nameCol] ?? "").toString().trim().slice(0, 80);
        const score = (r[scoreCol] ?? "").toString().trim();
        const comment = commentCol >= 0 ? (r[commentCol] ?? "").toString().trim().slice(0, 200) : "";
        if (!name && !score) return null;
        return { id: crypto.randomUUID(), name, score, comment };
      })
      .filter(Boolean) as Row[];
    const overflow = imported.length > cap;
    if (overflow) imported = imported.slice(0, cap);
    setRows((prev) => (importDialog.append ? [...prev.filter((r) => r.name || r.score), ...imported] : imported.length ? imported : prev));
    setImportDialog(null);
    toast({
      title: `Imported ${imported.length} rows`,
      description: overflow ? `Capped at ${cap}` : `From ${importDialog.fileName}`,
    });
  };

  // ─── Export to Excel ─────────────────────────────────────────────
  const exportToExcel = () => {
    if (!stats) return;
    const wb = XLSX.utils.book_new();

    const scoresSheet = [
      ["Name", "Raw", "Out of", "%", "Status", "Comment"],
      ...validRows.map((r) => {
        const pct = Math.round((Number(r.score) / maxScore) * 100);
        return [
          r.name,
          Number(r.score),
          maxScore,
          pct,
          pct >= passMark ? "Pass" : "At risk",
          r.comment || "",
        ];
      }),
    ];
    const ws1 = XLSX.utils.aoa_to_sheet(scoresSheet);
    ws1["!cols"] = [{ wch: 24 }, { wch: 8 }, { wch: 8 }, { wch: 6 }, { wch: 10 }, { wch: 40 }];
    XLSX.utils.book_append_sheet(wb, ws1, "Scores");

    const summarySheet: any[][] = [
      ["Assessment", title],
      ["Subject", subject || ""],
      ["Students", stats.total],
      ["Class average %", stats.avg],
      ["Pass rate %", stats.passRate],
      ["Pass mark %", passMark],
      ["Max score", maxScore],
      [],
      ["Top performers"],
      ...stats.top.map((s: any) => [s.name, s.pct]),
      [],
      ["Needs attention"],
      ...stats.bottom.map((s: any) => [s.name, s.pct]),
      [],
      ["Score distribution"],
      ["Bucket", "Count"],
      ...stats.distribution.map((b: any) => [b.label, b.count]),
    ];
    const ws2 = XLSX.utils.aoa_to_sheet(summarySheet);
    ws2["!cols"] = [{ wch: 28 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, ws2, "Summary");

    const insightsSheet = [["Rydpen AI insights"], ...((aiText || "").split("\n").map((l) => [l]))];
    const ws3 = XLSX.utils.aoa_to_sheet(insightsSheet);
    ws3["!cols"] = [{ wch: 100 }];
    XLSX.utils.book_append_sheet(wb, ws3, "AI insights");

    const safe = (title || "rydpen-analysis").replace(/[^\w\-]+/g, "_").slice(0, 60);
    XLSX.writeFile(wb, `${safe}-rydpen-analysis.xlsx`);
    toast({ title: "Excel file downloaded" });
  };

  // ─── Discuss in Rydpen AI ────────────────────────────────────────
  const discussInAi = async () => {
    if (!stats) return;
    let assessmentId = savedAssessmentId;
    if (!assessmentId && user) {
      // Persist a lightweight quick_assessment so AI can reference it
      try {
        const { data } = await supabase
          .from("quick_assessments")
          .insert({
            user_id: user.id,
            class_id: classId,
            title: title.trim() || "Quick assessment",
            subject: subject.trim() || null,
            max_score: maxScore,
            pass_mark: passMark,
            ai_summary: { text: aiText, stats, scores: validRows },
          })
          .select()
          .single();
        if (data?.id) {
          assessmentId = data.id;
          setSavedAssessmentId(data.id);
        }
      } catch (e) {
        console.warn("Could not persist quick assessment:", e);
      }
    }

    const className = classes.find((c) => c.id === classId)?.name;
    const summaryLines = [
      `I just ran a Quick Analysis I'd like to discuss with you.`,
      ``,
      `**Assessment:** ${title || "Untitled"}${subject ? ` (${subject})` : ""}`,
      className ? `**Class:** ${className}` : "",
      `**Students:** ${stats.total} · **Class avg:** ${stats.avg}% · **Pass rate:** ${stats.passRate}% · **At risk:** ${stats.atRisk.length}`,
      ``,
      `**Scores:**`,
      ...validRows.map((r) => `- ${r.name}: ${r.score}/${maxScore} (${Math.round((Number(r.score) / maxScore) * 100)}%)${r.comment ? ` — ${r.comment}` : ""}`),
      ``,
      `Help me dig deeper — suggest groupings, intervention plans, or draft parent messages for at-risk students.`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      sessionStorage.setItem("rydpen_seed_prompt", summaryLines);
    } catch {}
    navigate("/grade");
  };

  const analyze = async () => {
    if (!title.trim()) {
      toast({ title: "Add a title first", variant: "destructive" });
      return;
    }
    if (validRows.length < 2) {
      toast({ title: "Add at least 2 students with scores", variant: "destructive" });
      return;
    }
    setAnalyzing(true);
    setSaved(false);
    try {
      const { data, error } = await supabase.functions.invoke("quick-analyze", {
        body: {
          title: title.trim(),
          subject: subject.trim() || undefined,
          maxScore,
          passMark,
          scores: validRows.map((r) => ({
            name: r.name.trim(),
            score: Number(r.score),
            comment: r.comment.trim() || undefined,
          })),
        },
      });
      if (error) throw error;
      setAiText(data.text || "");
      setStats(data.stats || null);
    } catch (e: any) {
      toast({ title: "Analysis failed", description: e.message, variant: "destructive" });
    } finally {
      setAnalyzing(false);
    }
  };

  const saveToDashboard = async () => {
    if (!user || !stats) return;
    setSaving(true);
    try {
      // 1. Create assignment row tagged manual
      const { data: assignment, error: aErr } = await supabase
        .from("assignments")
        .insert({
          user_id: user.id,
          title: title.trim(),
          subject: subject.trim() || null,
          input_type: "manual",
          status: "graded",
          class_id: classId,
        } as any)
        .select()
        .single();
      if (aErr) throw aErr;

      // 2. Create grading_results row per student
      const resultRows = validRows.map((r) => ({
        user_id: user.id,
        assignment_id: assignment.id,
        overall_score: Math.round((Number(r.score) / maxScore) * 100),
        max_score: 100,
        summary: r.comment.trim() || null,
      }));
      // Per-student lightweight assignments so dashboards group by student name.
      // Simpler approach: store student_name on assignments row referencing each;
      // but assignments has student_name col → create one assignment per student.
      await supabase.from("assignments").delete().eq("id", assignment.id);

      const inserts = await Promise.all(
        validRows.map(async (r) => {
          const { data: a } = await supabase
            .from("assignments")
            .insert({
              user_id: user.id,
              title: title.trim(),
              subject: subject.trim() || null,
              student_name: r.name.trim(),
              input_type: "manual",
              status: "graded",
              class_id: classId,
            } as any)
            .select()
            .single();
          if (!a) return null;
          await supabase.from("grading_results").insert({
            user_id: user.id,
            assignment_id: a.id,
            overall_score: Math.round((Number(r.score) / maxScore) * 100),
            max_score: 100,
            summary: r.comment.trim() || null,
          });
          return a.id;
        })
      );

      // 3. Quick assessment record with AI summary
      await supabase.from("quick_assessments").insert({
        user_id: user.id,
        class_id: classId,
        title: title.trim(),
        subject: subject.trim() || null,
        max_score: maxScore,
        pass_mark: passMark,
        ai_summary: { text: aiText, stats },
      });

      setSaved(true);
      toast({ title: "Saved to dashboard", description: `${inserts.length} students added` });
    } catch (e: any) {
      toast({ title: "Save failed", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Zap size={20} /> Quick Analysis
          </h1>
          <p className="text-sm text-muted-foreground">
            Type or paste names + scores. Get instant class insights — no photos needed.
          </p>
        </div>

        {/* Header form */}
        <div className="bg-card border border-border rounded-2xl p-4 mb-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="lg:col-span-2">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Assessment title *</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, 100))}
              placeholder="e.g. Maths Quiz · Week 5"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Subject</label>
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value.slice(0, 60))}
              placeholder="Mathematics"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Class</label>
            <select
              value={classId || ""}
              onChange={(e) => {
                const v = e.target.value || null;
                setClassId(v);
                setActiveClassId(v);
              }}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Unassigned</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Max score</label>
            <Input
              type="number"
              value={maxScore}
              onChange={(e) => setMaxScore(Math.max(1, Number(e.target.value) || 100))}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Pass mark (%)</label>
            <Input
              type="number"
              value={passMark}
              onChange={(e) => setPassMark(Math.max(0, Math.min(100, Number(e.target.value) || 50)))}
            />
          </div>
        </div>

        {/* Grid */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden mb-4">
          <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
            <div className="text-xs font-medium text-foreground">
              Students ({validRows.length} valid / {rows.length} rows)
            </div>
            <div className="flex gap-1.5 text-xs text-muted-foreground items-center">
              <ClipboardPaste size={12} /> Tip: paste from Excel into the first cell
            </div>
          </div>
          <div className="divide-y divide-border max-h-[420px] overflow-y-auto">
            {rows.map((r, idx) => (
              <div key={r.id} className="grid grid-cols-12 gap-2 items-center px-3 py-1.5">
                <div className="col-span-1 text-xs text-muted-foreground text-center">{idx + 1}</div>
                <Input
                  ref={(el) => (nameRefs.current[r.id] = el)}
                  value={r.name}
                  onChange={(e) => updateRow(r.id, { name: e.target.value.slice(0, 80) })}
                  onPaste={(e) => handlePaste(e, idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  placeholder="Student name"
                  className="col-span-5 h-8 text-sm"
                />
                <Input
                  value={r.score}
                  onChange={(e) => updateRow(r.id, { score: e.target.value })}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  placeholder={`/ ${maxScore}`}
                  className="col-span-2 h-8 text-sm"
                  inputMode="decimal"
                />
                <Input
                  value={r.comment}
                  onChange={(e) => updateRow(r.id, { comment: e.target.value.slice(0, 200) })}
                  placeholder="Comment (optional)"
                  className="col-span-3 h-8 text-sm"
                />
                <button
                  onClick={() => removeRow(r.id)}
                  className="col-span-1 text-muted-foreground hover:text-destructive flex justify-center"
                  title="Remove row"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
          <div className="px-4 py-2 border-t border-border flex justify-between items-center">
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={addRow} className="gap-1.5 text-xs h-7">
                <Plus size={12} /> Add row
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="gap-1.5 text-xs h-7"
                title="Import Excel or CSV"
              >
                <FileSpreadsheet size={12} /> Import
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv,.tsv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                className="hidden"
                onChange={onPickFile}
              />
            </div>
            <Button onClick={analyze} disabled={analyzing} className="cta-solid gap-1.5 text-xs h-8">
              {analyzing ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
              {analyzing ? "Analyzing…" : "Analyze class"}
            </Button>
          </div>
        </div>

        {/* Results */}
        {stats && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Stat label="Class avg" value={`${stats.avg}%`} />
              <Stat label="Pass rate" value={`${stats.passRate}%`} />
              <Stat label="At risk" value={`${stats.atRisk.length}`} accent={stats.atRisk.length > 0} />
              <Stat label="Students" value={`${stats.total}`} />
            </div>

            {/* Distribution */}
            <div className="bg-card border border-border rounded-2xl p-4">
              <h3 className="text-sm font-semibold text-foreground mb-3">Score distribution</h3>
              <div className="space-y-1.5">
                {stats.distribution.map((b: any) => {
                  const max = Math.max(...stats.distribution.map((d: any) => d.count), 1);
                  return (
                    <div key={b.label} className="flex items-center gap-2 text-xs">
                      <div className="w-14 text-muted-foreground">{b.label}</div>
                      <div className="flex-1 bg-muted rounded-full h-3 overflow-hidden">
                        <div
                          className="h-full bg-foreground rounded-full transition-all"
                          style={{ width: `${(b.count / max) * 100}%` }}
                        />
                      </div>
                      <div className="w-6 text-right text-foreground font-medium">{b.count}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI summary */}
            <div className="bg-card border border-border rounded-2xl p-4">
              <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1.5">
                <Sparkles size={14} /> AI insights
              </h3>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{aiText}</ReactMarkdown>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" onClick={exportToExcel} className="gap-1.5 text-sm">
                <Download size={14} /> Export to Excel
              </Button>
              <Button variant="outline" onClick={discussInAi} className="gap-1.5 text-sm">
                <MessageSquare size={14} /> Discuss in Rydpen AI
              </Button>
              <Button onClick={saveToDashboard} disabled={saving || saved} className="cta-solid gap-1.5 text-sm">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                {saved ? "Saved" : "Save to dashboard"}
              </Button>
            </div>
          </div>
        )}

        {/* Import dialog */}
        <Dialog open={!!importDialog} onOpenChange={(o) => !o && setImportDialog(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileSpreadsheet size={18} /> Import from {importDialog?.fileName}
              </DialogTitle>
              <DialogDescription>
                Map the columns we found to Name, Score and an optional Comment.
              </DialogDescription>
            </DialogHeader>
            {importDialog && (
              <div className="space-y-4">
                {importDialog.sheets.length > 1 && (
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Sheet</label>
                    <select
                      value={importDialog.selectedSheet}
                      onChange={(e) => changeImportSheet(e.target.value)}
                      className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                    >
                      {importDialog.sheets.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Name column", value: importDialog.nameCol, key: "nameCol" as const, required: true },
                    { label: "Score column", value: importDialog.scoreCol, key: "scoreCol" as const, required: true },
                    { label: "Comment (optional)", value: importDialog.commentCol, key: "commentCol" as const, required: false },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="text-xs font-medium text-muted-foreground mb-1 block">{field.label}</label>
                      <select
                        value={field.value}
                        onChange={(e) =>
                          setImportDialog({ ...importDialog, [field.key]: Number(e.target.value) } as any)
                        }
                        className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                      >
                        {!field.required && <option value={-1}>— None —</option>}
                        {importDialog.headers.map((h, i) => (
                          <option key={i} value={i}>
                            {h || `Column ${i + 1}`}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                {importDialog.rowsPreview.length > 0 && (
                  <div className="border border-border rounded-lg overflow-hidden">
                    <div className="bg-muted/40 px-3 py-1.5 text-xs font-medium">Preview</div>
                    <div className="overflow-x-auto">
                      <table className="text-xs w-full">
                        <thead className="bg-muted/20">
                          <tr>
                            <th className="text-left px-2 py-1">Name</th>
                            <th className="text-left px-2 py-1">Score</th>
                            <th className="text-left px-2 py-1">Comment</th>
                          </tr>
                        </thead>
                        <tbody>
                          {importDialog.rowsPreview.map((r, i) => (
                            <tr key={i} className="border-t border-border">
                              <td className="px-2 py-1">{(r[importDialog.nameCol] ?? "").toString()}</td>
                              <td className="px-2 py-1">{(r[importDialog.scoreCol] ?? "").toString()}</td>
                              <td className="px-2 py-1 text-muted-foreground">
                                {importDialog.commentCol >= 0 ? (r[importDialog.commentCol] ?? "").toString() : ""}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                  <input
                    type="checkbox"
                    checked={importDialog.append}
                    onChange={(e) => setImportDialog({ ...importDialog, append: e.target.checked })}
                  />
                  Append to existing rows instead of replacing
                </label>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setImportDialog(null)}>Cancel</Button>
              <Button onClick={confirmImport} className="cta-solid gap-1.5">
                <Plus size={14} /> Import rows
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

const Stat = ({ label, value, accent }: { label: string; value: string; accent?: boolean }) => (
  <div className={`bg-card border rounded-2xl p-3 ${accent ? "border-destructive/40" : "border-border"}`}>
    <div className="text-xs text-muted-foreground">{label}</div>
    <div className={`text-xl font-bold ${accent ? "text-destructive" : "text-foreground"}`}>{value}</div>
  </div>
);

export default QuickAnalysis;
