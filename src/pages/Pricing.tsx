import { Link } from "react-router-dom";
import { Check, X, ArrowRight, Sparkles, Zap, Building2, GraduationCap } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

const plans = [
  {
    name: "Explorer",
    icon: Sparkles,
    tag: "Free — forever",
    price: "KES 0",
    priceNote: "Free · no card needed · no expiry",
    desc: "Tutors, small classes, and anyone trying Rydpen for the first time",
    sections: [
      {
        title: "AI assistant",
        items: [
          { text: "Unlimited AI chat — lesson plans, explanations, curriculum help", included: true },
          { text: "Rubric builder", included: true },
          { text: "Lesson & activity generator", included: true },
        ],
      },
      {
        title: "Grading",
        items: [
          { text: "20 graded submissions / month", included: true },
          { text: "Basic AI feedback", included: true },
          { text: "Handwriting OCR", included: false },
          { text: "Analytics dashboard", included: false },
        ],
      },
    ],
    cta: "Get started free",
    ctaLink: "/auth",
    highlighted: false,
  },
  {
    name: "Credits",
    icon: Zap,
    tag: "Most popular",
    price: "KES 30",
    priceNote: "≈ $0.23 USD · packs below · credits never expire",
    priceSuffix: "/ submission",
    desc: "Lecturers and teachers grading in batches — midterms, finals, CATs",
    sections: [
      {
        title: "AI assistant — unlimited",
        items: [
          { text: "Unlimited AI chat — ask it anything", included: true },
          { text: "Lesson plans, unit planners, schemes of work", included: true },
          { text: "Activity & assessment generator", included: true },
          { text: "Rubric builder + style learning", included: true },
        ],
      },
      {
        title: "Grading — per credit",
        items: [
          { text: "Full AI feedback — essays, STEM, short answer", included: true },
          { text: "Handwriting OCR included", included: true },
          { text: "Up to 5 classrooms", included: true },
          { text: "Analytics dashboard", included: true },
          { text: "PDF / CSV export", included: true },
        ],
      },
    ],
    cta: "Buy credits",
    ctaLink: "/contact",
    highlighted: true,
  },
  {
    name: "Department",
    icon: Building2,
    tag: "Subscription",
    price: "KES 2,500",
    priceNote: "≈ $19 USD · up to 500 graded submissions/mo",
    priceSuffix: "/ mo",
    desc: "Heavy-load lecturers and departments grading 150+ submissions a month",
    sections: [
      {
        title: "AI assistant — unlimited",
        items: [
          { text: "Everything in Credits tier", included: true },
          { text: "Multi-course lesson planning", included: true },
          { text: "Curriculum alignment (CBC, IGCSE, A-Level, US standards)", included: true },
        ],
      },
      {
        title: "Grading",
        items: [
          { text: "500 submissions / month", included: true },
          { text: "Full Symphony AI pipeline", included: true },
          { text: "LMS sync (Canvas, Moodle, Blackboard)", included: true },
          { text: "Unlimited classrooms", included: true },
          { text: "Up to 5 TA accounts", included: true },
          { text: "Priority support", included: true },
        ],
      },
    ],
    cta: "Get Department",
    ctaLink: "/contact",
    highlighted: false,
  },
  {
    name: "Institution",
    icon: GraduationCap,
    tag: "Enterprise",
    price: "Custom",
    priceNote: "Annual · per-seat or volume · negotiated",
    desc: "Universities, colleges, polytechnics, and school networks",
    sections: [
      {
        title: "AI assistant — institution-wide",
        items: [
          { text: "AI assistant for every staff member", included: true },
          { text: "Department-level lesson libraries", included: true },
          { text: "Custom curriculum frameworks", included: true },
        ],
      },
      {
        title: "Grading & platform",
        items: [
          { text: "Unlimited submissions", included: true },
          { text: "Admin dashboard + audit logs", included: true },
          { text: "SSO + LTI 1.3 integration", included: true },
          { text: "Dedicated onboarding + training", included: true },
          { text: "SLA + uptime guarantee", included: true },
          { text: "FERPA compliance docs", included: true },
        ],
      },
    ],
    cta: "Contact sales",
    ctaLink: "/contact",
    highlighted: false,
  },
];

