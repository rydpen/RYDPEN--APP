import { useMemo, useState, useRef, useEffect } from "react";
import { Plus, Trash2, Sparkles, Loader2, Save, Zap, ClipboardPaste } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/AuthContext";
import { useActiveClass } from "@/contexts/ActiveClassContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ReactMarkdown from "react-markdown";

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
            <Button variant="outline" size="sm" onClick={addRow} className="gap-1.5 text-xs h-7">
              <Plus size={12} /> Add row
            </Button>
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

            <div className="flex justify-end">
              <Button onClick={saveToDashboard} disabled={saving || saved} className="cta-solid gap-1.5 text-sm">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                {saved ? "Saved" : "Save to dashboard"}
              </Button>
            </div>
          </div>
        )}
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
