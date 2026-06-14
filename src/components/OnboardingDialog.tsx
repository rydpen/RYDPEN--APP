import { useState } from "react";
import { z } from "zod";
import { Check, ArrowRight, ArrowLeft, Loader2, GraduationCap, School, Languages, Plus, X, Layers, UserCheck } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useActiveClass } from "@/contexts/ActiveClassContext";

const PRESET_SUBJECTS = [
  "Mathematics", "English", "Kiswahili", "Science", "Biology", "Chemistry",
  "Physics", "Geography", "History", "CRE", "Business", "Computer Studies",
];

const PRESET_GRADES = [
  "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6",
  "Grade 7", "Grade 8", "Grade 9",
  "Form 1", "Form 2", "Form 3", "Form 4",
  "University",
];

const LANGUAGES = [
  { value: "English", label: "English" },
  { value: "Kiswahili", label: "Kiswahili" },
  { value: "French", label: "Français" },
  { value: "Spanish", label: "Español" },
  { value: "Arabic", label: "العربية" },
  { value: "Portuguese", label: "Português" },
];

const ROLES = [
  { value: "primary_teacher", label: "Primary teacher" },
  { value: "secondary_teacher", label: "Secondary teacher" },
  { value: "lecturer", label: "University lecturer" },
  { value: "tutor", label: "Tutor / Coach" },
  { value: "admin_staff", label: "School admin" },
];

const formSchema = z.object({
  school_name: z.string().trim().min(1, "School name is required").max(120, "Max 120 characters"),
  subjects: z.array(z.string().trim().min(1).max(60)).min(1, "Select at least one subject").max(20),
  grade_levels: z.array(z.string().trim().min(1).max(60)).min(1, "Select at least one grade level").max(20),
  feedback_language: z.enum(["English", "Kiswahili", "French", "Spanish", "Arabic", "Portuguese"]),
});

interface OnboardingDialogProps {
  open: boolean;
  onComplete: () => void;
}

