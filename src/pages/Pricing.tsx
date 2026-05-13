import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, ArrowRight, Sparkles, GraduationCap, Building2, School, ShoppingCart, KeyRound, UserCheck, ChevronDown } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import SEO from "@/components/SEO";

type Plan = {
  name: string;
  icon: typeof Sparkles;
  tag: string;
  price: string;
  priceSuffix?: string;
  priceNote: string;
  desc: string;
  highlight?: string;
  features: string[];
  cta: string;
  ctaLink: string;
  highlighted?: boolean;
};

const teacherPlans: Plan[] = [
  {
    name: "Free Trial",
    icon: Sparkles,
    tag: "Try it out",
    price: "KES 0",
    priceNote: "No card · auto-locks after 2 submissions until next month",
    desc: "Test Rydpen risk-free",
    features: [
      "2 graded submissions / month",
      "Basic feedback only",
      "AI chat — 10 messages / month",
      "1 classroom",
      "Account locks at limit · resets monthly",
    ],
    cta: "Start free",
    ctaLink: "/auth",
  },
  {
    name: "Teacher",
    icon: GraduationCap,
    tag: "Individual",
    price: "KES 300",
    priceSuffix: "/ mo",
    priceNote: "≈ $2.30 USD · 100 submissions included",
    desc: "For individual teachers whose school hasn't joined yet",
    highlight: "Save 20+ hours of marking for KES 10/day",
    features: [
      "100 submissions / month (all tiers)",
      "All grading types + handwriting OCR",
      "Full AI feedback + unlimited assistant",
      "Analytics + CSV/PDF export",
      "Up to 5 classrooms",
      "Extra submissions: KES 50 each",
    ],
    cta: "Get Teacher",
    ctaLink: "/auth",
  },
];

const schoolPlans: Plan[] = [
  {
    name: "School",
    icon: Building2,
    tag: "Most schools start here",
    price: "KES 9,000",
    priceSuffix: "/ mo",
    priceNote: "≈ $70 USD · 1,200 submissions pooled · 5–10 teachers",
    desc: "One license, every teacher on board",
    highlight: "Activation codes — no corporate email required",
    features: [
      "1,200 submissions / month pooled",
      "5–10 teacher accounts via activation codes",
      "Works with any email (Gmail, Yahoo, personal)",
      "LMS sync — Canvas, Moodle, Blackboard",
      "Curriculum alignment (CBC, IGCSE, A-Level)",
      "Multi-course lesson planning",
      "Admin analytics dashboard",
      "Extra submissions: KES 40 each",
    ],
    cta: "Get School license",
    ctaLink: "/contact",
    highlighted: true,
  },
  {
    name: "Institution",
    icon: School,
    tag: "Enterprise",
    price: "Custom",
    priceNote: "For enterprise-grade security & controls",
    desc: "Universities, colleges, school networks",
    features: [
      "Everything in School, plus:",
      "Per-seat pricing · custom seat limits",
      "Bulk activation codes for entire campuses",
      "SSO + LTI 1.3 integration",
      "Audit logs + admin dashboard",
      "Data warehouse connections",
      "Dedicated onboarding + training + SLA",
      "FERPA compliance docs",
      "Custom curriculum frameworks",
    ],
    cta: "Contact sales",
    ctaLink: "/contact",
  },
];

const creditPacks = [
  { qty: 10, price: "KES 990", perUnit: "KES 99", save: null as string | null },
  { qty: 50, price: "KES 3,950", perUnit: "KES 79", save: "Save 20%" },
  { qty: 100, price: "KES 6,900", perUnit: "KES 69", save: "Save 30%" },
  { qty: 250, price: "KES 14,750", perUnit: "KES 59", save: "Save 40%" },
];

const activationSteps = [
  { icon: ShoppingCart, title: "School purchases", desc: "Pick the School or Institution plan that fits your size." },
  { icon: KeyRound, title: "We generate codes", desc: "Unique activation codes / links are issued for each teacher seat." },
  { icon: UserCheck, title: "Teachers activate", desc: "Any email works — Gmail, Yahoo, personal. No IT setup required." },
];

const faqs = [
  { q: "Do teachers at our school need a corporate email?", a: "No. Schools receive activation codes / links that work with any email — Gmail, Yahoo, personal accounts. We built this for the realities of Kenyan schools, where most don't have corporate email infrastructure." },
  { q: "How do school activation codes work?", a: "When a school purchases a license, we generate unique activation codes (or links) for each teacher seat. Teachers sign up with any email and enter the code to join the school's license. Admins can revoke and reissue codes anytime." },
  { q: "What if my school hasn't bought in yet?", a: "Use the Teacher plan (KES 300/mo) or start on the Free Trial. When your school joins, we'll migrate your account to the institutional license and credit any unused balance." },
  { q: "How does AI grading work?", a: "Rydpen uses advanced computer vision and natural language processing to read, understand, and evaluate student assignments — including handwritten work. The AI compares responses against your rubrics and generates detailed, actionable feedback." },
  { q: "Is it accurate for handwritten assignments?", a: "Yes. Our computer vision models are trained on diverse handwriting styles, including those common across African schools. Accuracy improves continuously as the system learns." },
  { q: "Which curricula does Rydpen support?", a: "Rydpen supports CBC (Kenya), WAEC, Cambridge, IB, IGCSE, A-Level, US standards, and custom curricula. You can define your own rubrics for any grading system." },
  { q: "Do credits expire?", a: "No. Credits never expire — buy a pack and use them whenever you need. Perfect for batch grading during midterms and finals." },
  { q: "Can I switch between plans?", a: "Absolutely. Start free, upgrade to Teacher when you need volume, or move to a School license when your institution joins. Upgrade or downgrade anytime." },
  { q: "Is my data secure?", a: "Yes. All data is encrypted in transit and at rest. We comply with international data protection standards and never share student data with third parties." },
  { q: "What is the Symphony AI pipeline?", a: "Symphony is our advanced multi-stage AI grading system that combines handwriting OCR, rubric analysis, and contextual feedback generation for the most accurate and detailed results." },
];

