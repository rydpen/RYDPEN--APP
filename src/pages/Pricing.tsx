import { Link } from "react-router-dom";
import { Check, X, ArrowRight, Sparkles, Zap, GraduationCap, Building2, School } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

const plans = [
  {
    name: "Explorer",
    icon: Sparkles,
    tag: "Testing, not working",
    price: "KES 0",
    priceNote: "No card · no expiry",
    desc: "Limited",
    sections: [
      {
        title: "Included",
        items: [
          { text: "10 graded submissions / month", included: true },
          { text: "Basic feedback only", included: true },
          { text: "AI chat — 50 messages/month", included: true },
          { text: "1 classroom · 3 rubrics", included: true },
          { text: "No OCR", included: false },
          { text: "No exports", included: false },
          { text: "No analytics", included: false },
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
    tag: "Default entry",
    price: "KES 99",
    priceSuffix: "/ submission",
    priceNote: "By grading tier above · credits never expire",
    desc: "Grade when you need it",
    highlight: "Grade a paper for less than KES 2 per question",
    sections: [
      {
        title: "Included",
        items: [
          { text: "All grading types", included: true },
          { text: "Handwriting OCR included", included: true },
          { text: "Full AI feedback", included: true },
          { text: "AI assistant — unlimited", included: true },
          { text: "Analytics + export", included: true },
          { text: "Up to 5 classrooms", included: true },
        ],
      },
    ],
    packs: [
      { qty: 10, price: "KES 990", perUnit: "KES 99", save: null },
      { qty: 50, price: "KES 3,950", perUnit: "KES 79", save: "Save 20%" },
      { qty: 100, price: "KES 6,900", perUnit: "KES 69", save: "Save 30%" },
      { qty: 250, price: "KES 14,750", perUnit: "KES 59", save: "Save 40%" },
    ],
    cta: "Buy credits",
    ctaLink: "/contact",
    highlighted: false,
  },
  {
    name: "Pro Teacher",
    icon: GraduationCap,
    tag: "Individual",
    price: "KES 1,800",
    priceSuffix: "/ mo",
    priceNote: "≈ $14 USD · 200 submissions included",
    desc: "Power users who grade weekly",
    highlight: "Save 30+ hours of marking for KES 60/day",
    sections: [
      {
        title: "Included",
        items: [
          { text: "200 submissions / month (all tiers)", included: true },
          { text: "AI assistant — unlimited", included: true },
          { text: "Advanced feedback + rubric learning", included: true },
          { text: "OCR included", included: true },
          { text: "Up to 10 classrooms", included: true },
          { text: "Extra submissions: KES 50 each", included: true },
        ],
      },
    ],
    cta: "Get Pro",
    ctaLink: "/contact",
    highlighted: true,
  },
  {
    name: "Department",
    icon: Building2,
    tag: "Multiple teachers, one budget",
    price: "KES 9,000",
    priceSuffix: "/ mo",
    priceNote: "≈ $70 USD · 1,200 submissions pooled",
    desc: "Multiple teachers, one budget",
    sections: [
      {
        title: "Everything in Pro, plus",
        items: [
          { text: "1,200 submissions / month pooled", included: true },
          { text: "5–10 teacher accounts", included: true },
          { text: "LMS sync — Canvas, Moodle, Blackboard", included: true },
          { text: "Curriculum alignment (CBC, IGCSE, A-Level)", included: true },
          { text: "Multi-course lesson planning", included: true },
          { text: "Admin analytics dashboard", included: true },
          { text: "Extra submissions: KES 40 each", included: true },
        ],
      },
    ],
    cta: "Get Department",
    ctaLink: "/contact",
    highlighted: false,
  },
  {
    name: "Institution",
    icon: School,
    tag: "Enterprise",
    price: "Custom",
    priceNote: "KES 1,200–2,000 / teacher / month · annual",
    desc: "Universities, colleges, school networks",
    sections: [
      {
        title: "Everything in Department, plus",
        items: [
          { text: "Per-seat pricing · soft volume caps", included: true },
          { text: "SSO + LTI 1.3 integration", included: true },
          { text: "Audit logs + admin dashboard", included: true },
          { text: "Dedicated onboarding + training", included: true },
          { text: "SLA + uptime guarantee", included: true },
          { text: "FERPA compliance docs", included: true },
          { text: "Custom curriculum frameworks", included: true },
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
  { q: "Can I switch between plans?", a: "Absolutely. Start free, buy credits when you need them, or subscribe to Pro when your volume grows. Upgrade or downgrade anytime." },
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
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5 max-w-7xl mx-auto mb-24">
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

                {"highlight" in plan && plan.highlight && (
                  <p className="text-xs font-semibold text-primary mb-4">{plan.highlight}</p>
                )}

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

                {"packs" in plan && plan.packs && (
                  <div className="mb-4">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Credit packs</p>
                    <div className="space-y-1.5">
                      {plan.packs.map((pack) => (
                        <div key={pack.qty} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                          <div>
                            <span className="text-xs font-semibold text-foreground">{pack.qty} submissions</span>
                            <span className="text-[11px] text-muted-foreground ml-1.5">({pack.perUnit} ea)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {pack.save && (
                              <Badge variant="secondary" className="text-[9px] font-bold bg-primary/10 text-primary border-0">
                                {pack.save}
                              </Badge>
                            )}
                            <span className="text-xs font-bold text-foreground">{pack.price}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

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
