import { Link } from "react-router-dom";
import { Camera, Zap, Target, BarChart3, Globe, School, Upload, Brain, MessageSquare, ArrowRight, CheckCircle2 } from "lucide-react";
import heroClouds from "@/assets/hero-clouds.png";
import AnimatedCounter from "@/components/AnimatedCounter";
import ScrollReveal from "@/components/ScrollReveal";
import { motion } from "framer-motion";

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
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <img
          src={heroClouds}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/60 to-background" />

        <div className="relative z-10 container mx-auto px-6 pt-32 pb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-medium text-muted-foreground mb-8">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              AI-Powered Education Platform
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-foreground leading-[1.1] max-w-4xl mx-auto mb-6 drop-shadow-lg">
              Grade Smarter.{" "}
              <span className="text-gradient">Teach Better.</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed drop-shadow-md">
              AI-powered grading and instant, detailed feedback for every student.
              Built for educators who refuse to let overcrowded classrooms limit learning.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/contact"
                className="px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-green inline-flex items-center gap-2"
              >
                Get Started Free <ArrowRight size={16} />
              </Link>
              <Link
                to="/contact"
                className="px-8 py-3.5 rounded-xl border border-foreground/10 text-foreground font-semibold text-sm hover:bg-foreground/5 transition-all"
              >
                Book a Demo
              </Link>
            </div>
          </motion.div>

          {/* Floating grading mockup */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-16 max-w-3xl mx-auto"
          >
            <div className="glass-card rounded-2xl p-6 md:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-3 h-3 rounded-full bg-destructive/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-primary/60" />
                <span className="ml-4 text-xs text-muted-foreground font-mono">rydpen — Assignment Review</span>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="h-3 bg-foreground/10 rounded w-full" />
                  <div className="h-3 bg-foreground/10 rounded w-4/5" />
                  <div className="h-3 bg-foreground/10 rounded w-3/4" />
                  <div className="h-3 bg-foreground/10 rounded w-full" />
                  <div className="h-3 bg-foreground/10 rounded w-2/3" />
                  <div className="mt-4 p-3 rounded-lg border border-primary/30 bg-primary/5">
                    <div className="flex items-center gap-2 text-primary text-xs font-medium mb-1">
                      <CheckCircle2 size={14} /> AI Annotation
                    </div>
                    <div className="h-2 bg-primary/20 rounded w-full mt-1" />
                    <div className="h-2 bg-primary/20 rounded w-3/4 mt-1" />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                    <p className="text-primary text-sm font-semibold mb-1">Score: 85/100</p>
                    <div className="w-full bg-foreground/10 rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: "85%" }} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-foreground">Feedback Summary</p>
                    <div className="h-2 bg-foreground/10 rounded w-full" />
                    <div className="h-2 bg-foreground/10 rounded w-5/6" />
                    <div className="h-2 bg-foreground/10 rounded w-4/5" />
                  </div>
                  <div className="flex gap-2">
                    <span className="px-2 py-1 text-[10px] font-medium rounded-md bg-primary/10 text-primary">Grammar ✓</span>
                    <span className="px-2 py-1 text-[10px] font-medium rounded-md bg-accent/10 text-accent">Content ✓</span>
                    <span className="px-2 py-1 text-[10px] font-medium rounded-md bg-foreground/10 text-muted-foreground">Structure ✓</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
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
              <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-3">Features</p>
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground">
                Everything you need to grade smarter
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <ScrollReveal key={f.title} delay={i * 0.1}>
                <div className="glass-card rounded-2xl p-6 h-full group hover:border-primary/20 transition-all duration-300 hover:-translate-y-1">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <f.icon size={22} className="text-primary" />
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
              <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-3">How It Works</p>
              <h2 className="text-3xl md:text-4xl font-extrabold text-foreground">
                Three steps to better grading
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((s, i) => (
              <ScrollReveal key={s.title} delay={i * 0.15}>
                <div className="text-center group">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5 group-hover:bg-primary/20 transition-colors">
                    <s.icon size={28} className="text-primary" />
                  </div>
                  <span className="text-xs font-bold text-primary/60 tracking-widest">{s.step}</span>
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
              <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-3">The Problem</p>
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
                    <span className="text-2xl font-extrabold text-primary shrink-0 w-24">{item.stat}</span>
                    <p className="text-muted-foreground text-sm leading-relaxed pt-1">{item.text}</p>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right">
              <div className="glass-card rounded-2xl p-8">
                <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-3">The Solution</p>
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
                      <CheckCircle2 size={18} className="text-primary shrink-0 mt-0.5" />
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
              <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-3">Testimonials</p>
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
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/5" />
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
                    className="px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all glow-green inline-flex items-center gap-2"
                  >
                    Get Started Free <ArrowRight size={16} />
                  </Link>
                  <Link
                    to="/contact"
                    className="px-8 py-3.5 rounded-xl border border-foreground/10 text-foreground font-semibold text-sm hover:bg-foreground/5 transition-all"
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
