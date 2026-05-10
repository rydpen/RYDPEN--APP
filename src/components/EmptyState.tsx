import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * Calm, friendly empty state used across app pages so first-time
 * users always see a clear next step instead of a blank screen.
 */
const EmptyState = ({
  icon: Icon,
  title,
  description,
  actions,
  className,
  size = "md",
}: EmptyStateProps) => {
  const pad = size === "lg" ? "py-16" : size === "sm" ? "py-8" : "py-12";
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center px-6",
        pad,
        className
      )}
    >
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-muted/60 flex items-center justify-center mb-5">
          <Icon className="w-6 h-6 text-muted-foreground" strokeWidth={1.6} />
        </div>
      )}
      <h3 className="text-lg font-semibold text-foreground mb-1.5 tracking-tight">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
          {description}
        </p>
      )}
      {actions && <div className="mt-6 flex flex-wrap items-center justify-center gap-2">{actions}</div>}
    </div>
  );
};

export default EmptyState;