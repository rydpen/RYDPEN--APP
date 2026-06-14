import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, ArrowRight } from "lucide-react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import ScrollReveal from "@/components/ScrollReveal";

const schema = z
  .object({
    password: z.string().trim().min(6, "Password must be at least 6 characters").max(72),
    confirm: z.string().trim().min(6, "Please confirm your password"),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

const ResetPassword = () => {
  const navigate = useNavigate();
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    const hash = window.location.hash || "";
    const search = window.location.search || "";
    const isRecoveryCallback =
      hash.includes("type=recovery") ||
      hash.includes("access_token=") ||
      search.includes("type=recovery") ||
      search.includes("code=");

    // Supabase fires PASSWORD_RECOVERY when the user lands from the email link
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setRecoveryReady(true);
        setChecking(false);
      }
    });

    // Give Supabase a brief moment to process the recovery hash
    const timeout = setTimeout(async () => {
      if (cancelled) return;
      const { data: { session } } = await supabase.auth.getSession();
      if (cancelled) return;
      if (session && isRecoveryCallback) {
        setRecoveryReady(true);
        setChecking(false);
      } else {
        // Not a valid recovery flow — redirect to /auth
        setChecking(false);
        navigate("/auth", { replace: true });
      }
    }, 800);

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, [navigate]);

  useEffect(() => {
    if (recoveryReady) {
      passwordRef.current?.focus();
    }
  }, [recoveryReady]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || successMsg) return;
    setErrorMsg("");
    setSuccessMsg("");
    const parsed = schema.safeParse({ password, confirm });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || "Invalid password");
      return;
    }
    setSubmitting(true);
    // Safety timeout so the UI never gets stuck if the request hangs
    const timeoutId = setTimeout(() => {
      setErrorMsg("This is taking longer than expected. Please try again.");
      setSubmitting(false);
    }, 15000);
    try {
      const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
      clearTimeout(timeoutId);
      if (error) throw error;
      // Sign the user out so they re-authenticate with the new password
      await supabase.auth.signOut();
      setSuccessMsg("Password updated! Redirecting to sign in...");
      setTimeout(() => navigate("/auth", { replace: true }), 1500);
    } catch (error: any) {
      clearTimeout(timeoutId);
      setErrorMsg(error?.message || "Couldn't update your password. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-24 pb-16">
      <ScrollReveal>
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-foreground mb-1">Set a new password</h1>
            <p className="text-sm text-muted-foreground mt-2">
              {checking
                ? "Verifying your reset link..."
                : recoveryReady
                ? "Choose a strong password you haven't used before."
                : "Redirecting you to sign in..."}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-8 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={passwordRef}
                  required
                  type="password"
                  placeholder="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10"
                  minLength={6}
                  disabled={!recoveryReady || submitting}
                  autoFocus
                />
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  required
                  type="password"
                  placeholder="Confirm new password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10"
                  minLength={6}
                  disabled={!recoveryReady || submitting}
                />
              </div>

              {errorMsg && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{errorMsg}</p>
              )}
              {successMsg && (
                <p className="text-sm text-foreground bg-primary/10 rounded-lg px-3 py-2">{successMsg}</p>
              )}

              <Button
                type="submit"
                disabled={submitting || !recoveryReady}
                className="w-full rounded-xl cta-solid font-semibold"
              >
                {submitting ? "Updating..." : "Update password"}
                <ArrowRight size={16} />
              </Button>
            </form>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};

export default ResetPassword;