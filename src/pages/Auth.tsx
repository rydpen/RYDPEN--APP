import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Mail, Lock, User, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import ScrollReveal from "@/components/ScrollReveal";
import { z } from "zod";
import SEO from "@/components/SEO";

const Auth = () => {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [isSignUp, setIsSignUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const authSchema = useMemo(
    () =>
      z.object({
        email: z.string().trim().email("Enter a valid email address").max(255, "Email is too long"),
        password: z
          .string()
          .trim()
          .min(6, "Password must be at least 6 characters")
          .max(72, "Password is too long"),
        fullName: z.string().trim().max(100, "Full name is too long").optional(),
      }),
    []
  );

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      const parsed = authSchema.safeParse({
        email,
        password,
        fullName: fullName || undefined,
      });

      if (!parsed.success) {
        throw new Error(parsed.error.issues[0]?.message || "Please check your details and try again.");
      }

      if (isSignUp) {
        if (!fullName.trim()) {
          throw new Error("Enter your full name to create your account.");
        }

        const { error } = await supabase.auth.signUp({
          email: parsed.data.email,
          password: parsed.data.password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: fullName.trim() },
          },
        });
        if (error) throw error;
        toast({ title: "Account created", description: "You can sign in right away." });
        setIsSignUp(false);
        setPassword("");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: parsed.data.email,
          password: parsed.data.password,
        });
        if (error) throw error;
      }
    } catch (error: any) {
      const message = error?.message || "Something went wrong. Please try again.";
      if (message.toLowerCase().includes("invalid login credentials")) {
        setErrorMsg("Email or password is incorrect. Please check and try again.");
      } else {
        setErrorMsg(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 pt-24 pb-16">
      <SEO
        title="Sign in to Rydpen — AI Grading for Teachers"
        description="Access your Rydpen account to grade assignments, view analytics, and manage your classes."
        path="/auth"
      />
      <ScrollReveal>
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-foreground mb-1">Rydpen AI</h1>
            <p className="text-xs text-muted-foreground tracking-wide">CBC-Aligned Grading & Feedback</p>
            <p className="text-sm text-muted-foreground mt-4">
              {isSignUp ? "Create your account to start grading smarter" : "Sign in to your account"}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-5 sm:p-8 space-y-6">
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {isSignUp && (
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10 bg-white/5 border-white/10"
                  />
                </div>
              )}

              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  required
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10"
                />
              </div>

              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  required
                  type="password"
                  placeholder={isSignUp ? "Create a password" : "Password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10"
                  minLength={6}
                />
              </div>

              {errorMsg && (
                <div className="space-y-2">
                  <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{errorMsg}</p>
                  {!isSignUp && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setErrorMsg("");
                        setPassword("");
                      }}
                      className="w-full rounded-xl"
                    >
                      Retry sign in
                    </Button>
                  )}
                </div>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl cta-solid font-semibold"
              >
                {submitting ? "Please wait..." : isSignUp ? "Create Account" : "Sign In"}
                <ArrowRight size={16} />
              </Button>
            </form>

            <div className="text-center space-y-2">
              <div>
                <button
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setErrorMsg("");
                    setPassword("");
                  }}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {isSignUp ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
                </button>
              </div>
              {!isSignUp && (
                <div>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Forgot your password?
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};

export default Auth;
