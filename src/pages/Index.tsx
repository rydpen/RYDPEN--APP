import { useRef } from "react";
import { Link } from "react-router-dom";
import { Camera, Zap, Target, BarChart3, Globe, School, Upload, Brain, MessageSquare, ArrowRight, CheckCircle2, Clock, FileText, Scale, LineChart } from "lucide-react";
import heroClouds from "@/assets/hero-clouds.jpg";
import AnimatedCounter from "@/components/AnimatedCounter";
import ScrollReveal from "@/components/ScrollReveal";
import HeroDemo from "@/components/HeroDemo";
import RotatingWords from "@/components/RotatingWords";
import TestimonialsShowcase from "@/components/TestimonialsShowcase";
import FeatureCard from "@/components/FeatureCard";
import { SUBJECTS } from "@/components/SubjectSelector";
import logoGoogleCloud from "@/assets/logo-google-cloud.jpg";
import logoKemis from "@/assets/logo-kemis.jpg";
import logoGoogleClassroom from "@/assets/logo-google-classroom.jpg";
import { motion, useScroll, useTransform } from "framer-motion";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import SEO from "@/components/SEO";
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

const stats = [
  { value: 3, suffix: "x", label: "Faster Grading" },
  { value: 10000, suffix: "+", label: "Submissions Graded" },
  { value: 99, suffix: "%", label: "Grading Accuracy\nwith Advanced Vision" },
];

