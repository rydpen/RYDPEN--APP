import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, Check, ArrowRight } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const BENEFITS = [
  "Unlimited AI gradings & class chats",
  "Multi-class advanced analytics & exports",
  "Priority Gemini Pro grading speed",
  "Custom rubrics & student progress reports",
  "Email at-risk alerts to parents (coming soon)",
];

interface Props {
  open: boolean;
  onClose: () => void;
}

const ProUpsellDialog = ({ open, onClose }: Props) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const record = async (choice: "interested" | "skipped") => {
    if (!user) return;
    setBusy(true);
    await supabase
      .from("profiles")
      .update({
        pro_upsell_choice: choice,
        pro_upsell_seen_at: new Date().toISOString(),
      })
      .eq("user_id", user.id);
    setBusy(false);
  };

  const goPro = async () => {
    await record("interested");
    onClose();
    navigate("/pricing?source=onboarding");
  };

  const skip = async () => {
    await record("skipped");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && skip()}>
      <DialogContent className="max-w-md [&>button]:hidden">
        <div className="text-center space-y-3 mb-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="text-primary" size={22} />
          </div>
          <h2 className="text-xl font-bold text-foreground">Unlock Rydpen Pro</h2>
          <p className="text-sm text-muted-foreground">
            Get unlimited grading, deeper analytics, and priority AI — built for teachers serious about saving time.
          </p>
        </div>

        <ul className="space-y-2 mb-5">
          {BENEFITS.map((b) => (
            <li key={b} className="flex items-start gap-2 text-sm text-foreground">
              <Check size={16} className="text-primary mt-0.5 flex-shrink-0" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-2">
          <Button onClick={goPro} disabled={busy} className="w-full cta-solid gap-2">
            Go Pro <ArrowRight size={14} />
          </Button>
          <button
            onClick={skip}
            disabled={busy}
            className="w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors py-1.5"
          >
            Skip for now
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProUpsellDialog;
