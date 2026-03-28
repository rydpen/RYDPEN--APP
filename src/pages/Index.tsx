import { useRef } from "react";
import { Link } from "react-router-dom";
import { Camera, Zap, Target, BarChart3, Globe, School, Upload, Brain, MessageSquare, ArrowRight, CheckCircle2 } from "lucide-react";
import heroClouds from "@/assets/hero-clouds.png";
import AnimatedCounter from "@/components/AnimatedCounter";
import ScrollReveal from "@/components/ScrollReveal";
import HeroDemo from "@/components/HeroDemo";
import RotatingWords from "@/components/RotatingWords";
import { motion, useScroll, useTransform } from "framer-motion";

const features = [
  { icon: Camera, title: "Computer Vision Grading", desc: "Snap, upload, get results. Our AI reads handwriting and printed text with precision." },
  { icon: Zap, title: "Instant Detailed Feedback", desc: "Actionable insights in seconds, not weeks. Students learn while the material is fresh." },
  { icon: Target, title: "Bias-Free Assessment", desc: "Consistent standards for every student. AI removes unconscious bias from grading." },
  { icon: BarChart3, title: "Analytics Dashboard", desc: "Track student progress over time with powerful, visual analytics." },
  { icon: Globe, title: "Built for Africa, Made for the World", desc: "Works across curricula — CBC, WAEC, Cambridge, IB, and more." },
  { icon: School, title: "All Education Levels", desc: "Primary to university, polytechnics, and freelance educators." },
];

const steps = [
  { icon: Upload, step: "01", title: "Upload", desc: "Scan or photograph assignments using any device." },
  { icon: Brain, step: "02", title: "AI Grades", desc: "Computer vision processes handwriting and content instantly." },
  { icon: MessageSquare, step: "03", title: "Feedback Delivered", desc: "Students receive detailed, personalized feedback." },
];

const testimonials = [
  { name: "Sarah M.", role: "Secondary School Teacher, Nairobi", quote: "Rydpen cut my grading time by 80%. I can finally focus on actually teaching my students." },
  { name: "Dr. Kwame A.", role: "University Lecturer, Accra", quote: "The handwriting recognition is remarkably accurate. My students love the instant feedback." },
  { name: "Amina B.", role: "Primary School Teacher, Lagos", quote: "With 60 students per class, Rydpen is the only way I can give each child personalized attention." },
];

const stats = [
  { value: 10000, suffix: "+", label: "Assignments Graded" },
  { value: 500, suffix: "+", label: "Educators" },
  { value: 20, suffix: "+", label: "Countries" },
];

