import { useEffect, useRef, useState, KeyboardEvent } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Quote } from "lucide-react";
import portrait1 from "@/assets/portrait-1.png";
import portrait2 from "@/assets/portrait-2.png";
import portrait3 from "@/assets/portrait-3.png";
import portrait4 from "@/assets/portrait-4.png";
import portrait5 from "@/assets/portrait-5.png";
import portrait6 from "@/assets/portrait-6.png";

const testimonials = [
  {
    img: portrait1,
    name: "Dr. Kwame A.",
    role: "University Lecturer, Nairobi",
    quote:
      "The handwriting recognition is remarkably accurate. My students love the instant, detailed feedback — and I've reclaimed my evenings.",
    accent: "from-primary/25 to-transparent",
  },
  {
    img: portrait2,
    name: "Sarah Wambua",
    role: "Secondary School Teacher, Kisumu",
    quote:
      "Rydpen cut my grading time by 80%. I can finally focus on actually teaching, not drowning in stacks of papers every weekend.",
    accent: "from-accent/30 to-transparent",
  },
  {
    img: portrait3,
    name: "Amina B.",
    role: "Teacher, Nyakasura School, Uganda",
    quote:
      "With 60 students per class, Rydpen is the only way I can give each child the personalized attention they deserve.",
    accent: "from-secondary/40 to-transparent",
  },
  {
    img: portrait4,
    name: "Joyce K.",
    role: "High School Teacher, Nakuru",
    quote:
      "The CBC-aligned feedback is spot on. My learners get clearer guidance in minutes than I could write in a whole evening.",
    accent: "from-primary/20 to-transparent",
  },
  {
    img: portrait5,
    name: "Hassan O.",
    role: "German Language Teacher, Mombasa",
    quote:
      "Even with mixed-language essays, Rydpen marks fairly and consistently. It's like having a tireless teaching assistant.",
    accent: "from-accent/25 to-transparent",
  },
  {
    img: portrait6,
    name: "Achieng' M.",
    role: "Freelance Tutor",
    quote:
      "I tutor across three schools. Rydpen lets me give every student the same high-quality, personalized feedback — fast.",
    accent: "from-secondary/35 to-transparent",
  },
];

const TestimonialsShowcase = () => {
  const [active, setActive] = useState(0);
  const current = testimonials[active];
  const containerRef = useRef<HTMLDivElement>(null);

  // Parallax glow that follows the cursor over the active portrait
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 120, damping: 20 });
  const sy = useSpring(my, { stiffness: 120, damping: 20 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % testimonials.length);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + testimonials.length) % testimonials.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(testimonials.length - 1);
    }
  };

  // Auto-advance every 7s, pause on hover/focus
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setActive((i) => (i + 1) % testimonials.length), 7000);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Testimonials"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onMouseEnter={() => setPaused(true)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-3xl"
    >
      {/* Cursor-following parallax glow that swaps color per testimonial */}
      <AnimatePresence mode="sync">
        <motion.div
          key={active}
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          className={`pointer-events-none absolute -z-10 left-0 top-0 w-[55%] h-[75%] rounded-full blur-3xl bg-gradient-radial ${current.accent}`}
          style={{
            x: useTransform(sx, (v) => `calc(${v * 100}% - 27%)`) as any,
            y: useTransform(sy, (v) => `calc(${v * 100}% - 37%)`) as any,
          }}
        />
      </AnimatePresence>

      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-16 items-center">
        {/* Portrait stack */}
        <div className="relative h-[420px] sm:h-[480px] mx-auto w-full max-w-md">
          {testimonials.map((t, i) => {
            const isActive = i === active;
            const offset = i - active;
            return (
              <motion.button
                key={t.name}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                aria-label={`Show testimonial from ${t.name}`}
                className="absolute inset-0 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full"
                animate={{
                  scale: isActive ? 1 : Math.max(0.4, 0.6 - Math.abs(offset) * 0.06),
                  x: offset * 70,
                  y: Math.abs(offset) * 22,
                  opacity: isActive ? 1 : Math.max(0.25, 0.6 - Math.abs(offset) * 0.12),
                  zIndex: isActive ? 10 : 5 - Math.abs(offset),
                  filter: isActive ? "blur(0px)" : `blur(${Math.min(3, Math.abs(offset))}px)`,
                }}
                transition={{ type: "spring", stiffness: 180, damping: 22 }}
                whileHover={!isActive ? { scale: 0.62, opacity: 0.85 } : {}}
              >
                <div className="relative w-64 h-64 sm:w-80 sm:h-80">
                  {isActive && (
                    <motion.span
                      layoutId="portrait-ring"
                      className="absolute inset-0 rounded-full ring-2 ring-primary/40 ring-offset-4 ring-offset-background"
                      transition={{ type: "spring", stiffness: 180, damping: 22 }}
                    />
                  )}
                  <img
                    src={t.img}
                    alt={t.name}
                    className="w-full h-full object-cover rounded-full select-none pointer-events-none"
                    draggable={false}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Quote panel */}
        <div className="relative min-h-[280px]">
          <Quote className="absolute -top-4 -left-2 w-12 h-12 text-primary/15" strokeWidth={1.5} />
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="relative"
            >
              <p className="text-2xl md:text-3xl font-medium text-foreground leading-snug mb-8">
                "{current.quote}"
              </p>
              <div className="flex items-center gap-4">
                <div className="h-px flex-1 bg-border" />
                <div className="text-right">
                  <p className="text-base font-semibold text-foreground">{current.name}</p>
                  <p className="text-sm text-muted-foreground">{current.role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Progress dots */}
          <div
            className="flex items-center gap-2 mt-10"
            role="tablist"
            aria-label="Choose testimonial"
          >
            {testimonials.map((t, i) => {
              const isActive = i === active;
              return (
                <button
                  key={t.name}
                  onClick={() => setActive(i)}
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show testimonial ${i + 1}: ${t.name}`}
                  className="group p-2 -m-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-full"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? "w-10 bg-primary"
                        : "w-5 bg-border group-hover:bg-muted-foreground/60"
                    }`}
                  />
                </button>
              );
            })}
            <span className="ml-3 text-xs text-muted-foreground tabular-nums">
              {String(active + 1).padStart(2, "0")} / {String(testimonials.length).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestimonialsShowcase;
