import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ChevronDown, ChevronUp, Star, AlertTriangle, Lightbulb, BookOpen, FileText } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

interface GradingResult {
  id: string;
  overall_score: number;
  grade: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  detailed_feedback: string;
  suggestions: string[];
  study_recommendations: string[];
  created_at: string;
  assignments: {
    title: string;
    subject: string | null;
    student_name: string | null;
    grade_level: string | null;
  };
}

interface Props {
  refreshKey: number;
}

const GradingHistory = ({ refreshKey }: Props) => {
  const { user } = useAuth();
  const [results, setResults] = useState<GradingResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const loadHistory = async () => {
      try {
        const timeout = setTimeout(() => {
          console.warn("GradingHistory fetch timeout");
          setResults([]);
          setLoading(false);
        }, 10000);

        const { data, error } = await supabase
          .from("grading_results")
          .select("*, assignments(title, subject, student_name, grade_level)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(20);

        clearTimeout(timeout);

        if (error) {
          console.error("GradingHistory fetch error:", error);
          setResults([]);
        } else {
          setResults((data as any) || []);
        }
      } catch (err) {
        console.error("GradingHistory load failed:", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    loadHistory();
  }, [user, refreshKey]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-yellow-400";
    if (score >= 40) return "text-orange-400";
    return "text-red-400";
  };

  const getGradeBg = (score: number) => {
    if (score >= 80) return "bg-emerald-500/20 border-emerald-500/30";
    if (score >= 60) return "bg-yellow-500/20 border-yellow-500/30";
    if (score >= 40) return "bg-orange-500/20 border-orange-500/30";
    return "bg-red-500/20 border-red-500/30";
  };

  if (loading) return <div className="text-center py-8 text-muted-foreground text-sm">Loading history...</div>;
  if (results.length === 0) return <div className="text-center py-8 text-muted-foreground text-sm">No grading results yet. Submit an assignment above!</div>;

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
        <FileText size={18} /> Grading History
      </h3>
      {results.map((r) => (
        <ScrollReveal key={r.id}>
          <div className="glass-card rounded-2xl overflow-hidden">
            {/* Header - always visible */}
            <button
              onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}
              className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-4 text-left">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${getGradeBg(r.overall_score)}`}>
                  <span className={`text-lg font-bold ${getScoreColor(r.overall_score)}`}>{r.grade}</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{r.assignments?.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {[r.assignments?.student_name, r.assignments?.subject, r.assignments?.grade_level].filter(Boolean).join(" · ") || "No details"}
                    {" · "}
                    {new Date(r.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-2xl font-bold ${getScoreColor(r.overall_score)}`}>
                  {r.overall_score}<span className="text-xs text-muted-foreground">/100</span>
                </span>
                {expandedId === r.id ? <ChevronUp size={16} className="text-muted-foreground" /> : <ChevronDown size={16} className="text-muted-foreground" />}
              </div>
            </button>

            {/* Expanded details */}
            {expandedId === r.id && (
              <div className="px-6 pb-6 space-y-5 border-t border-white/5 pt-5">
                {/* Summary */}
                <p className="text-sm text-muted-foreground leading-relaxed">{r.summary}</p>

                {/* Strengths */}
                {r.strengths?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Star size={13} /> Strengths
                    </h4>
                    <ul className="space-y-1.5">
                      {r.strengths.map((s, i) => (
                        <li key={i} className="text-sm text-foreground/80 pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-emerald-400">{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Weaknesses */}
                {r.weaknesses?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-orange-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <AlertTriangle size={13} /> Areas for Improvement
                    </h4>
                    <ul className="space-y-1.5">
                      {r.weaknesses.map((w, i) => (
                        <li key={i} className="text-sm text-foreground/80 pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-orange-400">{w}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Detailed Feedback */}
                {r.detailed_feedback && (
                  <div>
                    <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">Detailed Feedback</h4>
                    <p className="text-sm text-foreground/80 leading-relaxed">{r.detailed_feedback}</p>
                  </div>
                )}

                {/* Suggestions */}
                {r.suggestions?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Lightbulb size={13} /> Suggestions
                    </h4>
                    <ul className="space-y-1.5">
                      {r.suggestions.map((s, i) => (
                        <li key={i} className="text-sm text-foreground/80 pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-blue-400">{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Study Recommendations */}
                {r.study_recommendations?.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <BookOpen size={13} /> Study Recommendations
                    </h4>
                    <ul className="space-y-1.5">
                      {r.study_recommendations.map((s, i) => (
                        <li key={i} className="text-sm text-foreground/80 pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-purple-400">{s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </ScrollReveal>
      ))}
    </div>
  );
};

export default GradingHistory;
