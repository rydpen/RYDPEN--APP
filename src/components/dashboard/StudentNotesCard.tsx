import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, StickyNote, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Note {
  id: string;
  note: string;
  created_at: string;
}

interface Props {
  studentName: string;
}

export default function StudentNotesCard({ studentName }: Props) {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("student_notes")
      .select("id, note, created_at")
      .eq("user_id", user.id)
      .eq("student_name", studentName)
      .order("created_at", { ascending: false });
    setNotes((data as Note[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, studentName]);

  const save = async () => {
    if (!user || !text.trim()) return;
    setSaving(true);
    const { error } = await supabase.from("student_notes").insert({
      user_id: user.id,
      student_name: studentName,
      note: text.trim(),
    });
    setSaving(false);
    if (error) {
      toast.error("Could not save note");
      return;
    }
    setText("");
    toast.success("Note saved");
    load();
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("student_notes").delete().eq("id", id);
    if (error) {
      toast.error("Could not delete note");
      return;
    }
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <h2 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-1.5">
        <StickyNote size={14} /> Quick Notes
      </h2>

      <div className="space-y-2 mb-3">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Add a private note about ${studentName}…`}
          className="text-xs resize-none min-h-[70px]"
        />
        <div className="flex justify-end">
          <Button size="sm" onClick={save} disabled={saving || !text.trim()} className="h-7 text-xs">
            {saving ? <Loader2 size={12} className="animate-spin mr-1" /> : null}
            Save note
          </Button>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-muted-foreground">Loading…</p>
      ) : notes.length === 0 ? (
        <p className="text-xs text-muted-foreground italic">No notes yet.</p>
      ) : (
        <ul className="space-y-2 max-h-[260px] overflow-y-auto">
          {notes.map((n) => (
            <li key={n.id} className="rounded-lg border border-border bg-background/50 p-2.5 group">
              <p className="text-xs text-foreground whitespace-pre-wrap">{n.note}</p>
              <div className="flex items-center justify-between mt-1.5">
                <span className="text-[10px] text-muted-foreground">
                  {new Date(n.created_at).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                </span>
                <button
                  onClick={() => remove(n.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  aria-label="Delete note"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}