import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Trash2, GripVertical, Save, BookOpen, Loader2, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Criterion {
  id: string;
  name: string;
  description: string;
  weight: number;
  levels: { label: string; score: number; description: string }[];
}

interface Rubric {
  id: string;
  name: string;
  subject: string | null;
  grade_level: string | null;
  criteria: Criterion[];
  created_at: string;
}

const DEFAULT_LEVELS = [
  { label: "Excellent", score: 100, description: "" },
  { label: "Good", score: 75, description: "" },
  { label: "Fair", score: 50, description: "" },
  { label: "Needs Work", score: 25, description: "" },
];

const newCriterion = (): Criterion => ({
  id: crypto.randomUUID(),
  name: "",
  description: "",
  weight: 25,
  levels: DEFAULT_LEVELS.map((l) => ({ ...l })),
});

export default function RubricBuilder() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rubrics, setRubrics] = useState<Rubric[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [criteria, setCriteria] = useState<Criterion[]>([newCriterion()]);

  useEffect(() => {
    if (!user) return;
    loadRubrics();
  }, [user]);

  const loadRubrics = async () => {
    try {
      const timeout = setTimeout(() => {
        console.warn("Rubrics load timeout");
        setRubrics([]);
        setLoading(false);
      }, 10000);

      const { data, error } = await supabase
        .from("rubrics")
        .select("*")
        .eq("user_id", user!.id)
        .order("updated_at", { ascending: false });
      
      clearTimeout(timeout);
      if (error) throw error;
      setRubrics((data as any) || []);
    } catch (err) {
      console.error("Failed to load rubrics:", err);
      setRubrics([]);
    } finally {
      setLoading(false);
    }
  };

  const resetEditor = () => {
    setEditingId(null);
    setName("");
    setSubject("");
    setGradeLevel("");
    setCriteria([newCriterion()]);
  };

  const loadRubric = (r: Rubric) => {
    setEditingId(r.id);
    setName(r.name);
    setSubject(r.subject || "");
    setGradeLevel(r.grade_level || "");
    setCriteria(r.criteria.length ? r.criteria : [newCriterion()]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const duplicateRubric = (r: Rubric) => {
    setEditingId(null);
    setName(`${r.name} (Copy)`);
    setSubject(r.subject || "");
    setGradeLevel(r.grade_level || "");
    setCriteria(r.criteria.map((c) => ({ ...c, id: crypto.randomUUID() })));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSave = async () => {
    if (!user || !name.trim()) {
      toast({ title: "Please enter a rubric name", variant: "destructive" });
      return;
    }
    setSaving(true);
    const payload = {
      user_id: user.id,
      name: name.trim(),
      subject: subject || null,
      grade_level: gradeLevel || null,
      criteria: criteria as any,
    };

    let error;
    if (editingId) {
      ({ error } = await supabase.from("rubrics").update(payload).eq("id", editingId));
    } else {
      ({ error } = await supabase.from("rubrics").insert(payload));
    }

    if (error) {
      toast({ title: "Failed to save", description: error.message, variant: "destructive" });
    } else {
      toast({ title: editingId ? "Rubric updated!" : "Rubric created!" });
      resetEditor();
      await loadRubrics();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("rubrics").delete().eq("id", id);
    if (!error) {
      toast({ title: "Rubric deleted" });
      if (editingId === id) resetEditor();
      await loadRubrics();
    }
  };

  const updateCriterion = (id: string, updates: Partial<Criterion>) => {
    setCriteria((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const updateLevel = (criterionId: string, levelIdx: number, updates: Partial<Criterion["levels"][0]>) => {
    setCriteria((prev) =>
      prev.map((c) =>
        c.id === criterionId
          ? { ...c, levels: c.levels.map((l, i) => (i === levelIdx ? { ...l, ...updates } : l)) }
          : c
      )
    );
  };

  const totalWeight = criteria.reduce((s, c) => s + c.weight, 0);

  if (loading) {
    return (
      <div className="min-h-screen pt-28 pb-24 flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <Loader2 size={16} className="animate-spin" /> Loading rubrics...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <Link to="/dashboard">
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
              <ArrowLeft size={16} />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-foreground">Rubric Builder</h1>
            <p className="text-xs text-muted-foreground">Create custom grading rubrics for consistent assessment</p>
          </div>
        </div>

        {/* Editor */}
        <div className="rounded-xl border border-border bg-card p-5 mb-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">
              {editingId ? "Edit Rubric" : "New Rubric"}
            </h2>
            {editingId && (
              <Button variant="ghost" size="sm" onClick={resetEditor} className="text-xs text-muted-foreground">
                Cancel editing
              </Button>
            )}
          </div>

          {/* Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              placeholder="Rubric name *"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="bg-background border-border"
            />
            <Input
              placeholder="Subject (optional)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="bg-background border-border"
            />
            <Select value={gradeLevel} onValueChange={setGradeLevel}>
              <SelectTrigger className="bg-background border-border">
                <SelectValue placeholder="Grade level" />
              </SelectTrigger>
              <SelectContent>
                {["Elementary", "Middle School", "High School", "University", "Other"].map((g) => (
                  <SelectItem key={g} value={g}>{g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Weight indicator */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Total weight:</span>
            <Badge variant={totalWeight === 100 ? "default" : "destructive"} className="text-[10px]">
              {totalWeight}%{totalWeight !== 100 && " — should be 100%"}
            </Badge>
          </div>

          {/* Criteria */}
          <div className="space-y-4">
            {criteria.map((c, ci) => (
              <div key={c.id} className="rounded-lg border border-border bg-background p-4 space-y-3">
                <div className="flex items-start gap-2">
                  <GripVertical size={14} className="text-muted-foreground mt-2.5 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="flex gap-2">
                      <Input
                        placeholder={`Criterion ${ci + 1} name`}
                        value={c.name}
                        onChange={(e) => updateCriterion(c.id, { name: e.target.value })}
                        className="flex-1 text-sm bg-card border-border"
                      />
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        value={c.weight}
                        onChange={(e) => updateCriterion(c.id, { weight: parseInt(e.target.value) || 0 })}
                        className="w-20 text-sm bg-card border-border"
                        placeholder="Weight %"
                      />
                    </div>
                    <Textarea
                      placeholder="Description of what this criterion evaluates..."
                      value={c.description}
                      onChange={(e) => updateCriterion(c.id, { description: e.target.value })}
                      className="text-xs bg-card border-border min-h-[50px]"
                    />

                    {/* Performance levels */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Performance Levels</span>
                      <div className="grid gap-2">
                        {c.levels.map((level, li) => (
                          <div key={li} className="grid grid-cols-[100px_60px_1fr] gap-2 items-start">
                            <Input
                              value={level.label}
                              onChange={(e) => updateLevel(c.id, li, { label: e.target.value })}
                              className="text-xs bg-card border-border h-8"
                              placeholder="Label"
                            />
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={level.score}
                              onChange={(e) => updateLevel(c.id, li, { score: parseInt(e.target.value) || 0 })}
                              className="text-xs bg-card border-border h-8"
                              placeholder="Pts"
                            />
                            <Input
                              value={level.description}
                              onChange={(e) => updateLevel(c.id, li, { description: e.target.value })}
                              className="text-xs bg-card border-border h-8"
                              placeholder="Description of this level..."
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive shrink-0"
                    onClick={() => setCriteria((prev) => prev.filter((x) => x.id !== c.id))}
                    disabled={criteria.length <= 1}
                  >
                    <Trash2 size={13} />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={() => setCriteria([...criteria, newCriterion()])}
            >
              <Plus size={13} /> Add Criterion
            </Button>
            <div className="flex-1" />
            <Button
              onClick={handleSave}
              disabled={saving || !name.trim()}
              className="gap-1.5 text-xs cta-solid rounded-xl font-semibold"
            >
              {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
              {editingId ? "Update Rubric" : "Save Rubric"}
            </Button>
          </div>
        </div>

        {/* Saved rubrics list */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-foreground mb-3">
            Your Rubrics {rubrics.length > 0 && <span className="text-muted-foreground font-normal">({rubrics.length})</span>}
          </h2>
          {rubrics.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-8 text-center">
              <BookOpen size={24} className="mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground text-sm">No rubrics yet. Create your first one above!</p>
            </div>
          ) : (
            rubrics.map((r) => (
              <div key={r.id} className="rounded-xl border border-border bg-card px-4 py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground truncate">{r.name}</span>
                    {r.subject && <Badge variant="secondary" className="text-[9px] px-1.5">{r.subject}</Badge>}
                    {r.grade_level && <Badge variant="outline" className="text-[9px] px-1.5">{r.grade_level}</Badge>}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {r.criteria.length} criteria · Updated {new Date(r.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => duplicateRubric(r)}>
                    <Copy size={13} />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => loadRubric(r)}>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => handleDelete(r.id)}
                  >
                    <Trash2 size={13} />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