const faqs = [
  { q: "How does AI grading work?", a: "Rydpen uses advanced computer vision and natural language processing to read, understand, and evaluate student assignments — including handwritten work. The AI compares responses against marking rubrics and generates detailed, actionable feedback." },
  { q: "Is it accurate for handwritten assignments?", a: "Yes. Our computer vision models are trained on diverse handwriting styles, including those common across African schools. Accuracy improves continuously as the system learns." },
  { q: "Which curricula does Rydpen support?", a: "Rydpen supports CBC (Kenya), WAEC, Cambridge, IB, IGCSE, A-Level, US standards, and custom curricula. You can define your own rubrics for any grading system." },
  { q: "Do credits expire?", a: "No. Credits never expire — buy a pack and use them whenever you need. Perfect for batch grading during midterms and finals." },
  { q: "Can I switch between plans?", a: "Absolutely. Start free, buy credits when you need them, or subscribe to Department when your volume grows. Upgrade or downgrade anytime." },
  { q: "Is my data secure?", a: "Yes. All data is encrypted in transit and at rest. We comply with international data protection standards and never share student data with third parties." },
  { q: "What is the Symphony AI pipeline?", a: "Symphony is our advanced multi-stage AI grading system that combines handwriting OCR, rubric analysis, and contextual feedback generation for the most accurate and detailed results." },
];

const Pricing = () => {
  return (
    <div className="min-h-screen pt-32 pb-24">
      <div className="container mx-auto px-6">
        <ScrollReveal>
          <div className="text-center mb-16">
            <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">Pricing</p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">
              Simple, transparent pricing
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Start free forever. Buy credits per submission or subscribe for volume. No hidden fees.
            </p>
          </div>
        </ScrollReveal>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 max-w-7xl mx-auto mb-24">
          {plans.map((plan, i) => (
            <ScrollReveal key={plan.name} delay={i * 0.08}>
              <div
                className={`rounded-2xl p-6 h-full flex flex-col transition-all duration-300 hover:-translate-y-1 ${
                  plan.highlighted
                    ? "border-2 border-primary/40 bg-primary/[0.04] ring-1 ring-primary/20"
                    : "glass-card"
                }`}
              >
                <div className="flex items-center gap-2 mb-3">
                  <plan.icon size={16} className="text-primary" />
                  <Badge variant={plan.highlighted ? "default" : "secondary"} className="text-[10px] font-bold uppercase tracking-wider">
                    {plan.tag}
                  </Badge>
                </div>

                <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                <p className="text-xs text-muted-foreground mt-1 mb-4 leading-relaxed">{plan.desc}</p>

                <div className="mb-5">
                  <span className="text-3xl font-extrabold text-foreground">{plan.price}</span>
                  {plan.priceSuffix && (
                    <span className="text-sm text-muted-foreground ml-1">{plan.priceSuffix}</span>
                  )}
                  <p className="text-[11px] text-muted-foreground mt-1">{plan.priceNote}</p>
                </div>

                {plan.sections.map((section) => (
                  <div key={section.title} className="mb-4">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">{section.title}</p>
                    <div className="space-y-2">
                      {section.items.map((item) => (
                        <div key={item.text} className="flex items-start gap-2">
                          {item.included ? (
                            <Check size={14} className="text-primary shrink-0 mt-0.5" />
                          ) : (
                            <X size={14} className="text-muted-foreground/40 shrink-0 mt-0.5" />
                          )}
                          <span className={`text-xs leading-relaxed ${item.included ? "text-foreground/80" : "text-muted-foreground/50"}`}>
                            {item.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="mt-auto pt-4">
                  <Link
                    to={plan.ctaLink}
                    className={`w-full text-center py-2.5 rounded-xl font-semibold text-sm transition-all inline-flex items-center justify-center gap-2 ${
                      plan.highlighted
                        ? "cta-solid hover:opacity-90"
                        : "cta-outline hover:bg-white/20"
                    }`}
                  >
                    {plan.cta} <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* FAQ */}
        <ScrollReveal>
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">FAQ</p>
              <h2 className="text-3xl font-extrabold text-foreground">Frequently asked questions</h2>
            </div>

            <Accordion type="single" collapsible className="space-y-2">
              {faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="glass-card rounded-xl border-none px-6">
                  <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};

export default Pricing;
