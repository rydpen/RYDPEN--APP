import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowRight, ArrowLeft } from "lucide-react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import ScrollReveal from "@/components/ScrollReveal";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(255),
});

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || successMsg) return;
    setErrorMsg("");
    setSuccessMsg("");
    const parsed = schema.safeParse({ email });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || "Invalid email");
      return;
    }
    setSubmitting(true);
    const timeoutId = setTimeout(() => {
      setErrorMsg("This is taking longer than expected. Please try again.");
      setSubmitting(false);
    }, 15000);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      clearTimeout(timeoutId);
      if (error) throw error;
      setSuccessMsg(
        "If an account exists for that email, we've sent a password reset link. Check your inbox (and spam folder)."
      );
    } catch (error: any) {
      clearTimeout(timeoutId);
      setErrorMsg(error?.message || "Couldn't send reset email. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-24 pb-16">
      <ScrollReveal>
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-foreground mb-1">Reset your password</h1>
            <p className="text-sm text-muted-foreground mt-2">
              Enter your email and we'll send you a link to set a new password.
            </p>
          </div>

          <div className="glass-card rounded-2xl p-8 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  ref={emailRef}
                  required
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10"
                  disabled={submitting || !!successMsg}
                  autoFocus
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
                disabled={submitting || !!successMsg || !email}
                className="w-full rounded-xl cta-solid font-semibold"
              >
                {submitting ? "Sending..." : successMsg ? "Sent" : "Send reset link"}
                <ArrowRight size={16} />
              </Button>
            </form>

            <div className="text-center">
              <Link
                to="/auth"
                className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft size={12} /> Back to sign in
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};

export default ForgotPassword;