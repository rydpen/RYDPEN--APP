import { Star, AlertTriangle, Lightbulb, BookOpen, User, Hash, ClipboardList } from "lucide-react";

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
}

const GradingResultCard = ({ result, title, studentName, subject, gradeLevel }: Props) => {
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

      <p className="text-[10px] text-muted-foreground text-center pt-2">Powered by Rydpen AI</p>
    </div>
  );
};

export default GradingResultCard;