const Index = () => {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden">
        <motion.img
          src={heroClouds}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          width={1920}
          height={1080}
          style={{ y: bgY }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B141E]/30 via-[#0B141E]/50 to-[#0B141E]" />

        <div className="relative z-10 container mx-auto px-6 pt-32 pb-20">
          <div className="max-w-3xl">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mb-6"
            >
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold text-muted-foreground tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Now grading in 20+ countries
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-foreground leading-[1.08] mb-6 drop-shadow-lg"
            >
              Grade smarter.{" "}
              <br className="hidden sm:block" />
              <RotatingWords
                words={["Teach more.", "Save hours.", "Scale fast.", "Stay fair."]}
                className="text-secondary"
              />
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="text-lg md:text-xl text-secondary max-w-xl mb-10 leading-relaxed drop-shadow-md"
            >
              Rydpen turns stacks of assignments into instant, detailed feedback — so you can spend less time marking and more time inspiring.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="flex flex-wrap items-center gap-4"
            >
              <Link
                to="/contact"
                className="group px-7 py-3.5 rounded-lg cta-solid font-semibold text-sm hover:opacity-90 transition-all inline-flex items-center gap-2"
              >
                Start grading free
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/pricing"
                className="px-7 py-3.5 rounded-lg cta-outline font-semibold text-sm hover:bg-accent/80 transition-all inline-flex items-center gap-2"
              >
                See pricing
              </Link>
            </motion.div>
          </div>

          <HeroDemo />
        </div>

        {/* Bottom tagline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="absolute bottom-8 right-8 z-10 hidden md:block"
        >
          <p className="text-sm text-muted-foreground/60">Smart grading feels effortless, not heavy.</p>
        </motion.div>
      </section>

      {/* Stats Bar */}
      <section className="py-16 border-y border-border/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl md:text-4xl font-extrabold text-foreground">
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">Features</p>
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground">
                Everything you need to grade smarter
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <ScrollReveal key={f.title} delay={i * 0.1}>
                <div className="glass-card rounded-2xl p-6 h-full group hover:border-white/10 transition-all duration-300 hover:-translate-y-1">
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-4 group-hover:bg-white/10 transition-colors">
                    <f.icon size={22} className="text-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 border-y border-border/30">
        <div className="container mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">How It Works</p>
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground">
                Three steps to better grading
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((s, i) => (
              <ScrollReveal key={s.title} delay={i * 0.15}>
                <div className="text-center group">
                  <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-5 group-hover:bg-white/10 transition-colors">
                    <s.icon size={28} className="text-foreground" />
                  </div>
                  <span className="text-xs font-bold text-muted-foreground tracking-widest">{s.step}</span>
                  <h3 className="text-xl font-bold text-foreground mt-1 mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Impact / Problem */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <ScrollReveal direction="left">
              <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">The Problem</p>
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground mb-6">
                Education needs a revolution
              </h2>
              <div className="space-y-5">
                {[
                  { stat: "1:60+", text: "Teacher-to-student ratios in many African classrooms" },
                  { stat: "3-4 weeks", text: "Average time students wait for assignment feedback" },
                  { stat: "70%", text: "Of teacher time spent on repetitive grading tasks" },
                ].map((item) => (
                  <div key={item.stat} className="flex gap-4 items-start">
                    <span className="text-2xl font-extrabold text-foreground shrink-0 w-24">{item.stat}</span>
                    <p className="text-muted-foreground text-sm leading-relaxed pt-1">{item.text}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right">
              <div className="glass-card rounded-2xl p-8">
                <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">The Solution</p>
                <h3 className="text-2xl font-bold text-foreground mb-4">Rydpen changes everything</h3>
                <div className="space-y-4">
                  {[
                    "Instant AI-powered grading with detailed feedback",
                    "Works with Kenya's CBC continuous assessment model",
                    "Supports handwritten and printed assignments",
                    "Personalized attention for every student at scale",
                    "Frees teachers to mentor, coach, and inspire",
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-3">
                      <CheckCircle2 size={18} className="text-foreground shrink-0 mt-0.5" />
                      <p className="text-sm text-muted-foreground">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 border-y border-border/30">
        <div className="container mx-auto px-6">
          <ScrollReveal>
            <div className="text-center mb-16">
              <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">Testimonials</p>
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground">
                Loved by educators
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <ScrollReveal key={t.name} delay={i * 0.1}>
                <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
                  <p className="text-foreground text-sm leading-relaxed flex-1 mb-6">"{t.quote}"</p>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <ScrollReveal>
            <div className="glass-card rounded-3xl p-10 md:p-16 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent" />
              <div className="relative z-10">
                <h2 className="text-3xl md:text-5xl font-extrabold text-foreground mb-4">
                  Join the future of education
                </h2>
                <p className="text-muted-foreground max-w-xl mx-auto mb-8">
                  Start grading smarter today. Free to try, no credit card required.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link
                    to="/contact"
                    className="px-8 py-3.5 rounded-lg cta-solid font-semibold text-sm hover:opacity-90 transition-all inline-flex items-center gap-2"
                  >
                    Get Started Free <ArrowRight size={16} />
                  </Link>
                  <Link
                    to="/contact"
                    className="px-8 py-3.5 rounded-lg cta-outline font-semibold text-sm hover:bg-white/20 transition-all"
                  >
                    Book a Demo
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};

export default Index;
