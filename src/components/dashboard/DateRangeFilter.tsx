import { useState } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
  label: string;
}

const PRESETS: { label: string; days: number }[] = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "Last 90 days", days: 90 },
  { label: "All time", days: 0 },
];

interface Props {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export default function DateRangeFilter({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [customFrom, setCustomFrom] = useState<Date | undefined>(value.from);
  const [customTo, setCustomTo] = useState<Date | undefined>(value.to);
  const [step, setStep] = useState<"from" | "to">("from");

  const applyPreset = (preset: { label: string; days: number }) => {
    if (preset.days === 0) {
      onChange({ from: undefined, to: undefined, label: preset.label });
    } else {
      const to = new Date();
      const from = new Date(to.getTime() - preset.days * 86400000);
      onChange({ from, to, label: preset.label });
    }
    setOpen(false);
  };

  const applyCustom = () => {
    if (customFrom) {
      const label = customTo
        ? `${format(customFrom, "MMM d")} – ${format(customTo, "MMM d")}`
        : `From ${format(customFrom, "MMM d")}`;
      onChange({ from: customFrom, to: customTo || new Date(), label });
      setOpen(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 text-xs h-8 border-border">
          <Calendar size={13} />
          {value.label}
          <ChevronDown size={12} />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <div className="flex">
          {/* Presets */}
          <div className="border-r border-border p-2 space-y-1 min-w-[130px]">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => applyPreset(p)}
                className={cn(
                  "w-full text-left px-3 py-1.5 text-xs rounded-md transition-colors",
                  value.label === p.label
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-muted"
                )}
              >
                {p.label}
              </button>
            ))}
            <div className="border-t border-border my-1" />
            <p className="px-3 py-1 text-[10px] text-muted-foreground font-medium uppercase">Custom Range</p>
          </div>

          {/* Calendar */}
          <div className="p-2">
            <div className="flex gap-1 mb-2">
              <button
                onClick={() => setStep("from")}
                className={cn("text-xs px-2 py-1 rounded", step === "from" ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
              >
                From: {customFrom ? format(customFrom, "MMM d") : "—"}
              </button>
              <button
                onClick={() => setStep("to")}
                className={cn("text-xs px-2 py-1 rounded", step === "to" ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
              >
                To: {customTo ? format(customTo, "MMM d") : "—"}
              </button>
            </div>
            <CalendarPicker
              mode="single"
              selected={step === "from" ? customFrom : customTo}
              onSelect={(date) => {
                if (step === "from") {
                  setCustomFrom(date);
                  setStep("to");
                } else {
                  setCustomTo(date);
                }
              }}
              disabled={(date) => date > new Date()}
              className={cn("p-2 pointer-events-auto")}
            />
            <Button size="sm" className="w-full text-xs mt-1" onClick={applyCustom} disabled={!customFrom}>
              Apply
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
