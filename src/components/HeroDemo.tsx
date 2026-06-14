import { useEffect, useRef, useState } from "react";
import { Send, Loader2, Sparkles, Image as ImageIcon, FileText, BookOpen, X, Lock, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import type { Subject } from "@/components/SubjectSelector";

const TRY_LIMIT = 2;
const STORAGE_KEY = "rydpen_demo_tries_v1";
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4MB — enforces single-page sized uploads

type Tab = "text" | "image" | "lesson";

const fileToDataUri = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

interface HeroDemoProps {
  subject?: Subject | null;
}

const HeroDemo = ({ subject }: HeroDemoProps) => {
  const [tab, setTab] = useState<Tab>("text");
  const [rubric, setRubric] = useState("Grade out of 10. Check for clarity, grammar, and argument strength.");
  const [answer, setAnswer] = useState("The water cycle is when water goes up and comes down as rain. It keeps happening over and over.");
  const [lessonReq, setLessonReq] = useState("A 30-minute Grade 5 science lesson on photosynthesis (CBC).");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [lesson, setLesson] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [triesUsed, setTriesUsed] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // When the user picks a subject from the homepage selector, seed the demo with relevant rubric + sample.
  useEffect(() => {
    if (!subject) return;
    setRubric(subject.rubric);
    setAnswer(subject.sample);
    // Worksheets and lab reports are commonly uploaded as a page → default to image upload.
    if (subject.id === "worksheets" || subject.id === "lab") {
      setTab("image");
    } else {
      setTab("text");
    }
    setError(null);
    setResult(null);
    setLesson(null);
  }, [subject?.id]);

  useEffect(() => {
    try {
      const n = parseInt(localStorage.getItem(STORAGE_KEY) || "0", 10);
      setTriesUsed(Number.isFinite(n) ? n : 0);
    } catch {}
  }, []);

  const remaining = Math.max(0, TRY_LIMIT - triesUsed);
  const limitReached = remaining === 0;

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image (JPG/PNG/WEBP). PDFs aren't supported in the demo — try the full app.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Image too large. Demo accepts up to ~4MB (single page). Use the full app for bigger files.");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    try {
      const uri = await fileToDataUri(file);
      setImageDataUri(uri);
    } catch {
      setError("Could not read that file. Try another image.");
    }
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageDataUri(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const incrementTries = () => {
    const next = triesUsed + 1;
    setTriesUsed(next);
    try { localStorage.setItem(STORAGE_KEY, String(next)); } catch {}
  };

  const handleTry = async () => {
    if (loading || limitReached) return;
    setError(null);

    // Validate per tab
    if (tab === "text" && (!rubric.trim() || !answer.trim())) {
      setError("Add a rubric and a student answer to grade.");
      return;
    }
    if (tab === "image" && (!rubric.trim() || !imageDataUri)) {
      setError("Add a rubric and upload one image of the answer.");
      return;
    }
    if (tab === "lesson" && lessonReq.trim().length < 5) {
      setError("Describe the lesson you want to plan.");
      return;
    }

    setLoading(true);
    setResult(null);
    setLesson(null);

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

      const payload: any = { demoMode: true };
      if (tab === "lesson") {
        payload.mode = "lesson";
        payload.lessonRequest = lessonReq.trim();
      } else {
        payload.mode = "grade";
        payload.rubric = rubric.trim();
        if (tab === "text") payload.studentAnswer = answer.trim();
        if (tab === "image") payload.imageDataUri = imageDataUri;
      }

      const res = await fetch(`${supabaseUrl}/functions/v1/grade-assignment`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${anonKey}` },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      if (data.mode === "lesson") setLesson(data.lesson);
      else setResult(data);

      incrementTries();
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

  const tabs: { id: Tab; label: string; icon: typeof FileText }[] = [
    { id: "text", label: "Grade text", icon: FileText },
    { id: "image", label: "Grade image", icon: ImageIcon },
    { id: "lesson", label: "Plan a lesson", icon: BookOpen },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="glass-card rounded-2xl p-5 md:p-6 max-w-2xl mx-auto mt-12"
    >
      <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-primary" />
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {subject ? `Try Rydpen on a ${subject.label.toLowerCase()} sample` : "Try Rydpen AI live — no signup"}
          </span>
        </div>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${limitReached ? "bg-red-500/15 text-red-400" : "bg-emerald-500/15 text-emerald-400"}`}>
          {limitReached ? "Demo limit reached" : `${remaining} of ${TRY_LIMIT} tries left`}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-background/40 border border-border mb-4">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setError(null); }}
              disabled={loading}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={13} />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Inputs per tab */}
      {tab === "text" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Rubric / Instructions</label>
            <textarea
              value={rubric}
              onChange={(e) => setRubric(e.target.value)}
              rows={3}
              disabled={limitReached}
              className="w-full rounded-lg border border-border bg-background/50 px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none disabled:opacity-50"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Student Answer</label>
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              rows={3}
              disabled={limitReached}
              className="w-full rounded-lg border border-border bg-background/50 px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none disabled:opacity-50"
            />
          </div>
        </div>
      )}

      {tab === "image" && (
        <div className="space-y-3 mb-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Rubric / Instructions</label>
            <textarea
              value={rubric}
              onChange={(e) => setRubric(e.target.value)}
              rows={2}
              disabled={limitReached}
              className="w-full rounded-lg border border-border bg-background/50 px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none disabled:opacity-50"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Upload one page (image only, max 4MB)</label>
            {!imagePreview ? (
              <label className={`flex flex-col items-center justify-center gap-2 w-full h-28 rounded-lg border-2 border-dashed border-border bg-background/30 cursor-pointer hover:bg-background/50 transition ${limitReached ? "opacity-50 pointer-events-none" : ""}`}>
                <ImageIcon size={20} className="text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Tap to upload an image of the answer</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImagePick}
                  className="hidden"
                  disabled={limitReached}
                />
              </label>
            ) : (
              <div className="relative inline-block">
                <img src={imagePreview} alt="preview" className="max-h-32 rounded-lg border border-border" />
                <button
                  onClick={clearImage}
                  className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-background border border-border flex items-center justify-center hover:bg-accent"
                  aria-label="Remove image"
                >
                  <X size={12} />
                </button>
                {imageFile && (
                  <p className="text-[10px] text-muted-foreground mt-1">{imageFile.name} · {(imageFile.size / 1024).toFixed(0)} KB</p>
                )}
              </div>
            )}
            <p className="text-[10px] text-muted-foreground mt-1">PDFs and multi-page documents are available in the full app.</p>
          </div>
        </div>
      )}

      {tab === "lesson" && (
        <div className="mb-4">
          <label className="text-xs font-medium text-muted-foreground mb-1 block">Describe the lesson you want</label>
          <textarea
            value={lessonReq}
            onChange={(e) => setLessonReq(e.target.value)}
            rows={3}
            disabled={limitReached}
            placeholder="e.g. 30-minute Grade 5 CBC lesson on fractions"
            className="w-full rounded-lg border border-border bg-background/50 px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none disabled:opacity-50"
          />
        </div>
      )}

      <Button
        onClick={handleTry}
        disabled={loading || limitReached}
        className="w-full rounded-lg"
        size="sm"
      >
        {limitReached ? (
          <><Lock size={14} /> Sign up to keep using Rydpen AI</>
        ) : loading ? (
          <><Loader2 size={14} className="animate-spin" /> Working...</>
        ) : (
          <><Send size={14} /> {tab === "lesson" ? "Generate lesson" : "Grade it"}</>
        )}
      </Button>

      {error && <p className="text-destructive text-xs mt-3 text-center">{error}</p>}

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
            {result.summary && <p className="text-sm text-muted-foreground leading-relaxed">{result.summary}</p>}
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

        {lesson && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 border-t border-border pt-4"
          >
            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2 flex items-center gap-1">
              <BookOpen size={12} /> Lesson plan
            </p>
            <pre className="text-xs text-foreground/85 whitespace-pre-wrap leading-relaxed font-sans">{lesson}</pre>
            <p className="text-[10px] text-muted-foreground text-center pt-3">Powered by Rydpen AI</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default HeroDemo;