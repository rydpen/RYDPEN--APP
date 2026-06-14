import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Zap,
  Layers,
  LayoutDashboard,
  ArrowRight,
  ArrowLeft,
  X,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "rydpen.firstRunTour.v1";

const STEPS = [
  {
    icon: Sparkles,
    title: "Grade with AI",
    body:
      "Snap a photo, upload PDFs, or paste text. Rydpen reads handwriting, applies your rubric, and writes feedback in seconds.",
    cta: "Try AI Grading",
    href: "/grade",
  },
  {
    icon: Zap,
    title: "Got scores already? Just type them",
    body:
      "Quick Analysis lets you paste names + marks from Excel and get instant class insights — no photos needed.",
    cta: "Open Quick Analysis",
    href: "/quick-analysis",
  },
  {
    icon: Layers,
    title: "Organise by class",
    body:
      "Teach more than one group? Create classes so each one keeps its own students, papers, and trends.",
    cta: "See classes",
    href: "/classes",
  },
  {
    icon: LayoutDashboard,
    title: "Your dashboard tells the story",
    body:
      "Average scores, who's at risk, time saved, and trends — all updated automatically as you grade.",
    cta: "Go to Dashboard",
    href: "/dashboard",
  },
];

export const startFirstRunTour = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("rydpen:tour:start"));
  } catch {}
};

/**
 * Lightweight 4-step welcome tour shown once after onboarding (or on demand).
 * No DOM anchoring — a calm centered modal with skip + back + next.
 */
const FirstRunTour = () => {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const trigger = () => {
      try {
        if (localStorage.getItem(STORAGE_KEY) === "done") return;
      } catch {}
      setIdx(0);
      setOpen(true);
    };
    window.addEventListener("rydpen:tour:start", trigger);
    return () => window.removeEventListener("rydpen:tour:start", trigger);
  }, []);

  const finish = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "done");
    } catch {}
    setOpen(false);
  };

  if (!open) return null;
  const step = STEPS[idx];
  const Icon = step.icon;
  const isLast = idx === STEPS.length - 1;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-background/70 backdrop-blur-sm px-4"
        onClick={finish}
      >
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-md rounded-3xl border border-border bg-card shadow-2xl p-7"
        >
          <button
            onClick={finish}
            aria-label="Close tour"
            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={16} />
          </button>

          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-5">
            <Icon className="w-5 h-5 text-primary" />
          </div>

          <h2 className="text-xl font-bold text-foreground tracking-tight mb-2">
            {step.title}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-7">
            {step.body}
          </p>

          {/* Dots */}
          <div className="flex items-center justify-center gap-1.5 mb-6">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === idx ? "w-7 bg-primary" : "w-1.5 bg-muted"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {idx > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIdx((i) => Math.max(0, i - 1))}
                className="text-muted-foreground"
              >
                <ArrowLeft size={14} className="mr-1" /> Back
              </Button>
            )}
            <div className="flex-1" />
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                finish();
                navigate(step.href);
              }}
            >
              {step.cta}
            </Button>
            {!isLast ? (
              <Button size="sm" onClick={() => setIdx((i) => i + 1)}>
                Next <ArrowRight size={14} className="ml-1" />
              </Button>
            ) : (
              <Button size="sm" onClick={finish}>
                Done <Check size={14} className="ml-1" />
              </Button>
            )}
          </div>

          <button
            type="button"
            onClick={finish}
            className="mt-4 w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Skip — I'll explore on my own
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default FirstRunTour;