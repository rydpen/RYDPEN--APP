import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Mail, Lock, User, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import ScrollReveal from "@/components/ScrollReveal";

const Auth = () => {
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isMagicLink, setIsMagicLink] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      if (isMagicLink) {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast({ title: "Check your email", description: "We sent you a magic link to sign in." });
      } else if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { full_name: fullName },
          },
        });
        if (error) throw error;
        toast({ title: "Account created!", description: "Check your email to verify your account." });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error: any) {
      setErrorMsg(error.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-24 pb-16">
      <ScrollReveal>
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-foreground mb-1">Rydpen AI</h1>
            <p className="text-xs text-muted-foreground tracking-wide">CBC-Aligned Grading & Feedback</p>
            <p className="text-sm text-muted-foreground mt-4">
              {isSignUp ? "Create your account to start grading smarter" : "Sign in to your account"}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-8 space-y-6">
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {isSignUp && !isMagicLink && (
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

              {!isMagicLink && (
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    required
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 bg-white/5 border-white/10"
                    minLength={6}
                  />
                </div>
              )}

              {errorMsg && (
                <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{errorMsg}</p>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl cta-solid font-semibold"
              >
                {submitting
                  ? "Please wait..."
                  : isMagicLink
                  ? "Send Magic Link"
                  : isSignUp
                  ? "Create Account"
                  : "Sign In"}
                <ArrowRight size={16} />
              </Button>
            </form>

            <div className="text-center space-y-2">
              <button
                onClick={() => { setIsMagicLink(!isMagicLink); setErrorMsg(""); }}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {isMagicLink ? "Use password instead" : "Sign in with magic link"}
              </button>
              <div>
                <button
                  onClick={() => { setIsSignUp(!isSignUp); setIsMagicLink(false); setErrorMsg(""); }}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {isSignUp ? "Already have an account? Sign in" : "Don't have an account? Sign up"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};

export default Auth;
