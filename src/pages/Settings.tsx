import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { User, Mail, Building, Camera, Save, ArrowLeft, Briefcase, LogOut } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";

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
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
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
      })
      .eq("user_id", user.id);

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Profile updated successfully!" });
    }
    setSaving(false);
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
      </div>
    </div>
  );
};

export default Settings;
