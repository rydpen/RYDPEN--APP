import { useEffect, useState } from "react";
import { Plus, Edit2, Archive, Loader2, Layers, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useActiveClass, ClassRow } from "@/contexts/ActiveClassContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const COLORS = ["#64748B", "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6"];

interface Stats {
  papers: number;
  avg: number | null;
}

const Classes = () => {
  const { user } = useAuth();
  const { classes, refresh, setActiveClassId } = useActiveClass();
  const { toast } = useToast();
  const [stats, setStats] = useState<Record<string, Stats>>({});
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ClassRow | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(COLORS[0]);

  useEffect(() => {
    const loadStats = async () => {
      if (!user || classes.length === 0) return;
      const ids = classes.map((c) => c.id);
      const { data } = await supabase
        .from("assignments")
        .select("class_id, grading_results(overall_score)")
        .eq("user_id", user.id)
        .in("class_id", ids);
      const next: Record<string, Stats> = {};
      (data as any[] | null)?.forEach((row) => {
        const cid = row.class_id as string;
        if (!cid) return;
        const score = row.grading_results?.[0]?.overall_score;
        const cur = next[cid] || { papers: 0, _sum: 0, _n: 0, avg: null } as any;
        cur.papers += 1;
        if (typeof score === "number") {
          cur._sum += score;
          cur._n += 1;
        }
        next[cid] = cur as any;
      });
      Object.keys(next).forEach((k) => {
        const v: any = next[k];
        v.avg = v._n > 0 ? Math.round(v._sum / v._n) : null;
      });
      setStats(next);
    };
    loadStats();
  }, [user, classes]);

  const openNew = () => {
    setEditing(null);
    setName("");
    setSubject("");
    setGradeLevel("");
    setDescription("");
    setColor(COLORS[0]);
    setOpen(true);
  };

  const openEdit = (c: ClassRow) => {
    setEditing(c);
    setName(c.name);
    setSubject(c.subject || "");
    setGradeLevel(c.grade_level || "");
    setDescription(c.description || "");
    setColor(c.color || COLORS[0]);
    setOpen(true);
  };

  const save = async () => {
    if (!user || !name.trim()) return;
    setSaving(true);
    const payload = {
      user_id: user.id,
      name: name.trim().slice(0, 80),
      subject: subject.trim() || null,
      grade_level: gradeLevel.trim() || null,
      description: description.trim() || null,
      color,
    };
    const { data, error } = editing
      ? await supabase.from("classes").update(payload).eq("id", editing.id).select().single()
      : await supabase.from("classes").insert(payload).select().single();
    setSaving(false);
    if (error) {
      toast({ title: "Couldn't save", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: editing ? "Class updated" : "Class created" });
    setOpen(false);
    await refresh();
    if (!editing && data) setActiveClassId((data as any).id);
  };

  const archive = async (c: ClassRow) => {
    if (!confirm(`Archive "${c.name}"? Existing assignments stay but won't show under this class.`)) return;
    const { error } = await supabase
      .from("classes")
      .update({ archived_at: new Date().toISOString() })
      .eq("id", c.id);
    if (error) {
      toast({ title: "Couldn't archive", description: error.message, variant: "destructive" });
      return;
    }
    await refresh();
  };

  return (
    <div className="min-h-screen pt-24 pb-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Layers size={20} /> Classes
            </h1>
            <p className="text-sm text-muted-foreground">
              Organize students, assignments, and analytics by class.
            </p>
          </div>
          <Button onClick={openNew} className="cta-solid rounded-xl gap-2 text-sm h-8">
            <Plus size={14} /> New class
          </Button>
        </div>

        {classes.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-10 text-center">
            <BookOpen size={32} className="mx-auto text-muted-foreground mb-3" />
            <h3 className="text-base font-semibold text-foreground mb-1">No classes yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first class to start tracking students and performance separately.
            </p>
            <Button onClick={openNew} className="cta-solid rounded-xl gap-2 text-sm">
              <Plus size={14} /> Create class
            </Button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {classes.map((c) => {
              const s = stats[c.id];
              return (
                <div
                  key={c.id}
                  className="bg-card border border-border rounded-2xl p-4 hover:border-foreground/30 transition-colors group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="inline-block w-3 h-3 rounded-full flex-shrink-0"
                        style={{ background: c.color || "#64748B" }}
                      />
                      <h3 className="font-semibold text-foreground truncate">{c.name}</h3>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(c)}
                        className="p-1 rounded hover:bg-muted text-muted-foreground"
                        title="Edit"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => archive(c)}
                        className="p-1 rounded hover:bg-muted text-muted-foreground"
                        title="Archive"
                      >
                        <Archive size={13} />
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground space-y-0.5 mb-3">
                    {c.subject && <div>Subject: {c.subject}</div>}
                    {c.grade_level && <div>Level: {c.grade_level}</div>}
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <div>
                      <div className="text-muted-foreground">Papers</div>
                      <div className="font-semibold text-foreground">{s?.papers || 0}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Avg</div>
                      <div className="font-semibold text-foreground">
                        {s?.avg !== null && s?.avg !== undefined ? `${s.avg}%` : "—"}
                      </div>
                    </div>
                    <Link
                      to="/dashboard"
                      onClick={() => setActiveClassId(c.id)}
                      className="ml-auto text-xs font-medium text-foreground hover:underline"
                    >
                      Open →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit class" : "New class"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Class name *</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 80))}
                placeholder="e.g. Grade 5 Maths · CS101 Year 2"
                autoFocus
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Subject</label>
                <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value.slice(0, 60))}
                  placeholder="Mathematics"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">Grade / Level</label>
                <Input
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value.slice(0, 60))}
                  placeholder="Grade 5"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Description</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value.slice(0, 200))}
                placeholder="Optional — period, room, notes…"
                rows={2}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Color</label>
              <div className="flex gap-1.5">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-full border-2 transition-all ${
                      color === c ? "border-foreground scale-110" : "border-transparent"
                    }`}
                    style={{ background: c }}
                    aria-label={`Color ${c}`}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)} className="text-sm">
              Cancel
            </Button>
            <Button onClick={save} disabled={!name.trim() || saving} className="cta-solid text-sm">
              {saving ? <Loader2 size={14} className="animate-spin" /> : editing ? "Save" : "Create"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Classes;
