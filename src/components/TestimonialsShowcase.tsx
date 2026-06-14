import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { Quote, MapPin } from "lucide-react";
import portrait1 from "@/assets/portrait-1.jpg";
import portrait2 from "@/assets/portrait-2.jpg";
import portrait3 from "@/assets/portrait-3.jpg";

const testimonials = [
  {
    img: portrait1,
    name: "Dr. James O.",
    role: "University Lecturer",
    location: "Kampala, Uganda",
    quote:
      "The handwriting recognition is remarkably accurate. My students love the instant, detailed feedback — and I've reclaimed my evenings.",
    accent: "from-primary/20 to-transparent",
  },
  {
    img: portrait2,
    name: "Sarah Wambua",
    role: "Secondary School Teacher",
    location: "Mombasa, Kenya",
    quote:
      "Rydpen cut my grading time by 80%. I can finally focus on actually teaching, not drowning in stacks of papers every weekend.",
    accent: "from-accent/30 to-transparent",
  },
  {
    img: portrait3,
    name: "Amina B.",
    role: "Primary School Teacher",
    location: "Nairobi, Kenya",
    quote:
      "With 60 students per class, Rydpen is the only way I can give each child the personalized attention they deserve.",
    accent: "from-secondary/40 to-transparent",
  },
];

const TestimonialsShowcase = () => {
  const [active, setActive] = useState(1);
  const [paused, setPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const current = testimonials[active];

  // Tilt motion for active portrait
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 200, damping: 18 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 200, damping: 18 });

  const handleTilt = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const resetTilt = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  // Auto-advance
  useEffect(() => {
    if (paused || reduce) return;
    const id = setInterval(() => {
      setActive((a) => (a + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(id);
  }, [paused, reduce]);

  // Keyboard navigation
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActive((a) => (a + 1) % testimonials.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActive((a) => (a - 1 + testimonials.length) % testimonials.length);
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      role="region"
      aria-label="Testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
      className="relative outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-2xl"
    >
      {/* Ambient glow that shifts with selection */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className={`absolute inset-0 -z-10 bg-gradient-radial ${current.accent} blur-3xl`}
        />
      </AnimatePresence>

      <div className="grid lg:grid-cols-[1fr_1.2fr] gap-8 sm:gap-12 lg:gap-16 items-center">
        {/* Portrait stack */}
        <div
          className="relative h-[280px] xs:h-[340px] sm:h-[420px] md:h-[480px] mx-auto w-full max-w-md overflow-hidden"
          style={{ perspective: 1000 }}
        >
          {testimonials.map((t, i) => {
            const isActive = i === active;
            const offset = i - active;
            return (
              <motion.button
                key={t.name}
                onClick={() => setActive(i)}
                onMouseEnter={() => !isActive && setActive(i)}
                aria-label={`Show testimonial from ${t.name}`}
                className="absolute inset-0 flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full cursor-pointer"
                animate={{
                  scale: isActive ? 1 : 0.55,
                  x: offset * 80,
                  y: Math.abs(offset) * 30,
                  opacity: isActive ? 1 : 0.55,
                  zIndex: isActive ? 10 : 5 - Math.abs(offset),
                  filter: isActive ? "blur(0px)" : "blur(1px)",
                }}
                transition={{ type: "spring", stiffness: 180, damping: 22 }}
                whileHover={!isActive ? { scale: 0.65, opacity: 1, filter: "blur(0px) brightness(1.15)" } : {}}
              >
                <motion.div
                  className="relative w-44 h-44 xs:w-56 xs:h-56 sm:w-64 sm:h-64 md:w-80 md:h-80"
                  onMouseMove={isActive ? handleTilt : undefined}
                  onMouseLeave={isActive ? resetTilt : undefined}
                  style={
                    isActive && !reduce
                      ? { rotateX, rotateY, transformPerspective: 1000 }
                      : undefined
                  }
                  animate={
                    isActive && !reduce
                      ? { y: [0, -6, 0, 6, 0] }
                      : { y: 0 }
                  }
                  transition={
                    isActive && !reduce
                      ? { duration: 5, repeat: Infinity, ease: "easeInOut" }
                      : undefined
                  }
                >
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
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover rounded-full select-none pointer-events-none"
                    draggable={false}
                  />
                </motion.div>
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
              <p className="text-lg sm:text-2xl md:text-3xl font-medium text-foreground leading-snug mb-6 sm:mb-8">
                "{current.quote}"
              </p>
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="h-px flex-1 bg-border" />
                <div className="text-right">
                  <p className="text-sm sm:text-base font-semibold text-foreground">{current.name}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">{current.role}</p>
                  <motion.span
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                    className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground/80"
                  >
                    <MapPin size={12} className="text-primary/70" />
                    {current.location}
                  </motion.span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots */}
          <div className="flex gap-2 mt-10">
            {testimonials.map((t, i) => (
              <button
                key={t.name}
                onClick={() => setActive(i)}
                aria-label={`Go to testimonial ${i + 1}`}
                className="group p-2 -m-2"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    i === active
                      ? "w-10 bg-primary"
                      : "w-5 bg-border group-hover:bg-muted-foreground/50"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestimonialsShowcase;