const Index = () => {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

  const faqItems = [
    { q: "How does Rydpen grade handwritten work?", a: "Our computer vision engine reads both printed text and handwriting with high accuracy. Simply scan or photograph the assignment, upload it, and our AI extracts the content, evaluates it against your rubric, and generates a grade with detailed feedback." },
    { q: "What subjects and assignment types are supported?", a: "Rydpen handles math problems, lab reports, essays, worksheets, CATs/tests, and science assignments. You can define custom rubrics for any subject or format your institution uses." },
    { q: "How fast is the turnaround time?", a: "Most assignments are graded within seconds. Large batches of 50+ submissions typically finish in under 5 minutes. You'll receive a notification as soon as grading is complete." },
    { q: "Is student data private and secure?", a: "Absolutely. All data is encrypted in transit and at rest. We never use student work to train our models. We are fully compliant with GDPR and Kenya's Data Protection Act, and you can delete your data at any time from your settings." },
    { q: "Can I review and override AI grades?", a: "Yes — you remain in full control. Every grade comes with a breakdown you can review. You can edit scores, adjust feedback, and re-run grading with updated instructions whenever needed." },
    { q: "Which curricula does Rydpen support?", a: "We are built for CBC, WAEC, Cambridge, IB, and national curricula across Africa and beyond. Custom rubrics let you adapt grading to any standard your school follows." },
  ];

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <div className="min-h-screen">
      <SEO
        title="Rydpen — AI Grading & Instant Feedback for Teachers"
        description="Rydpen uses AI and computer vision to grade typed assignments and lab reports instantly — saving teachers hours every week."
        path="/"
        jsonLd={faqJsonLd}
      />
      {/* Hero */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden">
        <motion.img
          src={heroClouds}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          width={1920}
          height={1080}
          fetchPriority="high"
          decoding="async"
          style={{ y: bgY }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B141E]/55 via-[#0B141E]/70 to-[#0B141E]" />

        <div className="relative z-10 container mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16 sm:pb-20 flex flex-col items-center text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold text-muted-foreground tracking-wide uppercase">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Now in active beta · growing fast 🚀
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="text-[2.25rem] xs:text-4xl sm:text-6xl md:text-7xl font-extrabold text-white leading-[1.08] mb-5 sm:mb-6 break-words [text-shadow:_0_2px_18px_rgb(0_0_0_/_0.55)]"
          >
            Grading Assistant for{" "}
            <br className="hidden sm:block" />
            <RotatingWords
              words={SUBJECTS.map((s) => s.word)}
              className="text-secondary"
            />
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-base sm:text-lg md:text-xl text-white/90 max-w-xl mb-8 sm:mb-10 leading-relaxed px-1 [text-shadow:_0_1px_10px_rgb(0_0_0_/_0.5)]"
          >
            Your students deserve feedback that actually helps them improve — not a grade scribbled three weeks later. Rydpen grades typed assignments and lab reports instantly, so you can spend your time where it matters: teaching.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4 mb-12 sm:mb-16 w-full sm:w-auto"
          >
            <Link
              to="/contact"
              className="group px-6 sm:px-7 py-3 sm:py-3.5 rounded-full cta-solid font-semibold text-sm hover:opacity-90 transition-all inline-flex items-center justify-center gap-2"
            >
              Get Started
            </Link>
            <Link
              to="/pricing"
              className="px-6 sm:px-7 py-3 sm:py-3.5 rounded-full cta-outline font-semibold text-sm hover:bg-accent/80 transition-all inline-flex items-center justify-center gap-2"
            >
              See pricing <ArrowRight size={16} />
            </Link>
          </motion.div>

          {/* HeroDemo below CTAs */}
          <HeroDemo />
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 sm:py-16 border-y border-border/30">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 text-center">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="group relative inline-block transition-transform duration-300 hover:-translate-y-1"
              >
                <p className="text-3xl md:text-4xl font-extrabold text-foreground">
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-muted-foreground mt-1 whitespace-pre-line">{stat.label}</p>
                <span className="block mx-auto mt-3 h-px w-0 bg-foreground/40 transition-all duration-500 group-hover:w-16" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <ScrollReveal>
            <div className="text-center mb-10 sm:mb-16">
              <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">Features</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground">
                Everything you need to grade smarter
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {features.map((f, i) => (
              <ScrollReveal key={f.title} delay={i * 0.1}>
                <FeatureCard icon={f.icon} title={f.title} desc={f.desc} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <HowItWorksSection />

      {/* Benefits */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <ScrollReveal>
            <div className="text-center mb-10 sm:mb-16 max-w-2xl mx-auto">
              <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">Benefits</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground">
                Why teachers choose Rydpen
              </h2>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: Clock,
                step: "01",
                title: "Less time spent grading",
                desc: "Instead of going through and grading every single question by yourself, tell our model how to grade it instead. Then review the grades and instruct the model on any changes to grading.",
              },
              {
                icon: FileText,
                step: "02",
                title: "Detailed, actionable feedback",
                desc: "Rydpen AI generates an entire paragraph of tailored feedback for each student, helping them learn from their mistakes with minimal frustration.",
              },
              {
                icon: Scale,
                step: "03",
                title: "Fair, consistent grading",
                desc: "Rydpen AI is completely objective in its grading — it doesn't get tired from late night sessions and it doesn't rush to make it for dinner. Give your students access to the hardest working grader ever.",
              },
              {
                icon: LineChart,
                step: "04",
                title: "Data-driven teaching",
                desc: "Transform grading data into actionable insights. Rydpen AI analyzes student responses to identify common misconceptions and knowledge gaps across your class so you can adapt your teaching strategy in real-time.",
              },
            ].map((b, i) => {
              const Icon = b.icon;
              return (
                <ScrollReveal key={b.step} delay={i * 0.1}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 280, damping: 22 }}
                    className="group relative h-full glass-card rounded-2xl p-6 sm:p-7 overflow-hidden"
                  >
                    <span
                      aria-hidden
                      className="absolute -top-6 -right-2 text-7xl sm:text-8xl font-extrabold text-foreground/[0.04] select-none tracking-tight"
                    >
                      {b.step}
                    </span>
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center ring-0 group-hover:ring-2 ring-foreground/20 transition-all">
                          <Icon size={20} className="text-foreground" />
                        </div>
                        <span className="text-xs font-bold text-muted-foreground tracking-widest">
                          {b.step}
                        </span>
                      </div>
                      <h3 className="text-lg sm:text-xl font-bold text-foreground mb-2">
                        {b.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {b.desc}
                      </p>
                    </div>
                  </motion.div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-24 border-y border-border/30">
        <div className="container mx-auto px-4 sm:px-6">
          <ScrollReveal>
            <div className="text-center mb-10 sm:mb-16">
              <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">Testimonials</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground">
                Loved by educators
              </h2>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <TestimonialsShowcase />
          </ScrollReveal>
        </div>
      </section>

      {/* Integrations / Data delivery partners */}
      <section className="py-16 sm:py-20 border-b border-border/30">
        <div className="container mx-auto px-4 sm:px-6">
          <ScrollReveal>
            <div className="text-center mb-10 sm:mb-12">
              <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">
                Integrations
              </p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground mb-3">
                We deliver data to these platforms
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
                Seamlessly sync grades, analytics, and reports to the systems your institution already uses — and more.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <div className="flex flex-wrap items-center justify-center gap-x-10 sm:gap-x-16 gap-y-8 max-w-3xl mx-auto">
              {[
                { src: logoGoogleCloud, alt: "Google Cloud" },
                { src: logoKemis, alt: "KEMIS — Kenya Education Management Information System" },
                { src: logoGoogleClassroom, alt: "Google Classroom" },
              ].map((logo) => (
                <div
                  key={logo.alt}
                  className="group relative grayscale hover:grayscale-0 opacity-70 hover:opacity-100 transition-all duration-300"
                >
                  <img
                    src={logo.src}
                    alt={logo.alt}
                    loading="lazy"
                    className="h-10 sm:h-12 md:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-24 border-b border-border/30">
        <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
          <ScrollReveal>
            <div className="text-center mb-10 sm:mb-14">
              <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">FAQ</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground">
                Questions? We have answers.
              </h2>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <Accordion type="single" collapsible className="w-full space-y-3">
              {[
                {
                  q: "How does Rydpen grade handwritten work?",
                  a: "Our computer vision engine reads both printed text and handwriting with high accuracy. Simply scan or photograph the assignment, upload it, and our AI extracts the content, evaluates it against your rubric, and generates a grade with detailed feedback.",
                },
                {
                  q: "What subjects and assignment types are supported?",
                  a: "Rydpen handles math problems, lab reports, essays, worksheets, CATs/tests, and science assignments. You can define custom rubrics for any subject or format your institution uses.",
                },
                {
                  q: "How fast is the turnaround time?",
                  a: "Most assignments are graded within seconds. Large batches of 50+ submissions typically finish in under 5 minutes. You'll receive a notification as soon as grading is complete.",
                },
                {
                  q: "Is student data private and secure?",
                  a: "Absolutely. All data is encrypted in transit and at rest. We never use student work to train our models. We are fully compliant with GDPR and Kenya's Data Protection Act, and you can delete your data at any time from your settings.",
                },
                {
                  q: "Can I review and override AI grades?",
                  a: "Yes — you remain in full control. Every grade comes with a breakdown you can review. You can edit scores, adjust feedback, and re-run grading with updated instructions whenever needed.",
                },
                {
                  q: "Which curricula does Rydpen support?",
                  a: "We are built for CBC, WAEC, Cambridge, IB, and national curricula across Africa and beyond. Custom rubrics let you adapt grading to any standard your school follows.",
                },
              ].map((item, i) => (
                <AccordionItem
                  key={i}
                  value={`item-${i}`}
                  className="glass-card rounded-xl border-0 px-5 sm:px-6 data-[state=open]:bg-white/[0.04] transition-colors"
                >
                  <AccordionTrigger className="text-left text-sm sm:text-base font-semibold text-foreground hover:no-underline py-4">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-4">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </ScrollReveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6">
          <ScrollReveal>
            <div className="glass-card rounded-3xl p-6 sm:p-10 md:p-16 text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent" />
              {/* Slow shimmer sweep */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -inset-x-1/2 motion-safe:animate-shimmer-sweep"
                style={{
                  background:
                    "linear-gradient(110deg, transparent 35%, hsl(var(--foreground) / 0.06) 50%, transparent 65%)",
                }}
              />
              <div className="relative z-10">
                <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-foreground mb-4">
                  Join the future of education
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto mb-8">
                  Start grading smarter today. Free to try, no credit card required.
                </p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
                  <Link
                    to="/contact"
                    className="group relative overflow-hidden px-8 py-3.5 rounded-lg cta-solid font-semibold text-sm hover:opacity-90 transition-all inline-flex items-center gap-2"
                  >
                    <span className="relative z-10 inline-flex items-center gap-2">
                      Get Started Free
                      <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-button-shine"
                      style={{
                        background:
                          "linear-gradient(90deg, transparent, hsl(var(--primary-foreground) / 0.35), transparent)",
                      }}
                    />
                  </Link>
                  <Link
                    to="/contact"
                    className="px-8 py-3.5 rounded-lg cta-outline font-semibold text-sm hover:bg-white/20 transition-all hover:-translate-y-0.5"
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

const HowItWorksSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 60%"],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section ref={sectionRef} className="py-16 sm:py-24 border-y border-border/30">
      <div className="container mx-auto px-4 sm:px-6">
        <ScrollReveal>
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">How It Works</p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground">
              Three steps to better grading
            </h2>
          </div>
        </ScrollReveal>

        <div className="relative max-w-4xl mx-auto">
          {/* Animated connector line — desktop only */}
          <div
            aria-hidden
            className="hidden md:block absolute top-8 left-[16.66%] right-[16.66%] h-px bg-border/60 origin-left overflow-hidden"
          >
            <motion.div
              className="h-full w-full bg-foreground/40"
              style={{ scaleX: lineScale, transformOrigin: "left" }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 relative">
            {steps.map((s, i) => (
              <ScrollReveal key={s.title} delay={i * 0.15}>
                <div className="text-center group">
                  <motion.div
                    whileHover={{ scale: 1.06 }}
                    transition={{ type: "spring", stiffness: 280, damping: 18 }}
                    className="relative w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-5 group-hover:bg-white/10 transition-colors ring-0 group-hover:ring-2 ring-foreground/20"
                  >
                    <s.icon size={28} className="text-foreground transition-transform duration-300 group-hover:scale-110" />
                  </motion.div>
                  <span className="text-xs font-bold text-muted-foreground tracking-widest transition-colors group-hover:text-foreground">
                    {s.step}
                  </span>
                  <h3 className="text-xl font-bold text-foreground mt-1 mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Index;
