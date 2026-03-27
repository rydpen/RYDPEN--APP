import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { User, Mail, Building, Clock, Edit2, Save, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import ScrollReveal from "@/components/ScrollReveal";
import { Link } from "react-router-dom";

interface Profile {
  display_name: string | null;
  avatar_url: string | null;
  role: string | null;
  institution: string | null;
  created_at: string;
}

const Dashboard = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ display_name: "", institution: "", role: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (!error && data) {
        setProfile(data);
        setForm({
          display_name: data.display_name || "",
          institution: data.institution || "",
          role: data.role || "",
        });
      }
      setLoading(false);
    };
    fetchProfile();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: form.display_name,
        institution: form.institution,
        role: form.role,
      })
      .eq("user_id", user.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setProfile((prev) => prev ? { ...prev, ...form } : prev);
      setEditing(false);
      toast({ title: "Profile updated!" });
    }
    setSaving(false);
  };

  const displayName = profile?.display_name || user?.email?.split("@")[0] || "User";
  const initials = displayName.slice(0, 2).toUpperCase();
  const joinDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long" })
    : "";

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container mx-auto px-6 max-w-3xl">
        <ScrollReveal>
          <div className="text-center mb-10">
            <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">Dashboard</p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground">
              Welcome, {displayName}
            </h1>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <div className="glass-card rounded-2xl p-8">
            {/* Avatar & header */}
            <div className="flex items-center gap-5 mb-8">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  className="w-16 h-16 rounded-full object-cover border-2 border-white/10"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-xl font-bold text-foreground border border-white/10">
                  {initials}
                </div>
              )}
              <div className="flex-1">
                <h2 className="text-xl font-bold text-foreground">{displayName}</h2>
                <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                  <Mail size={13} /> {user?.email}
                </p>
              </div>
              {!editing && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(true)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Edit2 size={15} />
                </Button>
              )}
            </div>

            {loading ? (
              <div className="text-center py-8 text-muted-foreground text-sm">Loading profile...</div>
            ) : editing ? (
              /* Edit form */
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Display Name</label>
                  <Input
                    value={form.display_name}
                    onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                    className="bg-white/5 border-white/10"
                    placeholder="Your name"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Institution</label>
                    <Input
                      value={form.institution}
                      onChange={(e) => setForm({ ...form, institution: e.target.value })}
                      className="bg-white/5 border-white/10"
                      placeholder="School or organization"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Role</label>
                    <Input
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      className="bg-white/5 border-white/10"
                      placeholder="Teacher, Admin, etc."
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button onClick={handleSave} disabled={saving} className="cta-solid rounded-xl font-semibold">
                    <Save size={15} /> {saving ? "Saving..." : "Save"}
                  </Button>
                  <Button variant="ghost" onClick={() => setEditing(false)} className="text-muted-foreground">
                    <X size={15} /> Cancel
                  </Button>
                </div>
              </div>
            ) : (
              /* Profile info */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                  <User size={16} className="text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Role</p>
                    <p className="text-sm font-medium text-foreground">{profile?.role || "Not set"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Building size={16} className="text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Institution</p>
                    <p className="text-sm font-medium text-foreground">{profile?.institution || "Not set"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock size={16} className="text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Member since</p>
                    <p className="text-sm font-medium text-foreground">{joinDate}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail size={16} className="text-muted-foreground mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm font-medium text-foreground">{user?.email}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollReveal>

        {/* Quick link to AI Grading */}
        <div className="mt-10">
          <ScrollReveal>
            <Link to="/grade" className="glass-card rounded-2xl p-8 flex items-center justify-between hover:bg-accent/50 transition-colors block">
              <div>
                <h3 className="text-lg font-bold text-foreground">AI Grading</h3>
                <p className="text-sm text-muted-foreground">Upload assignments and get instant AI-powered feedback</p>
              </div>
              <Button className="cta-solid rounded-xl font-semibold">Go to Grading →</Button>
            </Link>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
