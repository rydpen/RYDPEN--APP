import { useState } from "react";
import {
  Star, AlertTriangle, Lightbulb, BookOpen, User, Hash, ClipboardList,
  ShieldCheck, Bot, Copy, RefreshCw, Loader2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface PerQuestionScore {
  question: string;
  score: number;
  max_score: number;
  feedback: string;
}

interface Props {
  result: any;
  title: string;
  studentName?: string | null;
  subject?: string | null;
  gradeLevel?: string | null;
  assignmentId?: string;
  onUpdated?: (patch: any) => void;
}

const GradingResultCard = ({ result, title, studentName, subject, gradeLevel, assignmentId, onUpdated }: Props) => {
  const { toast } = useToast();
  const [recheckLoading, setRecheckLoading] = useState(false);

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

  const getQuestionScoreColor = (score: number, maxScore: number) => {
    const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
    return getScoreColor(pct);
  };

  const extractedName = result.student_name || studentName;
  const extractedId = result.student_id;
  const perQuestion: PerQuestionScore[] = result.per_question_scores || [];

  // ----- Originality -----
  const aiLikelihood: number | null =
    result.ai_likelihood !== undefined && result.ai_likelihood !== null
      ? Number(result.ai_likelihood)
      : null;
  const aiReasons: string[] = Array.isArray(result.ai_reasons) ? result.ai_reasons : [];
  const plagScore: number | null =
    result.plagiarism_score !== undefined && result.plagiarism_score !== null
      ? Number(result.plagiarism_score)
      : null;
  const plagMatches: any[] = Array.isArray(result.plagiarism_matches) ? result.plagiarism_matches : [];
  const originalityNote: string | null = result.originality_note || null;
  const checkedAt: string | null = result.originality_checked_at || null;
  const hasOriginality = aiLikelihood !== null || plagScore !== null || !!originalityNote || !!checkedAt;

  const aiBadge = (v: number) => {
    if (v >= 70) return { label: "Likely AI", cls: "bg-red-500/20 text-red-300 border-red-500/30" };
    if (v >= 40) return { label: "Mixed", cls: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30" };
    return { label: "Likely human", cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" };
  };
  const plagBadge = (v: number) => {
    if (v >= 50) return { label: "High overlap", cls: "bg-red-500/20 text-red-300 border-red-500/30" };
    if (v >= 15) return { label: "Some overlap", cls: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30" };
    return { label: "Original", cls: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" };
  };

  const recheck = async () => {
    if (!assignmentId) return;
    setRecheckLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("check-originality", {
        body: { assignmentId },
      });
      if (error) throw error;
      const r = data?.result || {};
      onUpdated?.({
        ai_likelihood: r.ai_likelihood ?? null,
        ai_reasons: r.ai_reasons ?? [],
        plagiarism_score: r.plagiarism_score ?? null,
        plagiarism_matches: r.plagiarism_matches ?? [],
        originality_checked_at: new Date().toISOString(),
      });
      toast({ title: "Originality re-checked" });
    } catch (e: any) {
      toast({ title: "Re-check failed", description: e?.message || "Try again later", variant: "destructive" });
    } finally {
      setRecheckLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-6 space-y-6">
      {/* Student identification (if extracted from paper) */}
      {(extractedName || extractedId) && (
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground border-b border-border pb-3">
          {extractedName && (
            <span className="flex items-center gap-1">
              <User size={12} /> {extractedName}
            </span>
          )}
          {extractedId && (
            <span className="flex items-center gap-1">
              <Hash size={12} /> {extractedId}
            </span>
          )}
        </div>
      )}

      {/* Score header */}
      <div className="flex items-center gap-5">
        <div className={`w-16 h-16 rounded-xl flex items-center justify-center border-2 ${getGradeBg(result.overall_score)}`}>
          <span className={`text-2xl font-bold ${getScoreColor(result.overall_score)}`}>{result.grade}</span>
        </div>
        <div>
          {title && <h3 className="text-xl font-bold text-foreground">{title}</h3>}
          <p className="text-sm text-muted-foreground">
            {[subject, gradeLevel].filter(Boolean).join(" · ")}
          </p>
          <p className={`text-3xl font-extrabold mt-1 ${getScoreColor(result.overall_score)}`}>
            {result.overall_score}<span className="text-sm text-muted-foreground font-normal">/100</span>
          </p>
        </div>
      </div>

      <p className="text-sm text-muted-foreground leading-relaxed">{result.summary}</p>

      {/* Per-question breakdown */}
      {perQuestion.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <ClipboardList size={13} /> Question Breakdown
          </h4>
          <div className="space-y-2">
            {perQuestion.map((q, i) => (
              <div key={i} className="rounded-lg border border-border p-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">{q.question}</span>
                  <span className={`text-sm font-bold ${getQuestionScoreColor(q.score, q.max_score)}`}>
                    {q.score}/{q.max_score}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{q.feedback}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.strengths?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Star size={13} /> Strengths
          </h4>
          <ul className="space-y-1.5">
            {result.strengths.map((s: string, i: number) => (
              <li key={i} className="text-sm text-foreground/80 pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-emerald-400">{s}</li>
            ))}
          </ul>
        </div>
      )}

      {result.weaknesses?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-orange-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <AlertTriangle size={13} /> Areas for Improvement
          </h4>
          <ul className="space-y-1.5">
            {result.weaknesses.map((w: string, i: number) => (
              <li key={i} className="text-sm text-foreground/80 pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-orange-400">{w}</li>
            ))}
          </ul>
        </div>
      )}

      {result.detailed_feedback && (
        <div>
          <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">Detailed Feedback</h4>
          <p className="text-sm text-foreground/80 leading-relaxed">{result.detailed_feedback}</p>
        </div>
      )}

      {result.suggestions?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Lightbulb size={13} /> Suggestions
          </h4>
          <ul className="space-y-1.5">
            {result.suggestions.map((s: string, i: number) => (
              <li key={i} className="text-sm text-foreground/80 pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-blue-400">{s}</li>
            ))}
          </ul>
        </div>
      )}

      {result.study_recommendations?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <BookOpen size={13} /> Study Recommendations
          </h4>
          <ul className="space-y-1.5">
            {result.study_recommendations.map((r: string, i: number) => (
              <li key={i} className="text-sm text-foreground/80 pl-4 relative before:content-['•'] before:absolute before:left-0 before:text-purple-400">{r}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Originality */}
      {(hasOriginality || assignmentId) && (
        <div className="border-t border-border pt-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck size={13} /> Originality
            </h4>
            {assignmentId && (
              <button
                type="button"
                onClick={recheck}
                disabled={recheckLoading}
                className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors disabled:opacity-50"
              >
                {recheckLoading ? <Loader2 size={11} className="animate-spin" /> : <RefreshCw size={11} />}
                {recheckLoading ? "Checking…" : "Re-check"}
              </button>
            )}
          </div>

          {originalityNote && !aiLikelihood && plagScore === null && (
            <p className="text-xs text-muted-foreground italic">{originalityNote}</p>
          )}

          {(aiLikelihood !== null || plagScore !== null) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* AI detection */}
              {aiLikelihood !== null && (
                <div className="rounded-lg border border-border p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Bot size={12} /> AI-written estimate
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${aiBadge(aiLikelihood).cls}`}>
                      {aiBadge(aiLikelihood).label}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-foreground">{aiLikelihood}</span>
                    <span className="text-xs text-muted-foreground">/100</span>
                  </div>
                  {aiReasons.length > 0 && (
                    <ul className="space-y-1">
                      {aiReasons.slice(0, 3).map((r, i) => (
                        <li key={i} className="text-[11px] text-foreground/70 pl-3 relative before:content-['•'] before:absolute before:left-0">
                          {r}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Plagiarism */}
              {plagScore !== null && (
                <div className="rounded-lg border border-border p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Copy size={12} /> Cross-class match
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${plagBadge(plagScore).cls}`}>
                      {plagBadge(plagScore).label}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-foreground">{plagScore}</span>
                    <span className="text-xs text-muted-foreground">% similar</span>
                  </div>
                  {plagMatches.length > 0 ? (
                    <ul className="space-y-1.5">
                      {plagMatches.slice(0, 3).map((m, i) => (
                        <li key={i} className="text-[11px] text-foreground/70">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate">
                              <span className="text-foreground font-medium">{m.student_name || "Unknown"}</span>
                              <span className="text-muted-foreground"> · {m.title}</span>
                            </span>
                            <span className="text-foreground/60 shrink-0">{m.similarity}%</span>
                          </div>
                          {m.snippet && (
                            <p className="text-[10px] text-muted-foreground italic mt-0.5 line-clamp-2">
                              "{m.snippet}"
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[11px] text-muted-foreground">No significant overlap with prior submissions.</p>
                  )}
                </div>
              )}
            </div>
          )}

          <p className="text-[10px] text-muted-foreground mt-2 italic">
            AI estimate, not proof. Use as one signal alongside your judgement.
          </p>
        </div>
      )}

      <p className="text-[10px] text-muted-foreground text-center pt-2">Powered by Rydpen AI</p>
    </div>
  );
};

export default GradingResultCard;
