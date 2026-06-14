import { Check, ChevronDown, Layers } from "lucide-react";
import { useActiveClass } from "@/contexts/ActiveClassContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "react-router-dom";

const ClassSwitcher = () => {
  const { classes, activeClassId, setActiveClassId } = useActiveClass();
  const active = classes.find((c) => c.id === activeClassId);
  const label = active ? active.name : "All classes";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted transition-colors">
        <Layers size={13} className="text-muted-foreground" />
        <span className="max-w-[140px] truncate">{label}</span>
        <ChevronDown size={12} className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="text-xs">Switch class</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setActiveClassId(null)} className="text-xs">
          <span className="flex-1">All classes</span>
          {!activeClassId && <Check size={13} className="text-primary" />}
        </DropdownMenuItem>
        {classes.map((c) => (
          <DropdownMenuItem key={c.id} onClick={() => setActiveClassId(c.id)} className="text-xs">
            <span
              className="inline-block w-2 h-2 rounded-full mr-2"
              style={{ background: c.color || "#64748B" }}
            />
            <span className="flex-1 truncate">{c.name}</span>
            {activeClassId === c.id && <Check size={13} className="text-primary" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="text-xs text-muted-foreground">
          <Link to="/classes">Manage classes →</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ClassSwitcher;