const OnboardingDialog = ({ open, onComplete }: OnboardingDialogProps) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { refresh: refreshClasses, setActiveClassId } = useActiveClass();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [teacherRole, setTeacherRole] = useState<string>("primary_teacher");
  const [schoolName, setSchoolName] = useState("");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [gradeLevels, setGradeLevels] = useState<string[]>([]);
  const [language, setLanguage] = useState("English");
  const [customSubject, setCustomSubject] = useState("");
  const [customGrade, setCustomGrade] = useState("");

  // First class
  const [createClass, setCreateClass] = useState(true);
  const [className, setClassName] = useState("");
  const [classSubject, setClassSubject] = useState("");
  const [classGrade, setClassGrade] = useState("");

  const toggle = (list: string[], setter: (v: string[]) => void, value: string) => {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const addCustom = (raw: string, list: string[], setter: (v: string[]) => void, clear: () => void) => {
    const v = raw.trim().slice(0, 60);
    if (!v || list.includes(v) || list.length >= 20) return;
    setter([...list, v]);
    clear();
  };

  const canNext1 = schoolName.trim().length > 0 && schoolName.trim().length <= 120;
  const canNext2 = subjects.length > 0 && gradeLevels.length > 0;
  const canNext3 = !createClass || className.trim().length > 0;

  const save = async (skipped: boolean) => {
    if (!user) return;
    setSaving(true);

    const payload = skipped
      ? { onboarding_completed_at: new Date().toISOString() }
      : (() => {
          const parsed = formSchema.safeParse({
            school_name: schoolName,
            subjects,
            grade_levels: gradeLevels,
            feedback_language: language,
          });
          if (!parsed.success) {
            toast({
              title: "Please check your details",
              description: parsed.error.errors[0]?.message || "Invalid input",
              variant: "destructive",
            });
            return null;
          }
          return {
            ...parsed.data,
            onboarding_completed_at: new Date().toISOString(),
          };
        })();

    if (!payload) {
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("profiles")
      .update({ ...payload, ...(skipped ? {} : { role: teacherRole }) } as any)
      .eq("user_id", user.id);

    setSaving(false);

    if (error) {
      toast({
        title: "Couldn't save",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    // Create first class if user opted in
    if (!skipped && createClass && className.trim()) {
      const { data: cls } = await supabase
        .from("classes")
        .insert({
          user_id: user.id,
          name: className.trim().slice(0, 80),
          subject: classSubject.trim() || subjects[0] || null,
          grade_level: classGrade.trim() || gradeLevels[0] || null,
        } as any)
        .select()
        .single();
      if (cls) {
        await refreshClasses();
        setActiveClassId((cls as any).id);
      }
    }

    if (!skipped) {
      toast({ title: "All set!", description: "Welcome to Rydpen 🎉" });
    }
    onComplete();
  };

  return (
    <Dialog open={open} onOpenChange={() => { /* non-dismissible */ }}>
      <DialogContent
        className="max-w-lg [&>button]:hidden"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 mb-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className={cn(
                "h-1.5 rounded-full transition-all",
                n === step ? "w-8 bg-primary" : n < step ? "w-6 bg-primary/50" : "w-6 bg-muted"
              )}
            />
          ))}
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <UserCheck className="text-primary" size={22} />
              </div>
              <h2 className="text-xl font-bold text-foreground tracking-tight">Welcome to Rydpen 👋</h2>
              <p className="text-sm text-muted-foreground">
                Two minutes of setup, then you're grading. What's your role?
              </p>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {ROLES.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setTeacherRole(r.value)}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors text-left",
                    teacherRole === r.value
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border hover:bg-muted text-muted-foreground"
                  )}
                >
                  <span>{r.label}</span>
                  {teacherRole === r.value && <Check size={14} className="text-primary" />}
                </button>
              ))}
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                School / Institution name
              </label>
              <Input
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value.slice(0, 120))}
                placeholder="e.g. Nairobi Academy"
                maxLength={120}
              />
            </div>
            <Button
              className="w-full"
              disabled={!canNext1}
              onClick={() => setStep(2)}
            >
              Continue <ArrowRight size={16} />
            </Button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <GraduationCap className="text-primary" size={22} />
              </div>
              <h2 className="text-xl font-bold text-foreground">What do you teach?</h2>
              <p className="text-sm text-muted-foreground">
                Pick the subjects and grade levels you work with.
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">
                Subjects ({subjects.length} selected)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_SUBJECTS.map((s) => (
                  <Chip key={s} active={subjects.includes(s)} onClick={() => toggle(subjects, setSubjects, s)}>
                    {s}
                  </Chip>
                ))}
                {subjects
                  .filter((s) => !PRESET_SUBJECTS.includes(s))
                  .map((s) => (
                    <Chip key={s} active onClick={() => toggle(subjects, setSubjects, s)}>
                      {s} <X size={12} className="ml-0.5" />
                    </Chip>
                  ))}
              </div>
              <div className="flex gap-1.5 mt-2">
                <Input
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value.slice(0, 60))}
                  placeholder="Add another subject"
                  className="h-8 text-xs"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustom(customSubject, subjects, setSubjects, () => setCustomSubject(""));
                    }
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => addCustom(customSubject, subjects, setSubjects, () => setCustomSubject(""))}
                  disabled={!customSubject.trim()}
                >
                  <Plus size={14} />
                </Button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">
                Grade levels ({gradeLevels.length} selected)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_GRADES.map((g) => (
                  <Chip key={g} active={gradeLevels.includes(g)} onClick={() => toggle(gradeLevels, setGradeLevels, g)}>
                    {g}
                  </Chip>
                ))}
                {gradeLevels
                  .filter((g) => !PRESET_GRADES.includes(g))
                  .map((g) => (
                    <Chip key={g} active onClick={() => toggle(gradeLevels, setGradeLevels, g)}>
                      {g} <X size={12} className="ml-0.5" />
                    </Chip>
                  ))}
              </div>
              <div className="flex gap-1.5 mt-2">
                <Input
                  value={customGrade}
                  onChange={(e) => setCustomGrade(e.target.value.slice(0, 60))}
                  placeholder="Add another level"
                  className="h-8 text-xs"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustom(customGrade, gradeLevels, setGradeLevels, () => setCustomGrade(""));
                    }
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => addCustom(customGrade, gradeLevels, setGradeLevels, () => setCustomGrade(""))}
                  disabled={!customGrade.trim()}
                >
                  <Plus size={14} />
                </Button>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                <ArrowLeft size={16} /> Back
              </Button>
              <Button onClick={() => setStep(3)} disabled={!canNext2} className="flex-1">
                Continue <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3 — first class */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Layers className="text-primary" size={22} />
              </div>
              <h2 className="text-xl font-bold text-foreground">Create your first class</h2>
              <p className="text-sm text-muted-foreground">
                Group students and assignments. You can add more anytime.
              </p>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={createClass}
                onChange={(e) => setCreateClass(e.target.checked)}
                className="rounded"
              />
              <span className="text-foreground">Yes, create one now</span>
            </label>

            {createClass && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Class name *</label>
                  <Input
                    value={className}
                    onChange={(e) => setClassName(e.target.value.slice(0, 80))}
                    placeholder={`e.g. ${gradeLevels[0] || "Grade 5"} ${subjects[0] || "Maths"}`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Subject</label>
                    <Input
                      value={classSubject}
                      onChange={(e) => setClassSubject(e.target.value.slice(0, 60))}
                      placeholder={subjects[0] || ""}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Grade / Level</label>
                    <Input
                      value={classGrade}
                      onChange={(e) => setClassGrade(e.target.value.slice(0, 60))}
                      placeholder={gradeLevels[0] || ""}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                <ArrowLeft size={16} /> Back
              </Button>
              <Button onClick={() => setStep(4)} disabled={!canNext3} className="flex-1">
                Continue <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        )}

        {/* Step 4 — language */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Languages className="text-primary" size={22} />
              </div>
              <h2 className="text-xl font-bold text-foreground">Feedback language</h2>
              <p className="text-sm text-muted-foreground">
                Rydpen AI will write student feedback in this language.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {LANGUAGES.map((l) => (
                <button
                  key={l.value}
                  type="button"
                  onClick={() => setLanguage(l.value)}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors text-left",
                    language === l.value
                      ? "border-primary bg-primary/5 text-foreground"
                      : "border-border hover:bg-muted text-muted-foreground"
                  )}
                >
                  <span>{l.label}</span>
                  {language === l.value && <Check size={14} className="text-primary" />}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(3)} className="flex-1">
                <ArrowLeft size={16} /> Back
              </Button>
              <Button onClick={() => save(false)} disabled={saving} className="flex-1">
                {saving ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Saving…
                  </>
                ) : (
                  <>Finish <Check size={16} /></>
                )}
              </Button>
            </div>

            <button
              type="button"
              onClick={() => save(true)}
              disabled={saving}
              className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              Skip for now — I'll set this up later
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background hover:bg-muted text-muted-foreground"
      )}
    >
      {children}
    </button>
  );
}

export default OnboardingDialog;