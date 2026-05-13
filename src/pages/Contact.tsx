import { useState } from "react";
import { Mail, MapPin, MessageCircle, CalendarDays, Send, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import ScrollReveal from "@/components/ScrollReveal";
import BookDemoDialog from "@/components/BookDemoDialog";
import { useToast } from "@/hooks/use-toast";
import SEO from "@/components/SEO";

const WHATSAPP_NUMBER = "254792729748";
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi Rydpen, I'd like to learn more."
)}`;

const Contact = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast({
        title: "Message sent!",
        description: "We'll get back to you within 24 hours.",
      });
      (e.target as HTMLFormElement).reset();
    }, 1200);
  };

  const scrollToForm = () => {
    document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen pt-28 sm:pt-32 pb-16 sm:pb-24">
      <SEO
        title="Contact Rydpen — Talk to the Team or Book a Demo"
        description="Reach the Rydpen team via email, WhatsApp, or our contact form. Book a personalised demo to see AI grading in action."
        path="/contact"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "Rydpen",
          url: "https://www.rydpen.app/contact",
          image: "https://www.rydpen.app/favicon.png",
          telephone: "+254792729748",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Nairobi",
            addressCountry: "KE",
          },
        }}
      />
      <div className="container mx-auto px-4 sm:px-6">
        {/* Hero */}
        <ScrollReveal>
          <div className="text-center mb-10 sm:mb-14">
            <p className="text-muted-foreground text-xs sm:text-sm font-semibold uppercase tracking-wider mb-3">
              Contact
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground mb-4">
              Get in touch
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
              Pick whatever's easiest — book a demo, message us, or chat on WhatsApp.
            </p>
          </div>
        </ScrollReveal>

        {/* 3-Card Hub */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 max-w-5xl mx-auto mb-12 sm:mb-16">
          {/* Book Demo */}
          <ScrollReveal>
            <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <CalendarDays className="text-primary" size={22} />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Book a Demo</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">
                Schedule a personalized demo and onboarding session with our expert team.
              </p>
              <BookDemoDialog
                trigger={
                  <Button className="w-full rounded-xl cta-solid font-semibold hover:opacity-90 group">
                    Book Demo
                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                  </Button>
                }
              />
            </div>
          </ScrollReveal>

          {/* Send Message */}
          <ScrollReveal delay={0.05}>
            <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Mail className="text-primary" size={22} />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">Send Us a Message</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">
                Have a specific question or need support? Fill out our contact form.
              </p>
              <Button
                onClick={scrollToForm}
                variant="outline"
                className="w-full rounded-xl font-semibold group"
              >
                Go to Form
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </Button>
            </div>
          </ScrollReveal>

          {/* WhatsApp */}
          <ScrollReveal delay={0.1}>
            <div className="glass-card rounded-2xl p-6 h-full flex flex-col">
              <div className="w-11 h-11 rounded-xl bg-[#25D366]/15 flex items-center justify-center mb-4">
                <MessageCircle className="text-[#25D366]" size={22} />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">WhatsApp Support</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">
                Get instant support via WhatsApp with our dedicated support team.
              </p>
              <Button
                asChild
                className="w-full rounded-xl bg-[#25D366] text-white hover:bg-[#1fb955] font-semibold group"
              >
                <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">
                  Chat with Us
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
                </a>
              </Button>
            </div>
          </ScrollReveal>
        </div>

        {/* Office info row */}
        <ScrollReveal>
          <div className="max-w-5xl mx-auto mb-12 sm:mb-16 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 glass-card rounded-xl p-4">
              <MapPin size={18} className="text-primary shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
                  Kenya Office
                </p>
                <p className="text-sm text-muted-foreground">124 Manyani E Rd, Nairobi</p>
              </div>
            </div>
            <div className="flex items-start gap-3 glass-card rounded-xl p-4">
              <MessageCircle size={18} className="text-[#25D366] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
                  WhatsApp
                </p>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  +254 792 729 748
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Contact form */}
        <ScrollReveal>
          <div id="contact-form" className="max-w-2xl mx-auto scroll-mt-24">
            <div className="text-center mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
                Send us a message
              </h2>
              <p className="text-sm text-muted-foreground">
                We respond to all inquiries within 24 hours.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                    Full Name
                  </label>
                  <Input
                    required
                    placeholder="John Doe"
                    className="bg-background/50 border-foreground/10"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                    Email
                  </label>
                  <Input
                    required
                    type="email"
                    placeholder="john@school.edu"
                    className="bg-background/50 border-foreground/10"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                    Institution
                  </label>
                  <Input
                    placeholder="Nairobi Academy"
                    className="bg-background/50 border-foreground/10"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                    Role
                  </label>
                  <Input
                    placeholder="Teacher, Admin, etc."
                    className="bg-background/50 border-foreground/10"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                  Message
                </label>
                <Textarea
                  required
                  placeholder="Tell us about your needs or request a demo..."
                  className="bg-background/50 border-foreground/10 min-h-[120px]"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl cta-solid font-semibold hover:opacity-90"
              >
                {loading ? "Sending..." : "Send Message"} <Send size={16} />
              </Button>
            </form>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};

export default Contact;
