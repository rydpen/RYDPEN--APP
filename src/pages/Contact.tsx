import { useState } from "react";
import { Mail, MapPin, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import ScrollReveal from "@/components/ScrollReveal";
import { useToast } from "@/hooks/use-toast";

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
    }, 1500);
  };

  return (
    <div className="min-h-screen pt-28 sm:pt-32 pb-16 sm:pb-24">
      <div className="container mx-auto px-4 sm:px-6">
        <ScrollReveal>
          <div className="text-center mb-10 sm:mb-16">
            <p className="text-muted-foreground text-sm font-semibold uppercase tracking-wider mb-3">Contact</p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-foreground mb-4">
              Let's talk
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
              Ready to transform grading at your institution? Book a demo or reach out.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12 max-w-4xl mx-auto">
          <ScrollReveal direction="left">
            <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-5 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Full Name</label>
                  <Input required placeholder="John Doe" className="bg-background/50 border-foreground/10" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email</label>
                  <Input required type="email" placeholder="john@school.edu" className="bg-background/50 border-foreground/10" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Institution</label>
                  <Input placeholder="Nairobi Academy" className="bg-background/50 border-foreground/10" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Role</label>
                  <Input placeholder="Teacher, Admin, etc." className="bg-background/50 border-foreground/10" />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Message</label>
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
          </ScrollReveal>

          <ScrollReveal direction="right">
            <div className="space-y-8">
              <div>
                <h3 className="text-xl font-bold text-foreground mb-4">Book a Demo</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                  See Rydpen in action. Schedule a 30-minute call with our team.
                </p>
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <iframe
                    src="https://cal.com/ceo-rydpen?theme=dark"
                    title="Book a Demo"
                    className="w-full border-0"
                    style={{ height: "500px" }}
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail size={18} className="text-foreground shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Email</p>
                    <p className="text-sm text-muted-foreground">hello@rydpen.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-foreground shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Location</p>
                    <p className="text-sm text-muted-foreground">Nairobi, Kenya — Serving educators worldwide</p>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6">
                <p className="text-sm font-semibold text-foreground mb-2">Response Time</p>
                <p className="text-sm text-muted-foreground">
                  We respond to all inquiries within 24 hours. For urgent matters, mention "URGENT" in your message.
                </p>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
};

export default Contact;
