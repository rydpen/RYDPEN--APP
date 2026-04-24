import { useEffect, useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, Check, Loader2, ArrowLeft } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const TIME_SLOTS = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];

interface BookDemoDialogProps {
  trigger: React.ReactNode;
}

type Step = "date" | "time" | "details" | "done";

const BookDemoDialog = ({ trigger }: BookDemoDialogProps) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("date");
  const [date, setDate] = useState<Date | undefined>();
  const [time, setTime] = useState<string | null>(null);
  const [takenSlots, setTakenSlots] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [institution, setInstitution] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!date) return;
    const dateStr = format(date, "yyyy-MM-dd");
    supabase
      .from("demo_bookings")
      .select("slot_time")
      .eq("slot_date", dateStr)
      .then(({ data }) => {
        setTakenSlots(((data || []) as any[]).map((r) => String(r.slot_time).slice(0, 5)));
      });
  }, [date]);

  const reset = () => {
    setStep("date");
    setDate(undefined);
    setTime(null);
    setName("");
    setEmail("");
    setInstitution("");
    setNotes("");
    setTakenSlots([]);
  };

  const handleOpenChange = (v: boolean) => {
    setOpen(v);
    if (!v) setTimeout(reset, 300);
  };

  const submit = async () => {
    if (!date || !time || !name.trim() || !email.trim()) return;
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("send-demo-booking", {
        body: {
          name,
          email,
          institution,
          notes,
          slot_date: format(date, "yyyy-MM-dd"),
          slot_time: time,
        },
      });
      if (error || (data as any)?.error) {
        throw new Error((data as any)?.error || error?.message || "Booking failed");
      }
      setStep("done");
    } catch (e: any) {
      toast({
        title: "Could not book that slot",
        description: e?.message || "Please try a different time.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarIcon size={18} />
            {step === "done" ? "You're booked!" : "Book a demo"}
          </DialogTitle>
        </DialogHeader>

        {step === "date" && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Pick a weekday that works for you.</p>
            <div className="flex justify-center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={(d) => {
                  if (!d) return;
                  setDate(d);
                  setStep("time");
                }}
                disabled={(d) => d < today || d.getDay() === 0 || d.getDay() === 6}
                initialFocus
                className={cn("rounded-md border pointer-events-auto")}
              />
            </div>
          </div>
        )}

        {step === "time" && date && (
          <div className="space-y-4">
            <button
              onClick={() => setStep("date")}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft size={14} /> {format(date, "EEEE, MMM d")}
            </button>
            <p className="text-sm text-muted-foreground">Choose a time (East Africa Time).</p>
            <div className="grid grid-cols-3 gap-2">
              {TIME_SLOTS.map((t) => {
                const taken = takenSlots.includes(t);
                return (
                  <button
                    key={t}
                    disabled={taken}
                    onClick={() => {
                      setTime(t);
                      setStep("details");
                    }}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                      taken
                        ? "border-border/50 text-muted-foreground/50 line-through cursor-not-allowed"
                        : "border-border hover:bg-primary hover:text-primary-foreground hover:border-primary"
                    )}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === "details" && date && time && (
          <div className="space-y-3">
            <button
              onClick={() => setStep("time")}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft size={14} /> {format(date, "EEE, MMM d")} · {time} EAT
            </button>
            <Input placeholder="Full name *" value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              placeholder="Email *"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              placeholder="Institution (optional)"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
            />
            <Textarea
              placeholder="Anything we should know? (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[80px]"
            />
            <Button
              onClick={submit}
              disabled={submitting || !name.trim() || !email.trim()}
              className="w-full"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Booking...
                </>
              ) : (
                "Confirm booking"
              )}
            </Button>
          </div>
        )}

        {step === "done" && date && time && (
          <div className="space-y-3 text-center py-2">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Check className="text-primary" />
            </div>
            <p className="font-medium">
              {format(date, "EEEE, MMM d")} at {time} EAT
            </p>
            <p className="text-sm text-muted-foreground">
              We'll email you a confirmation and calendar invite shortly.
            </p>
            <Button variant="outline" onClick={() => handleOpenChange(false)} className="w-full">
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BookDemoDialog;