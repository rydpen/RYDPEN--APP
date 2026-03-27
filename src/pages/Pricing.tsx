import { Link } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "14-day trial",
    desc: "Try Rydpen with limited features.",
    features: [
      "Up to 50 assignments",
      "Basic AI feedback",
      "Single classroom",
      "Email support",
    ],
    cta: "Start Free Trial",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    period: "/month",
    desc: "For individual educators and tutors.",
    features: [
      "Unlimited assignments",
      "Advanced AI feedback & analytics",
      "Multiple classrooms",
      "Handwriting recognition",
      "Priority support",
      "CSV/PDF exports",
    ],
    cta: "Get Pro",
    highlighted: true,
  },
  {
    name: "Institution",
    price: "Custom",
    period: "",
    desc: "For schools, universities, and education organizations.",
    features: [
      "Everything in Pro",
      "Admin dashboard",
      "API access",
      "Dedicated onboarding",
      "Custom integrations",
      "SLA & priority support",
      "Multi-campus support",
    ],
    cta: "Contact Sales",
    highlighted: false,
  },
];

const faqs = [
  { q: "How does AI grading work?", a: "Rydpen uses advanced computer vision and natural language processing to read, understand, and evaluate student assignments — including handwritten work. The AI compares responses against marking rubrics and generates detailed, actionable feedback." },
  { q: "Is it accurate for handwritten assignments?", a: "Yes. Our computer vision models are trained on diverse handwriting styles, including those common across African schools. Accuracy improves continuously as the system learns." },
  { q: "Which curricula does Rydpen support?", a: "Rydpen supports CBC (Kenya), WAEC, Cambridge, IB, and custom curricula. You can define your own rubrics for any grading system." },
  { q: "Can I use Rydpen as a freelance educator?", a: "Absolutely. Rydpen is designed for all educators — from individual tutors to large institutions." },
  { q: "Is my data secure?", a: "Yes. All data is encrypted in transit and at rest. We comply with international data protection standards and never share student data with third parties." },
  { q: "What happens after the free trial?", a: "After 14 days, you can upgrade to Pro or Institution. Your data is preserved, and you can export everything at any time." },
];

const Pricing = () => {
  return (
    <div className="min-h-screen pt-32 pb-24">
      <div className="container mx-auto px-6">
        <ScrollReveal>
          <div className="text-center mb-16">
            <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-3">Pricing</p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground mb-4">
              Simple, transparent pricing
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Start free, upgrade when you're ready. No hidden fees.
            </p>
          </div>
        </ScrollReveal>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-24">
          {plans.map((plan, i) => (
            <ScrollReveal key={plan.name} delay={i * 0.1}>
              <div
                className={`rounded-2xl p-8 h-full flex flex-col transition-all duration-300 hover:-translate-y-1 ${
                  plan.highlighted
                    ? "border-2 border-primary bg-primary/5 glow-green"
                    : "glass-card"
                }`}
              >
                {plan.highlighted && (
                  <span className="text-xs font-bold text-primary uppercase tracking-wider mb-4">Most Popular</span>
                )}
                <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                <div className="mt-4 mb-2">
                  <span className="text-4xl font-extrabold text-foreground">{plan.price}</span>
                  <span className="text-sm text-muted-foreground ml-1">{plan.period}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-6">{plan.desc}</p>

                <div className="space-y-3 flex-1 mb-8">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-center gap-2.5">
                      <Check size={16} className="text-primary shrink-0" />
                      <span className="text-sm text-muted-foreground">{f}</span>
                    </div>
                  ))}
                </div>

                <Link
                  to="/contact"
                  className={`w-full text-center py-3 rounded-xl font-semibold text-sm transition-all inline-flex items-center justify-center gap-2 ${
                    plan.highlighted
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "border border-foreground/10 text-foreground hover:bg-foreground/5"
                  }`}
                >
                  {plan.cta} <ArrowRight size={14} />
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* FAQ */}
        <ScrollReveal>
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-10">
              <p className="text-primary text-sm font-semibold uppercase tracking-wider mb-3">FAQ</p>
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
