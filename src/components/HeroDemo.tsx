import { useState } from "react";
import { Send, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const HeroDemo = () => {
  const [rubric, setRubric] = useState("Grade out of 10. Check for clarity, grammar, and argument strength.");
  const [answer, setAnswer] = useState("The water cycle is when water goes up and comes down as rain. It keeps happening over and over.");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTry = async () => {
    if (!rubric.trim() || !answer.trim() || loading) return;
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

      const res = await fetch(`${supabaseUrl}/functions/v1/grade-assignment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${anonKey}`,
        },
        body: JSON.stringify({
          demoMode: true,
          rubric: rubric.trim(),
          studentAnswer: answer.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Grading failed");
      setResult(data);
    } catch (e: any) {
      console.error("Grade API error:", e);
      setError(e.message || "Grading service temporarily unavailable. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-yellow-400";
    if (score >= 40) return "text-orange-400";
    return "text-red-400";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="glass-card rounded-2xl p-5 md:p-6 max-w-2xl mx-auto mt-12"
    >
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={16} className="text-primary" />
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Try it live — no signup needed</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Rubric / Instructions</label>
          <textarea
            value={rubric}
            onChange={(e) => setRubric(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-border bg-background/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            placeholder="e.g. Grade out of 10 for clarity and grammar..."
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Student Answer</label>
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-border bg-background/50 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            placeholder="Paste a sample student answer here..."
          />
        </div>
      </div>

      <Button
        onClick={handleTry}
        disabled={loading || !rubric.trim() || !answer.trim()}
        className="w-full rounded-lg"
        size="sm"
      >
        {loading ? (
          <>
            <Loader2 size={14} className="animate-spin" /> Grading...
          </>
        ) : (
          <>
            <Send size={14} /> Grade It
          </>
        )}
      </Button>

      {error && (
        <p className="text-destructive text-xs mt-3 text-center">{error}</p>
      )}

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 border-t border-border pt-4 space-y-3"
          >
            <div className="flex items-center gap-3">
              <span className={`text-3xl font-extrabold ${getScoreColor(result.overall_score)}`}>
                {result.overall_score}<span className="text-sm text-muted-foreground font-normal">/100</span>
              </span>
              <span className="text-sm text-muted-foreground">Grade: <strong className="text-foreground">{result.grade}</strong></span>
            </div>

            {result.summary && (
              <p className="text-sm text-muted-foreground leading-relaxed">{result.summary}</p>
            )}

            {result.strengths?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Strengths</p>
                <ul className="space-y-1">
                  {result.strengths.map((s: string, i: number) => (
                    <li key={i} className="text-xs text-foreground/80 pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-emerald-400">{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.suggestions?.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-1">Suggestions</p>
                <ul className="space-y-1">
                  {result.suggestions.map((s: string, i: number) => (
                    <li key={i} className="text-xs text-foreground/80 pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-blue-400">{s}</li>
                  ))}
                </ul>
              </div>
            )}

            <p className="text-[10px] text-muted-foreground text-center pt-1">Powered by Rydpen AI</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HeroDemo;
