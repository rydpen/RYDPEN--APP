import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quote } from "lucide-react";
import portrait1 from "@/assets/portrait-1.png";
import portrait2 from "@/assets/portrait-2.png";
import portrait3 from "@/assets/portrait-3.png";

const testimonials = [
  {
    img: portrait1,
    name: "Dr. Kwame A.",
    role: "University Lecturer, Accra",
    quote:
      "The handwriting recognition is remarkably accurate. My students love the instant, detailed feedback — and I've reclaimed my evenings.",
    accent: "from-primary/20 to-transparent",
  },
  {
    img: portrait2,
    name: "Sarah M.",
    role: "Secondary School Teacher, Nairobi",
    quote:
      "Rydpen cut my grading time by 80%. I can finally focus on actually teaching, not drowning in stacks of papers every weekend.",
    accent: "from-accent/30 to-transparent",
  },
  {
    img: portrait3,
    name: "Amina B.",
    role: "Primary School Teacher, Lagos",
    quote:
      "With 60 students per class, Rydpen is the only way I can give each child the personalized attention they deserve.",
    accent: "from-secondary/40 to-transparent",
  },
];

const TestimonialsShowcase = () => {
  const [active, setActive] = useState(1);
  const current = testimonials[active];

  return (
    <div className="relative">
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
                  scale: isActive ? 1 : 0.55,
                  x: offset * 110,
                  y: Math.abs(offset) * 30,
                  opacity: isActive ? 1 : 0.55,
                  zIndex: isActive ? 10 : 5 - Math.abs(offset),
                  filter: isActive ? "blur(0px)" : "blur(1px)",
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
