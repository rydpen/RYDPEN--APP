import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import OnboardingDialog from "./OnboardingDialog";

const SKIP_PATHS = ["/auth", "/forgot-password", "/reset-password", "/unsubscribe"];

/**
 * Mounts a one-time onboarding wizard for users who haven't filled in
 * their teaching context yet. Stays out of the way on auth-related routes.
 */
const OnboardingGate = () => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      if (loading) return;
      if (!user) {
        setNeedsOnboarding(false);
        setChecked(false);
        return;
      }
      // Profile row is created by the handle_new_user trigger; brief retry handles race.
      let row: { onboarding_completed_at: string | null; role: string | null } | null = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        const { data } = await supabase
          .from("profiles")
          .select("onboarding_completed_at, role")
          .eq("user_id", user.id)
          .maybeSingle();
        if (data) {
          row = data as any;
          break;
        }
        await new Promise((r) => setTimeout(r, 400));
      }
      if (cancelled) return;
      // Admins skip onboarding silently.
      if (row?.role === "admin" && !row.onboarding_completed_at) {
        await supabase
          .from("profiles")
          .update({ onboarding_completed_at: new Date().toISOString() })
          .eq("user_id", user.id);
        setNeedsOnboarding(false);
      } else {
        setNeedsOnboarding(!row?.onboarding_completed_at);
      }
      setChecked(true);
    };
    check();
    return () => {
      cancelled = true;
    };
  }, [user, loading]);

  const onSkippablePath = SKIP_PATHS.some((p) => location.pathname.startsWith(p));

  if (!user || !checked || onSkippablePath || !needsOnboarding) return null;

  return <OnboardingDialog open={true} onComplete={() => setNeedsOnboarding(false)} />;
};

export default OnboardingGate;