const PlanCard = ({ plan, showCredits = false }: { plan: Plan; showCredits?: boolean }) => {
  const [creditsOpen, setCreditsOpen] = useState(false);
  return (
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

      {plan.highlight && (
        <p className="text-xs font-semibold text-primary mb-4">{plan.highlight}</p>
      )}

      <div className="mb-4">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-2">Included</p>
        <div className="space-y-2">
          {plan.features.map((f) => (
            <div key={f} className="flex items-start gap-2">
              <Check size={14} className="text-primary shrink-0 mt-0.5" />
              <span className="text-xs leading-relaxed text-foreground/80">{f}</span>
            </div>
          ))}
        </div>
      </div>

      {showCredits && (
        <Collapsible open={creditsOpen} onOpenChange={setCreditsOpen} className="mb-4">
          <CollapsibleTrigger className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors">
            <ChevronDown size={12} className={`transition-transform ${creditsOpen ? "rotate-180" : ""}`} />
            Prefer pay-as-you-go credits?
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2 space-y-1.5">
            {creditPacks.map((pack) => (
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
            <p className="text-[10px] text-muted-foreground pt-1">Credits never expire.</p>
          </CollapsibleContent>
        </Collapsible>
      )}

      <div className="mt-auto pt-4">
        <Link
          to={plan.ctaLink}
          className={`w-full text-center py-2.5 rounded-xl font-semibold text-sm transition-all inline-flex items-center justify-center gap-2 ${
            plan.highlighted ? "cta-solid hover:opacity-90" : "cta-outline hover:bg-white/20"
          }`}
        >
          {plan.cta} <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
};

const Pricing = () => {
  return (
    <div className="min-h-screen pt-28 sm:pt-32 pb-16 sm:pb-24">
      <SEO
        title="Pricing — Rydpen AI Grading Plans for Teachers & Schools"
        description="Transparent KES pricing for Rydpen. Plans for individual teachers, schools, and institutions — start free, scale as you grow."
        path="/pricing"
      />
      <div className="container mx-auto px-4 sm:px-6">
        <ScrollReveal>
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">Pricing</p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground mb-4">
              Simple, transparent pricing
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
              Built for schools, friendly to teachers. Start free, scale with your institution — no corporate email required.
            </p>
          </div>
        </ScrollReveal>

        {/* Teachers section */}
        <ScrollReveal>
          <div className="max-w-5xl mx-auto mb-6">
            <div className="flex items-baseline justify-between flex-wrap gap-2">
              <h2 className="text-2xl font-extrabold text-foreground">For Teachers</h2>
              <p className="text-sm text-muted-foreground">Start free, upgrade when you need volume.</p>
            </div>
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-5xl mx-auto mb-16">
          {teacherPlans.map((plan, i) => (
            <ScrollReveal key={plan.name} delay={i * 0.08}>
              <PlanCard plan={plan} showCredits={plan.name === "Teacher"} />
            </ScrollReveal>
          ))}
        </div>

        {/* Activation flow callout */}
        <ScrollReveal>
          <div className="max-w-5xl mx-auto mb-16 glass-card rounded-2xl p-6 md:p-8">
            <div className="text-center mb-6">
              <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-wider mb-3">How it works</Badge>
              <h3 className="text-xl md:text-2xl font-extrabold text-foreground">School activation — built for Kenyan schools</h3>
              <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl mx-auto">
                No IT department? No corporate email? No problem. Teachers join your school's license with a simple code.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {activationSteps.map((s, i) => (
                <div key={s.title} className="rounded-xl bg-muted/40 p-4 flex flex-col items-start gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <s.icon size={16} />
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Step {i + 1}</span>
                  </div>
                  <h4 className="text-sm font-bold text-foreground">{s.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Schools section */}
        <ScrollReveal>
          <div className="max-w-5xl mx-auto mb-6">
            <div className="flex items-baseline justify-between flex-wrap gap-2">
              <h2 className="text-2xl font-extrabold text-foreground">For Schools & Institutions</h2>
              <p className="text-sm text-muted-foreground">Our primary focus. Built for the realities of Kenyan schools.</p>
            </div>
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-5xl mx-auto mb-24">
          {schoolPlans.map((plan, i) => (
            <ScrollReveal key={plan.name} delay={i * 0.08}>
              <PlanCard plan={plan} />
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
                <AccordionItem key={i} value={`faq-${i}`} className="glass-card rounded-xl border-none px-4 sm:px-6">
                  <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline text-left">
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
