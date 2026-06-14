import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { User, Mail, Building, Camera, Save, ArrowLeft, Briefcase, LogOut, GraduationCap, Languages, Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";
import { cn } from "@/lib/utils";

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
const LANGUAGES = ["English", "Kiswahili", "French", "Spanish", "Arabic", "Portuguese"];

const Settings = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    display_name: "",
    institution: "",
    role: "",
    avatar_url: "",
    school_name: "",
    subjects: [] as string[],
    grade_levels: [] as string[],
    feedback_language: "English",
  });
  const [customSubject, setCustomSubject] = useState("");
  const [customGrade, setCustomGrade] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
<<<<<<< HEAD
      try {
        const timeout = setTimeout(() => {
          console.warn("Profile fetch timeout");
          setLoading(false);
        }, 5000);

        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("user_id", user.id)
          .single();

        clearTimeout(timeout);
        if (error) throw error;

        if (data) {
          setForm({
            display_name: data.display_name || "",
            institution: data.institution || "",
            role: data.role || "",
            avatar_url: data.avatar_url || "",
          });
        }
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      } finally {
        setLoading(false);
=======
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();
      if (data) {
        setForm({
          display_name: data.display_name || "",
          institution: data.institution || "",
          role: data.role || "",
          avatar_url: data.avatar_url || "",
          school_name: (data as any).school_name || "",
          subjects: ((data as any).subjects as string[]) || [],
          grade_levels: ((data as any).grade_levels as string[]) || [],
          feedback_language: (data as any).feedback_language || "English",
        });
>>>>>>> c7fd2cb4e939e175bbd0a322e0c70f7bbb7d01ed
      }
    };
    fetchProfile();
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/avatar.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("assignments")
      .upload(path, file, { upsert: true });

    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("assignments").getPublicUrl(path);
    const avatarUrl = urlData.publicUrl + `?t=${Date.now()}`;
    setForm((f) => ({ ...f, avatar_url: avatarUrl }));
    setUploading(false);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: form.display_name,
        institution: form.institution,
        role: form.role,
        avatar_url: form.avatar_url,
        school_name: form.school_name || null,
        subjects: form.subjects,
        grade_levels: form.grade_levels,
        feedback_language: form.feedback_language,
      })
      .eq("user_id", user.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Profile updated successfully!" });
    }
    setSaving(false);
  };

  const toggleListValue = (key: "subjects" | "grade_levels", value: string) => {
    setForm((f) => ({
      ...f,
      [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
    }));
  };

  const addCustomValue = (
    key: "subjects" | "grade_levels",
    raw: string,
    clear: () => void
  ) => {
    const v = raw.trim().slice(0, 60);
    if (!v || form[key].includes(v) || form[key].length >= 20) return;
    setForm((f) => ({ ...f, [key]: [...f[key], v] }));
    clear();
  };

  const displayName = form.display_name || user?.email?.split("@")[0] || "User";
  const initials = displayName.slice(0, 2).toUpperCase();

  if (loading) {
    return (
      <div className="min-h-screen pt-28 flex items-center justify-center">
        <p className="text-muted-foreground">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container mx-auto px-6 max-w-2xl">
        <ScrollReveal>
          <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>

          <h1 className="text-3xl md:text-4xl font-extrabold text-foreground mb-2">Profile Settings</h1>
          <p className="text-muted-foreground mb-10">Update your personal information and preferences</p>
        </ScrollReveal>

        <ScrollReveal>
          <div className="glass-card rounded-2xl p-8 space-y-8">
            {/* Avatar */}
            <div className="flex flex-col items-center gap-4">
              <div className="relative group">
                <Avatar className="h-24 w-24 border-2 border-border">
                  {form.avatar_url ? (
                    <AvatarImage src={form.avatar_url} alt={displayName} />
                  ) : null}
                  <AvatarFallback className="text-2xl font-bold bg-muted text-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Camera size={20} className="text-white" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {uploading ? "Uploading..." : "Click to change avatar"}
              </p>
            </div>

            {/* Form fields */}
            <div className="space-y-5">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                  <User size={13} /> Display Name
                </label>
                <Input
                  value={form.display_name}
                  onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                  placeholder="Your name"
                  className="bg-muted/50 border-border"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                  <Mail size={13} /> Email
                </label>
                <Input
                  value={user?.email || ""}
                  disabled
                  className="bg-muted/50 border-border opacity-60"
                />
                <p className="text-xs text-muted-foreground mt-1">Email cannot be changed here</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <Building size={13} /> Institution
                  </label>
                  <Input
                    value={form.institution}
                    onChange={(e) => setForm({ ...form, institution: e.target.value })}
                    placeholder="School or organization"
                    className="bg-muted/50 border-border"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                    <Briefcase size={13} /> Role
                  </label>
                  <Input
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="Teacher, Admin, etc."
                    className="bg-muted/50 border-border"
                  />
                </div>
              </div>
            </div>

            {/* Save */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto cta-solid rounded-xl font-semibold">
                <Save size={15} /> {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>

            {/* Sign Out */}
            <div className="pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground mb-3">Sign out of your account</p>
              <Button
                variant="outline"
                onClick={signOut}
                className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
              >
                <LogOut size={15} /> Sign Out
              </Button>
            </div>
          </div>
        </ScrollReveal>

        {/* Education profile */}
        <ScrollReveal>
          <div className="glass-card rounded-2xl p-8 mt-6 space-y-6">
            <div className="flex items-center gap-2">
              <GraduationCap size={18} className="text-primary" />
              <h2 className="text-lg font-bold text-foreground">Education profile</h2>
            </div>
            <p className="text-xs text-muted-foreground -mt-3">
              Used by Rydpen AI to personalize feedback and reports.
            </p>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 flex items-center gap-1.5">
                <Building size={13} /> School / Institution
              </label>
              <Input
                value={form.school_name}
                onChange={(e) => setForm({ ...form, school_name: e.target.value.slice(0, 120) })}
                placeholder="e.g. Nairobi Academy"
                maxLength={120}
                className="bg-muted/50 border-border"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">
                Subjects ({form.subjects.length} selected)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_SUBJECTS.map((s) => (
                  <SettingsChip
                    key={s}
                    active={form.subjects.includes(s)}
                    onClick={() => toggleListValue("subjects", s)}
                  >
                    {s}
                  </SettingsChip>
                ))}
                {form.subjects
                  .filter((s) => !PRESET_SUBJECTS.includes(s))
                  .map((s) => (
                    <SettingsChip key={s} active onClick={() => toggleListValue("subjects", s)}>
                      {s} <X size={12} className="ml-0.5" />
                    </SettingsChip>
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
                      addCustomValue("subjects", customSubject, () => setCustomSubject(""));
                    }
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => addCustomValue("subjects", customSubject, () => setCustomSubject(""))}
                  disabled={!customSubject.trim()}
                >
                  <Plus size={14} />
                </Button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">
                Grade levels ({form.grade_levels.length} selected)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_GRADES.map((g) => (
                  <SettingsChip
                    key={g}
                    active={form.grade_levels.includes(g)}
                    onClick={() => toggleListValue("grade_levels", g)}
                  >
                    {g}
                  </SettingsChip>
                ))}
                {form.grade_levels
                  .filter((g) => !PRESET_GRADES.includes(g))
                  .map((g) => (
                    <SettingsChip key={g} active onClick={() => toggleListValue("grade_levels", g)}>
                      {g} <X size={12} className="ml-0.5" />
                    </SettingsChip>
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
                      addCustomValue("grade_levels", customGrade, () => setCustomGrade(""));
                    }
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => addCustomValue("grade_levels", customGrade, () => setCustomGrade(""))}
                  disabled={!customGrade.trim()}
                >
                  <Plus size={14} />
                </Button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                <Languages size={13} /> Preferred feedback language
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {LANGUAGES.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setForm({ ...form, feedback_language: l })}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                      form.feedback_language === l
                        ? "border-primary bg-primary/5 text-foreground"
                        : "border-border hover:bg-muted text-muted-foreground"
                    )}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <Button
                onClick={handleSave}
                disabled={saving}
                className="w-full sm:w-auto cta-solid rounded-xl font-semibold"
              >
                <Save size={15} /> {saving ? "Saving..." : "Save Education Profile"}
              </Button>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};

function SettingsChip({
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

export default Settings;
